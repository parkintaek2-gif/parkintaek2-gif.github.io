@echo off
rem Daily collection of data that cannot be fetched again later (trade revisions, India credit rating, ADX board).
rem Added 2026-12-14: these were only run by hand, and 16 days (11-29 to 12-13) were lost for good.
rem KEEP THIS FILE ASCII-ONLY AND CRLF. Korean arguments live in no-backfill-daily.mjs.
chcp 65001 >nul
set "CLAUDE_SEAT=5"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
if errorlevel 1 exit /b 9
if not exist logs md logs
node scripts\no-backfill-daily.mjs >> logs\no-backfill-daily.log 2>&1
exit /b %ERRORLEVEL%
