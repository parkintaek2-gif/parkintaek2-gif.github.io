@echo off
rem  PC task KLD-JB-Monthly-Sim (monthly, day 1, 00:40). ASCII ONLY, CRLF.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" "scripts\run-jb-monthly-sim.mjs" >> "docs\jb-monthly-sim-run.log" 2>&1
exit /b 0
