@echo off
if "%1"=="up" (
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload
) else if "%1"=="down" (
    echo Stopping uvicorn server...
    powershell -Command "Get-Process | Where-Object { $_.ProcessName -like '*uvicorn*' } | Stop-Process -Force"
) else (
    echo Unknown command: %1
)
