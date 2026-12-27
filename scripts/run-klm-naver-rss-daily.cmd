@echo off
rem Daily: how many RSS pages of klifemap are in the Naver index. Log: docs/klm-naver-rss-daily.log
chcp 65001 >nul
cd /d C:\Users\User\Documents\GitHub\dataeconomics
if errorlevel 1 exit /b 9
node scripts\klm-naver-rss-daily.mjs >> docs\klm-naver-rss-daily.log 2>&1
exit /b %ERRORLEVEL%
