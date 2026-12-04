@echo off
cd /d "%~dp0"
echo Iniciando o Calendario Anjos...
if not exist ".next\BUILD_ID" call npm run build
start "" http://localhost:3456
call npx next start -p 3456
