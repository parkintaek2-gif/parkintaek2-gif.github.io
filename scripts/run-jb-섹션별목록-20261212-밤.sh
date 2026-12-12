#!/bin/sh
cd /c/Users/User/Documents/GitHub/dataeconomics || exit 1
JB_SECTIONS=S1N1,S1N2,S1N3,S1N4,S1N10,S1N32,S1N9,S1N27,S1N29 CDP_ROOT="http://[::1]:9222" CLAUDE_SEAT=5 node scripts/중부매일-섹션별-기사목록-받는다.mjs 2026 11 > docs/jb-섹션별목록-20261212-밤.log 2>&1
echo 끝 >> docs/jb-섹션별목록-20261212-밤.log
