#!/bin/sh
# 사장님 2026-12-12 「각 월마다 측정은 모든 기사를 대상으로 끝내, 보도자료 포함해서 올해 기사 중 한 건도 자체기사가 아니면 안됨」
#  섹션 목록을 모든 섹션·12월까지 넓힌 뒤, 본문채우기가 끝나면 1~12월을 다시 돌려 «새로 들어온 기사·못 잰 것»을 잰다(이미 잰 것은 건너뛴다).
#  다섯 건 연속 403 으로 멈추면 20분 쉬고 같은 달을 다시(최대 6번).
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/jb-전체기사-월별마무리.log
echo "[$(date)] 대기 — 섹션 목록 받기와 본문채우기 끝을 기다린다" >> $L
until grep -q "끝" docs/jb-자체80-본문채우기.log 2>/dev/null; do sleep 300; done   # 섹션 목록 받기가 끝난 뒤에 띄운다
echo "[$(date)] 시작" >> $L
for m in 01 02 03 04 05 06 07 08 09 10 11 12; do
  for k in 1 2 3 4 5 6; do
    node scripts/중부매일-유사도-확인한다.mjs --월 $m --본문채우기 > docs/jb-유사도-$m-전체.log 2>&1
    if grep -q "다섯 건 연속" docs/jb-유사도-$m-전체.log; then echo "[$(date)] $m월 $k번째 403 — 20분 쉰다" >> $L; sleep 1200; else break; fi
  done
  echo "[$(date)] $m월 · $(head -1 docs/jb-유사도-$m-전체.log | sed 's/.*대상/대상/') · $(tail -1 docs/jb-유사도-$m-전체.log)" >> $L
done
echo "[$(date)] 끝" >> $L
