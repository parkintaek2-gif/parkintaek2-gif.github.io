@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-fill-sports.mjs 202609 10 > logs\naver-fill-09.log 2>&1
