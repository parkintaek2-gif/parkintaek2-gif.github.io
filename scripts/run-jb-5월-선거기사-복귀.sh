#!/bin/bash
cd /c/Users/User/Documents/GitHub/dataeconomics
export CDP_ROOT='http://[::1]:9222' CLAUDE_SEAT=5
node scripts/중부매일-5월-선거기사-복귀.mjs > docs/자국/중부매일-5월-선거기사-복귀.log 2>&1
echo 실행끝 >> docs/자국/중부매일-5월-선거기사-복귀.log
