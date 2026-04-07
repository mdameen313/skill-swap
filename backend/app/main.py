from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .config import get_settings
from .routers import auth, profile, matches, sessions, discover, skills

app = FastAPI(
    title="SkillSwap API",
    description="Backend API for SkillSwap — peer-to-peer skill exchange platform",
    version="1.0.0",
)

# CORS
settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(matches.router)
app.include_router(sessions.router)
app.include_router(discover.router)
app.include_router(skills.router)


@app.get("/")
async def root():
    return {
        "name": "SkillSwap API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"status": "healthy"}
