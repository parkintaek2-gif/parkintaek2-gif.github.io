cd C:/Users/User/Documents/GitHub/klifemap
# 2026-12-28: a boot restores the last snapshot (every 10 min), so admin edits made within 10 minutes before a deploy are lost. Never deploy right after editing posts.
node ../dataeconomics/scripts/run-korean-screen.mjs klifemap || exit 1
node scripts/배포한다-케이라이프맵.mjs 2>&1 | grep -E "배포 도장|⛔" | tail -2
for t in 1 2 3 4 5 6; do o=$(node scripts/배포단추-누른다.mjs 2>&1 | tail -1); echo "$o"; case "$o" in *눌렀다*) break;; esac; sleep 25; done
H=$(git log --format=%h -2 | tail -1); for i in $(seq 1 24); do s=$(curl -s -m 15 https://klifemap.ai/deploy-stamp.txt | tr -d '\r' | head -1); case "$s" in *$H*) break;; esac; sleep 20; done; echo "도장: $s · 기대 $H"
for u in / /saju.html /mingli-gunghap.html /checkout.html /login.html; do echo "$u $(curl -s -o /dev/null -w '%{http_code}' -m 20 https://klifemap.ai$u)"; done
