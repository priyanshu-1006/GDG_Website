@echo off
echo ========================================
echo GDG Website Analysis PDF Generator
echo ========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python from https://python.org
    pause
    exit /b 1
)

echo Checking and installing required packages...
pip install -r requirements.txt

echo.
echo Generating PDF from analysis.md...
echo.

python generate_pdf.py

echo.
echo Process completed!
echo Check the generated PDF file in this directory.
echo.
pause
