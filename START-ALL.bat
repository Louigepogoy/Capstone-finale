@echo off
echo Starting JLR Fleetlink (Backend + Website)...
echo.
start "JLR Backend" cmd /k "%~dp0START-BACKEND.bat"
timeout /t 3 /nobreak >nul
start "JLR Website" cmd /k "%~dp0START-WEBSITE.bat"
echo.
echo Two windows opened:
echo   1. Backend  (port 4000)
echo   2. Website  (port 3000)
echo.
echo Wait 10 seconds, then open in browser:  http://localhost:3000
echo.
pause
