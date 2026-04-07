from fastapi import APIRouter, HTTPException
from ..services import get_supabase

router = APIRouter(tags=["discover"])


@router.get("/discover")
async def discover(branch: str = "", year: str = "", skill: str = ""):
    try:
        sb = get_supabase()
        query = sb.table("users").select("*").not_.is_("name", "null")

        if branch:
            query = query.eq("branch", branch)
        if year:
            query = query.eq("year", year)

        result = query.order("credibility_score", desc=True).execute()
        users = result.data or []

        # If skill filter, load skills and filter
        if skill:
            filtered = []
            for user in users:
                skills = sb.table("skills").select("skill_name").eq("user_id", user["id"]).eq("type", "teach").execute()
                user_skills = [s["skill_name"] for s in (skills.data or [])]
                if any(skill.lower() in s.lower() for s in user_skills):
                    user["teach_skills"] = user_skills
                    filtered.append(user)
            users = filtered

        return {"users": users}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
