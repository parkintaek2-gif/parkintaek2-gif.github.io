@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
set "CP30_ONLY=asiae,edaily,heraldbiz,mbc,mt,sbs"
node scripts\naver-cp30-run.mjs 202602 6 > logs\naver-slow-a.log 2>&1
set "CP30_ONLY="
node scripts\naver-cp30-shards.mjs 202605 2 yna:001 newsis:003 news1:421 >> logs\naver-slow-a.log 2>&1
