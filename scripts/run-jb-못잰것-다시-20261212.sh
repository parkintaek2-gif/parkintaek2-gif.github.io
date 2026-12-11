#!/bin/sh
# 사장님 2026-12-12 「측정하지 못한 것 28건>>> 다시 측정?」 「잊지말고 꼭 해」
#  자체기사 월별 검사(2~12월 · 1월 다시)가 끝나면, 월마다 «측정하지 못한 것»만 골라 한 줄기로 다시 잰다.
#  네이버 검색 403 이 나면 10분 쉬고 다시 — 한 달에 최대 4바퀴. 끝나면 결과를 메일로 보낸다.
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
L=docs/jb-20261211-지시.log
R=docs/jb-못잰것-다시-20261212.log
echo "[$(date)] 대기 시작 — 자체기사 검사 끝을 기다린다" >> $R
until grep -q "2. 자체기사 검사 끝" $L; do sleep 300; done
echo "[$(date)] 자체기사 검사 끝 확인 — 다시 재기 시작" >> $R
for m in 01 02 03 04 05 06 07 08 09 10 11 12; do
  for k in 1 2 3 4; do
    node scripts/중부매일-유사도-확인한다.mjs --월 $m > docs/jb-유사도-$m-못잰것.log 2>&1
    END=$(tail -1 docs/jb-유사도-$m-못잰것.log)
    echo "[$(date)] $m월 $k바퀴 · $END" >> $R
    case "$END" in *"못 잰 것 0"*) break;; esac
    sleep 600
  done
done
M=docs/메일-자체기사-못잰것-다시-20261212.txt
{
  echo "사장님, 중부매일 자체기사 유사도 점검에서 «측정하지 못한 것»을 다시 측정한 결과입니다."
  echo "(사장님 2026-12-12 지시: 측정하지 못한 것 다시 측정)"
  echo ""
  for m in 01 02 03 04 05 06 07 08 09 10 11 12; do
    [ -f docs/jb-유사도-$m-못잰것.log ] && echo "- ${m}월: $(tail -1 docs/jb-유사도-$m-못잰것.log | sed 's/^끝 · //')"
  done
  echo ""
  echo "남은 것이 있으면 네이버 검색이 계속 접속을 막은 경우입니다. 다음 측정 때 다시 시도합니다."
} > $M
node scripts/send-mail.mjs --받는곳=parkintaek2@gmail.com --제목="[5번] 중부매일 자체기사 — 측정하지 못한 것 다시 측정 결과" --글=$M --보낸다 >> $R 2>&1
echo "[$(date)] 끝 · 메일 보냄" >> $R
