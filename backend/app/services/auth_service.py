import jwt
from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional
from app.config import settings


security = HTTPBearer(auto_error=False)


def decode_token(token: str) -> dict:
    try:
        decoded = jwt.decode(
            token,
            settings.clerk_secret_key,
            algorithms=["RS256"],
            options={"verify_signature": False}
        )
        return decoded
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )


def get_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Security(security)
) -> str:
    if not credentials:
        if settings.dev_mode:
            print("Auth: No credentials, using dev_user_123")
            return "dev_user_123"
        raise HTTPException(
            status_code=401,
            detail="Missing authorization"
        )
    
    token = credentials.credentials
    
    if token == "dev_token":
        print("Auth: dev_token detected, using dev_user_123")
        return "dev_user_123"
    
    try:
        payload = jwt.decode(
            token,
            options={"verify_signature": False}
        )
        user_id = payload.get("sub")
        
        if not user_id:
            print(f"Auth: No 'sub' in token payload: {payload.keys()}")
            if settings.dev_mode:
                return "dev_user_123"
            raise HTTPException(
                status_code=401, 
                detail="Invalid user"
            )
        
        print(f"Auth: Extracted user_id: {user_id}")
        return user_id
    except Exception as e:
        print(f"Auth: Token decode error: {e}, dev_mode={settings.dev_mode}")
        if settings.dev_mode:
            return "dev_user_123"
        raise HTTPException(
            status_code=401,
            detail=f"Token validation failed: {str(e)}"
        )

