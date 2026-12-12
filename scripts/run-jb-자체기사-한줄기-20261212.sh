#!/bin/sh
# 2026-12-12 10:05 — 겹쳐 돌던 자체기사 측정(옛 실행 둘·이어서·본문채우기)을 끄고 «한 줄기»로 다시 세운다.
#  사장님 「각각 측정할 건 측정하고, 자체기사화할 건 해」 「인사·부고·칼럼 … 측정 하지마」 「5개 섹션 중 라이프만 해」
#  5~12월: 새로 들어온 기사(라이프·12월)·못 잰 것·유사도 높은데 선행 본문이 없는 것을 잰다 → 1월: 새 기준으로 다시(--다시) + 선행 본문.
#  다섯 건 연속 403 이면 20분 쉬고 같은 달을 다시(최대 6번). 보도자료 측정은 옛 실행(run-jb-20261211-지시.sh)이 따로 돈다.
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/jb-자체기사-한줄기.log
run_month() {
  m=$1; shift
  for k in 1 2 3 4 5 6; do
    node scripts/중부매일-유사도-확인한다.mjs --월 $m --본문채우기 "$@" > docs/jb-유사도-$m-한줄기.log 2>&1
    if grep -q "다섯 건 연속" docs/jb-유사도-$m-한줄기.log; then echo "[$(date)] $m월 $k번째 403 — 20분 쉰다" >> $L; sleep 1200; else break; fi
  done
  echo "[$(date)] $m월 · $(head -1 docs/jb-유사도-$m-한줄기.log | sed 's/.*대상/대상/') · $(tail -1 docs/jb-유사도-$m-한줄기.log)" >> $L
}
echo "[$(date)] 시작" >> $L
for m in 05 06 07 08 09 10 11 12; do run_month $m; done
run_month 01 --다시
echo "[$(date)] 자체기사 한줄기 끝" >> $L
