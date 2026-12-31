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
node scripts/start-local.mjs game
if errorlevel 1 pause
