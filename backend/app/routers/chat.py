from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from datetime import datetime

from app.models.schemas import ChatRequest, Message
from app.services.gemini_service import gemini_service
from app.services.session_service import session_service
from app.services.auth_service import get_user
from app.config import settings


router = APIRouter(prefix="/api/chat", tags=["chat"])


async def generate_stream(
    user_message: str,
    session_id: str,
    user_id: str
):
    try:
        print(f"Stream: Loading session {session_id} for user {user_id}")
        session = await session_service.load_session(
            user_id, 
            session_id
        )
        
        if not session:
            print(f"Stream: Session {session_id} not found for user {user_id}")
            user_dir = session_service.get_user_dir(user_id)
            if user_dir.exists():
                files = list(user_dir.glob("*.json"))
                print(f"Stream: User dir exists, files: {[f.name for f in files]}")
            yield f"data: Error: Session not found\n\n"
            yield "data: [DONE]\n\n"
            return
        
        user_msg = Message(
            role="user",
            content=user_message,
            timestamp=datetime.utcnow()
        )
        session.messages.append(user_msg)
        
        context = gemini_service.build_context(session.messages)
        context += "\n\nAssistant:"
        
        token_count = gemini_service.count_tokens(context)
        
        if token_count > settings.max_input_tokens:
            yield f"data: Error: Token limit exceeded: {token_count}\n\n"
            yield "data: [DONE]\n\n"
            return
        
        user_msg.tokens.input = token_count
        
        full_response = ""
        
        def sse_event(data: str) -> str:
            # Prefix each line with 'data: ' and terminate the event with a blank line
            lines = data.splitlines() or [""]
            return "".join(f"data: {line}\n" for line in lines) + "\n"

        try:
            async for chunk in gemini_service.stream_response(context):
                if chunk:
                    full_response += chunk
                    yield sse_event(chunk)
        except Exception as e:
            print(f"Stream error: {e}")
            yield sse_event(f"Error: {str(e)}")
            yield "data: [DONE]\n\n"
            return
        
        if full_response:
            assistant_msg = Message(
                role="assistant",
                content=full_response,
                timestamp=datetime.utcnow()
            )
            
            output_tokens = gemini_service.count_tokens(full_response)
            assistant_msg.tokens.output = output_tokens
            
            session.messages.append(assistant_msg)
            session.metadata.total_tokens += token_count + output_tokens
            
            await session_service.save_session(session)
        
        yield "data: [DONE]\n\n"
    except Exception as e:
        print(f"Generate stream error: {e}")
        import traceback
        traceback.print_exc()
        def sse_event(data: str) -> str:
            lines = data.splitlines() or [""]
            return "".join(f"data: {line}\n" for line in lines) + "\n"
        yield sse_event(f"Error: {str(e)}")
        yield "data: [DONE]\n\n"


@router.post("/stream")
async def stream_chat(
    request: ChatRequest,
    user_id: str = Depends(get_user)
):
    print(f"Stream endpoint: token user_id={user_id}, request user_id={request.user_id}")
    
    return StreamingResponse(
        generate_stream(
            request.message,
            request.session_id,
            user_id
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        }
    )

