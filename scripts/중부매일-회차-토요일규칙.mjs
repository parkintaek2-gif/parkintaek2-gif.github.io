/**
 * 중부매일-회차-토요일규칙.mjs — 토요일에는 스포츠 2건(농구 1, 배구 1)만 쓰도록 계정 예약 회차를 맞춘다.
 * 사장님 2026-12-08 「토요일엔 운세2 +로또+스포츠 2건(농구, 배구)」 「일요일엔 운세만 쓰고 다른 기사 쓰지 마」
 *  · 스포츠 09시 회차: 월~토(1-6) 그대로 두고, 지시문 맨 앞에 토요일 규칙 칸을 넣는다.
 *  · e스포츠 10시, 스토브리그 12·17·21시: 월~금(1-5)으로 바꿔 토요일에 돌지 않게 한다.
 *  · 로또(토), 날씨(꺼짐)는 건드리지 않는다.
 *   node scripts/중부매일-회차-토요일규칙.mjs            (본다)
 *   node scripts/중부매일-회차-토요일규칙.mjs --적는다   (바꾸고 다시 읽어 확인)
 */
import fs from 'node:fs';
import path from 'node:path';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 조직 = '953d4e54-f96e-4d6d-b33e-33311fbd09ad';
const 적는다 = process.argv.includes('--적는다');
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 표시 = '토요일 규칙 (사장님 2026-12-08)';
const 칸 = [
  '## 🔴🔴🔴 ' + 표시,
  '',
  '사장님 원문: 「토요일엔 운세2 +로또+스포츠 2건(농구, 배구)」 「모든 스포츠 기사는 이장희 기자」 「일요일엔 운세만 쓰고 다른 기사 쓰지 마」',
  '',
  '- **토요일에는 스포츠 기사를 딱 2건만 쓴다: 프로농구 1건, 프로배구 1건.** 전날(금요일) 경기 가운데 종목마다 가장 중요한 한 경기를 고른다.',
  '- 토요일에는 축구·야구·e스포츠·스토브리그 등 다른 종목 기사를 쓰지 않는다. 전날 농구나 배구 경기가 없었으면 그 종목은 쓰지 않는다(다른 종목으로 채우지 않는다).',
  '- 일요일에는 아무 기사도 쓰지 않는다.',
  '- 기자명은 모든 스포츠 기사에서 이장희 기자다.',
  '- 월~금은 아래 규칙 그대로다.',
  '',
  '---',
  '',
].join('\n');
const 되돌릴방 = path.join('archive', 'raw', 'jbnews-sports-prompt', new Date().toLocaleDateString('sv-SE'));
fs.mkdirSync(되돌릴방, { recursive: true });
const 목록글 = '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks", { headers: { accept: "application/json" } }); const j = await r.json(); const a = Array.isArray(j) ? j : (j.data || j.scheduled_tasks || j.items || []); return JSON.stringify({ s: r.status, a: a.map((t) => ({ id: t.id || t.uuid, 이름: t.name || "", cron: t.cron_expression || "", 켜짐: t.enabled })) }); })()';
const 가져온다 = (id) => '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks/' + id + '", { headers: { accept: "application/json" } }); return JSON.stringify({ s: r.status, t: await r.text() }); })()';
const 쓴다 = (id, 몸) => '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks/' + id + '", { method: "PATCH", headers: { accept: "application/json", "content-type": "application/json" }, body: ' + JSON.stringify(JSON.stringify(몸)) + ' }); return JSON.stringify({ s: r.status, t: (await r.text()).slice(0, 200) }); })()';

await 새탭에서('https://claude.ai/scheduled-task/trig_01GeyrdjqmGjtu3cCt6ynZHm', async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  const 목록 = JSON.parse(String(await 재기(c, 목록글, 60000)));
  if (목록.s !== 200) { console.log('🔴 예약 목록을 못 읽었다 ' + 목록.s); return; }
  for (const t of 목록.a) {
    if (/로또|날씨/.test(t.이름)) { console.log('⬜ 그대로 — ' + t.이름 + ' · ' + t.cron + ' · 켜짐=' + t.켜짐); continue; }
    const 받은 = JSON.parse(String(await 재기(c, 가져온다(t.id), 60000)));
    const 트 = JSON.parse(받은.t).trigger;
    const 옛글 = 트.derived_state?.prompt || '';
    const 몸 = {};
    if (/^스포츠 09시/.test(t.이름)) {
      if (!/ 1-6$/.test(t.cron.trim())) 몸.cron_expression = t.cron.replace(/\S+$/, '1-6');
      if (!옛글.includes(표시)) { if (!옛글) { console.log('🔴 지시문을 못 읽었다 — ' + t.이름); continue; } 몸.prompt = 칸 + 옛글; }
    } else if (/^e스포츠|^스토브리그/.test(t.이름)) {
      if (!/ 1-5$/.test(t.cron.trim())) { 몸.cron_expression = t.cron.replace(/\S+$/, '1-5'); 몸.name = t.이름.replace(/월~토|일~금/, '월~금'); }
    } else { console.log('⬜ 모르는 회차라 그대로 — ' + t.이름); continue; }
    if (!Object.keys(몸).length) { console.log('⬜ 이미 맞다 — ' + t.이름 + ' · ' + t.cron); continue; }
    console.log('🟡 ' + t.이름 + ' · ' + t.cron + ' → ' + (몸.name || t.이름) + ' · ' + (몸.cron_expression || t.cron) + (몸.prompt ? ' · 토요일 규칙 칸 넣음(지시문 ' + 옛글.length + '자 → ' + 몸.prompt.length + '자)' : ''));
    if (!적는다) continue;
    fs.writeFileSync(path.join(되돌릴방, t.id + '-토요일규칙전.json'), 받은.t, 'utf8');
    const 답 = JSON.parse(String(await 재기(c, 쓴다(t.id, 몸), 60000)));
    if (답.s !== 200) { console.log('   🔴 못 썼다 ' + 답.s + ' ' + 답.t); continue; }
    const 뒤 = JSON.parse(JSON.parse(String(await 재기(c, 가져온다(t.id), 60000))).t).trigger;
    const 맞다 = (!몸.cron_expression || 뒤.cron_expression === 몸.cron_expression) && (!몸.prompt || (String(뒤.derived_state?.prompt || '').includes(표시) && String(뒤.derived_state?.prompt || '').length >= 몸.prompt.length - 5));
    console.log('   ' + (맞다 ? '✅' : '🔴') + ' 「' + 뒤.name + '」 · ' + 뒤.cron_expression + ' · 켜짐=' + 뒤.enabled + ' · 지시문 ' + String(뒤.derived_state?.prompt || '').length + '자');
    await 쉰다(1500);
  }
});
