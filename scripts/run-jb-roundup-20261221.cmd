@echo off
rem  one-time: KBL + V-league round-up order after the account limit resets. ASCII ONLY, CRLF.
chcp 65001 >nul
set "CLAUDE_SEAT=5"
set "CDP_ROOT=http://[::1]:9222"
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
python "C:\Users\USER\.claude-u5\jobs\083e0448\tmp\order.py" > "docs\jb-roundup-20261221.log" 2>&1
exit /b 0
