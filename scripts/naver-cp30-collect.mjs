// 네이버 언론사별 목록에서 한 달 기사와 바이라인을 받는다. 사용: node scripts/naver-cp30-collect.mjs <oid> <이름> <YYYYMM> <폴더>
import fs from 'fs';
const [oid, tag, ym, dir] = process.argv.slice(2);
const 끝날 = new Date(Number(ym.slice(0, 4)), Number(ym.slice(4)), 0).getDate();
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(u) {
  /* 2026-12-19 접속 제한을 두 번 겪었다 — 응답이 없으면 15초에 끊고, 길게 쉬었다가 다시 묻는다 */
  for (let i = 0; i < 12; i++) {
    try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(15000) }); if (r.ok) return await r.text(); if (r.status === 404 || r.status === 410) return null; } catch {}
    await sleep(i < 2 ? 3000 : 120000);
  }
  return null;
}
/* 조각 수집: SHARD="i/n" 이면 이미 받은 ids 파일을 n 조각으로 나눠 i 번째만 받는다(목록 단계 생략) */
const [조각, 조각수] = (process.env.SHARD || '').split('/').map(Number);
const 조각인가 = Number.isInteger(조각) && 조각수 > 0;
const out = 조각인가 ? `${dir}/rows_${tag}_${ym}.s${조각}.tsv` : `${dir}/rows_${tag}_${ym}.tsv`;
const done = new Set(fs.readdirSync(dir).filter((f) => f.startsWith(`rows_${tag}_${ym}`)).flatMap((f) => fs.readFileSync(`${dir}/${f}`, 'utf8').split('\n').map((l) => l.split('\t')[0]).filter(Boolean)));
const ids = new Set();
if (조각인가) fs.readFileSync(`${dir}/ids_${tag}.txt`, 'utf8').split('\n').filter(Boolean).forEach((x, i) => { if (i % 조각수 === 조각) ids.add(x); });
else {
for (let d = 1; d <= 끝날; d++) {
  const date = `${ym}${String(d).padStart(2, "0")}`;
  let prev = '';
  for (let p = 1; p <= 300; p++) {
    const h = await get(`https://news.naver.com/main/list.naver?mode=LPOD&mid=sec&oid=${oid}&listType=title&date=${date}&page=${p}`);
    if (!h) break;
    const got = [...new Set([...h.matchAll(new RegExp(`article/${oid}/(\\d+)`, 'g'))].map((m) => m[1]))];
    const key = got.join(',');
    if (!got.length || key === prev) break;
    prev = key;
    got.forEach((x) => ids.add(x));
    await sleep(300);
  }
  console.log(date, ids.size);
}
fs.writeFileSync(`${dir}/ids_${tag}.txt`, [...ids].join('\n'));
}
const strip = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
let n = 0;
for (const id of ids) {
  if (done.has(id)) continue;
  const h = await get(`https://n.news.naver.com/mnews/article/${oid}/${id}`);
  if (!h) { fs.appendFileSync(out, `${id}\tFAIL\n`); continue; }
  const title = strip((h.match(/<title>([^<]*)/) || [])[1] || '');
  const dt = (h.match(/data-date-time="([^"]+)"/) || [])[1] || '';
  const bylineRaw = [...h.matchAll(/byline_s">([^<]*)/g)].map((m) => m[1]).join(' | ');
  const jn = [...h.matchAll(/journalist_name">([^<]*)/g)].map((m) => strip(m[1]));
  const names = new Set(jn.map((x) => x.replace(/\s*(수습)?기자.*$/, '').trim()).filter(Boolean));
  for (const m of bylineRaw.matchAll(/([가-힣]{2,4})\s*(?:수습)?기자/g)) names.add(m[1]);
  const body = (h.match(/id="dic_area"[^>]*>([\s\S]*?)<\/article>/) || [])[1] || '';
  const text = strip(body);
  const mails = [...new Set([...(bylineRaw + ' ' + text).matchAll(/[A-Za-z0-9._-]+@[A-Za-z0-9.-]*/g)].map((m) => m[0]))];
  const sec = (h.match(/media_end_categorize_item">([^<]*)/) || [])[1] || '';
  fs.appendFileSync(out, [id, dt, title.replace(/\t/g, ' '), [...names].join(','), mails.join(','), bylineRaw.replace(/\t/g, ' '), sec, text.length, text.slice(0, 200).replace(/	/g, ' '), text.slice(-120).replace(/\t/g, ' ')].join('\t') + '\n');
  n++;
  if (n % 200 === 0) console.log('art', n);
  await sleep(500);
}
console.log('끝', tag, ids.size);
