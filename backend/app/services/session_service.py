import json
import aiofiles
from pathlib import Path
from datetime import datetime
from typing import List, Optional
from uuid import uuid4

from app.models.schemas import Session, Message, SessionListItem
from app.config import settings


class SessionService:
    def __init__(self):
        self.base_path = Path(settings.session_storage_path)
        self.base_path.mkdir(parents=True, exist_ok=True)
    
    def get_path(self, user_id: str, session_id: str) -> Path:
        user_dir = self.base_path / user_id
        user_dir.mkdir(exist_ok=True)
        return user_dir / f"{session_id}.json"
    
    def get_user_dir(self, user_id: str) -> Path:
        return self.base_path / user_id
    
    async def create_session(
        self, 
        user_id: str,
        system_prompt: Optional[str] = None
    ) -> Session:
        session_id = str(uuid4())
        now = datetime.utcnow()
        
        messages = []
        if system_prompt:
            messages.append(Message(
                role="system",
                content=system_prompt,
                timestamp=now
            ))
        
        session = Session(
            session_id=session_id,
            user_id=user_id,
            created_at=now,
            updated_at=now,
            messages=messages
        )
        
        await self.save_session(session)
        return session
    
    async def load_session(
        self, 
        user_id: str, 
        session_id: str
    ) -> Optional[Session]:
        path = self.get_path(user_id, session_id)
        
        if not path.exists():
            return None
        
        async with aiofiles.open(path, 'r') as f:
            content = await f.read()
            data = json.loads(content)
            return Session(**data)
    
    async def save_session(self, session: Session) -> None:
        path = self.get_path(session.user_id, session.session_id)
        temp_path = path.with_suffix('.tmp')
        
        session.updated_at = datetime.utcnow()
        
        async with aiofiles.open(temp_path, 'w') as f:
            await f.write(session.model_dump_json(indent=2))
            await f.flush()
        
        temp_path.replace(path)
        
        import os
        import asyncio
        os.sync()
        await asyncio.sleep(0.01)
    
    async def list_sessions(
        self, 
        user_id: str
    ) -> List[SessionListItem]:
        user_dir = self.get_user_dir(user_id)
        
        if not user_dir.exists():
            return []
        
        sessions = []
        for file_path in user_dir.glob("*.json"):
            async with aiofiles.open(file_path, 'r') as f:
                content = await f.read()
                data = json.loads(content)
                
                preview = None
                if data.get("messages"):
                    for msg in data["messages"]:
                        if msg["role"] == "user":
                            preview = msg["content"][:50]
                            break
                
                sessions.append(SessionListItem(
                    session_id=data["session_id"],
                    created_at=data["created_at"],
                    updated_at=data["updated_at"],
                    message_count=len(data["messages"]),
                    preview=preview
                ))
        
        return sorted(
            sessions, 
            key=lambda x: x.updated_at, 
            reverse=True
        )


session_service = SessionService()

