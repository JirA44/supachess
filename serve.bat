@echo off
cd /d "%~dp0"
echo SupaChess sur http://localhost:8777 (coach IA Supa local sur :8778)
rem Demarre le coach en arriere-plan sans fenetre uniquement s'il est absent
netstat -ano | findstr ":8778 .*LISTENING" >nul 2>&1
if errorlevel 1 wscript //B //NoLogo "%~dp0start_coach_hidden.vbs"
python -m http.server 8777
