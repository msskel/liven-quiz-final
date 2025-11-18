#!/bin/bash

echo "Starting Liven Quiz Application"
echo "================================"

check_backend() {
    if [ ! -f "backend/.env" ]; then
        echo "Error: backend/.env not found"
        echo "Copy backend/.env.example to backend/.env and configure"
        return 1
    fi
    return 0
}

check_frontend() {
    if [ ! -f "frontend/.env" ]; then
        echo "Error: frontend/.env not found"
        echo "Copy frontend/.env.example to frontend/.env and configure"
        return 1
    fi
    return 0
}

start_backend() {
    echo "Starting backend..."
    cd backend
    source venv/bin/activate 2>/dev/null || {
        echo "Virtual environment not found"
        echo "Run: python -m venv venv && source venv/bin/activate && pip install -r requirements.txt"
        cd ..
        return 1
    }
    uvicorn app.main:app --reload --port 8000 &
    BACKEND_PID=$!
    cd ..
    echo "Backend started (PID: $BACKEND_PID)"
    return 0
}

start_frontend() {
    echo "Starting frontend..."
    cd frontend
    if [ ! -d "node_modules" ]; then
        echo "Dependencies not installed"
        echo "Run: npm install"
        cd ..
        return 1
    fi
    npm run dev &
    FRONTEND_PID=$!
    cd ..
    echo "Frontend started (PID: $FRONTEND_PID)"
    return 0
}

if check_backend && check_frontend; then
    start_backend
    sleep 2
    start_frontend
    
    echo ""
    echo "Application started!"
    echo "Backend:  http://localhost:8000"
    echo "Frontend: http://localhost:5173"
    echo ""
    echo "Press Ctrl+C to stop all services"
    
    wait
else
    echo ""
    echo "Setup incomplete. See SETUP.md for instructions"
    exit 1
fi

