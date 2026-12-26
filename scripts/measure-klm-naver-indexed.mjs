#!/usr/bin/env node
// measure-klm-naver-indexed.mjs — 케이라이프맵 한국어 페이지가 네이버에 색인됐는지 「site:주소 + 제목 낱말」 검색으로 측정한다(읽기 전용). 403·429가 나오면 멈춘다.
// 사용: node scripts/measure-klm-naver-indexed.mjs <경로 목록 파일> <결과 파일>
import fs from 'node:fs';
const [입, 출] = process.argv.slice(2); const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' };
const 쉼 = (ms) => new Promise((r) => setTimeout(r, ms)); const 줄 = [];
for (const p of fs.readFileSync(입, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)) {
  const h = await (await fetch('https://klifemap.ai' + p)).text(); const 제목 = ((h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || h.match(/<title>([^<]*)/) || [])[1] || '').replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, ' ').split(/[—|–]/)[0].trim();
  const r = await fetch('https://search.naver.com/search.naver?where=web&query=' + encodeURIComponent('site:klifemap.ai ' + 제목), { headers: UA }); if (r.status !== 200) { console.log('멈춤 HTTP', r.status); break; }
  const s = await r.text(); const 있음 = [...s.matchAll(/href="https?:\/\/(?:www\.)?klifemap\.ai(\/[^"?#]*)/g)].some((m) => decodeURIComponent(m[1]) === decodeURIComponent(p));
  줄.push({ p, 제목, 있음 }); await 쉼(1600);
}
fs.writeFileSync(출, JSON.stringify(줄, null, 1)); console.log('측정', 줄.length, '색인', 줄.filter((x) => x.있음).length); for (const x of 줄.filter((x) => !x.있음)) console.log('미색인', x.p, '|', x.제목.slice(0, 40));
