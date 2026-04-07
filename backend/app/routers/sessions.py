from fastapi import APIRouter, HTTPException
from ..models.schemas import SessionRequest, SessionRespond, SessionComplete
from ..services import get_supabase

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.post("/request")
async def request_session(req: SessionRequest):
    try:
        sb = get_supabase()

        # Check for existing pending request
        existing = sb.table("sessions").select("id").eq("requester_id", req.requester_id).eq("receiver_id", req.receiver_id).eq("status", "pending").execute()
        if existing.data:
            raise HTTPException(status_code=400, detail="You already have a pending request with this user")

        result = sb.table("sessions").insert({
            "requester_id": req.requester_id,
            "receiver_id": req.receiver_id,
            "skill_focus": req.skill_focus,
            "status": "pending",
        }).execute()

        return {"session_id": result.data[0]["id"], "message": "Session requested"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/respond")
async def respond_session(req: SessionRespond):
    try:
        sb = get_supabase()
        if req.status not in ("accepted", "declined"):
            raise HTTPException(status_code=400, detail="Status must be 'accepted' or 'declined'")

        sb.table("sessions").update({"status": req.status}).eq("id", req.session_id).execute()
        return {"message": f"Session {req.status}"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/complete")
async def complete_session(req: SessionComplete):
    try:
        sb = get_supabase()
        if not 1 <= req.rating <= 5:
            raise HTTPException(status_code=400, detail="Rating must be between 1 and 5")

        # Update session
        session = sb.table("sessions").select("*").eq("id", req.session_id).single().execute()
        if not session.data:
            raise HTTPException(status_code=404, detail="Session not found")

        sb.table("sessions").update({
            "status": "completed",
            "rating": req.rating,
        }).eq("id", req.session_id).execute()

        # Update credibility scores for both users
        for uid in [session.data["requester_id"], session.data["receiver_id"]]:
            user = sb.table("users").select("credibility_score").eq("id", uid).single().execute()
            current_score = user.data.get("credibility_score", 0) if user.data else 0
            sb.table("users").update({
                "credibility_score": current_score + 10,
            }).eq("id", uid).execute()

        return {"message": "Session completed", "credibility_awarded": 10}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{user_id}")
async def get_user_sessions(user_id: str):
    try:
        sb = get_supabase()
        result = sb.table("sessions").select("*").or_(
            f"requester_id.eq.{user_id},receiver_id.eq.{user_id}"
        ).order("created_at", desc=True).execute()
        return {"sessions": result.data or []}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
