from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from pydantic import BaseModel

from app.models.schemas import Session, SessionListItem
from app.services.session_service import session_service
from app.services.auth_service import get_user
from app.config import settings


router = APIRouter(prefix="/api/sessions", tags=["sessions"])


class CreateSessionRequest(BaseModel):
    system_prompt: Optional[str] = None


class CreateSessionResponse(BaseModel):
    session_id: str


@router.post("/new", response_model=CreateSessionResponse)
async def create_session(
    request: CreateSessionRequest,
    user_id: str = Depends(get_user)
):
    print(f"Creating session for user {user_id}")
    print(f"Received system_prompt: {request.system_prompt[:100] if request.system_prompt else 'None'}...")
    system_prompt = request.system_prompt or settings.default_system_prompt
    print(f"Using system_prompt: {system_prompt[:100]}...")
    session = await session_service.create_session(
        user_id,
        system_prompt
    )
    print(f"Created session {session.session_id} for user {user_id}")
    
    return CreateSessionResponse(
        session_id=session.session_id
    )


@router.get("", response_model=List[SessionListItem])
async def list_sessions(
    user_id: str = Depends(get_user)
):
    sessions = await session_service.list_sessions(user_id)
    return sessions


@router.get("/{session_id}", response_model=Session)
async def get_session(
    session_id: str,
    user_id: str = Depends(get_user)
):
    print(f"Loading session {session_id} for user {user_id}")
    session = await session_service.load_session(
        user_id, 
        session_id
    )
    
    if not session:
        print(f"Session {session_id} not found for user {user_id}")
        user_dir = session_service.get_user_dir(user_id)
        if user_dir.exists():
            print(f"User dir exists, files: {list(user_dir.glob('*.json'))}")
        raise HTTPException(
            status_code=404,
            detail=f"Session not found for user {user_id}"
        )
    
    if session.user_id != user_id:
        print(f"User mismatch: session.user_id={session.user_id}, request.user_id={user_id}")
        raise HTTPException(
            status_code=403,
            detail="Unauthorized"
        )
    
    return session

