#!/usr/bin/env node
// measure-naver-rank.mjs — 검색어마다 네이버 모바일 통합검색에서 우리 주소가 몇 번째 링크인지, 블로그 링크가 몇 개인지 센다(읽기 전용).
// 사용: node scripts/measure-naver-rank.mjs <도메인> <검색어 파일(한 줄에 하나)> [결과 파일]
import fs from 'node:fs';
const [d, f, out] = process.argv.slice(2); const UA = { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13; SM-S918N) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36' }; const R = [];
for (const q of fs.readFileSync(f, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean)) { const r = await fetch('https://m.search.naver.com/search.naver?where=m&query=' + encodeURIComponent(q), { headers: UA }); if (r.status !== 200) { console.log('멈춤 HTTP', r.status); break; } const h = await r.text();
  const L = [...new Set([...h.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1]).filter((u) => !/naver\.com\/(search|my)|pstatic|adcr|help\.naver/.test(u)))]; const i = L.findIndex((u) => u.includes(d)); const x = { q, 자리: i < 0 ? null : i + 1, 링크: L.length, 블로그: L.filter((u) => /blog\.naver|tistory/.test(u)).length, 주소: i < 0 ? '' : decodeURIComponent(L[i]) }; R.push(x); console.log(x.자리 ?? '-', '/', x.링크, '블로그', x.블로그, q, x.주소.replace('https://' + d, '')); await new Promise((r) => setTimeout(r, 1500)); }
if (out) fs.writeFileSync(out, JSON.stringify({ 날짜: new Date().toLocaleDateString('sv-SE'), 결과: R }, null, 1));
