#!/usr/bin/env node
// 사장님 2026-12-11 「빨강색 숫자부분이 웹출판이야. 이걸 클릭해야 전송되는 거일 수도 있다. 테스트해」
// 웹출판을 한 번 누르고 앞뒤 숫자를 적는다. 승인·저장은 하지 않는다.
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 숫자글 = '(() => { const e = [...document.querySelectorAll("a,button")].find((x) => /웹출판/.test(x.innerText || "")); return e ? (e.innerText || "").replace(/\D/g, "") : "?"; })()';
let 앞 = '', 뒤 = '', 결과 = '';
await 새탭에서('https://cms.jbnews.com/news/articleList.html', async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await new Promise((r) => setTimeout(r, 4000));
  앞 = String(await 재기(c, 숫자글, 15000));
  const 자리 = JSON.parse(String(await 재기(c, '(() => { const e = [...document.querySelectorAll("a,button")].find((x) => /웹출판/.test(x.innerText || "") && (x.offsetWidth || x.offsetHeight)); if (!e) return "null"; const r = e.getBoundingClientRect(); return JSON.stringify({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); })()', 15000)));
  if (!자리) { 결과 = '웹출판 단추를 못 찾았다'; return; }
  for (const 유형 of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
    await c.보내기('Input.dispatchMouseEvent', { type: 유형, x: 자리.x, y: 자리.y, button: 유형 === 'mouseMoved' ? 'none' : 'left', clickCount: 유형 === 'mouseMoved' ? 0 : 1 });
    await new Promise((r) => setTimeout(r, 300));
  }
  await new Promise((r) => setTimeout(r, 15000));
  결과 = '눌렀다 · 지금 주소 ' + String(await 재기(c, 'location.href', 10000));
  await 재기(c, 'location.href = "https://cms.jbnews.com/news/articleList.html"', 10000).catch(() => {});
  await new Promise((r) => setTimeout(r, 6000));
  뒤 = String(await 재기(c, 숫자글, 15000));
});
const 줄 = new Date().toLocaleString('sv-SE') + '\t웹출판\t앞 ' + 앞 + ' → 뒤 ' + 뒤 + '\t' + 결과;
fs.appendFileSync('docs/자국/중부매일-네이버요약-확인.tsv', 줄 + '\n');
console.log(줄);
