cd C:/Users/User/Documents/GitHub/dataeconomics
for k in 1 2 3; do git add -A src/data; git commit -qm "자동 수집 자료 갱신" -m "Co-Authored-By: Claude Code <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01RvxMt62vuncvJpne526RmK" 2>/dev/null; git pull -q --rebase --autostash origin main 2>/dev/null; git push -q origin main 2>/dev/null; O=$(node scripts/올린다-지어진지면.mjs 2>&1); echo "$O" | tail -4 | cut -c1-160; echo "$O" | grep -q "커밋 안 된 것" || break; done
node scripts/배포단추-누른다-서울마켓츠.mjs 2>&1 | tail -2 | cut -c1-160
