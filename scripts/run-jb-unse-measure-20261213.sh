#!/bin/sh
# 2026-12-13 — 오늘의 운세(S1N33) 11~12월 기사를 먼저 나간 다른 매체 기사와 대조한다(읽기만). 변수 이름은 영문으로만 쓴다.
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/jb-unse-measure.log
U=docs/자국/중부매일-유사도-2026
node -e "const fs=require('fs');const d='docs/자국/중부매일-섹션별-기사목록-2026/';const n=[];for(const m of ['11','12'])for(const x of JSON.parse(fs.readFileSync(d+'S1N33-'+m+'.json','utf8')).것)n.push(String(x[0]));fs.writeFileSync('$U/unse-numbers.txt',[...new Set(n)].join('\n'))"
for k in 1 2 3 4; do
  JB_OUT=운세.json node scripts/중부매일-유사도-확인한다.mjs --번호파일 $U/unse-numbers.txt > docs/jb-unse-measure-run.log 2>&1
  echo "[$(date)] $k · $(tail -1 docs/jb-unse-measure-run.log)" >> $L
  grep -q "다섯 건 연속" docs/jb-unse-measure-run.log && { sleep 1200; continue; }
  break
done
echo "[$(date)] unse measure done" >> $L
