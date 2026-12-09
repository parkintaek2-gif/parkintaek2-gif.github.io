// 두 작업 크롬에 어떤 프로필(브라우저 컨텍스트)이 떠 있고 각 프로필에 어떤 탭이 있는지 본다. 읽기만 한다.
//   node scripts/본다-크롬-프로필.mjs
import puppeteer from 'puppeteer-core';
for (const 곳 of ['http://127.0.0.1:9222', 'http://[::1]:9222']) {
  let b;
  try { b = await puppeteer.connect({ browserURL: 곳, defaultViewport: null }); } catch (e) { console.log(곳, '연결 실패'); continue; }
  try {
    const v = await (await fetch(곳 + '/json/version')).json();
    console.log('== ' + 곳 + ' · ' + String(v.Browser) + ' · 기본 컨텍스트 ' + (b.defaultBrowserContext().id || '(기본)'));
    const 묶음 = b.browserContexts();
    for (const c of 묶음) {
      const 쪽 = await c.pages();
      console.log('  컨텍스트 ' + (c.id || '(기본)') + ' · 탭 ' + 쪽.length);
      for (const p of 쪽.slice(0, 12)) console.log('     ' + p.url().slice(0, 90));
    }
    const 표적 = b.targets().filter((t) => t.type() === 'page');
    const 모음 = {};
    for (const t of 표적) { const k = t.browserContext().id || '(기본)'; 모음[k] = (모음[k] || 0) + 1; }
    console.log('  표적별', JSON.stringify(모음));
  } finally { b.disconnect(); }
}
