#!/bin/sh
# 2026-12-12 — 메모리 부족으로 멈춘 중부매일 측정을 «한 줄기»로 차례로 이어 돌린다 (사장님 「알아서 하라니까」)
#  ⚠ 08:18 첫 판은 살아 남은 옛 측정 둘과 겹쳐 세 줄기가 되어 네이버 403 이 났다 — 다 끄고 이 판으로 다시 띄웠다.
#  한 달 측정이 «다섯 건 연속 403» 으로 멈추면 20분 쉬고 같은 달을 다시(최대 6번). 이미 잰 것은 건너뛴다.
#  ① 자체기사 8~12월 → 1월 다시 (「2. 자체기사 검사 끝」은 맨 끝에 적는다 — 못 잰 것 다시 재기가 그 뒤 혼자 돈다)
#  ② 보도자료 측정 — 목록을 다 잴 때까지 되풀이
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/jb-20261211-지시.log
echo "[$(date)] 이어서 다시 시작 (한 줄기 · 403 이면 20분 쉼)" >> $L
sleep 1200
run_month() {
  m=$1; extra=$2; out=$3
  for k in 1 2 3 4 5 6; do
    node scripts/중부매일-유사도-확인한다.mjs --월 $m $extra > $out 2>&1
    if grep -q "다섯 건 연속" $out; then echo "[$(date)] $m월 $k번째 · 403 으로 멈춤 — 20분 쉰다" >> $L; sleep 1200; else break; fi
  done
}
for m in 08 09 10 11 12; do
  run_month $m "" docs/jb-유사도-$m.log
  echo "[$(date)] $m월 · $(tail -1 docs/jb-유사도-$m.log)" >> $L
done
run_month 01 --다시 docs/jb-유사도-01-다시.log
echo "[$(date)] 01월 다시 · $(tail -1 docs/jb-유사도-01-다시.log)" >> $L
while :; do
  node scripts/중부매일-유사도-확인한다.mjs --보도자료 > docs/jb-유사도-보도자료-이번.log 2>&1
  cat docs/jb-유사도-보도자료-이번.log >> docs/jb-유사도-보도자료.log
  if grep "이번에 " docs/jb-유사도-보도자료-이번.log | tail -1 | grep -q "이번에 0$"; then break; fi
  if grep -q "다섯 건 연속" docs/jb-유사도-보도자료-이번.log; then sleep 1200; else sleep 120; fi
done
echo "[$(date)] 3. 보도자료 측정 끝 · $(tail -1 docs/jb-유사도-보도자료.log)" >> $L
echo "[$(date)] 2. 자체기사 검사 끝" >> $L   # 못 잰 것 다시 재기는 보도자료 측정까지 끝난 뒤 한 줄기로 돈다
