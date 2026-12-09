@echo off
rem  PC task SeoulMarkets-cdp-v6-forward (every 5 min). ASCII ONLY, CRLF. Exits at once if the address is already in use.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" "scripts\cdp-v6-forward.mjs" >> "docs\cdp-v6-forward.log" 2>&1
exit /b 0
