@echo off
setlocal
title ETIMS 2027 Conference Launcher (NSIT Bihta)
cd /d "%~dp0\.."

echo =================================================================
echo   ETIMS 2027 Conference Website Launcher
echo   Netaji Subhas Institute of Technology (NSIT), Bihta, Patna
echo   Notice Reference: NSIT/DO/NOT/128/26
echo =================================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found in your system PATH.
    echo Please install Node.js from https://nodejs.org (version 16 or newer).
    echo After installing, double-click this file again.
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js detected.
echo Starting offline static server on http://localhost:3000 ...
echo.

node launcher\server.js

if %errorlevel% neq 0 (
    echo.
    echo [INFO] Server stopped.
    pause
)
