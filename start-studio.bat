@echo off
cd /d "%~dp0"
title Mac Kiem Studio 5.0
set "PORT=5280"
where node >nul 2>&1
if errorlevel 1 (
  echo Can cai Node.js de chay Studio.
  pause
  exit /b 1
)
start "" "http://127.0.0.1:5280/studio/"
node server.mjs
pause

