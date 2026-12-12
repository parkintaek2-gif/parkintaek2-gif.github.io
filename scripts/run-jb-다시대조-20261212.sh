#!/bin/sh
# 사장님 2026-12-12 「비교 대상 기사=모든 선행기사?」 — 다시 써서 저장한 기사를 «지금 CMS 본문»으로 다시 재서 선행 기사 전부와 대조한다.
#  자체기사 한줄기가 끝난 뒤 돈다(네이버 검색 줄기를 늘리지 않으려고). 403 이면 20분 쉬고 이어서(이미 잰 것은 다시대조 파일에 남는다).
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/jb-다시대조.log
echo "[$(date)] 대기 — 자체기사 한줄기 끝을 기다린다" >> $L
until grep -q "자체기사 한줄기 끝" docs/jb-자체기사-한줄기.log 2>/dev/null; do sleep 300; done
node -e "const a=require('./docs/자국/중부매일-전면데스킹-20261208/저장기록-보도자료85.json');const v=Array.isArray(a)?a:Object.values(a);require('fs').writeFileSync('docs/자국/중부매일-유사도-2026/다시대조-보도자료85-번호.txt',[...new Set(v.map(x=>String(x.번호)))].join('\n'))"
for k in 1 2 3 4 5 6 7 8; do
  JB_OUT=다시대조-보도자료85.json node scripts/중부매일-유사도-확인한다.mjs --번호파일 docs/자국/중부매일-유사도-2026/다시대조-보도자료85-번호.txt > docs/jb-다시대조-보도자료85.log 2>&1
  echo "[$(date)] 보도자료85 $k바퀴 · $(tail -1 docs/jb-다시대조-보도자료85.log)" >> $L
  grep -q "다섯 건 연속" docs/jb-다시대조-보도자료85.log && { sleep 1200; continue; }
  break
done
echo "[$(date)] 다시대조 끝" >> $L
