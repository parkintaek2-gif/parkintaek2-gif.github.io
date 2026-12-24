#!/bin/bash
# jb-fix-similar.sh <idxno...> — measures the rewritten drafts (12월유사도-고친것) again and saves only when every one is under 50% similar sentences.
cd C:/Users/User/Documents/GitHub/embed-tool; F=../dataeconomics/docs/자국/중부매일-전면데스킹-20261208/12월유사도-고친것; R=$(for n in "$@"; do node sim-detail.mjs $n $F/$n.json --짧게; done); echo "$R"
[ "$(echo "$R" | grep -c '^## ')" = "$#" ] || { echo "측정이 빠진 기사가 있어 저장하지 않음"; exit 1; }
echo "$R" | grep -oE "0.85이상 [0-9.]+" | awk '$2>=50{e=1} END{exit e}' || { echo "50% 이상이 있어 저장하지 않음"; exit 1; }
cd ../dataeconomics; CDP_ROOT='http://[::1]:9222' JB_FOLDER=12월유사도-고친것 JB_ORIG_FOLDER=12월유사도-원문 JB_SAVE_LOG=저장기록-12월유사도.json node scripts/중부매일-전면데스킹-저장한다.mjs "$@"
