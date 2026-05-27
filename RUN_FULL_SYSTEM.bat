@echo off
setlocal
echo ========================================
echo  Skin Health Digital Twin - Complete System
echo ========================================
echo.

REM --- CONFIGURATION ---
set BACKEND_PORT=8000
set WEB_PORT=3000

REM Detect IP
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4" ^| findstr "10."') do set MACHINE_IP=%%a
if "%MACHINE_IP%"=="" (
    for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4"') do set MACHINE_IP=%%a
)
set MACHINE_IP=%MACHINE_IP: =%

REM --- BACKEND ---
echo [1/3] Starting Backend Server...
cd backend
if not exist "venv" (
    echo [INFO] Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate.bat
echo [INFO] Updating dependencies...
pip install -r requirements.txt >nul 2>&1
pip install gradio-client >nul 2>&1

start "Backend Server (FastAPI)" cmd /k "venv\Scripts\activate && uvicorn app.main:app --reload --host 0.0.0.0 --port %BACKEND_PORT%"
cd ..

REM --- WEB APP ---
echo [2/3] Starting Web Application...
start "Web App (HTTP Server)" cmd /k "cd web && python -m http.server %WEB_PORT%"

REM --- MOBILE APP ---
echo [3/3] Starting Mobile App (Expo)...
if exist "mobile_new" (
    cd mobile_new
) else if exist "mobile" (
    cd mobile
)

if not exist "node_modules" (
    echo [INFO] Installing mobile modules...
    call npm install --legacy-peer-deps
)

echo.
echo ========================================
echo  System is Launching!
echo ========================================
echo Web: http://localhost:%WEB_PORT%
echo API: http://localhost:%BACKEND_PORT% (Network IP: %MACHINE_IP%)
echo Docs: http://localhost:%BACKEND_PORT%/docs
echo.
echo Launching Mobile App...
call npm start

pause
