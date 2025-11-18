# Liven Quiz

AI-powered chat application with Gemini Pro 2.5.

## Architecture

Client-server application:
- Frontend: React + Clerk authentication
- Backend: FastAPI + Google Gemini API
- Storage: Local JSON files

## Features

- Gmail authentication (via Clerk)
- Gemini Pro 2.5 integration
- Streaming responses (12,000 token limit)
- Session persistence (JSON traces)
- ChatGPT-style interface

## Prerequisites

- Python 3.11+
- Node.js 18+
- Google Cloud API key (Gemini)
- Clerk account (free tier)

## Setup

### 1. Clerk Configuration

1. Create account at https://clerk.com
2. Create new application
3. Enable Google OAuth provider
4. Copy publishable key and secret key

### 2. Google Cloud Setup

1. Create project at https://console.cloud.google.com
2. Enable Generative AI API
3. Create API key

### 3. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env`:
```
GEMINI_API_KEY=your_gemini_api_key
CLERK_SECRET_KEY=your_clerk_secret_key
SESSION_STORAGE_PATH=./storage/sessions
MAX_INPUT_TOKENS=12000
FRONTEND_URL=http://localhost:5173
```

Start backend:
```bash
uvicorn app.main:app --reload --port 8000
```

### 4. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env`:
```
VITE_API_URL=http://localhost:8000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_DEFAULT_SYSTEM_PROMPT=Your custom prompt
```

Start frontend:
```bash
npm run dev
```

## Usage

1. Open http://localhost:5173
2. Sign in with Gmail
3. Start chatting

## Project Structure

```
liven_quiz/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── routers/
│   │   ├── services/
│   │   └── models/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── context/
│   │   └── types/
│   └── package.json
└── tech_spec.md
```

## API Endpoints

Backend API:
- POST /api/chat/stream - Stream chat response
- POST /api/sessions/new - Create session
- GET /api/sessions - List sessions
- GET /api/sessions/{id} - Get session details

## Session Storage

Sessions stored at:
```
backend/storage/sessions/{user_id}/{session_id}.json
```

Each file contains:
- Session metadata
- Message history
- Token counts
- Timestamps

## Configuration

Backend environment:
- GEMINI_API_KEY: Google Cloud API key
- CLERK_SECRET_KEY: Clerk secret key
- MAX_INPUT_TOKENS: 12000 (default)

Frontend environment:
- VITE_API_URL: Backend URL
- VITE_CLERK_PUBLISHABLE_KEY: Clerk public key
- VITE_DEFAULT_SYSTEM_PROMPT: Initial prompt

## Troubleshooting

Authentication issues:
- Verify Clerk keys
- Check Google OAuth is enabled
- Ensure frontend URL matches Clerk config

API errors:
- Check Gemini API key is valid
- Verify API is enabled in Google Cloud
- Check token limits

Connection issues:
- Verify backend is running on port 8000
- Check CORS settings in backend
- Ensure frontend URL is correct

## Limitations

- Local storage only
- No session cleanup
- Single server deployment
- Clerk free tier: 10,000 MAU limit

## License

MIT

