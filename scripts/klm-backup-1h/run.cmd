@echo off
rem 2026-12-30 03:00 once. ASCII ONLY.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
set CLAUDE_SEAT=5
"C:\Program Files\nodejs\node.exe" scripts\klm-backup-1h\run.mjs >> docs\klm-backup-1h.log 2>&1
