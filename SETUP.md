# Setup Instructions

Step-by-step guide for Liven Quiz deployment.

## Step 1: Clerk Account

1. Visit https://clerk.com
2. Sign up for free account
3. Create new application
4. Navigate to "Configure" > "SSO Connections"
5. Enable "Google" OAuth provider
6. Copy "Publishable key" from dashboard
7. Copy "Secret key" from API Keys section

## Step 2: Google Cloud

1. Visit https://console.cloud.google.com
2. Create new project or select existing
3. Navigate to "APIs & Services"
4. Click "Enable APIs and Services"
5. Search "Generative Language API"
6. Click "Enable"
7. Navigate to "Credentials"
8. Click "Create Credentials" > "API Key"
9. Copy API key

## Step 3: Backend Installation

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

## Step 4: Backend Configuration

Create `backend/.env`:
```bash
GEMINI_API_KEY=your_gemini_api_key_here
CLERK_SECRET_KEY=sk_test_your_clerk_secret_key
SESSION_STORAGE_PATH=./storage/sessions
MAX_INPUT_TOKENS=12000
FRONTEND_URL=http://localhost:5173
```

## Step 5: Frontend Installation

```bash
cd frontend
npm install
```

## Step 6: Frontend Configuration

Create `frontend/.env`:
```bash
VITE_API_URL=http://localhost:8000
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_key
VITE_DEFAULT_SYSTEM_PROMPT=You are a helpful AI assistant.
```

## Step 7: Start Backend

```bash
cd backend
source venv/bin/activate
uvicorn app.main:app --reload --port 8000
```

Verify at: http://localhost:8000/health

## Step 8: Start Frontend

```bash
cd frontend
npm run dev
```

Open: http://localhost:5173

## Step 9: Test Application

1. Open http://localhost:5173
2. Click "Sign in with Google"
3. Authenticate with Gmail
4. Start conversation

## Verification Checklist

Backend:
- [ ] Python 3.11+ installed
- [ ] Virtual environment activated
- [ ] Dependencies installed
- [ ] .env file configured
- [ ] Backend running on port 8000
- [ ] /health endpoint responds

Frontend:
- [ ] Node.js 18+ installed
- [ ] Dependencies installed
- [ ] .env file configured
- [ ] Frontend running on port 5173
- [ ] Login page displays

Authentication:
- [ ] Clerk keys configured
- [ ] Google OAuth enabled in Clerk
- [ ] Sign in redirects to Clerk
- [ ] After auth, chat interface loads

Functionality:
- [ ] Can create new session
- [ ] Can send messages
- [ ] Responses stream in real-time
- [ ] Sessions appear in sidebar
- [ ] Can switch between sessions

## Common Issues

### Backend won't start
- Check Python version: `python --version`
- Verify virtual environment active
- Check port 8000 not in use: `lsof -i :8000`

### Frontend won't start
- Check Node version: `node --version`
- Clear node_modules: `rm -rf node_modules && npm install`
- Check port 5173 not in use

### Authentication fails
- Verify Clerk keys in .env
- Check Google OAuth enabled in Clerk dashboard
- Clear browser cookies and retry

### API calls fail
- Check backend is running
- Verify VITE_API_URL in frontend .env
- Check browser console for CORS errors
- Verify Clerk secret key in backend .env

### No streaming response
- Check Gemini API key is valid
- Verify API enabled in Google Cloud
- Check browser console for errors
- Verify token count under 12,000

## Environment Variables Reference

### Backend (.env)
```
GEMINI_API_KEY          Required  Google Cloud API key
CLERK_SECRET_KEY        Required  Clerk secret key
SESSION_STORAGE_PATH    Optional  Default: ./storage/sessions
MAX_INPUT_TOKENS        Optional  Default: 12000
FRONTEND_URL            Optional  Default: http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL                    Required  Backend URL
VITE_CLERK_PUBLISHABLE_KEY      Required  Clerk public key
VITE_DEFAULT_SYSTEM_PROMPT      Optional  Custom prompt
```

## Production Deployment

For production:
1. Change FRONTEND_URL in backend .env
2. Update VITE_API_URL in frontend .env
3. Build frontend: `npm run build`
4. Serve frontend build: `npm run preview`
5. Run backend with gunicorn or similar
6. Setup reverse proxy (nginx)
7. Enable HTTPS
8. Update Clerk authorized URLs

## Support

Issues or questions:
- Check tech_spec.md for architecture details
- Review backend/README.md for API docs
- Review frontend/README.md for component info

