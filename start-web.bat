@echo off
title Railway12306 - Web + API
cd /d "%~dp0"

echo ============================================================
echo   Railway 12306 Project - Local Server (Windows)
echo ============================================================
echo.

REM ---------- Locate Python ----------
REM 1) prefer the project venv, 2) fall back to system python on PATH
set "PY=%~dp0.venv-win\Scripts\python.exe"

if exist "%PY%" goto :have_python

for /f "delims=" %%P in ('where python 2^>nul') do (
    if not defined PY_FALLBACK set "PY_FALLBACK=%%P"
)
if defined PY_FALLBACK set "PY=%PY_FALLBACK%"

:have_python
if not exist "%PY%" (
    echo [ERROR] Python not found.
    echo Please install Python 3 and check "Add Python to PATH".
    pause
    exit /b 1
)

echo Using Python: %PY%
echo.

REM ---------- MySQL password ----------
set "DB_PASSWORD=123456"

REM ---------- Start API server ----------
echo [1/2] Starting API server on http://127.0.0.1:8000 ...
start "Railway12306 API" cmd /k ""%PY%" server\app.py"
timeout /t 3 >nul

REM ---------- Start static web server ----------
echo [2/2] Starting web server on http://127.0.0.1:8009 ...
start "Railway12306 Web" cmd /k ""%PY%" tools\serve.py"
timeout /t 2 >nul

echo.
echo ------------------------------------------------------------
echo  Web : http://127.0.0.1:8009/index.html
echo  API : http://127.0.0.1:8000/api/health
echo.
echo  Close the two opened windows to stop the servers.
echo ------------------------------------------------------------
echo.
start "" http://127.0.0.1:8009/index.html
pause
