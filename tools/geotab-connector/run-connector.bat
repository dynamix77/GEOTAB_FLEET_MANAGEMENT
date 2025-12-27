@echo off
REM Geotab Data Connector - Windows Batch File
REM Use this with Windows Task Scheduler for automated runs

REM Change to the script directory
cd /d %~dp0

REM Run the Node.js script
node geotab-connector.js

REM Keep window open on error (remove for scheduled tasks)
if %ERRORLEVEL% neq 0 (
    echo.
    echo Script exited with error code %ERRORLEVEL%
    pause
)
