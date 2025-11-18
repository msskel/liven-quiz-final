# Technical Specification: Liven Quiz Chat Application

## Project Overview

Web-based chat application with ChatGPT-like interface powered by Gemini Pro 2.5, featuring session recording and Gmail authentication.

## Architecture

### Client-Server Model
- **Frontend**: React-based web application using assistant-ui library
- **Backend**: FastAPI (Python 3.11+)
- **Communication**: HTTP/REST + Server-Sent Events (SSE) for streaming
- **Data Storage**: Local JSON files for session traces

## Technology Stack

### Frontend
- **Framework**: React 18+ with TypeScript
- **UI Library**: assistant-ui (ChatGPT clone template)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS (included in assistant-ui)
- **Authentication**: Clerk SDK
- **HTTP Client**: Axios or Fetch API
- **State Management**: React Context API

### Backend
- **Framework**: FastAPI 0.104+
- **Python Version**: 3.11+
- **AI SDK**: google-generativeai
- **Async Runtime**: uvicorn with asyncio
- **CORS**: fastapi.middleware.cors
- **Session Storage**: JSON files in local filesystem
- **Authentication**: Clerk Backend SDK

### Dependencies

#### Backend (requirements.txt)
```
fastapi==0.104.1
uvicorn[standard]==0.24.0
google-generativeai==0.3.2
pydantic==2.5.0
python-dotenv==1.0.0
clerk-backend-api==0.1.0
aiofiles==23.2.1
```

#### Frontend (package.json)
```
@assistant-ui/react: ^0.5.0
@clerk/clerk-react: ^4.30.0
react: ^18.2.0
typescript: ^5.0.0
vite: ^5.0.0
```

## Core Components

### 1. Authentication System

**Provider**: Clerk (https://clerk.com)

**Rationale**: 
- Provides pre-configured OAuth apps for Google/Gmail
- No need to setup Google OAuth credentials
- Free tier supports up to 10,000 monthly active users
- Out-of-box React integration
- Backend JWT verification

**Implementation**:
- Frontend: Clerk React SDK wraps application
- Backend: Validates Clerk JWT tokens
- User session linked to Clerk user ID

### 2. Frontend Application

**Structure**:
```
src/
├── components/
│   ├── ChatInterface.tsx
│   ├── MessageList.tsx
│   ├── InputField.tsx
│   └── Sidebar.tsx
├── services/
│   ├── apiClient.ts
│   └── streamHandler.ts
├── context/
│   └── ChatContext.tsx
├── types/
│   └── index.ts
└── App.tsx
```

**Key Features**:
- ChatGPT-style interface (green theme #10a37f)
- Real-time message streaming display
- Session history sidebar
- Default prompt injection
- Responsive design

**Default Prompt**:
Configurable system prompt stored in frontend config:
```typescript
const DEFAULT_SYSTEM_PROMPT = `You are a helpful AI assistant...`;
```

### 3. Backend API

**Structure**:
```
app/
├── main.py
├── routers/
│   ├── chat.py
│   └── sessions.py
├── services/
│   ├── gemini_service.py
│   ├── session_service.py
│   └── auth_service.py
├── models/
│   └── schemas.py
├── config.py
└── storage/
    └── sessions/
```

**Endpoints**:

1. `POST /api/chat/stream`
   - Input: `{message: string, session_id: string, user_id: string}`
   - Output: SSE stream of message chunks
   - Token limit: 12,000 input tokens

2. `GET /api/sessions`
   - Returns list of user sessions

3. `GET /api/sessions/{session_id}`
   - Returns full session trace

4. `POST /api/sessions/new`
   - Creates new session
   - Returns session_id

### 4. Gemini Integration

**Model**: gemini-2.5-pro

**Configuration**:
```python
generation_config = {
    "temperature": 0.7,
    "top_p": 0.95,
    "top_k": 40,
    "max_output_tokens": 8192,
}

safety_settings = [
    {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
    {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
    {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
    {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE"},
]
```

**Input Token Limit**: 12,000 tokens per request
**Streaming**: Enabled via `generate_content_stream()`

**API Requirements**:
- Google Cloud API key with Generative AI API enabled
- Stored in `.env` file

### 5. Session Recording

**Storage Format**: JSON files
**Location**: `./storage/sessions/{user_id}/{session_id}.json`

**Schema**:
```json
{
  "session_id": "uuid",
  "user_id": "clerk_user_id",
  "created_at": "ISO8601",
  "updated_at": "ISO8601",
  "messages": [
    {
      "id": "uuid",
      "role": "user|assistant|system",
      "content": "string",
      "timestamp": "ISO8601",
      "tokens": {
        "input": 0,
        "output": 0
      }
    }
  ],
  "metadata": {
    "model": "gemini-2.5-pro",
    "total_tokens": 0
  }
}
```

**Features**:
- Atomic writes using temp files
- Automatic directory creation
- Session indexing per user
- No size limits (local storage)

## Data Flow

### Message Send Flow
1. User types message in frontend
2. Frontend validates Clerk authentication
3. POST request to `/api/chat/stream` with message + session_id
4. Backend validates Clerk JWT token
5. Backend loads session context from JSON file
6. Backend constructs prompt with system prompt + history + user message
7. Backend checks token count (limit: 12,000)
8. Backend calls Gemini API with streaming
9. Backend yields SSE chunks to frontend
10. Frontend renders chunks in real-time
11. Backend saves complete interaction to JSON file

### Authentication Flow
1. User opens application
2. Clerk redirects to sign-in page
3. User selects "Sign in with Google"
4. Clerk handles OAuth flow using their OAuth app
5. User redirected back with session token
6. Frontend stores Clerk session
7. All API calls include Authorization header
8. Backend validates token on each request

## Configuration

### Environment Variables

**Backend (.env)**:
```
GEMINI_API_KEY=your_api_key
CLERK_SECRET_KEY=your_clerk_secret
SESSION_STORAGE_PATH=./storage/sessions
MAX_INPUT_TOKENS=12000
FRONTEND_URL=http://localhost:5173
```

**Frontend (.env)**:
```
VITE_API_URL=http://localhost:8000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
```

## Project Structure

```
liven_quiz/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── routers/
│   │   ├── services/
│   │   ├── models/
│   │   └── storage/
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── context/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── .env.example
│   └── README.md
└── tech_spec.md
```

## Security Considerations

1. **Authentication**: All endpoints protected by Clerk JWT validation
2. **API Keys**: Stored in environment variables, never in code
3. **User Isolation**: Sessions stored in user-specific directories
4. **CORS**: Restricted to frontend URL only
5. **Input Validation**: Pydantic models for all inputs
6. **Token Limits**: Hard limit on input tokens to prevent abuse

## Performance Considerations

1. **Streaming**: SSE for real-time response delivery
2. **Async Operations**: FastAPI async endpoints for I/O operations
3. **File Operations**: aiofiles for non-blocking JSON writes
4. **Session Loading**: Only load session when needed, not on every request
5. **Token Counting**: Cache token counts to avoid recalculation

## Development Workflow

### Phase 1: Setup
1. Create project directories
2. Initialize backend with FastAPI
3. Initialize frontend with Vite + React
4. Setup Clerk account and configure project
5. Obtain Gemini API key

### Phase 2: Backend Core
1. Implement Gemini service with streaming
2. Implement session storage service
3. Create chat router with SSE endpoint
4. Add Clerk authentication middleware

### Phase 3: Frontend Core
1. Setup Clerk authentication wrapper
2. Implement assistant-ui ChatGPT clone interface
3. Create API client with streaming support
4. Implement message state management

### Phase 4: Integration
1. Connect frontend to backend API
2. Test streaming functionality
3. Implement session persistence
4. Add default prompt injection

### Phase 5: Testing & Polish
1. Test authentication flow
2. Verify session recording
3. Test token limits
4. Optimize UI/UX

## Limitations & Assumptions

1. **Local Storage**: Sessions stored locally, no database
2. **Single Server**: No horizontal scaling considerations
3. **No Session Cleanup**: Files accumulate indefinitely
4. **Authentication**: Requires Clerk free tier (10K MAU limit)
5. **API Costs**: Gemini API usage subject to Google Cloud billing
6. **Concurrent Users**: Limited by FastAPI/uvicorn single process

## Alternative: Authentication Solutions

If Clerk is not suitable, alternatives include:

1. **Auth0** (has development keys for social providers)
2. **Supabase Auth** (requires some setup but simpler)
3. **Descope** (similar to Clerk)
4. **Firebase Auth** (Google product, but needs project setup)

**Recommended**: Clerk for easiest Gmail integration without OAuth setup

## Questions for Clarification

1. Default system prompt content?
2. Session retention policy (how long to keep JSON files)?
3. Maximum number of messages in context window?
4. Error handling preferences (retry logic, fallbacks)?
5. UI customization requirements beyond ChatGPT clone?
6. Deployment target (local only, cloud, etc.)?
7. Token limit preference: 8,000 or 12,000?

## Success Criteria

1. User can authenticate with Gmail via Clerk
2. User can send messages and receive streaming responses
3. All sessions saved as JSON files with complete traces
4. Gemini Pro 2.5 model responds within acceptable latency
5. Application handles 12,000 token inputs
6. ChatGPT-like UI is responsive and functional
7. Default prompt is applied to all conversations

## Estimated Development Time

- Setup & Configuration: 2-3 hours
- Backend Development: 6-8 hours
- Frontend Development: 8-10 hours
- Integration & Testing: 4-6 hours
- **Total**: 20-27 hours

## Next Steps

1. Review and approve this specification
2. Create Clerk account and obtain API keys
3. Create Google Cloud project and obtain Gemini API key
4. Confirm default prompt content
5. Begin implementation following phased approach

