/**
 * 중부매일-회차-일요일뺀다.mjs — 중부매일 계정의 예약 회차가 일요일에 돌지 않게 요일을 월~토(1-6)로 맞춘다.
 * 사장님 2026-12-04 「일요일엔 오늘의 운세 두 건만 내보내자」, 2026-12-08 「일요일엔 운세만 쓰고 다른 기사 쓰지 마」
 * 12-08 에 읽어 보니 여섯 회차가 「일~금(0-5)」으로 되어 있어 일요일에 돌고 토요일에 쉬고 있었다.
 * 로또(토요일)는 건드리지 않는다. 시각·지시문·켜짐 여부도 건드리지 않는다.
 *   node scripts/중부매일-회차-일요일뺀다.mjs            (본다)
 *   node scripts/중부매일-회차-일요일뺀다.mjs --적는다   (바꾸고 다시 읽어 확인)
 */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 조직 = '953d4e54-f96e-4d6d-b33e-33311fbd09ad';
const 적는다 = process.argv.includes('--적는다');
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 목록글 = '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks", { headers: { accept: "application/json" } }); const j = await r.json(); const a = Array.isArray(j) ? j : (j.data || j.scheduled_tasks || j.items || []); return JSON.stringify({ s: r.status, a: a.map((t) => ({ id: t.id || t.uuid, 이름: t.name || "", cron: t.cron_expression || "", 켜짐: t.enabled, 다음: String(t.next_run_at || "").slice(0, 16) })) }); })()';
await 새탭에서('https://claude.ai/scheduled-task/trig_01GeyrdjqmGjtu3cCt6ynZHm', async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  let 목록 = JSON.parse(String(await 재기(c, 목록글, 60000)));
  if (목록.s !== 200) { console.log('🔴 예약 목록을 못 읽었다 ' + 목록.s); return; }
  for (const t of 목록.a) {
    const 요일 = t.cron.trim().split(/\s+/).pop();
    if (/로또/.test(t.이름)) { console.log('⬜ 그대로 — ' + t.이름 + ' · ' + t.cron); continue; }
    if (요일 === '1-6') { console.log('⬜ 이미 월~토 — ' + t.이름); continue; }
    const 새cron = t.cron.replace(/\S+$/, '1-6');
    const 새이름 = t.이름.replace('일~금', '월~토');
    console.log('🟡 ' + t.이름 + ' · ' + t.cron + ' → ' + 새이름 + ' · ' + 새cron);
    if (!적는다) continue;
    const 몸 = JSON.stringify({ name: 새이름, cron_expression: 새cron });
    const 답 = JSON.parse(String(await 재기(c, '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks/' + t.id + '", { method: "PATCH", headers: { accept: "application/json", "content-type": "application/json" }, body: ' + JSON.stringify(몸) + ' }); return JSON.stringify({ s: r.status, t: (await r.text()).slice(0, 200) }); })()', 60000)));
    if (답.s !== 200) console.log('   🔴 못 썼다 ' + 답.s + ' ' + 답.t);
    await 쉰다(1500);
  }
  if (!적는다) return;
  목록 = JSON.parse(String(await 재기(c, 목록글, 60000)));
  for (const t of 목록.a) console.log((/로또/.test(t.이름) || / 1-6$/.test(t.cron.trim()) ? '✅ ' : '🔴 ') + t.이름 + ' · ' + t.cron + ' · 켜짐=' + t.켜짐 + ' · 다음(UTC) ' + t.다음);
});
