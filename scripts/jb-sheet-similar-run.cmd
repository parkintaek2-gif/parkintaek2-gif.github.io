@echo off
cd /d C:\Users\User\Documents\GitHub\embed-tool
node measure-day.mjs >> measure-day.log 2>&1
cd /d C:\Users\User\Documents\GitHub\dataeconomics
set CDP_ROOT=http://[::1]:9222
set CLAUDE_SEAT=5
node scripts\jb-sheet-similar.mjs --write >> scripts\jb-sheet-similar-run.log 2>&1
