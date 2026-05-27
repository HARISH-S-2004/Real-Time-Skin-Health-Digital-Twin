@echo off
echo ========================================
echo  Skin Health Digital Twin - Manual Setup
echo  (Without Docker)
echo ========================================
echo.

REM Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed
    echo Please install Python 3.9+ from: https://www.python.org/downloads/
    pause
    exit /b 1
)
echo [OK] Python is installed
echo.

REM Check MongoDB
echo [INFO] Checking MongoDB...
echo Please ensure MongoDB is running on localhost:27017
echo If not, download from: https://www.mongodb.com/try/download/community
echo.
pause
echo.

REM Setup Backend
echo ========================================
echo  Setting Up Backend
echo ========================================
echo.

cd backend

REM Check if venv exists
if not exist "venv" (
    echo [INFO] Creating virtual environment...
    python -m venv venv
    echo [OK] Virtual environment created
)

echo [INFO] Activating virtual environment...
call venv\Scripts\activate.bat

echo [INFO] Installing Python dependencies...
pip install -r requirements.txt
echo [INFO] Installing 3D reconstruction extensions...
pip install gradio-client

REM Create .env if doesn't exist
if not exist ".env" (
    echo [INFO] Creating .env file...
    copy .env.example .env
    echo [OK] Created .env file
    echo.
    echo IMPORTANT: Update backend\.env with your MongoDB URL if needed
    echo.
)

REM Create directories
if not exist "uploads" mkdir uploads
if not exist "models" mkdir models

echo.
echo ========================================
echo  Starting Backend Server
echo ========================================
echo.
echo The backend will start on http://localhost:8000
echo.
echo Starting FastAPI server...
start cmd /k "cd /d %CD% && venv\Scripts\activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

cd ..

REM Wait a bit for backend to start
timeout /t 5 /nobreak >nul

REM Seed data
echo.
echo [INFO] Seeding sample data...
timeout /t 5 /nobreak >nul

curl -X POST http://localhost:8000/api/products/seed 2>nul
curl -X POST http://localhost:8000/api/medicine/seed 2>nul
curl -X POST http://localhost:8000/api/specialists/seed 2>nul

echo.
echo ========================================
echo  Starting Web Server
echo ========================================
echo.
echo The web app will start on http://localhost:3000
echo.

cd web
start cmd /k "python -m http.server 3000"
cd ..

timeout /t 3 /nobreak >nul

echo.
echo ========================================
echo  Setup Complete!
echo ========================================
echo.
echo Your application is now running:
echo.
echo  Web Application:  http://localhost:3000
echo  API Backend:      http://localhost:8000
echo  API Docs:         http://localhost:8000/docs
echo.
echo Two command windows have opened:
echo  - Backend server (FastAPI)
echo  - Web server (Python HTTP)
echo.
echo IMPORTANT: Keep both windows open!
echo.
echo Opening web browser...
start http://localhost:3000
echo.
echo To stop: Close both command windows or press Ctrl+C in each
echo.
pause
