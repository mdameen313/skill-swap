from pydantic import BaseModel
from typing import Optional


class SignupRequest(BaseModel):
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class OnboardRequest(BaseModel):
    user_id: str
    name: str
    year: str
    branch: str
    teach_skills: list[str]
    learn_skills: list[str]
    know_skills: list[str] = []


class SessionRequest(BaseModel):
    requester_id: str
    receiver_id: str
    skill_focus: str


class SessionRespond(BaseModel):
    session_id: str
    status: str  # 'accepted' or 'declined'


class SessionComplete(BaseModel):
    session_id: str
    rating: int  # 1-5


class ProfileUpdate(BaseModel):
    user_id: str
    name: Optional[str] = None
    year: Optional[str] = None
    branch: Optional[str] = None
    bio: Optional[str] = None
    github: Optional[str] = None
    linkedin: Optional[str] = None

