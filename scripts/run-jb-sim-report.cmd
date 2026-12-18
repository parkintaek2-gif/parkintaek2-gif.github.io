@echo off
chcp 65001 >nul
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
node --env-file=.env scripts\jb-sim-끝나면-보고한다.mjs >> "logs\jb-sim-report.log" 2>&1
