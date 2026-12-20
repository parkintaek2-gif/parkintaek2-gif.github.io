// 「전체기사」 목록(/news/articleList.html)에 기자명이 함께 나오는 언론사에서 한 달치를 받는다. 목록의 날짜 범위 조건(sc_sdate·sc_edate)으로 그 달만 부른다.
// 사용: node scripts/site-allnews-ndsoft.mjs <tag> <YYYYMM> [폴더]   (tag: bloter)
import { 인자, get, 적는곳, 돌리다, 풀다 } from './lib/site-allnews.mjs';
const 곳 = { bloter: 'https://www.bloter.net' };
const tag = process.argv[2];
if (!곳[tag]) { console.error(`tag 는 ${Object.keys(곳).join('·')} 가운데 하나`); process.exit(2); }
process.argv.splice(2, 1);
const a = 인자(tag);
const base = 곳[tag];
await 돌리다(tag, a, async (기록) => {
  const w = 적는곳(a.out);
  let total = null;
  for (let p = 1; p <= 3000; p++) {
    const h = await get(`${base}/news/articleList.html?page=${p}&sc_sdate=${a.날짜들[0]}&sc_edate=${a.날짜들[a.끝날 - 1]}&sc_order_by=E&view_type=sm`, { referer: `${base}/news/articleList.html?view_type=sm` });
    if (!h) throw new Error(`응답 없음 ${p}쪽`);
    total ??= Number((h.match(/[?&]total=(\d+)/) || [])[1] || 0);
    const i = h.indexOf('id="section-list"');
    const 목록 = (i > 0 ? h.slice(i) : h).split(/<li[\s>]/).slice(1).filter((x) => /articleView\.html\?idxno=\d+/.test(x) && /class="byline"/.test(x));
    if (!목록.length) break;
    let 달밖 = 0;
    for (const x of 목록) {
      const id = x.match(/idxno=(\d+)/)[1];
      const 제목 = (x.match(/class="titles[^"]*">\s*<a[^>]*>([\s\S]*?)<\/a>/) || [])[1] || '';
      const em = [...((x.match(/class="byline">([\s\S]*?)<\/span>/) || [])[1] || '').matchAll(/<em[^>]*>([\s\S]*?)<\/em>/g)].map((m) => 풀다(m[1]));
      const 시각 = (em.find((e) => /^\d{4}\.\d{2}\.\d{2}/.test(e)) || '').replace(/\./g, '-');
      if (!시각.startsWith(`${a.y}-${String(a.m).padStart(2, '0')}`)) { 달밖++; continue; }
      const 나머지 = em.filter((e) => !/^\d{4}\.\d{2}\.\d{2}/.test(e));
      w.적다({ id, 시각, 제목, 섹션: 나머지.length > 1 ? 나머지[0] : '', 바이라인: 나머지.length > 1 ? 나머지.slice(1).join(', ') : (나머지[0] || '') });
    }
    if (p % 20 === 0) 기록(`${p}쪽 · 누계 ${w.본.size} / 사이트 ${total}`);
    if (달밖 === 목록.length) throw new Error(`날짜 조건이 듣지 않음 ${p}쪽`);
    if (total && p * 20 >= total) break;
  }
  기록(`사이트가 말한 건수 ${total}`);
  return w.본.size;
});
