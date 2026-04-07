from fastapi import APIRouter, HTTPException
from ..models.schemas import SignupRequest, LoginRequest
from ..services import get_supabase

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/signup")
async def signup(req: SignupRequest):
    try:
        sb = get_supabase()
        # Create user in Supabase auth
        auth_response = sb.auth.sign_up({
            "email": req.email,
            "password": req.password,
        })

        if auth_response.user is None:
            raise HTTPException(status_code=400, detail="Failed to create account")

        # Insert into users table
        sb.table("users").insert({
            "id": auth_response.user.id,
            "credibility_score": 0,
        }).execute()

        return {
            "user_id": auth_response.user.id,
            "email": auth_response.user.email,
            "message": "Account created successfully",
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login")
async def login(req: LoginRequest):
    try:
        sb = get_supabase()
        auth_response = sb.auth.sign_in_with_password({
            "email": req.email,
            "password": req.password,
        })

        if auth_response.session is None:
            raise HTTPException(status_code=401, detail="Invalid email or password")

        return {
            "access_token": auth_response.session.access_token,
            "user_id": auth_response.user.id,
            "email": auth_response.user.email,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))
