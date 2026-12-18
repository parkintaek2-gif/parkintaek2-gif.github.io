@echo off
chcp 65001 >nul
set "CLAUDE_SEAT=5"
set "CDP_ROOT=http://[::1]:9222"
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
node scripts\run-jb-sim-months.mjs %* >> "logs\jb-sim-%1.log" 2>&1
