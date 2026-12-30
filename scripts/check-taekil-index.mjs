#!/usr/bin/env node
// 케이라이프맵 택일 글 60편의 네이버 색인을 매일 측정한다. 노출 대비 클릭이 가장 높은 묶음이다(2026-12-30 측정 8~19%).
// 사용 방법: node scripts/check-taekil-index.mjs   결과: docs/자국/네이버-택일-색인/날짜.json, 합계는 일별.tsv
import fs from 'node:fs';
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' }, 쉼 = (n) => new Promise((r) => setTimeout(r, n)), 날 = new Date().toLocaleDateString('sv-SE'), 방 = 'docs/자국/네이버-택일-색인';
const 앞 = JSON.parse(fs.readFileSync(`${방}/2026-12-28.json`, 'utf8')), 줄 = []; let 막힘 = 0;
for (const x of 앞) {
  if (막힘 > 5) break; let 있음 = null;
  for (let k = 0; k < 3; k++) { const r = await fetch('https://search.naver.com/search.naver?where=web&query=' + encodeURIComponent(x.제목 + ' klifemap'), { headers: UA }); if (r.status === 200) { 있음 = (await r.text()).includes('klifemap.ai' + x.p); break; } 막힘++; await 쉼(40000); }
  줄.push({ p: x.p, 제목: x.제목, 있음 }); await 쉼(1200);
}
fs.writeFileSync(`${방}/${날}.json`, JSON.stringify(줄, null, 1));
const 월 = {}; for (const x of 줄) { const m = x.p.slice(-7); (월[m] ??= [0, 0])[1]++; if (x.있음) 월[m][0]++; }
const 글 = `${날}\t${줄.filter((x) => x.있음).length}/${줄.length}\t${Object.entries(월).map(([m, [a, b]]) => `${m} ${a}/${b}`).join(' · ')}\t막힘 ${막힘}`, f = `${방}/일별.tsv`;
const 전 = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter((l) => l && !l.startsWith(날)) : []; fs.writeFileSync(f, [...전, 글].join('\n') + '\n'); console.log(글);
console.log('색인 없음:', 줄.filter((x) => !x.있음).map((x) => x.p.split('/').pop()).join(' '));
