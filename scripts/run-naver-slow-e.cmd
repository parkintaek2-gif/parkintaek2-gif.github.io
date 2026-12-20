@echo off
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-shards.mjs 202602 2 asiae:277 mt:008 heraldbiz:016 sbs:055 > logs\naver-slow-e.log 2>&1
