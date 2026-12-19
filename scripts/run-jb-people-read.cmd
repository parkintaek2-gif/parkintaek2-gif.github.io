@echo off
chcp 65001 >nul
set "CLAUDE_SEAT=5"
set "CDP_ROOT=http://[::1]:9222"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\jb-people-bundle-all-20261219.mjs --읽는다 > logs\jb-people-read.log 2>&1
echo READ-DONE >> logs\jb-people-read.log
