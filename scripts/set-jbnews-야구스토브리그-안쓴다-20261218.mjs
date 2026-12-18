#!/usr/bin/env node
/**
 * set-jbnews-야구스토브리그-안쓴다-20261218.mjs — 사장님 2026-12-18 「야구 스토브리그 기사 쓰지마」
 * 중부매일 계정의 스토브리그 예약 작업(12시·17시·21시) 지시문 맨 앞에 「야구 스토브리그는 쓰지 않는다」 칸을 넣는다.
 *   node scripts/set-jbnews-야구스토브리그-안쓴다-20261218.mjs           무엇에 넣을지만 본다
 *   node scripts/set-jbnews-야구스토브리그-안쓴다-20261218.mjs --적는다   써넣고 다시 읽어 확인한다
 */
import fs from 'node:fs';
import path from 'node:path';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 조직 = '953d4e54-f96e-4d6d-b33e-33311fbd09ad';
const 표시 = '[야구 스토브리그 쓰지 않음 2026-12-18]';
const 칸 = [
  '## 🔴🔴🔴 ' + 표시 + ' — 사장님 지시 「야구 스토브리그 기사 쓰지마」',
  '',
  '이 칸이 아래 모든 내용보다 앞선다.',
  '- 야구(KBO·메이저리그) 스토브리그 기사를 쓰지 않는다. FA 계약, 트레이드, 외국인 선수 영입·재계약, 비FA 다년 계약, 연봉 계약, 보류선수·방출, 감독·코치 선임, 포스팅이 모두 해당한다.',
  '- 야구 소식은 검색하지도 않는다. 아래 지시문에 야구가 적혀 있어도 따르지 않는다.',
  '- e스포츠(LCK) 스토브리그는 아래 지시문대로 한다.',
  '- 쓸 소식이 야구뿐이면 이 회차는 기사 없이 끝낸다. 메일도 보내지 않는다.',
  '', '---', '',
].join('\n');
const 적는다 = process.argv.includes('--적는다');
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 되돌릴방 = path.join('archive', 'raw', 'jbnews-sports-prompt', '2026-12-18');
fs.mkdirSync(되돌릴방, { recursive: true });
const api = (끝, 옵션 = '') => '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks' + 끝 + '", { headers: { accept: "application/json", "content-type": "application/json" }' + 옵션 + ' }); return JSON.stringify({ s: r.status, t: await r.text() }); })()';
await 새탭에서('https://claude.ai/scheduled-task/trig_01GeyrdjqmGjtu3cCt6ynZHm', async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  const 받 = JSON.parse(String(await 재기(c, api(''), 60000)));
  const j = JSON.parse(받.t); const a = Array.isArray(j) ? j : (j.data || j.scheduled_tasks || j.items || []);
  const 목록 = a.map((t) => ({ id: t.id || t.uuid, 이름: t.name || '', 켜짐: t.enabled }));
  console.log('■ 작업 ' + 목록.map((t) => t.이름.slice(0, 18) + (t.켜짐 === false ? '(꺼짐)' : '')).join(' · '));
  for (const 대상 of 목록) {
    const 하나 = JSON.parse(String(await 재기(c, api('/' + 대상.id), 60000)));
    const 원래 = JSON.parse(하나.t).trigger.derived_state?.prompt || '';
    const 야구 = /야구|KBO|FA/.test(원래), 스토브 = /스토브리그/.test(대상.이름);
    if (!스토브) { console.log('⬜ ' + 대상.이름 + ' — 스토브리그 작업 아님' + (야구 ? ' (지시문에 야구 낱말 있음)' : '')); continue; }
    if (원래.includes(표시)) { console.log('⬜ ' + 대상.이름 + ' — 이미 들어 있다'); continue; }
    if (!적는다) { console.log('🟡 ' + 대상.이름 + ' — 넣을 것이 있다'); continue; }
    fs.writeFileSync(path.join(되돌릴방, 대상.id + '-야구스토브전.json'), 하나.t, 'utf8');
    const 답 = JSON.parse(String(await 재기(c, api('/' + 대상.id, ', method: "PATCH", body: ' + JSON.stringify(JSON.stringify({ prompt: 칸 + 원래 }))), 60000)));
    if (답.s !== 200) { console.log('🔴 ' + 대상.이름 + ' 못 썼다 ' + 답.s + ' ' + 답.t.slice(0, 160)); continue; }
    const 다시 = JSON.parse(JSON.parse(String(await 재기(c, api('/' + 대상.id), 60000))).t).trigger;
    console.log((String(다시.derived_state?.prompt || '').startsWith(칸) ? '✅ ' : '🔴 다시 읽은 글에 없다 ') + 대상.이름);
    await 쉰다(1500);
  }
});
