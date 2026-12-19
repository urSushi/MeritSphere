@echo off
setlocal enabledelayedexpansion
title MeritSphere Full-Stack Application

:: Ensure working directory is MeritSphere
cd /d "%~dp0"
if exist "MeritSphere\package.json" (
    cd "MeritSphere"
)

echo ============================================================
echo         MeritSphere Full-Stack Application Launcher
echo ============================================================
echo.

:: Check Node.js installation
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js was not detected on your system.
    echo Please install Node.js from https://nodejs.org and try again.
    echo.
    pause
    exit /b 1
)

:: Check npm installation
where npm >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] npm was not detected on your system.
    echo Please ensure npm is installed and added to PATH.
    echo.
    pause
    exit /b 1
)

:: Verify dependencies and install if missing
if not exist "node_modules\" (
    echo [INFO] First time setup detected: Installing root dependencies...
    call npm install
)

if not exist "server\node_modules\" (
    echo [INFO] Installing server dependencies...
    call npm --prefix server install
)

if not exist "client\node_modules\" (
    echo [INFO] Installing client dependencies...
    call npm --prefix client install
)

echo.
echo ============================================================
echo  Services Starting:
echo   - Backend Server:   http://localhost:5000
echo   - Frontend Portal:  http://localhost:5173/MeritSphere_WT/
echo ============================================================
echo.
echo Opening MeritSphere in your browser shortly...
echo Press Ctrl + C in this window to stop both servers.
echo.

:: Automatically open browser once services spin up
start "" /b cmd /c "timeout /t 4 /nobreak >nul && start http://localhost:5173/MeritSphere_WT/"

:: Start fullstack concurrent dev servers
call npm run dev

if %ERRORLEVEL% neq 0 (
    echo.
    echo [NOTICE] Application terminated or encountered an error.
    pause
)
