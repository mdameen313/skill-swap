from fastapi import APIRouter, HTTPException
from ..models.schemas import OnboardRequest, ProfileUpdate
from ..services import get_supabase
from ..services.gemini import generate_embedding

router = APIRouter(prefix="/profile", tags=["profile"])


def _get_skill_category(skill_name: str) -> str:
    """Auto-detect skill category."""
    lower = skill_name.lower()
    design_keywords = ['design', 'figma', 'ui', 'ux', 'photoshop', 'illustrator', 'blender', '3d', 'motion', 'brand', 'prototyp', 'color', 'typograph']
    data_keywords = ['data', 'tensorflow', 'pytorch', 'pandas', 'numpy', 'statistic', 'tableau', 'power bi', 'deep learn', 'nlp', 'computer vision', 'matlab', 'r']
    soft_keywords = ['speak', 'leader', 'communic', 'time manage', 'critical', 'problem', 'writing', 'negotiat', 'teamwork', 'project manage', 'resume', 'interview', 'network', 'entrepreneur']

    for kw in design_keywords:
        if kw in lower:
            return 'design'
    for kw in data_keywords:
        if kw in lower:
            return 'data'
    for kw in soft_keywords:
        if kw in lower:
            return 'soft'
    return 'dev'


@router.post("/onboard")
async def onboard(req: OnboardRequest):
    try:
        sb = get_supabase()

        # Update user profile
        sb.table("users").upsert({
            "id": req.user_id,
            "name": req.name,
            "year": req.year,
            "branch": req.branch,
            "credibility_score": 0,
        }).execute()

        # Delete existing skills and insert new ones
        sb.table("skills").delete().eq("user_id", req.user_id).execute()

        skills = []
        for skill in req.teach_skills:
            skills.append({
                "user_id": req.user_id,
                "skill_name": skill,
                "category": _get_skill_category(skill),
                "type": "teach",
            })
        for skill in req.learn_skills:
            skills.append({
                "user_id": req.user_id,
                "skill_name": skill,
                "category": _get_skill_category(skill),
                "type": "learn",
            })

        if skills:
            sb.table("skills").insert(skills).execute()

        # Generate and store embeddings
        teach_text = ", ".join(req.teach_skills)
        learn_text = ", ".join(req.learn_skills)

        teach_emb = await generate_embedding(teach_text) if teach_text else None
        learn_emb = await generate_embedding(learn_text) if learn_text else None

        update_data = {}
        if teach_emb:
            update_data["teach_embedding"] = teach_emb
        if learn_emb:
            update_data["learn_embedding"] = learn_emb

        if update_data:
            sb.table("users").update(update_data).eq("id", req.user_id).execute()

        return {"message": "Profile onboarded successfully", "embeddings_generated": bool(update_data)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{user_id}")
async def get_profile(user_id: str):
    try:
        sb = get_supabase()
        result = sb.table("users").select("*").eq("id", user_id).single().execute()
        skills = sb.table("skills").select("*").eq("user_id", user_id).execute()

        return {
            "user": result.data,
            "skills": skills.data or [],
        }
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/update")
async def update_profile(req: ProfileUpdate):
    try:
        sb = get_supabase()
        update_data = {}
        if req.name:
            update_data["name"] = req.name
        if req.year:
            update_data["year"] = req.year
        if req.branch:
            update_data["branch"] = req.branch
        if req.bio is not None:
            update_data["bio"] = req.bio
        if req.github is not None:
            update_data["github"] = req.github
        if req.linkedin is not None:
            update_data["linkedin"] = req.linkedin

        if update_data:
            sb.table("users").update(update_data).eq("id", req.user_id).execute()

        return {"message": "Profile updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
