@echo off
chcp 65001 >nul
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
node --env-file=.env scripts\jb-sim-report-when-done.mjs >> "logs\jb-sim-report.log" 2>&1
