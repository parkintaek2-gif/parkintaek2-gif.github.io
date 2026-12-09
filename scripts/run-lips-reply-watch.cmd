@echo off
rem  PC task SeoulMarkets-lips-reply-watch (every 5 min). ASCII ONLY, CRLF.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
"C:\Program Files\nodejs\node.exe" --env-file=.env "scripts\run-lips-reply-watch.mjs" >> "docs\lips-reply-watch-task.log" 2>&1
exit /b 0
