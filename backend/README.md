# Liven Quiz Backend

FastAPI backend with Gemini Pro 2.5 integration.

## Setup

1. Install Python 3.11+
2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure environment:
```bash
cp .env.example .env
```

Edit `.env` and add:
- GEMINI_API_KEY
- CLERK_SECRET_KEY

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

## API Endpoints

- POST /api/chat/stream
- POST /api/sessions/new
- GET /api/sessions
- GET /api/sessions/{session_id}

## Storage

Sessions stored in `./storage/sessions/{user_id}/{session_id}.json`

