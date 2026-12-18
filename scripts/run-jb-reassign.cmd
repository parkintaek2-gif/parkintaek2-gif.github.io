@echo off
rem JB reporter reassign (80 per month) - boss directive 2026-12-16, start Fri 2026-12-18 06:00
rem KEEP ASCII-ONLY AND CRLF. Resumes from docs record. Stops on docs STOP file.
chcp 65001 >nul
set "CLAUDE_SEAT=5"
set "JB_DIALOG_LOG=1"
set "CDP_ROOT=http://[::1]:9222"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
if errorlevel 1 exit /b 9
if not exist logs md logs
node scripts\jb-reassign-run-20261215.mjs >> logs\jb-reassign.log 2>&1
exit /b %ERRORLEVEL%
