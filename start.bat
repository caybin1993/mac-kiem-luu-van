@echo off
cd /d "%~dp0"
title Mac Kiem Luu Van - 4.2 Local Test
echo Khoi dong ban thu nghiem 4.2 tai http://127.0.0.1:4271
where node >nul 2>&1
if errorlevel 1 (
  echo Can cai Node.js de chay game.
  pause
  exit /b 1
)
start "" http://127.0.0.1:4271
node server.mjs
pause
