@echo off
cd /d "%~dp0"
echo === Cap nhat mac-kiem-luu-van.web.app (Hosting + Firestore Rules + RTDB Rules) ===
call npx --yes firebase-tools login
call npx --yes firebase-tools deploy --only hosting,firestore:rules,database
pause
