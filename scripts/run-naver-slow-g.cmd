@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-shards.mjs 202609 1 yna:001 newsis:003 news1:421 > logs\naver-slow-g.log 2>&1
node scripts\naver-cp30-shards.mjs 202605 1 yna:001 newsis:003 news1:421 >> logs\naver-slow-g.log 2>&1
