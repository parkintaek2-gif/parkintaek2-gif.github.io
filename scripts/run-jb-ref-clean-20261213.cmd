@echo off
rem 2026-12-13 reference section cleanup. ASCII ONLY.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
set CDP_ROOT=http://[::1]:9222
set CLAUDE_SEAT=5
"C:\Program Files\nodejs\node.exe" "scripts\jb-ref-clean-20261213.mjs" >> "docs\jb-ref-clean-20261213.log" 2>&1
exit /b 0
