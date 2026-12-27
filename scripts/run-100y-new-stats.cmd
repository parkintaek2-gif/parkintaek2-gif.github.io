@echo off
rem Weekly check: newer KOSIS years for 100yearmap data. ASCII ONLY.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" --env-file=.env "scripts\check-100y-new-stats.mjs" > "docs\100y-new-stats.log" 2>&1
exit /b 0
