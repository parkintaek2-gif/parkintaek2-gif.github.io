@echo off
rem  PC task SeoulMarkets-jb-feb-press (2026-12-10, 12-11 14:07). ASCII ONLY, CRLF.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" "scripts\run-jb-feb-press.mjs" >> "docs\jb-feb-press-task.log" 2>&1
exit /b 0
