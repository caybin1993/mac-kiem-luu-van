@echo off
cd /d "%~dp0"
title Mac Kiem Luu Van 5 - Local development
set "PORT=5280"
where node >nul 2>&1
if errorlevel 1 (
  echo Can cai Node.js de chay game.
  pause
  exit /b 1
)
echo Khoi dong tai http://127.0.0.1:5280/?admin=1
start "" "http://127.0.0.1:5280/?admin=1"
node server.mjs
pause
