#!/usr/bin/env node
// jb-account-by-section.mjs — read-only: 「중부매일」 byline counts per month, split by section (CMS 기사검색 「전체 N건」).
// 사장님 2026-12-19 「바이라인 중부매일은 각각 외부 필진 1명(외부칼럼), 내부 필진 1명(사설, 사람들)으로 산정해야 함」
// usage: node scripts/jb-account-by-section.mjs <out.json> <year> [기자명]   (search counts include unapproved articles)
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 검색화면 } from './중부매일-기사검색.mjs';
import { 알린다 as 바이라인규칙알린다 } from './lib/jb-byline-rule.mjs';
if (!process.argv.includes('--자가시험') && !process.argv.includes('--selftest')) 바이라인규칙알린다();   /* 사장님 2026-12-19 — 1인당 기사량 작업은 시작할 때 이 규칙을 확인한다 */
const [out, y, name = '중부매일'] = process.argv.slice(2);
const wait = (ms) => new Promise((r) => setTimeout(r, ms)); const two = (n) => String(n).padStart(2, '0');
const cols = [['전체', '', ''], ['오피니언', 'S1N7', ''], ['사설', 'S1N7', 'S2N148'], ['외부칼럼', 'S1N7', 'S2N149'], ['사람들', 'S1N30', ''], ['보도자료', 'S1N31', '']];
const js = (s1, s2, from, to) => `(async () => {
  const u = './articleList.html?sc_section_code=${s1}&sc_sub_section_code=${s2}&sc_serial_code=&sc_area=A&sc_level=&sc_article_type=&sc_view_level=&sc_sdate=${from}&sc_edate=${to}&sc_serial_number=&sc_word=&sc_word2=&sc_andor=OR&sc_order_by=E&view_type=sm&box_idxno=&sc_multi_code=&sc_is_image=&sc_is_movie=&sc_user_name=' + encodeURIComponent(${JSON.stringify(name)}) + '&sc_article_source=&sc_send_id=&page=1';
  const r = await fetch(u, { credentials: 'include' }); if (!r.ok) return JSON.stringify({ err: 'HTTP ' + r.status });
  const d = new DOMParser().parseFromString(await r.text(), 'text/html');
  const m = (d.body ? d.body.textContent : '').match(/전체\\s*([\\d,]+)\\s*건/);
  const subs = [...d.querySelectorAll('[name=sc_sub_section_code] option')].map((o) => o.value + '=' + o.textContent.trim());
  return JSON.stringify({ n: m ? Number(m[1].replace(/,/g, '')) : null, subs });
})()`;
const res = {};
await 새탭에서(검색화면, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await wait(3000);
  for (let m = 1; m <= 12; m += 1) {
    const from = y + '-' + two(m) + '-01', to = y + '-' + two(m) + '-' + two(new Date(Number(y), m, 0).getDate()); res[m] = {};
    for (const [k, s1, s2] of cols) {
      let r; try { r = JSON.parse(String(await 재기(c, js(s1, s2, from, to), 40000))); } catch (e) { r = { err: String(e.message).slice(0, 60) }; }
      res[m][k] = r.err ? null : r.n; if (m === 1 && k === '오피니언') res.오피니언하위 = r.subs;
      await wait(1500);
    }
    console.log(m + '월 ' + cols.map(([k]) => k + ' ' + res[m][k]).join(' · '));
    fs.writeFileSync(out, JSON.stringify(res, null, 1));
  }
});
console.log(JSON.stringify(res.오피니언하위 || []));
