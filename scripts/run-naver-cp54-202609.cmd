@echo off
chcp 65001 >nul
set "CP30_SET=extra54"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-run.mjs 202609 5 > logs\naver-cp54-202609.log 2>&1
