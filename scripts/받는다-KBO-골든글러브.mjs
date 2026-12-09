// KBO 모바일 골든글러브 페이지를 크롬으로 열어 화면 글과 후보·득표 자료를 받는다. 읽기만 한다. 새 탭을 열고 닫는다.
//   node scripts/받는다-KBO-골든글러브.mjs <저장할 txt>
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const 곳 = process.argv[2];
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
const 받은 = [];
p.on('response', async (r) => {
  const u = r.url();
  if (!/koreabaseball\.com/.test(u) || /\.(js|css|png|jpg|gif|svg|woff)/.test(u)) return;
  try { const t = await r.text(); if (t.length > 50 && t.length < 400000 && (/^\s*[\[{]/.test(t))) 받은.push('### ' + u + '\n' + t); } catch { /* 넘어간다 */ }
});
try {
  await p.goto('https://m.koreabaseball.com/Event/GoldenGlove/Vote.aspx', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 4000));
  const 탭 = await p.evaluate(() => [...document.querySelectorAll('a, button, li')].map((e) => (e.innerText || '').trim()).filter((t) => /^(투수|포수|1루수\/2루수|3루수\/유격수|외야수|지명타자)$/.test(t)));
  let 글 = '## 첫 화면\n' + await p.evaluate(() => document.body.innerText);
  for (const 이름 of ['포수', '1루수/2루수', '3루수/유격수', '외야수', '지명타자']) {
    const 눌렀나 = await p.evaluate((n) => { const e = [...document.querySelectorAll('a, button, li')].find((x) => (x.innerText || '').trim() === n); if (e) { e.click(); return true; } return false; }, 이름);
    await new Promise((r) => setTimeout(r, 2500));
    글 += '\n\n## ' + 이름 + (눌렀나 ? '' : ' (탭을 못 눌렀다)') + '\n' + await p.evaluate(() => document.body.innerText);
  }
  fs.writeFileSync(곳, '탭: ' + 탭.join(',') + '\n' + 글 + '\n\n===== 받은 자료 =====\n' + 받은.join('\n\n'));
  console.log('글 ' + 글.length + '자 · 자료 ' + 받은.length + '건');
} finally { await p.close(); b.disconnect(); }
