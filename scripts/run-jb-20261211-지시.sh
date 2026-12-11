#!/bin/sh
# 사장님 2026-12-11 중부매일 지시 셋을 끊김 없이 이어 돌린다.
#  1. 재분류 — 2월 보도자료 남은 몫 + 기자 제출 목록 등 1,109건 남은 몫(12-11~12-22 배정분)을 한 번에
#  3. 보도자료 유사도 측정 — 2026년 승인된 보도자료(85% 이상 문장 비중) · 목록이 다 모일 때까지 되풀이
#  2. 자체기사 충족 검사 — 2~12월 (80% 이상 문장 비중) · 이어서 1월을 새 기준으로 다시 잰다
# 네이버 검색을 두 줄기로 동시에 부르지 않으려고 3 → 2 순서로 한 줄에 세운다. 재분류(CMS)는 따로 돈다.
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/jb-20261211-지시.log
export CDP_ROOT='http://[::1]:9222' CLAUDE_SEAT=5

재분류() {
  while tasklist //FI "IMAGENAME eq node.exe" //V 2>/dev/null | grep -q "분류변경"; do sleep 20; done
  echo "[$(date)] 1-가. 2월 보도자료 남은 몫" >> $L
  for d in 2026-12-10 2026-12-11; do
    JB_TARGET='docs/자국/중부매일-2월-보도자료-대상-20261209.json' JB_LOGTAG='2월' node scripts/중부매일-분류변경-한다.mjs --날 $d 2>&1 | grep -E "바꾼 것" | tail -1 >> $L
  done
  echo "[$(date)] 1-나. 재분류 대상 1,109건 남은 몫" >> $L
  for d in 2026-12-11 2026-12-12 2026-12-13 2026-12-14 2026-12-15 2026-12-16 2026-12-17 2026-12-18 2026-12-19 2026-12-20 2026-12-21 2026-12-22; do
    node scripts/중부매일-분류변경-한다.mjs --날 $d 2>&1 | grep -E "바꾼 것" | tail -1 >> $L
  done
  node scripts/중부매일-분류변경-한다.mjs --누계 2>&1 | tail -1 >> $L
  echo "[$(date)] 1. 재분류 끝" >> $L
}

유사도() {
  echo "[$(date)] 3. 보도자료 측정 시작" >> $L
  while :; do
    node scripts/중부매일-유사도-확인한다.mjs --보도자료 >> docs/jb-유사도-보도자료.log 2>&1
    if grep -q "^끝 · 2026년 보도자료" docs/jb-보도자료목록.log && grep "이번에 " docs/jb-유사도-보도자료.log | tail -1 | grep -q "이번에 0$"; then break; fi
    sleep 120
  done
  echo "[$(date)] 3. 보도자료 측정 끝 · $(tail -1 docs/jb-유사도-보도자료.log)" >> $L
  echo "[$(date)] 2. 자체기사 검사 시작" >> $L
  for m in 02 03 04 05 06 07 08 09 10 11 12; do
    node scripts/중부매일-유사도-확인한다.mjs --월 $m > docs/jb-유사도-$m.log 2>&1
    echo "[$(date)] $m월 · $(tail -1 docs/jb-유사도-$m.log)" >> $L
  done
  node scripts/중부매일-유사도-확인한다.mjs --월 01 --다시 > docs/jb-유사도-01-다시.log 2>&1
  echo "[$(date)] 01월 다시 · $(tail -1 docs/jb-유사도-01-다시.log)" >> $L
  echo "[$(date)] 2. 자체기사 검사 끝" >> $L
}

재분류 &
유사도
wait
echo "[$(date)] 전부 끝" >> $L
