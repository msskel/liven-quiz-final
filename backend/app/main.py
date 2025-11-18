from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers import chat, sessions


app = FastAPI(
    title="Liven Quiz API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)

app.include_router(chat.router)
app.include_router(sessions.router)


@app.get("/")
async def root():
    return {"status": "ok", "message": "Liven Quiz API"}


@app.get("/health")
async def health():
    return {"status": "healthy"}

