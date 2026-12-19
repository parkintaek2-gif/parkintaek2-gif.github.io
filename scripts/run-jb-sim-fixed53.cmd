@echo off
chcp 65001 >nul
set "JB_OUT=다시잰것-고친53-20261219.json"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\중부매일-유사도-확인한다.mjs --새로 --번호파일 docs\자국\중부매일-유사도-2026\고친53-번호.txt > logs\jb-sim-fixed53.log 2>&1
