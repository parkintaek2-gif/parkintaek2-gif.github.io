#!/usr/bin/env node
/**
 * set-jbnews-농구제목부제칸-20261216.mjs — 중부매일 계정의 모든 예약 작업 지시문 맨 앞에 프로농구 제목·부제 형식 칸을 넣는다.
 * 🔴 사장님 2026-12-16 — 「농구 제목 지역명을 넣어. 부제는 [KBL 프로농구] 를 앞에 써...내일부터 이렇게 해」
 *   글: docs/지시-중부매일-농구제목부제-20261216.txt  · 두 번 돌려도 안전하다.
 *   node scripts/set-jbnews-농구제목부제칸-20261216.mjs            무엇이 바뀌는지만 본다
 *   node scripts/set-jbnews-농구제목부제칸-20261216.mjs --적는다   써넣고 다시 읽어 맞춘다
 */
import fs from 'node:fs';
import path from 'node:path';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';

const 조직 = '953d4e54-f96e-4d6d-b33e-33311fbd09ad';
const 표시 = '[농구제목부제칸 2026-12-16]';
const 글 = fs.readFileSync('docs/지시-중부매일-농구제목부제-20261216.txt', 'utf8').trim().replace(/^## /, '');
const 칸 = '## 🔴🔴 ' + 표시 + ' ' + 글 + '\n\n---\n\n';
const 적는다 = process.argv.includes('--적는다');
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 되돌릴방 = path.join('archive', 'raw', 'jbnews-sports-prompt', '2026-12-16');
fs.mkdirSync(되돌릴방, { recursive: true });
const api = (끝, 옵션 = '') => '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks' + 끝 + '", { headers: { accept: "application/json", "content-type": "application/json" }' + 옵션 + ' }); return JSON.stringify({ s: r.status, t: await r.text() }); })()';

await 새탭에서('https://claude.ai/scheduled-task/trig_01GeyrdjqmGjtu3cCt6ynZHm', async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  const j = JSON.parse(JSON.parse(String(await 재기(c, api(''), 60000))).t);
  const 목록 = (Array.isArray(j) ? j : (j.data || j.scheduled_tasks || j.items || [])).map((t) => ({ id: t.id || t.uuid, 이름: t.name || '' }));
  for (const { id, 이름 } of 목록.filter((t) => /^스포츠/.test(t.이름))) {
    const 받 = JSON.parse(String(await 재기(c, api('/' + id), 60000)));
    if (받.s !== 200) { console.log('🔴 ' + 이름 + ' — 못 읽었다 ' + 받.s); continue; }
    fs.writeFileSync(path.join(되돌릴방, id + '-자체기사기준칸전.json'), 받.t, 'utf8');
    const 원래 = JSON.parse(받.t).trigger.derived_state?.prompt || '';
    if (원래.includes(표시)) { console.log('⬜ ' + 이름 + ' — 이미 들어 있다'); continue; }
    if (!적는다) { console.log('🟡 ' + 이름 + ' — 넣을 것이 있다'); continue; }
    const 답 = JSON.parse(String(await 재기(c, api('/' + id, ', method: "PATCH", body: ' + JSON.stringify(JSON.stringify({ prompt: 칸 + 원래 }))), 60000)));
    if (답.s !== 200) { console.log('🔴 ' + 이름 + ' — 못 썼다 ' + 답.s); continue; }
    const 다시 = JSON.parse(JSON.parse(String(await 재기(c, api('/' + id), 60000))).t).trigger;
    console.log((String(다시.derived_state?.prompt || '').includes(표시) ? '✅ ' : '🔴 ') + 이름 + ' · 켜짐=' + 다시.enabled);
  }
});
