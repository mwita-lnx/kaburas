@echo off
REM BizWrapped AI Backend - Virtual Environment Setup Script (Windows)
REM This script creates a Python virtual environment and installs dependencies

echo.
echo 🚀 Setting up BizWrapped AI Backend Virtual Environment...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.8 or higher.
    pause
    exit /b 1
)

REM Display Python version
echo ✅ Found Python:
python --version

REM Create virtual environment
echo.
echo 📦 Creating virtual environment...
python -m venv venv

if errorlevel 1 (
    echo ❌ Failed to create virtual environment
    pause
    exit /b 1
)

echo ✅ Virtual environment created successfully

REM Activate virtual environment
echo.
echo 🔧 Activating virtual environment...
call venv\Scripts\activate.bat

REM Upgrade pip
echo.
echo ⬆️  Upgrading pip...
python -m pip install --upgrade pip

REM Install dependencies
echo.
echo 📥 Installing dependencies from requirements.txt...
pip install -r requirements.txt

if errorlevel 1 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo ✅ Setup complete!
echo.
echo 📝 Next steps:
echo    1. Activate the virtual environment:
echo       venv\Scripts\activate
echo.
echo    2. Set up your .env file with required variables:
echo       - MONGO_URI
echo       - JWT_SECRET_KEY
echo       - GEMINI_API_KEY
echo.
echo    3. Run the server:
echo       python app.py
echo.
echo    To deactivate the virtual environment later, run:
echo       deactivate
echo.
pause
