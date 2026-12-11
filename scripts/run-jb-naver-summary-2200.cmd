@echo off
rem  one-shot 2026-12-11 22:00. ASCII ONLY.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
set CDP_ROOT=http://[::1]:9222
set CLAUDE_SEAT=5
"C:\Program Files\nodejs\node.exe" "scripts\jb-naver-summary-check.mjs" >> "docs\jb-naver-summary-check.log" 2>&1
exit /b 0
