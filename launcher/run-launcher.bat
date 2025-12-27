@echo off
title Fox Fuel Manager - Starting...
cd /d "%~dp0"

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies... This only happens once.
    echo.
    call npm install
    echo.
)

REM Start the launcher
echo Starting Fox Fuel Manager...
call npm start
