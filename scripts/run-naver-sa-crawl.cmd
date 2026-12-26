@echo off
rem Daily Naver Search Advisor crawl requests (50 a day) for 100yearmap pages missing from the Naver index. Queue: docs/100y-naver-crawl-queue.txt
chcp 65001 >nul
set "CLAUDE_SEAT=5"
set "CDP_ROOT=http://[::1]:9222"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
if errorlevel 1 exit /b 9
echo == %date% %time% >> docs\naver-sa-crawl.log
rem 2026-12-21: one Chrome profile, two Naver ids - Search Advisor needs parkintaek, the blog uses klifemapai
node scripts\naver-as.mjs parkintaek >> docs\naver-sa-crawl.log 2>&1
rem 2026-12-23: the saved-account list opens only for a real mouse click, so use that when the first way fails
if errorlevel 1 node scripts\naver-login-os-click.mjs parkintaek https://searchadvisor.naver.com/console/board >> docs\naver-sa-crawl.log 2>&1
rem 2026-12-27: klifemap pages missing from the Naver index (2027 pages first, then the core pages). Queue: docs/klm-naver-crawl-queue.txt
node scripts\naver-sa-crawl.mjs https://klifemap.ai docs\klm-naver-crawl-queue.txt 50 >> docs\naver-sa-crawl.log 2>&1
node scripts\naver-sa-crawl.mjs https://100yearmap.com docs\100y-naver-crawl-queue.txt 50 >> docs\naver-sa-crawl.log 2>&1
exit /b %ERRORLEVEL%
