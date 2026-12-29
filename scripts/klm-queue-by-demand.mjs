#!/usr/bin/env node
// klm-queue-by-demand.mjs — 케이라이프맵 네이버 수집 요청 목록의 각 페이지에서 제목의 대표 검색어를 뽑고, 네이버 색인 여부를 측정해 표로 남긴다(목록은 고치지 않는다).
// 사용 방법: node scripts/klm-queue-by-demand.mjs <결과 tsv>   이미 측정한 주소는 건너뛴다.
import fs from 'node:fs';
const out = process.argv[2], UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' }, 쉼 = (n) => new Promise((r) => setTimeout(r, n));
const P = [...new Set(fs.readFileSync('docs/klm-naver-crawl-queue.txt', 'utf8').split(/\r?\n/).map((x) => x.trim().replace(/^!/, '')).filter((x) => x.startsWith('/')))]; const done = new Set(fs.existsSync(out) ? fs.readFileSync(out, 'utf8').split('\n').map((l) => l.split('\t')[0]) : []); let 막힘 = 0;
for (const p of P) {
  if (done.has(p)) continue; const a = await fetch('https://klifemap.ai' + p); if (a.status !== 200) { fs.appendFileSync(out, [p, '', '응답 ' + a.status, ''].join('\t') + '\n'); continue; }
  const t = ((await a.text()).match(/<title[^>]*>([^<]*)/) || [])[1]?.replace(/ — KLifeMap\.AI$| \| KLifeMap\.AI$/, '').trim() || ''; const kw = t.split(/ — |: |, /)[0].replace(/[?!]/g, '').trim();
  const r = await fetch('https://search.naver.com/search.naver?where=web&query=' + encodeURIComponent(t.slice(0, 60) + ' klifemap'), { headers: UA }); if (r.status !== 200) { console.log('막힘', r.status, p); if (++막힘 > 3) break; await 쉼(40000); continue; }
  const s = decodeURIComponent((await r.text()).replace(/%(?![0-9A-Fa-f]{2})/g, '%25')); fs.appendFileSync(out, [p, kw, s.includes('klifemap.ai' + p) ? '색인' : '미색인', t].join('\t') + '\n'); await 쉼(1000);
}
const R = fs.readFileSync(out, 'utf8').trim().split('\n').map((l) => l.split('\t')); console.log('전체', R.length, '색인', R.filter((r) => r[2] === '색인').length);
