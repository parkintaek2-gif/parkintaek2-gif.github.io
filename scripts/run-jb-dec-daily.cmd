@echo off
rem daily 03:10 until 2026-12-28 - measure December jbnews articles and mail only if something fails. ASCII ONLY.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" "scripts\run-jb-dec-daily.mjs" >> "docs\jb-dec-daily-cmd.log" 2>&1
exit /b 0
