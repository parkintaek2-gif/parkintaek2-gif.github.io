@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-shards.mjs 202609 2 yna:001 newsis:003 news1:421 > logs\naver-slow-b.log 2>&1
