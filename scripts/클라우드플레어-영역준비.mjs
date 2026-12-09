// 클라우드플레어-영역준비.mjs — PQC(양자내성 암호) 전환 1단계. Cloudflare 에 도메인을 무료 요금제로 올리고 DNS 기록을 맞춘다.
// 사장님 2026-12-07 「우리 사이트들 PQC로 전환해」 「PQC전환부터 해」
// ⚠ 이 단계만으로는 손님 접속이 바뀌지 않는다. 네임서버를 Spaceship 에서 Cloudflare 로 바꿔야 비로소 바뀐다(2단계).
// 대시보드 세션으로 Cloudflare API 를 부른다. 돈이 드는 요금제는 고르지 않는다(free).
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-영역준비.mjs seoulmarkets.com [--본다]
import puppeteer from 'puppeteer-core';

const 계정 = '07a7e9caa8b34dde31392e3bf107024e';
const [도메인] = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const 본다 = process.argv.includes('--본다');
if (!/^[a-z0-9.-]+\.[a-z]+$/.test(도메인 || '')) { console.log('도메인을 적어 주십시오'); process.exit(1); }
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
const 부른다 = (방식, 길, 몸) => p.evaluate(async (방식, 길, 몸) => {
  const r = await fetch('/api/v4' + 길, { method: 방식, credentials: 'include', headers: { 'content-type': 'application/json', 'x-cross-site-security': 'dash' }, body: 몸 ? JSON.stringify(몸) : undefined });
  const j = await r.json().catch(() => ({}));
  return { 상태: r.status, 성공: j.success, 오류: (j.errors || []).map((e) => e.code + ' ' + e.message), 결과: j.result };
}, 방식, 길, 몸 || null);
try {
  await p.goto('https://dash.cloudflare.com/', { waitUntil: 'networkidle2', timeout: 60000 }); await 쉰다(3000);
  let z = (await 부른다('GET', '/zones?name=' + 도메인)).결과?.[0];
  if (!z && 본다) { console.log('영역 없음 — ' + 도메인); }
  if (!z && !본다) {
    const r = await 부른다('POST', '/zones', { name: 도메인, account: { id: 계정 }, type: 'full', jump_start: true });
    if (!r.성공) { console.log('🔴 영역을 만들지 못했다 ' + r.상태 + ' ' + r.오류.join(' / ')); process.exit(1); }
    z = r.결과; console.log('✅ 영역을 만들었다 · 요금제 ' + (z.plan && z.plan.name)); await 쉰다(8000);
  }
  if (z) {
    console.log('영역 ' + z.name + ' · 상태 ' + z.status + ' · 요금제 ' + (z.plan && z.plan.name) + ' · 배정된 네임서버 ' + (z.name_servers || []).join(', '));
    const 기록 = (await 부른다('GET', '/zones/' + z.id + '/dns_records?per_page=100')).결과 || [];
    for (const d of 기록) console.log('  ' + d.type + ' ' + d.name + ' → ' + String(d.content).slice(0, 80) + (d.proxiable ? (d.proxied ? ' · 프록시 켬' : ' · 프록시 끔') : ''));
    for (const 이름 of ['ssl', 'always_use_https', 'min_tls_version', 'tls_1_3', 'automatic_https_rewrites', 'security_level', 'browser_check']) {
      const s = await 부른다('GET', '/zones/' + z.id + '/settings/' + 이름);
      console.log('  설정 ' + 이름 + ' = ' + JSON.stringify(s.결과 && s.결과.value));
    }
    const 봇 = await 부른다('GET', '/zones/' + z.id + '/bot_management');
    console.log('  설정 bot_fight_mode = ' + JSON.stringify(봇.결과 && 봇.결과.fight_mode));
  }
} finally { await p.close(); b.disconnect(); }
