@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 24 or newer, then run this file again.
  pause
  exit /b 1
)
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)"
if errorlevel 1 (
  echo Node.js 24 or newer is required.
  pause
  exit /b 1
)
if not exist ".env" copy ".env.example" ".env" >nul
echo Start Nova Market. Local default: http://127.0.0.1:3000
echo Note: demo payment is local only. Close this window to stop the server.
node --env-file=.env server.mjs
pause
