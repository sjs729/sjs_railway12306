@echo off
title Railway12306 - Node.js Server
cd /d "%~dp0"

echo ============================================================
echo   Railway 12306 Project - Node.js + Express Server
echo ============================================================
echo.

REM ---------- Locate Node ----------
set "NODE=%~dp0backend\node\node.exe"

if exist "%NODE%" goto :have_node

for /f "delims=" %%P in ('where node 2^>nul') do (
    if not defined NODE_FALLBACK set "NODE_FALLBACK=%%P"
)
if defined NODE_FALLBACK set "NODE=%NODE_FALLBACK%"

:have_node
if not exist "%NODE%" (
    echo [ERROR] Node.js not found.
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo Using Node: %NODE%
echo.

echo Starting server on http://127.0.0.1:8009 ...
echo.
echo   Web    : http://127.0.0.1:8009/index.html
echo   API    : http://127.0.0.1:8009/api/health
echo   Admin  : http://127.0.0.1:8009/admin.html
echo   AI     : http://127.0.0.1:8009/assistant.html
echo.
echo Press Ctrl+C to stop.
echo ------------------------------------------------------------
echo.

start "" http://127.0.0.1:8009/index.html

"%NODE%" backend\app.js

pause
