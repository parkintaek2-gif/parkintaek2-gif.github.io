@echo off
rem  PC task SeoulMarkets-jb-pej-count (once 2026-12-08 17:00). ASCII ONLY, CRLF.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" "scripts\run-jb-excess-prep.mjs" pej >> "docs\jb-excess-prep.log" 2>&1
exit /b 0
