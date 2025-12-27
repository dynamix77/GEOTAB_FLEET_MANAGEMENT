@echo off
title Fox Fuel Fleet Manager
color 0A
cls

echo.
echo  ========================================
echo     FOX FUEL FLEET MANAGEMENT SYSTEM
echo  ========================================
echo.
echo  Starting all services...
echo  This will take about 30 seconds.
echo.
echo  Please wait...
echo.

cd /d "C:\FoxFuel\GEOTAB_FLEET_MANAGEMENT"

REM Start Backend
echo  [1/3] Starting Backend API...
cd fox-fuel-app\backend
start /min cmd /c "title Backend API && npm start"
timeout /t 8 /nobreak > nul

REM Start Web Dashboard
echo  [2/3] Starting Web Dashboard...
cd ..\web
start /min cmd /c "title Web Dashboard && npm run dev"
timeout /t 5 /nobreak > nul

REM Start ML Service (optional)
echo  [3/3] Starting ML Service (optional)...
cd ..\ml-service
start /min cmd /c "title ML Service && python app.py" 2>nul
timeout /t 3 /nobreak > nul

cd /d "C:\FoxFuel\GEOTAB_FLEET_MANAGEMENT"

echo.
echo  ========================================
echo     ALL SERVICES STARTED!
echo  ========================================
echo.
echo  Opening your browser...
timeout /t 2 /nobreak > nul
start http://localhost:5173

echo.
echo  Your dashboard is at: http://localhost:5173
echo.
echo  Keep this window open while using Fox Fuel.
echo  Press any key to STOP all services and exit.
echo.
pause > nul

REM Stop all services
echo.
echo  Stopping services...
taskkill /f /fi "WINDOWTITLE eq Backend API*" > nul 2>&1
taskkill /f /fi "WINDOWTITLE eq Web Dashboard*" > nul 2>&1
taskkill /f /fi "WINDOWTITLE eq ML Service*" > nul 2>&1
echo  Done!
