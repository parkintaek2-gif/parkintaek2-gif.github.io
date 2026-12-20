#!/bin/sh
# 2026-12-20 - upload build then press deploy; if new commits make the upload stale, upload again (max 4 rounds).
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/deploy-20261220.log
echo "start $(date)" > $L
k=1
while [ $k -le 4 ]; do
  echo "== round $k $(date)" >> $L
  node scripts/올린다-지어진지면.mjs >> $L 2>&1 || { echo "upload failed" >> $L; k=$((k+1)); continue; }
  node scripts/될때까지-배포한다-서울마켓츠.mjs --최대 4 >> $L 2>&1
  up=$(grep -a '올렸다 — 지면/' $L | tail -1 | sed 's/.*지면\///' | cut -c1-9)
  live=$(curl -s https://seoulmarkets.com/deploy-stamp.txt | grep '^커밋=' | cut -d= -f2)
  echo "uploaded=$up live=$live" >> $L
  [ -n "$up" ] && [ "$up" = "$live" ] && { echo "DONE $(date)" >> $L; exit 0; }
  k=$((k+1))
done
echo "FAILED $(date)" >> $L
exit 1
