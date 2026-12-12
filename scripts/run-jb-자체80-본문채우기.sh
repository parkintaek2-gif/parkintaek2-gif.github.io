#!/bin/sh
# 사장님 2026-12-12 「자체기사화 했지?」 — 유사도 높은 자체기사의 선행 보도 본문을 채운다(2~7월 먼저, 1월은 새 기준으로 다시 잰다)
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/jb-자체80-본문채우기.log
for m in 02 03 04 05 06 07 01; do
  node scripts/중부매일-유사도-확인한다.mjs --월 $m --본문채우기 > docs/jb-유사도-$m-본문채우기.log 2>&1
  echo "[$(date)] $m월 · $(head -1 docs/jb-유사도-$m-본문채우기.log | sed 's/.*대상/대상/') · $(tail -1 docs/jb-유사도-$m-본문채우기.log)" >> $L
done
echo "[$(date)] 끝" >> $L
