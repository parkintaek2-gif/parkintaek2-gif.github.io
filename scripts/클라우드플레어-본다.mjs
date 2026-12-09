// Cloudflare 대시보드 화면을 읽는다(읽기만). 2단계 인증 권유 화면이 뜨면 「지금은 건너뛰기」만 누른다.
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-본다.mjs [주소] [글자수]
import puppeteer from 'puppeteer-core';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const [주소 = 'https://dash.cloudflare.com/', 글자수 = '2500'] = process.argv.slice(2);
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
try {
  await p.goto(주소, { waitUntil: 'networkidle2', timeout: 60000 }); await 쉰다(5000);
  if (/two-factor-interstitial/.test(p.url())) {
    await p.evaluate(() => { const x = [...document.querySelectorAll('button, a')].find((e) => /지금은 건너뛰기|Skip for now/.test(e.innerText || '')); if (x) x.click(); });
    await 쉰다(6000);
    if (주소 !== 'https://dash.cloudflare.com/') { await p.goto(주소, { waitUntil: 'networkidle2', timeout: 60000 }); await 쉰다(5000); }
  }
  const 글 = await p.evaluate(() => (document.body.innerText || '').replace(/\n\s*\n+/g, '\n'));
  console.log('주소 ' + p.url() + '\n' + 글.slice(0, Number(글자수)));
} finally { await p.close(); b.disconnect(); }
