@echo off
rem daily 02:40 - fix literal HTML entities in recent jbnews titles. ASCII ONLY.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
set CDP_ROOT=http://[::1]:9222
set CLAUDE_SEAT=5
for %%F in (scripts\*HTML*.mjs) do "C:\Program Files\nodejs\node.exe" "%%F" >> "docs\jb-title-entity-daily.log" 2>&1
exit /b 0
