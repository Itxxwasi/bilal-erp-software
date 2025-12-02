#!/bin/bash

echo "========================================"
echo "Starting ERP System"
echo "========================================"
echo ""

echo "[1/2] Starting Backend Server (Port 5000)..."
cd backend
npm start &
BACKEND_PID=$!
cd ..

sleep 3

echo "[2/2] Starting Frontend Server (Port 8080)..."
cd frontend
npm start &
FRONTEND_PID=$!
cd ..

echo ""
echo "========================================"
echo "Both servers are starting!"
echo "========================================"
echo ""
echo "Backend:  http://localhost:5000"
echo "Frontend: http://localhost:8080"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for user interrupt
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait

