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
node scripts/start-local.mjs studio
if errorlevel 1 pause

