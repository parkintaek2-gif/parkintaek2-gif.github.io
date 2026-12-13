// jb-naver-mapping-dom.mjs — 미디어스튜디오 메뉴 구조(HTML)를 읽어 파일로 남긴다(읽기 전용).
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서('https://pub-iims.navercorp.com/view/svc/main?svcId=MIS&lz=ko_KR', async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await wait(5000);
  const r = String(await 재기(c, '(() => { const li = [...document.querySelectorAll("li")].find(x => /송·수신 관리/.test(x.innerText || "") && (x.innerText || "").length < 400); const fr = [...document.querySelectorAll("iframe")].map(f => f.id + " | " + f.name + " | " + f.src); const html = document.documentElement.outerHTML; const idx = []; let m; const re = /[^"\\x27 ]*(category|Category|mapping|Mapping|ctgr|Ctgr)[^"\\x27 ]*/g; while ((m = re.exec(html)) && idx.length < 60) idx.push(m[0].slice(0, 160)); return JSON.stringify({ li: li ? li.outerHTML.slice(0, 6000) : "없음", fr, idx: [...new Set(idx)], scripts: [...document.scripts].map(s => s.src).filter(Boolean) }); })()', 30000));
  fs.writeFileSync('docs/자국/jb-naver-mapping-dom.json', r, 'utf8');
  const j = JSON.parse(r);
  console.log(j.li.slice(0, 3500)); console.log('프레임', j.fr); console.log('후보', j.idx); console.log('스크립트', j.scripts.slice(0, 30));
});
