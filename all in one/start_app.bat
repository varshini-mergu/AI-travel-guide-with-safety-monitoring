@echo off
echo ===================================================
echo       AI TRAVEL GUIDE - SYSTEM STARTUP
echo ===================================================
echo.
echo [1/4] Stopping any existing processes...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM python.exe >nul 2>&1
echo Done.
echo.

echo [2/4] Checking python environment...
if not exist "AI-Travel-Guide\.venv" (
    echo Virtual environment not found. Creating one...
    python -m venv AI-Travel-Guide\.venv
)
echo Installing dependencies (if needed)...
"AI-Travel-Guide\.venv\Scripts\pip" install pandas scikit-learn >nul 2>&1
echo Done.
echo.

echo [3/4] Starting Backend (Port 5000)...
start "AI Travel Guide - BACKEND" /D "backend" cmd /k "npm start"
echo Backend started in a new window.
echo.

echo [4/4] Starting Frontend (Port 5173)...
start "AI Travel Guide - FRONTEND" /D "frontend" cmd /k "npm run dev"
echo Frontend started in a new window.
echo.

echo ===================================================
echo SYSTEM IS RUNNING!
echo Access the app at: http://localhost:5173
echo ===================================================
pause
