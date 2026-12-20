@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-shards.mjs 202602 4 edaily:018 > logs\naver-slow-d.log 2>&1
