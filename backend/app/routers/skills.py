from fastapi import APIRouter, HTTPException
from ..services import get_supabase

router = APIRouter(tags=["skills"])


@router.get("/skills/trending")
async def trending_skills():
    try:
        sb = get_supabase()
        result = sb.table("skills").select("skill_name").eq("type", "learn").execute()

        if not result.data:
            return {"skills": []}

        counts = {}
        for s in result.data:
            name = s["skill_name"]
            counts[name] = counts.get(name, 0) + 1

        sorted_skills = sorted(counts.items(), key=lambda x: x[1], reverse=True)[:10]
        return {
            "skills": [{"name": name, "requests": count} for name, count in sorted_skills]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/leaderboard")
async def leaderboard():
    try:
        sb = get_supabase()
        result = sb.table("users").select(
            "id, name, credibility_score, year, branch"
        ).not_.is_("name", "null").order(
            "credibility_score", desc=True
        ).limit(10).execute()

        return {"leaderboard": result.data or []}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
