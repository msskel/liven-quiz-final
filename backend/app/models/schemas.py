from pydantic import BaseModel, Field
from typing import List, Optional, Literal
from datetime import datetime
from uuid import UUID, uuid4


class TokenCount(BaseModel):
    input: int = 0
    output: int = 0


class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4()))
    role: Literal["user", "assistant", "system"]
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    tokens: TokenCount = Field(default_factory=TokenCount)


class SessionMetadata(BaseModel):
    model: str = "gemini-2.5-pro"
    total_tokens: int = 0


class Session(BaseModel):
    session_id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
    messages: List[Message] = []
    metadata: SessionMetadata = Field(default_factory=SessionMetadata)


class ChatRequest(BaseModel):
    message: str
    session_id: str
    user_id: str


class SessionListItem(BaseModel):
    session_id: str
    created_at: datetime
    updated_at: datetime
    message_count: int
    preview: Optional[str] = None

