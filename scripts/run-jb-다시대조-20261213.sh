#!/bin/sh
# 2026-12-13 — 다시 써서 저장한 자체기사 전부와, 12-12 밤 이후 저장한 보도자료를 «지금 CMS 본문»으로 다시 재서 선행 기사 전부와 대조한다.
#  403 이면 20분 쉬고 이어서(이미 잰 것은 다시대조 파일에 남는다). 변수 이름은 영문으로만 쓴다(한글 변수는 sh 에서 돌지 않았다).
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/jb-다시대조.log
D=docs/자국/중부매일-전면데스킹-20261208
U=docs/자국/중부매일-유사도-2026
for G in 자체80 보도자료85; do
  node -e "const a=require('./$D/저장기록-$G.json');require('fs').writeFileSync('$U/다시대조-$G-번호.txt',[...new Set(a.filter(x=>x.된것).map(x=>String(x.번호)))].join('\n'))"
  for k in 1 2 3 4 5 6 7 8; do
    JB_OUT=다시대조-$G.json node scripts/중부매일-유사도-확인한다.mjs --번호파일 $U/다시대조-$G-번호.txt > docs/jb-다시대조-$G.log 2>&1
    echo "[$(date)] $G $k바퀴 · $(tail -1 docs/jb-다시대조-$G.log)" >> $L
    grep -q "다섯 건 연속" docs/jb-다시대조-$G.log && { sleep 1200; continue; }
    break
  done
done
echo "[$(date)] 다시대조 끝 20261213-2" >> $L
