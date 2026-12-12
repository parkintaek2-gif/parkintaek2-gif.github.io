#!/usr/bin/env node
/**
 * 중부매일-운세-박인택-목록.mjs — 오늘의 운세(S1N33) 가운데 박인택 기자 이름으로 나간·예약된 기사 목록을 CMS 에서 읽는다. 읽기만 한다.
 * 사장님 2026-12-12 「운세 중 박인택 기자가 쓴 기사는 … 90% … 60% … 에 맞춰 자체기사인 지 판정하고, 요건에 미치지 못하는 경우엔 유사도 낮춰 수정할 것」
 *   node scripts/중부매일-운세-박인택-목록.mjs      → docs/자국/중부매일-운세-박인택-목록.json
 */
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';

const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 모두 = [];
await 새탭에서('https://cms.jbnews.com/news/articleList.html', async (c) => {
  await 자리잡기(c, { 최대: 40000 }); await 쉰다(2000);
  for (let p = 1; p <= 60; p += 1) {
    const u = './articleList.html?sc_section_code=S1N33&sc_sub_section_code=&sc_serial_code=&sc_area=A&sc_level=&sc_article_type=&sc_view_level=&sc_sdate=2026-01-01&sc_edate=2026-12-31&sc_word=&sc_order_by=E&view_type=sm&page=' + p;
    const 글 = '(async () => { const r = await fetch(' + JSON.stringify(u) + ', { credentials: "include" }); const d = new DOMParser().parseFromString(await r.text(), "text/html"); return JSON.stringify([...d.querySelectorAll("ul.type2 > li")].map((li) => { const a = li.querySelector("h4 a[href*=idxno]") || li.querySelector("a[href*=idxno]"); return { n: a ? (a.getAttribute("href").split("idxno=")[1] || "").split("&")[0] : "", 제목: (li.querySelector("h4") || a || li).textContent.replace(/\\s+/g, " ").trim(), 줄: li.textContent.replace(/\\s+/g, " ").trim().slice(0, 300) }; })); })()';
    const 줄들 = JSON.parse(String(await 재기(c, 글, 30000)) || '[]');
    if (!줄들.length) break;
    모두.push(...줄들.filter((x) => x.n));
    await 쉰다(1200);
  }
});
const 박 = 모두.filter((x) => x.줄.includes('박인택'));
fs.writeFileSync('docs/자국/중부매일-운세-박인택-목록.json', JSON.stringify(박, null, 1), 'utf8');
console.log('S1N33 전체 ' + 모두.length + ' · 박인택 ' + 박.length);
for (const x of 박.slice(0, 5)) console.log('  ' + x.n + ' ' + x.줄.slice(0, 140));
