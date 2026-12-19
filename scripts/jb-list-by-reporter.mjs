// jb-list-by-reporter.mjs — read-only: CMS 기사검색에서 기자·섹션·기간으로 기사 번호와 제목 목록을 받는다.
// usage: node scripts/jb-list-by-reporter.mjs <out.json> <기자명> <from> <to> [섹션코드=S1N31]
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 검색화면 } from './중부매일-기사검색.mjs';
const [out, name, from, to, sec = 'S1N31'] = process.argv.slice(2);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const js = (p) => `(async () => {
  const u = './articleList.html?sc_section_code=${sec}&sc_sub_section_code=&sc_serial_code=&sc_area=A&sc_level=&sc_article_type=&sc_view_level=&sc_sdate=${from}&sc_edate=${to}&sc_serial_number=&sc_word=&sc_word2=&sc_andor=OR&sc_order_by=E&view_type=sm&box_idxno=&sc_multi_code=&sc_is_image=&sc_is_movie=&sc_user_name=' + encodeURIComponent(${JSON.stringify(name)}) + '&sc_article_source=&sc_send_id=&page=${p}';
  const r = await fetch(u, { credentials: 'include' }); if (!r.ok) return JSON.stringify({ err: 'HTTP ' + r.status });
  const d = new DOMParser().parseFromString(await r.text(), 'text/html');
  const m = (d.body ? d.body.textContent : '').match(/전체\\s*([\\d,]+)\\s*건/);
  const rows = []; const seen = new Set();
  for (const a of d.querySelectorAll('a[href*="idxno="]')) { const id = (a.getAttribute('href').match(/idxno=(\\d+)/) || [])[1]; const t = a.textContent.trim(); if (!id || seen.has(id) || t.length < 6) continue; seen.add(id); const tr = a.closest('tr, li, div.list-block, article') || a.parentElement; rows.push({ 번호: id, 제목: t, 줄: (tr ? tr.textContent : '').replace(/\\s+/g, ' ').trim().slice(0, 260) }); }
  return JSON.stringify({ n: m ? Number(m[1].replace(/,/g, '')) : null, rows });
})()`;
const all = []; let total = null;
await 새탭에서(검색화면, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await wait(3000);
  for (let p = 1; p <= 30; p += 1) {
    const r = JSON.parse(String(await 재기(c, js(p), 40000))); if (r.err) { console.log('ERR', r.err); break; }
    total = r.n; const before = all.length; for (const x of r.rows) if (!all.some((y) => y.번호 === x.번호)) all.push(x);
    if (all.length === before || all.length >= total) break; await wait(3200);
  }
});
fs.writeFileSync(out, JSON.stringify({ 기자: name, from, to, 섹션: sec, 전체: total, 것: all }, null, 1));
console.log(name, sec || '전체', from, to, '전체', total, '받음', all.length);
