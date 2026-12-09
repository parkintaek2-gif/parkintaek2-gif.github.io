@echo off
rem  PC task SeoulMarkets-jb-excess-prep-am/pm (daily 08:25, 20:25, until 2026-12-22). ASCII ONLY, CRLF.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" "scripts\run-jb-excess-prep.mjs" >> "docs\jb-excess-prep.log" 2>&1
exit /b 0
