@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-shards.mjs 202609 4 yna:001 >> logs\naver-resume-wire09.log 2>&1
