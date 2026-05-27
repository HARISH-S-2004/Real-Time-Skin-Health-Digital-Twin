@echo off
echo ========================================
echo  Skin Health Digital Twin - Mobile + Backend
echo ========================================
echo.

REM --- CONFIGURATION ---
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4" ^| findstr "10."') do set MACHINE_IP=%%a
if "%MACHINE_IP%"=="" (
    for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4"') do set MACHINE_IP=%%a
)
set MACHINE_IP=%MACHINE_IP: =%

REM --- BACKEND SECTION ---
echo [INFO] Starting Backend Server...

if not exist "backend" (
    echo [ERROR] Backend directory not found!
    pause
    exit /b 1
)

cd backend

IF NOT EXIST "venv" (
    echo [WARNING] Backend virtual environment not found.
    echo [INFO] It seems you haven't run setup-manual.bat yet.
    echo [INFO] Attempting to create venv and install dependencies...
    
    python -m venv venv
    call venv\Scripts\activate.bat
    pip install -r requirements.txt
    pip install gradio-client
)

REM Start Backend in new window
echo Starting FastAPI server in a new window...
start "Skin Health Backend" cmd /k "cd /d %CD% && venv\Scripts\activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

echo [OK] Backend server launched (http://localhost:8000)
echo [IP] Network IP: %MACHINE_IP%
cd ..
echo.

REM --- MOBILE SECTION ---
echo [INFO] Preparing Mobile App...

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)

REM Navigate to mobile directory
if exist "mobile_new" (
    echo [INFO] Found mobile_new directory
    cd mobile_new
) else (
    if exist "mobile" (
        echo [INFO] Found mobile directory
        cd mobile
    ) else (
        echo [ERROR] Mobile directory not found!
        echo Please make sure you are in the project root.
        pause
        exit /b 1
    )
)

REM Check dependencies
if not exist "node_modules" (
    echo [INFO] Installing mobile dependencies...
    call npm install --legacy-peer-deps
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install dependencies
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed
)

echo.
echo ========================================
echo  Starting Mobile App (Expo)
echo ========================================
echo.
echo Scan the QR code with Expo Go app on your phone.
echo Press 'a' for Android emulator, 'i' for iOS simulator, 'w' for web.
echo.

call npm start

pause
