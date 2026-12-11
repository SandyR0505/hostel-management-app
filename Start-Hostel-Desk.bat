@echo off
cd /d "%~dp0"
if not exist "node_modules\next\dist\bin\next" (
  echo App dependencies are missing. Run Setup-Hostel-Desk.bat first.
  pause
  exit /b 1
)
echo Starting Hostel Desk privately on this computer...
echo Open http://localhost:3000/login in your browser.
echo Keep this window open while using the app. Press Ctrl+C to stop it.
node node_modules\next\dist\bin\next dev --hostname 127.0.0.1 --port 3000
pause
