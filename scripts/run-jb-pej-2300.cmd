@echo off
rem  PC task SeoulMarkets-jb-pej-2300 (once, 2026-12-08 23:00). Count only. ASCII ONLY, CRLF.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" --env-file=.env "scripts\run-jb-pej-2300.mjs" >> "docs\jb-pej-2300.log" 2>&1
exit /b 0
