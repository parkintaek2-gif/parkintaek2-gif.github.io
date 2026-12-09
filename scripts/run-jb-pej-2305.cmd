@echo off
rem  PC task SeoulMarkets-jb-pej-2305 (once, 2026-12-08 23:05). ASCII ONLY, CRLF.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" --env-file=.env "scripts\run-jb-pej-2305.mjs" >> "docs\jb-pej-2305.log" 2>&1
exit /b 0
