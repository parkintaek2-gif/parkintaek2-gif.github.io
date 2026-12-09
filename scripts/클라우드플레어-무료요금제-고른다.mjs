// Cloudflare 요금제 화면에서 «무료(US$0)» 칸의 「요금제 선택」만 누르고, 다음 화면 본문을 읽는다.
// 무료 칸을 확실히 찾지 못하면 아무것도 누르지 않는다(돈이 드는 요금제를 실수로 고르지 않게).
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-무료요금제-고른다.mjs
import puppeteer from 'puppeteer-core';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = (await b.pages()).find((x) => x.url().includes('select-plan'));
if (!p) { console.log('🔴 요금제 화면 탭이 없다'); b.disconnect(); process.exit(1); }
try {
  const r = await p.evaluate(() => {
    const 단추들 = [...document.querySelectorAll('button')].filter((e) => (e.innerText || '').trim() === '요금제 선택');
    for (const 단추 of 단추들) {
      let 칸 = 단추; for (let i = 0; i < 6 && 칸.parentElement; i += 1) { 칸 = 칸.parentElement; const t = 칸.innerText || ''; if (/US\$/.test(t)) break; }
      const t = 칸.innerText || '';
      if (/US\$0(?!\d)/.test(t) && /무료/.test(t) && !/US\$25|US\$250/.test(t)) { 단추.click(); return '무료 칸 단추를 눌렀다'; }
    }
    return '🔴 무료 칸을 확실히 찾지 못해 누르지 않았다 · 단추 ' + 단추들.length;
  });
  console.log(r);
  await 쉰다(12000);
  const g = (await p.evaluate(() => document.body.innerText || '')).replace(/\n\s*\n+/g, '\n');
  const i = g.indexOf('AI에게 물어보기');
  console.log('주소 ' + p.url() + '\n' + g.slice(i < 0 ? 0 : i, (i < 0 ? 0 : i) + 3500));
} finally { b.disconnect(); }
