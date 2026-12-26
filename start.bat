@echo off
cd /d "%~dp0"
title Van Binh Van Dao - 3.9.3 Collision - Navigation
echo Khoi dong game phien ban 3.9.3 tai http://127.0.0.1:4271
where node >nul 2>&1
if errorlevel 1 (
  echo Can cai Node.js de chay game.
  pause
  exit /b 1
)
start "" http://127.0.0.1:4271
node server.mjs
pause
