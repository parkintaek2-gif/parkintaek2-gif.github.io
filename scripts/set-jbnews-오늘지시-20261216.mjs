#!/usr/bin/env node
/**
 * set-jbnews-오늘지시-20261216.mjs — 사장님 2026-12-16 「어제 스포츠기사 왜 안쓰냐고 묻고, 쓰라고 해」
 * 1번이 올린 지시문(docs/지시-중부매일-20261216-여자배구남자농구.txt)을 중부매일 계정 스포츠 예약 작업 하나의
 * 지시문 맨 앞에 «오늘 하루만» 칸으로 넣고, 그 작업의 「지금 실행」을 누른다.
 *   node scripts/set-jbnews-오늘지시-20261216.mjs          무엇에 넣을지만 본다
 *   node scripts/set-jbnews-오늘지시-20261216.mjs --적는다  써넣고 다시 읽어 맞추고 지금 실행
 */
import fs from 'node:fs';
import path from 'node:path';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';

const 조직 = '953d4e54-f96e-4d6d-b33e-33311fbd09ad';
const 표시 = '[오늘만-지시 2026-12-16 여자배구남자농구]';
const 본문 = fs.readFileSync('docs/지시-중부매일-20261216-여자배구남자농구.txt', 'utf8').trim();
const 칸 = [
  '## 🔴🔴🔴 ' + 표시 + ' — 오늘(2026-12-16) 회차에만 해당한다. 날짜가 12월 16일이 아니면 이 칸 전체를 무시한다',
  '',
  '이 칸을 아래 모든 것보다 먼저 한다. 이 일을 끝낸 뒤 아래 본래 할 일을 이어서 한다.',
  '',
  본문,
  '',
  '---',
  '',
].join('\n');
const 적는다 = process.argv.includes('--적는다');
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 되돌릴방 = path.join('archive', 'raw', 'jbnews-sports-prompt', '2026-12-16');
fs.mkdirSync(되돌릴방, { recursive: true });
const api = (끝, 옵션 = '') => '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks' + 끝 + '", { headers: { accept: "application/json", "content-type": "application/json" }' + 옵션 + ' }); return JSON.stringify({ s: r.status, t: await r.text() }); })()';

await 새탭에서('https://claude.ai/scheduled-task/trig_01GeyrdjqmGjtu3cCt6ynZHm', async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  const 받 = JSON.parse(String(await 재기(c, api(''), 60000)));
  const j = JSON.parse(받.t); const a = Array.isArray(j) ? j : (j.data || j.scheduled_tasks || j.items || []);
  const 목록 = a.map((t) => ({ id: t.id || t.uuid, 이름: t.name || '', 켜짐: t.enabled }));
  console.log('■ 작업 ' + 목록.map((t) => t.이름.slice(0, 16)).join(' · '));
  const 대상 = 목록.find((t) => /^스포츠/.test(t.이름) && t.켜짐 !== false) || 목록.find((t) => /^스포츠/.test(t.이름));
  if (!대상) { console.log('🔴 스포츠 작업 없음'); return; }
  console.log('■ 대상 ' + 대상.이름 + ' ' + 대상.id);
  const 하나 = JSON.parse(String(await 재기(c, api('/' + 대상.id), 60000)));
  fs.writeFileSync(path.join(되돌릴방, 대상.id + '-오늘지시전.json'), 하나.t, 'utf8');
  const 원래 = JSON.parse(하나.t).trigger.derived_state?.prompt || '';
  if (원래.includes(표시)) console.log('⬜ 이미 들어 있다');
  else {
    if (!적는다) { console.log('🟡 넣을 것이 있다. --적는다'); return; }
    const 새 = 칸 + 원래;
    const 답 = JSON.parse(String(await 재기(c, api('/' + 대상.id, ', method: "PATCH", body: ' + JSON.stringify(JSON.stringify({ prompt: 새 }))), 60000)));
    if (답.s !== 200) { console.log('🔴 못 썼다 ' + 답.s + ' ' + 답.t.slice(0, 200)); return; }
    const 다시 = JSON.parse(JSON.parse(String(await 재기(c, api('/' + 대상.id), 60000))).t).trigger;
    console.log((String(다시.derived_state?.prompt || '').includes(표시) ? '✅ 들어갔다' : '🔴 다시 읽은 글에 없다'));
  }
  if (!적는다) return;
  await 재기(c, 'location.href = "https://claude.ai/scheduled-task/' + 대상.id + '"', 10000).catch(() => {});
  await 쉰다(3000); await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  const 눌 = String(await 재기(c, '(() => { const b = [...document.querySelectorAll("button")].find((e) => /지금 실행|Run now/.test(e.innerText || "")); if (!b) return "단추 없음"; b.click(); return "눌렀다"; })()', 20000));
  console.log('■ 지금 실행 — ' + 눌);
  await 쉰다(15000);
  const 기록 = String(await 재기(c, '(() => document.body.innerText.split("\\n").filter((l) => /수동|실행 중|Running|manual/i.test(l)).slice(0, 5).join(" | "))()', 20000));
  console.log('■ 화면 기록 — ' + 기록);
});
