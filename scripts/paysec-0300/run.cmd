@echo off
rem 2026-12-30 03:00 once. ASCII ONLY.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
set CLAUDE_SEAT=5
"C:\Program Files\nodejs\node.exe" scripts\paysec-0300\run.mjs >> docs\paysec-0300.log 2>&1
