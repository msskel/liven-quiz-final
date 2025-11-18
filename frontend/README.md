# Liven Quiz Frontend

React frontend with Liven Quiz Assistant interface.

## Setup

1. Install Node.js 18+
2. Install dependencies:
```bash
npm install
```

3. Configure environment:
```bash
cp .env.example .env
```

Edit `.env` and add:
- VITE_API_URL
- VITE_CLERK_PUBLISHABLE_KEY
- VITE_DEFAULT_SYSTEM_PROMPT

## Run

Development:
```bash
npm run dev
```

Production build:
```bash
npm run build
npm run preview
```

## Features

- Gmail authentication via Clerk
- Real-time streaming responses
- Session history sidebar
- Liven Quiz Assistant interface
- Message persistence

## Components

- ChatInterface: Main layout
- Sidebar: Session list and navigation
- MessageList: Chat messages display
- InputField: User input and send

