@echo off
title JLR Fleetlink - Start Website
echo.
echo ========================================
echo   JLR Fleetlink - Starting Website
echo ========================================
echo.

cd /d "%~dp0frontend"

if not exist "node_modules\" (
    echo Installing frontend packages first...
    call npm install
)

echo.
echo Starting website on http://localhost:3000
echo.
echo KEEP THIS WINDOW OPEN while using the website!
echo Press Ctrl+C to stop.
echo.
echo Open your browser and go to:  http://localhost:3000
echo.

npm run dev

pause
