@echo off
chcp 65001 >nul
set "CP30_SET=extra54"
set "CP30_ONLY=yna,newsis,news1"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\naver-cp30-run.mjs 202605 3 > logs\naver-cp54-202605-wire.log 2>&1
