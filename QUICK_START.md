# Quick Start Guide

Get Liven Quiz running in 5 minutes.

## Prerequisites Check

```bash
python --version  # Need 3.11+
node --version    # Need 18+
```

## 1. Get API Keys

### Clerk (Authentication)
- Visit: https://clerk.com
- Create free account
- Create application
- Enable Google OAuth
- Copy: Publishable Key + Secret Key

### Google Cloud (Gemini)
- Visit: https://console.cloud.google.com
- Create project
- Enable "Generative Language API"
- Create API key
- Copy API key

## 2. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Edit `backend/.env`:
```
GEMINI_API_KEY=your_key_here
CLERK_SECRET_KEY=your_key_here
```

Start:
```bash
uvicorn app.main:app --reload --port 8000
```

## 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env`:
```
VITE_API_URL=http://localhost:8000
VITE_CLERK_PUBLISHABLE_KEY=your_key_here
```

Start:
```bash
npm run dev
```

## 4. Test

Open: http://localhost:5173
Sign in with Gmail
Start chatting

## Using Start Script

```bash
./start.sh
```

Starts both backend and frontend.

## Troubleshooting

**Port in use:**
```bash
lsof -i :8000  # Backend
lsof -i :5173  # Frontend
```

**Dependencies fail:**
```bash
pip install --upgrade pip
npm cache clean --force
```

**Auth not working:**
- Check Clerk keys
- Verify Google OAuth enabled
- Clear browser cache

## Next Steps

- Customize system prompt in frontend/.env
- Adjust token limits in backend/.env
- Review tech_spec.md for architecture
- Check SETUP.md for detailed guide

## File Structure

```
liven_quiz/
├── backend/        # FastAPI server
├── frontend/       # React application
├── README.md       # Overview
├── SETUP.md        # Detailed setup
└── tech_spec.md    # Technical spec
```

