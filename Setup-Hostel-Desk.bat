@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install the current LTS version from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)
where pnpm >nul 2>nul
if errorlevel 1 (
  echo pnpm was not found. Install it with: corepack enable
  echo Then run this setup file again.
  pause
  exit /b 1
)
pnpm install --node-linker=hoisted
if errorlevel 1 (
  echo Dependency installation failed. Check your internet connection and retry.
  pause
  exit /b 1
)
echo Setup complete. Double-click Start-Hostel-Desk.bat to open the app.
pause
