#!/bin/sh
# 사장님 2026-12-11 「왜 2번 타령? 5번 너와 1번만 있잖어」 — 5번이 직접 서울마켓츠 국내 원자료(전자공시)를 새로 받는다.
# 지분(majorstock·elestock)·메자닌(CB·BW·EB) 원자료가 2026-09-10~11 에 멈춰 있었다. 옛 파일은 날짜를 붙여 남기고 처음부터 다시 받는다.
L=docs/dart-새로받기-20261211.log
echo "[$(date)] 시작" >> $L
for f in archive/raw/dart-ownership/ownership.ndjson archive/raw/dart-issuance/mezzanine.ndjson; do
  [ -f "$f" ] && [ ! -f "$f.20260911" ] && mv "$f" "$f.20260911"
done
node scripts/collect-dart-ownership.mjs >> $L 2>&1; echo "[$(date)] 지분 끝 $?" >> $L
node scripts/collect-dart-mezzanine.mjs >> $L 2>&1; echo "[$(date)] 메자닌 끝 $?" >> $L
node scripts/build-seoulmarkets-ownership-ledger.mjs >> $L 2>&1; echo "[$(date)] 지분 상품 $?" >> $L
node scripts/build-seoulmarkets-mezzanine-book.mjs >> $L 2>&1; echo "[$(date)] 메자닌 상품 $?" >> $L
node scripts/build-korea-ownership-tape.mjs >> $L 2>&1; echo "[$(date)] 지분 표 $?" >> $L
node scripts/build-korea-mezzanine-tape.mjs >> $L 2>&1; echo "[$(date)] 메자닌 표 $?" >> $L
node scripts/check-자료가-낡았나.mjs >> $L 2>&1; echo "[$(date)] 끝" >> $L
