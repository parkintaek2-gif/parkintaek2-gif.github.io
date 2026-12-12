#!/bin/sh
# 2026-12-12 — 제목에 글자 그대로 남은 「&hellip;」를 「…」로 고친다(공개 화면 제목에 「&amp;hellip;」로 찍혔다). 제목만 바꾸고 승인 상태는 그대로.
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
export CDP_ROOT='http://[::1]:9222' CLAUDE_SEAT=5
L=docs/jb-제목-hellip-고친다.log
for n in $(cat docs/자국/중부매일-제목-hellip-고칠것.txt); do
  grep -q "^$n " $L 2>/dev/null && continue
  r=$(node scripts/중부매일-제목-고친다.mjs $n "&hellip;" "…" 2>&1 | tail -1)
  echo "$n $r" >> $L
  sleep 3
done
echo "끝 $(date)" >> $L
