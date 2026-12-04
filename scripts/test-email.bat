@echo off
setlocal
echo ========================================================
echo   Alumora - SMTP Email Test Launcher
echo ========================================================
set /p RECIPIENT="Enter recipient email address: "
if "%RECIPIENT%"=="" (
    echo Recipient address cannot be empty.
    pause
    exit /b 1
)
powershell.exe -ExecutionPolicy Bypass -File "%~dp0test-email.ps1" -To "%RECIPIENT%"
pause
