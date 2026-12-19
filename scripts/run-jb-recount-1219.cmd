@echo off
chcp 65001 >nul
set "CLAUDE_SEAT=5"
set "CDP_ROOT=http://[::1]:9222"
cd /d C:\Users\User\Documents\GitHub\dataeconomics
node scripts\jb-recount-year.mjs docs\자국\jb-recount-2026-20261219.json 2026 1 12 곽승원 김미나 김성식 김영이 김정기 김종원 나경화 박상철 박은지 박인택 배시혜 서경석 서성원 서인석 송문용 신동빈 신서희 양정아 윤영한 이병인 이보환 이신규 이잎새 이장희 이지효 이희득 정구철 정우재 정우택 정채린 조재권 조혁연 천성남 황인제 송창희 > logs\jb-recount-1219.log 2>&1
