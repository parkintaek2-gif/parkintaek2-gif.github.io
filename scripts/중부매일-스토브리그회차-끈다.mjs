/**
 * 중부매일-스토브리그회차-끈다.mjs — 중부매일 계정의 «스토브리그» 예약 회차를 끈다(enabled=false). 지우지 않는다.
 * 사장님 2026-12-28 「스토브리그는 더이상 쓰지마」 — 12시·17시·21시 회차를 중지한다. e스포츠(LCK) 스토브리그도 포함한다.
 *   node scripts/중부매일-스토브리그회차-끈다.mjs            (지금 상태만 본다)
 *   node scripts/중부매일-스토브리그회차-끈다.mjs --끈다     (끈 뒤 다시 읽어 확인한다)
 * 다시 켜려면 claude.ai 예약 화면에서 그 회차를 켜면 된다.
 */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 조직 = '953d4e54-f96e-4d6d-b33e-33311fbd09ad';
const 끈다 = process.argv.includes('--끈다');
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 목록글 = '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks", { headers: { accept: "application/json" } }); const j = await r.json(); const a = Array.isArray(j) ? j : (j.data || j.scheduled_tasks || j.items || []); return JSON.stringify({ s: r.status, a: a.map((t) => ({ id: t.id || t.uuid, 이름: t.name || "", cron: t.cron_expression || "", 켜짐: t.enabled, 다음: String(t.next_run_at || "").slice(0, 16) })) }); })()';
await 새탭에서('https://claude.ai/scheduled-task/trig_01GeyrdjqmGjtu3cCt6ynZHm', async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  let 목록 = JSON.parse(String(await 재기(c, 목록글, 60000)));
  if (목록.s !== 200) { console.log('🔴 예약 목록을 못 읽었다 ' + 목록.s); return; }
  for (const t of 목록.a) console.log((/스토브리그/.test(t.이름) ? '▶ ' : '  ') + t.이름 + ' · ' + t.cron + ' · 켜짐=' + t.켜짐 + ' · 다음 ' + t.다음);
  const 스토브리그 = 목록.a.filter((t) => /스토브리그/.test(t.이름));
  if (!스토브리그.length) { console.log('🔴 스토브리그 회차를 못 찾았다'); return; }
  if (!끈다) return;
  for (const t of 스토브리그) {
    if (t.켜짐 === false) { console.log('⬜ 이미 꺼져 있다 — ' + t.이름); continue; }
    const 답 = JSON.parse(String(await 재기(c, '(async () => { const r = await fetch("/api/organizations/' + 조직 + '/cowork/scheduled_tasks/' + t.id + '", { method: "PATCH", headers: { accept: "application/json", "content-type": "application/json" }, body: JSON.stringify({ enabled: false }) }); return JSON.stringify({ s: r.status, t: (await r.text()).slice(0, 200) }); })()', 60000)));
    console.log(답.s === 200 ? '껐다 — ' + t.이름 : '🔴 못 껐다 ' + 답.s + ' ' + 답.t);
    await 쉰다(1500);
  }
  목록 = JSON.parse(String(await 재기(c, 목록글, 60000)));
  for (const t of 목록.a.filter((x) => /스토브리그/.test(x.이름))) console.log((t.켜짐 === false ? '✅ 꺼짐 확인 ' : '🔴 아직 켜져 있다 ') + t.이름 + ' · 다음 ' + t.다음);
});
