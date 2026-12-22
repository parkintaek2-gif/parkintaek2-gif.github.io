@echo off
chcp 65001 >nul
set "CLAUDE_SEAT=5"
rem  2026-12-11 — [::1] 은 연결 거부·20초 무응답이 섞여 났다. 크롬은 127.0.0.1 에서 받는다
set "CDP_ROOT=http://127.0.0.1:9222"
set "MAIL_USER=admin@klifedesign.net"
rem  중부매일 계정 원고 도착 감시 — 사장님 2026-12-04 「너도 메일 받으면 실시간으로 알 수 있도록 조치해」
rem  PC 작업 「SeoulMarkets-중부매일-원고도착」 이 매일 08:00~24:00 5분마다 부른다.
cd /d "C:\Users\User\Documents\GitHub\dataeconomics"
node "scripts\watch-jbnews-원고도착.mjs" >> "docs\고정업무-마커\중부매일-원고도착-감시.log" 2>&1
rem  2026-12-22 the account stopped mailing its manuscript (text is only in its chats) - read the chats too
node "scripts\watch-jbnews-chat-manuscript.mjs" >> "docs\고정업무-마커\중부매일-원고도착-감시.log" 2>&1
rem  2026-12-18 사장님 「메일오면 알림받고, 알아서 기사 올리고, 미승인으로 올렸다고 메일만 보고」 — 원고가 오면 자동 등록을 띄운다(한 번에 한 건, 잠금)
set "CLAUDE_CONFIG_DIR=C:\Users\USER\.claude-u5"
start "" /b node "scripts\중부매일-원고-자동등록.mjs" >> "docs\고정업무-마커\중부매일-자동등록-실행.log" 2>&1
