@echo off
rem 2026-12-29 03:00 once. ASCII ONLY.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
set CLAUDE_SEAT=5
"C:\Program Files\nodejs\node.exe" scripts\klm-0300\run.mjs >> docs\klm-0300.log 2>&1
