// Cloudflare 화면에서 왼쪽 메뉴를 빼고 본문(main)의 글만 읽는다(읽기만). 이미 열린 탭이 있으면 그 탭을 읽는다.
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-본문만-본다.mjs <주소 일부 또는 전체 주소> [글자수]
import puppeteer from 'puppeteer-core';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const [주소, 글자수 = '3000'] = process.argv.slice(2);
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
let p = (await b.pages()).find((x) => x.url().includes(주소));
let 새탭 = false;
if (!p) { p = await b.newPage(); 새탭 = true; await p.goto(주소, { waitUntil: 'networkidle2', timeout: 60000 }); await 쉰다(5000); }
try {
  const g = await p.evaluate(() => { const m = document.querySelector('main') || document.querySelector('[role=main]') || document.body; return (m.innerText || '').replace(/\n\s*\n+/g, '\n'); });
  const 단추 = await p.evaluate(() => [...document.querySelectorAll('main button, [role=main] button, main a[role=button]')].map((e) => (e.innerText || '').trim()).filter(Boolean).slice(0, 30));
  console.log('주소 ' + p.url() + '\n' + g.slice(0, Number(글자수)) + '\n── 단추: ' + 단추.join(' | '));
} finally { if (새탭) await p.close(); b.disconnect(); }
