@echo off
title JLR Fleetlink - Start Backend API
echo.
echo ========================================
echo   JLR Fleetlink - Starting Backend
echo ========================================
echo.

cd /d "%~dp0backend"

if not exist "node_modules\" (
    echo Installing backend packages first...
    call npm install
)

if not exist ".env" (
    echo ERROR: backend\.env is missing!
    echo Copy backend\.env.example to backend\.env and add your Neon database URL.
    pause
    exit /b 1
)

echo.
echo Starting API on http://localhost:4000
echo.
echo KEEP THIS WINDOW OPEN while using the website!
echo Press Ctrl+C to stop.
echo.

npm run dev

pause
