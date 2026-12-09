@echo off
rem  PC task SeoulMarkets-jb-sheet-daily (daily 01:00). ASCII ONLY, CRLF.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" "scripts\run-jb-sheet-daily.mjs" >> "docs\jb-sheet-daily.log" 2>&1
exit /b 0
