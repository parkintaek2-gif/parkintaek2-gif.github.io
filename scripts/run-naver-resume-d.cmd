@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
set CP30_SET=extra54
set CP30_ONLY=kbs
node scripts\naver-cp30-run.mjs 202609 1 >> logs\naver-resume-09.log 2>&1
