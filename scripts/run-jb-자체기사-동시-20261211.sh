#!/bin/sh
# 사장님 2026-12-11 「그래. 동시에 해」 — 보도자료 측정과 함께 2~12월 자체기사 검사(80%/50%)를 돌린다. 끝나면 1월을 다시 잰다.
L=docs/jb-20261211-지시.log
echo "[$(date)] 2. 자체기사 검사 시작 (보도자료 측정과 동시)" >> $L
for m in 02 03 04 05 06 07 08 09 10 11 12; do
  node scripts/중부매일-유사도-확인한다.mjs --월 $m > docs/jb-유사도-$m.log 2>&1
  echo "[$(date)] $m월 · $(tail -1 docs/jb-유사도-$m.log)" >> $L
done
node scripts/중부매일-유사도-확인한다.mjs --월 01 --다시 > docs/jb-유사도-01-다시.log 2>&1
echo "[$(date)] 01월 다시 · $(tail -1 docs/jb-유사도-01-다시.log)" >> $L
echo "[$(date)] 2. 자체기사 검사 끝" >> $L
