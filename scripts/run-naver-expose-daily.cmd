@echo off
rem Daily Naver exposure and click numbers (klifemap, 100yearmap). Results: docs/ (naver expose tsv). Log: docs/naver-expose-daily.log
chcp 65001 >nul
set "CLAUDE_SEAT=5"
set "CDP_ROOT=http://[::1]:9222"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
if errorlevel 1 exit /b 9
echo == %date% %time% >> docs\naver-expose-daily.log
node scripts\naver-as.mjs parkintaek >> docs\naver-expose-daily.log 2>&1
if errorlevel 1 node scripts\naver-login-os-click.mjs parkintaek https://searchadvisor.naver.com/console/board >> docs\naver-expose-daily.log 2>&1
rem 2026-12-29: the login page fills the saved account by itself; when both ways above fail, just press the button
if errorlevel 1 node scripts\naver-login-prefilled.mjs parkintaek https://searchadvisor.naver.com/console/board >> docs\naver-expose-daily.log 2>&1
node scripts\naver-expose-daily.mjs >> docs\naver-expose-daily.log 2>&1
rem 2026-12-29: rank and snippet of the pages edited on 12-28, every day
node scripts\naver-snippet-check.mjs >> docs\naver-expose-daily.log 2>&1
rem 2026-12-30: index state of the 100yearmap university pages and the first 100 klifemap pages, every day
node scripts\check-100y-university-index.mjs >> docs\naver-expose-daily.log 2>&1
rem 2026-12-30: index state of the 60 date-selection pages (highest click rate), every day
node scripts\check-taekil-index.mjs >> docs\naver-expose-daily.log 2>&1
exit /b %ERRORLEVEL%
