from fastapi import APIRouter, HTTPException
from ..services import get_supabase
from ..services.gemini import generate_match_explanation

router = APIRouter(prefix="/matches", tags=["matches"])


@router.get("/{user_id}")
async def get_matches(user_id: str):
    try:
        sb = get_supabase()

        # Get current user's skills
        user_skills = sb.table("skills").select("*").eq("user_id", user_id).execute()
        learn_skills = [s["skill_name"] for s in (user_skills.data or []) if s["type"] == "learn"]
        teach_skills = [s["skill_name"] for s in (user_skills.data or []) if s["type"] == "teach"]

        if not learn_skills and not teach_skills:
            return {"matches": []}

        # Try pgvector similarity search first
        try:
            user_data = sb.table("users").select("learn_embedding").eq("id", user_id).single().execute()
            if user_data.data and user_data.data.get("learn_embedding"):
                # Use pgvector cosine similarity via RPC
                results = sb.rpc("match_users", {
                    "query_embedding": user_data.data["learn_embedding"],
                    "match_user_id": user_id,
                    "match_count": 10,
                }).execute()

                if results.data:
                    matches = []
                    for match in results.data:
                        their_skills = sb.table("skills").select("*").eq("user_id", match["id"]).execute()
                        their_teach = [s["skill_name"] for s in (their_skills.data or []) if s["type"] == "teach"]
                        their_learn = [s["skill_name"] for s in (their_skills.data or []) if s["type"] == "learn"]

                        overlap = [s for s in their_teach if s.lower() in [ls.lower() for ls in learn_skills]]

                        explanation = await generate_match_explanation(
                            match.get("name", "Student"),
                            their_teach,
                            "you",
                            learn_skills,
                        )

                        matches.append({
                            "user": match,
                            "score": min(int(match.get("similarity", 0.5) * 100), 99),
                            "overlapping_skills": overlap,
                            "teach_skills": their_teach,
                            "explanation": explanation,
                        })

                    return {"matches": matches}
        except Exception as e:
            print(f"pgvector search failed, falling back to skill matching: {e}")

        # Fallback: Simple skill-based matching
        all_users = sb.table("users").select("*").neq("id", user_id).execute()
        matches = []

        for other_user in (all_users.data or []):
            other_skills = sb.table("skills").select("*").eq("user_id", other_user["id"]).execute()
            other_teach = [s["skill_name"] for s in (other_skills.data or []) if s["type"] == "teach"]
            other_learn = [s["skill_name"] for s in (other_skills.data or []) if s["type"] == "learn"]

            # Skills they teach that I want to learn
            they_teach_i_learn = [s for s in other_teach if s.lower() in [ls.lower() for ls in learn_skills]]
            # Skills I teach that they want to learn
            i_teach_they_learn = [s for s in teach_skills if s.lower() in [ls.lower() for ls in other_learn]]

            overlap_count = len(they_teach_i_learn) + len(i_teach_they_learn)
            if overlap_count > 0:
                total = max(len(learn_skills) + len(teach_skills), 1)
                score = min(int((overlap_count / total) * 100 + 30), 99)

                explanation = await generate_match_explanation(
                    other_user.get("name", "Student"),
                    other_teach,
                    "you",
                    learn_skills,
                )

                matches.append({
                    "user": other_user,
                    "score": score,
                    "overlapping_skills": they_teach_i_learn + i_teach_they_learn,
                    "teach_skills": other_teach,
                    "explanation": explanation,
                })

        matches.sort(key=lambda x: x["score"], reverse=True)
        return {"matches": matches[:10]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
