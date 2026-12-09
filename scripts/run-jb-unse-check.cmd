@echo off
rem  PC task SeoulMarkets-jb-unse-check (once). ASCII ONLY, CRLF.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" --env-file=.env "scripts\run-jb-unse-check.mjs" >> "docs\jb-unse-check.log" 2>&1
exit /b 0
