@echo off
setlocal enabledelayedexpansion

title Digital Saathi - Starting App...
echo ========================================================
echo          DIGITAL SAATHI (डिजिटल साथी / ಡಿಜಿಟಲ್ ಸಾಥಿ)
echo      Multilingual Digital Literacy for Senior Citizens
echo ========================================================
echo.

:: 1. Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js was not found in your PATH!
    echo Please install Node.js from https://nodejs.org or restart your terminal.
    pause
    exit /b 1
)

:: 2. Setup Environment
echo [1/5] Checking environment files...
node scripts\setup.js
if %errorlevel% neq 0 (
    echo [ERROR] Setup script encountered an error.
    pause
    exit /b 1
)

:: 3. Check node_modules
if not exist node_modules (
    echo [2/5] Installing dependencies (first-time launch)...
    call npm.cmd install
    if %errorlevel% neq 0 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
) else (
    echo [2/5] Dependencies are present.
)

:: 4. Free Ports 5173 and 5000
echo [3/5] Checking and releasing ports 5173 and 5000...
node scripts\free-ports.js

:: 5. Start Servers in background
echo [4/5] Starting Digital Saathi servers...
start "Digital Saathi Dev Servers" cmd /k "title Digital Saathi Server Console && npm.cmd run dev"

:: 6. Wait for servers to be healthy
echo [5/5] Waiting for server and client to become ready...
set MAX_ATTEMPTS=30
set COUNT=0

:WAIT_LOOP
set /a COUNT+=1
timeout /t 1 /nobreak >nul

powershell -Command "$response = try { (Invoke-WebRequest -Uri 'http://localhost:5000/api/health' -UseBasicParsing -TimeoutSec 1).StatusCode } catch { 0 }; if ($response -eq 200) { exit 0 } else { exit 1 }" >nul 2>nul
if %errorlevel% equ 0 (
    echo.
    echo ========================================================
    echo   [SUCCESS] Digital Saathi is LIVE and running!
    echo   Server: http://localhost:5000/api/health [OK]
    echo   Client: http://localhost:5173 [OK]
    echo ========================================================
    echo.
    echo Opening Digital Saathi in your web browser...
    start http://localhost:5173
    echo.
    echo Keep the 'Digital Saathi Server Console' window open while using the app.
    echo You can close this window now.
    pause
    exit /b 0
)

if !COUNT! geq !MAX_ATTEMPTS! (
    echo.
    echo [WARNING] Servers took longer than expected to report ready.
    echo Opening http://localhost:5173 in browser anyway...
    start http://localhost:5173
    pause
    exit /b 0
)

echo Waiting for services to wake up... (!COUNT!/!MAX_ATTEMPTS!)
goto WAIT_LOOP
