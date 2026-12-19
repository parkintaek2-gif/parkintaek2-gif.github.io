@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-run.mjs 202602 3 > logs\naver-cp30-202602.log 2>&1
node scripts\naver-cp30-run.mjs 202611 4 > logs\naver-cp30-202611.log 2>&1
