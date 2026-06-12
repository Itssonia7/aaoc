#!/bin/bash

# Autonomous Academic Operations Center (AAOC) Dev Launcher

echo "============================================="
echo "   AAOC OPERATING SYSTEM - DEVELOPMENT"
echo "============================================="

# Function to clean up background processes on exit
cleanup() {
    echo -e "\n🛑 Stopping all services..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

trap cleanup INT TERM EXIT

# Start backend
echo "🚀 Launching FastAPI backend on http://127.0.0.1:8000..."
cd backend
if [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "⚠️ Warning: venv not found in backend/. Running with system Python."
fi
uvicorn app.main:app --port 8000 --reload &
BACKEND_PID=$!
cd ..

# Wait briefly for backend port
sleep 1

# Start frontend
echo "🚀 Launching Next.js frontend on http://localhost:3000..."
cd frontend
npm run dev -- --port 3000 &
FRONTEND_PID=$!
cd ..

echo "============================================="
echo "   AAOC IS OPERATIONAL!"
echo "   - Operations Portal: http://localhost:3000"
echo "   - FastAPI Swagger Docs: http://127.0.0.1:8000/docs"
echo "============================================="
echo "Press [Ctrl+C] to shutdown all services."

# Keep script alive
wait
