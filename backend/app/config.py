from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    gemini_api_key: str
    clerk_secret_key: str
    session_storage_path: str = "./storage/sessions"
    max_input_tokens: int = 12000
    frontend_url: str = "http://localhost:5173"
    dev_mode: bool = True
    
    model_name: str = "gemini-2.5-pro"
    temperature: float = 0.7
    top_p: float = 0.95
    top_k: int = 40
    max_output_tokens: int = 8192
    
    _default_system_prompt: str = None
    
    class Config:
        env_file = ".env"
        case_sensitive = False
    
    @property
    def default_system_prompt(self) -> str:
        if self._default_system_prompt is None:
            prompt_path = Path(__file__).parent / "prompts" / "default_system_prompt.txt"
            self._default_system_prompt = prompt_path.read_text(encoding="utf-8")
        return self._default_system_prompt


settings = Settings()

