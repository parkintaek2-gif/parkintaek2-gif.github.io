#!/bin/sh
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/배포-20261212-1번16편.log
echo "시작 $(date)" > $L
node scripts/올린다-지어진지면.mjs >> $L 2>&1 || { echo "올리기 실패" >> $L; exit 1; }
node scripts/될때까지-배포한다-서울마켓츠.mjs --최대 8 >> $L 2>&1
echo "끝 $(date)" >> $L
