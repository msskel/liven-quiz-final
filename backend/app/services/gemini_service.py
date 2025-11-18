import google.generativeai as genai
from typing import AsyncGenerator
from app.config import settings
from app.models.schemas import Message


class GeminiService:
    def __init__(self):
        genai.configure(api_key=settings.gemini_api_key)
        
        self.generation_config = {
            "temperature": settings.temperature,
            "top_p": settings.top_p,
            "top_k": settings.top_k,
            "max_output_tokens": settings.max_output_tokens,
        }
        
        self.safety_settings = [
            {
                "category": "HARM_CATEGORY_HARASSMENT",
                "threshold": "BLOCK_NONE"
            },
            {
                "category": "HARM_CATEGORY_HATE_SPEECH",
                "threshold": "BLOCK_NONE"
            },
            {
                "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                "threshold": "BLOCK_NONE"
            },
            {
                "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                "threshold": "BLOCK_NONE"
            },
        ]
        
        self.model = genai.GenerativeModel(
            model_name=settings.model_name,
            generation_config=self.generation_config,
            safety_settings=self.safety_settings
        )
    
    def count_tokens(self, text: str) -> int:
        response = self.model.count_tokens(text)
        return response.total_tokens
    
    def build_context(self, messages: list[Message]) -> str:
        system_prompts = []
        conversation_parts = []
        
        for msg in messages:
            if msg.role == "system":
                system_prompts.append(msg.content)
            elif msg.role == "user":
                conversation_parts.append(f"User: {msg.content}")
            elif msg.role == "assistant":
                conversation_parts.append(f"Assistant: {msg.content}")
        
        if system_prompts:
            full_prompt = "\n\n".join(system_prompts)
            if conversation_parts:
                full_prompt += "\n\n" + "\n\n".join(conversation_parts)
            return full_prompt
        
        return "\n\n".join(conversation_parts)
    
    async def stream_response(
        self, 
        prompt: str
    ) -> AsyncGenerator[str, None]:
        try:
            response = await self.model.generate_content_async(
                prompt,
                stream=True
            )
            
            async for chunk in response:
                if hasattr(chunk, 'text') and chunk.text:
                    yield chunk.text
                elif hasattr(chunk, 'parts'):
                    for part in chunk.parts:
                        if hasattr(part, 'text') and part.text:
                            yield part.text
        except Exception as e:
            print(f"Gemini stream error: {e}")
            import traceback
            traceback.print_exc()
            yield f"Error: {str(e)}"


gemini_service = GeminiService()

