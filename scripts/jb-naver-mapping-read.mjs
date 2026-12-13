// jb-naver-mapping-read.mjs — 네이버 뉴스 제휴 관리(pub-iims) 화면을 새 탭으로 열어 글만 읽는다(읽기 전용).
// usage: CDP_ROOT='http://[::1]:9222' node scripts/jb-naver-mapping-read.mjs [url] [out.txt]
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const url = process.argv[2] || 'https://pub-iims.navercorp.com/';
const out = process.argv[3] || 'docs/자국/jb-naver-mapping-live.txt';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서(url, async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await wait(5000);
  const r = String(await 재기(c, '(() => JSON.stringify({ u: location.href, t: document.title, links: [...document.querySelectorAll("a")].map(a => (a.innerText || "").trim().slice(0, 40) + " | " + a.href).filter(x => x.length > 4).slice(0, 150), body: document.body.innerText.slice(0, 30000) }))()', 30000));
  const j = JSON.parse(r);
  fs.writeFileSync(out, j.u + '\n' + j.t + '\n\n' + j.links.join('\n') + '\n\n=====\n' + j.body, 'utf8');
  console.log(j.u + ' · ' + j.t + ' · 글 ' + j.body.length + '자 · 링크 ' + j.links.length);
});
