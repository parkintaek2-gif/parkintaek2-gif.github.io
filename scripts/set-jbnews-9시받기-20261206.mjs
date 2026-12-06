#!/usr/bin/env node
/**
 * set-jbnews-9시받기-20261206.mjs — 날씨·전날 경기 종합 회차를 8시 30분으로 당겨, 기사가 오전 9시에 CMS에 들어와 있게 한다.
 *
 * 🔴 사장님 2026-12-06 「날씨, 어제 경기 기사는 모두 오전 9시에 받아. 왜 작업지시를 안 따르나」
 *   12-04 표는 「매일 오전 9시」였는데 회차를 9시 «정각에 시작»하게 짰다. 쓰고 데스킹하고 CMS에 넣으면 9시 반이 넘었다.
 *   12-06 날씨는 내 기상청 값 넣기(PC 작업 09:20)가 늦어 10시 50분에야 CMS에 들어갔다.
 *   ⇒ 계정 회차는 08:30에 시작하고, PC 기상청 값 넣기는 08:33 에 한다. 요일은 그대로 둔다(일~금).
 *
 *   node scripts/set-jbnews-9시받기-20261206.mjs            바꿀 것만 보인다
 *   node scripts/set-jbnews-9시받기-20261206.mjs --적는다
 */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 조직 } from './회차에-20261128-샘플과기자명을-넣는다.mjs';

const 적는다 = process.argv.includes('--적는다');
const 대상 = [/^스포츠 09시/, /^날씨 10시/];
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 가져온다 = (id) => '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks/' + id + '", { headers: { accept: "application/json" } }); return JSON.stringify({ s: r.status, t: await r.text() }); })()';

await 새탭에서('https://claude.ai/scheduled-task/trig_01GeyrdjqmGjtu3cCt6ynZHm', async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  const 목록 = JSON.parse(String(await 재기(c, '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks", { headers: { accept: "application/json" } }); const j = await r.json(); const a = Array.isArray(j) ? j : (j.data || j.scheduled_tasks || j.items || []); return JSON.stringify(a.map((t) => ({ id: t.id || t.uuid, 이름: t.name || "", cron: t.cron_expression || "", 켜짐: t.enabled }))); })()', 60000)));
  for (const 무늬 of 대상) {
    const t = 목록.find((x) => 무늬.test(x.이름));
    if (!t) { console.log('🔴 못 찾았다 — ' + 무늬); continue; }
    /* 「0 9 * * 0-5」 의 분·시만 30 8 로 바꾼다. 요일·시간대는 그대로 */
    const m = t.cron.match(/^(CRON_TZ=\S+\s+)?(\d+)\s+(\d+)\s+(.+)$/);
    if (!m) { console.log('🔴 크론을 못 읽었다 — ' + t.이름 + ' ' + t.cron); continue; }
    const 새크론 = (m[1] || '') + '30 8 ' + m[4];
    if (t.cron === 새크론) { console.log('⬜ ' + t.이름 + ' — 이미 ' + t.cron); continue; }
    console.log('🟡 ' + t.이름 + ' · ' + t.cron + ' → ' + 새크론 + ' · 켜짐=' + t.켜짐);
    if (!적는다) continue;
    const 답 = JSON.parse(String(await 재기(c, '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks/' + t.id + '", { method: "PATCH", headers: { accept: "application/json", "content-type": "application/json" }, body: ' + JSON.stringify(JSON.stringify({ cron_expression: 새크론 })) + ' }); return JSON.stringify({ s: r.status, t: (await r.text()).slice(0, 200) }); })()', 60000)));
    if (답.s !== 200) { console.log('   🔴 못 썼다 ' + 답.s + ' ' + 답.t); continue; }
    const 뒤 = JSON.parse(JSON.parse(String(await 재기(c, 가져온다(t.id), 60000))).t).trigger;
    console.log('   ' + (뒤.cron_expression === 새크론 ? '✅' : '🔴') + ' ' + 뒤.cron_expression + ' · 다음 ' + String(뒤.next_run_at || '').slice(0, 16) + ' · 켜짐=' + 뒤.enabled);
    await 쉰다(1500);
  }
});
