@echo off
chcp 65001 >nul
title Railway12306 - Web + API
cd /d "%~dp0"

echo ============================================================
echo   Railway 12306 Project - Local Server (Windows)
echo ============================================================
echo.

REM ---------- 找 Python ----------
set "PY=%~dp0.venv-win\Scripts\python.exe"

if not exist "%PY%" (
    if exist "%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe" (
        set "PY=%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe"
    )
)

if not exist "%PY%" (
    for /f "delims=" %%P in ('where python 2^>nul') do (
        if not defined FOUND set "PY=%%P" & set "FOUND=1"
    )
)

if not exist "%PY%" (
    echo [ERROR] Python not found.
    echo Please install Python 3 and check "Add Python to PATH".
    pause
    exit /b 1
)

echo Using Python: %PY%
echo.

REM ---------- 数据库密码 ----------
REM 本机 MySQL 5/8 的 root 密码，按自己环境修改
set "DB_PASSWORD=123456"

REM ---------- 启动接口服务（新窗口） ----------
echo [1/2] Starting API server on http://127.0.0.1:8000 ...
start "Railway12306 API" cmd /k ""%PY%" server\app.py"
timeout /t 3 >nul

REM ---------- 启动静态页面服务（新窗口） ----------
echo [2/2] Starting web server on http://127.0.0.1:8123 ...
start "Railway12306 Web" cmd /k ""%PY%" tools\serve.py"
timeout /t 2 >nul

echo.
echo ------------------------------------------------------------
echo  Web : http://127.0.0.1:8123/index.html
echo  API : http://127.0.0.1:8000/api/health
echo.
echo  Close the two opened windows to stop the servers.
echo ------------------------------------------------------------
echo.
start "" http://127.0.0.1:8123/index.html
pause
