// 클라우드플레어-프록시-바꾼다.mjs — Cloudflare DNS 화면에서 A·CNAME 기록의 프록시(주황 구름)를 끄거나 켠다.
// 끄면 손님은 Cloudflare 를 거치지 않고 원래 서버(클라우드타입)로 바로 간다 — 장애가 나면 이것으로 먼저 살린다.
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-프록시-바꾼다.mjs seoulmarkets.com 끈다|켠다
import puppeteer from 'puppeteer-core';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const [도메인, 할것] = process.argv.slice(2);
if (!도메인 || !/^(끈다|켠다)$/.test(할것 || '')) { console.log('도메인과 끈다|켠다 를 적어 주십시오'); process.exit(1); }
const 원하는 = 할것 === '켠다';
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
try {
  await p.goto('https://dash.cloudflare.com/07a7e9caa8b34dde31392e3bf107024e/' + 도메인 + '/dns/records', { waitUntil: 'networkidle2', timeout: 60000 }); await 쉰다(5000);
  for (let n = 0; n < 6; n += 1) {
    const 열림 = await p.evaluate((원하는) => {
      const 바꿀 = 원하는 ? 'DNS 전용' : '프록싱됨';
      const rows = [...document.querySelectorAll('[role=row]')].filter((r) => /(^|\s)(A|CNAME)(\s|$)/.test((r.innerText || '').replace(/\n/g, ' ')) && (r.innerText || '').includes(바꿀) && [...r.querySelectorAll('button')].some((e) => /편집/.test(e.innerText || '')));
      if (!rows.length) return '';
      const r = rows[0]; [...r.querySelectorAll('button')].find((e) => /편집/.test(e.innerText || '')).click();
      return (r.innerText || '').replace(/\s+/g, ' ').slice(0, 80);
    }, 원하는);
    if (!열림) break;
    await 쉰다(2500);
    const 결과 = await p.evaluate((원하는) => {
      const s = document.querySelector('button[role=switch][aria-label="프록시 상태"]');
      if (!s) return '🔴 스위치 없음';
      const 지금 = s.getAttribute('aria-checked') === 'true';
      if (지금 !== 원하는) s.click();
      return 지금 === 원하는 ? '이미 원하는 상태' : '바꿈';
    }, 원하는);
    await 쉰다(1000);
    const 저장 = await p.evaluate(() => { const x = [...document.querySelectorAll('button[type=submit]')].find((e) => (e.innerText || '').trim() === '저장' && !e.disabled); if (!x) return '🔴 저장 없음'; x.click(); return '저장'; });
    await 쉰다(5000);
    console.log(열림 + ' | ' + 결과 + ' | ' + 저장);
    if (/🔴/.test(결과 + 저장)) break;
  }
  const 남음 = await p.evaluate(() => [...document.querySelectorAll('[role=row]')].map((r) => (r.innerText || '').replace(/\s+/g, ' ')).filter((t) => /(^| )(A|CNAME) /.test(t)).map((t) => t.slice(0, 100)));
  console.log('지금:\n' + 남음.join('\n'));
} finally { await p.close(); b.disconnect(); }
