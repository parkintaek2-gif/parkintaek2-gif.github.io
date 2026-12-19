@echo off
chcp 65001 >nul
set "CLAUDE_SEAT=5"
set "CDP_ROOT=http://[::1]:9222"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\중부매일-유사도-확인한다.mjs --번호파일 docs\자국\중부매일-유사도-2026\측정빠짐-20261219-번호.txt > logs\jb-sim-missing.log 2>&1
