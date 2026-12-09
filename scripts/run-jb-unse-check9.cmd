@echo off
rem  PC tasks SeoulMarkets-jb-unse-0010 / -0040 (once each, 2026-12-09). ASCII ONLY, CRLF.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" --env-file=.env "scripts\run-jb-unse-check9.mjs" >> "docs\jb-unse-check.log" 2>&1
exit /b 0
