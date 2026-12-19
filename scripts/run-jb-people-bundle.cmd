@echo off
chcp 65001 >nul
set "CLAUDE_SEAT=5"
set "CDP_ROOT=http://[::1]:9222"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\jb-people-bundle-run-20261219.mjs >> logs\jb-people-bundle.log 2>&1
