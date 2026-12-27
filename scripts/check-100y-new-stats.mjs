/**
 * check-100y-new-stats.mjs — 백년지도 자료마다 KOSIS 에 더 새로운 연도가 올라왔는지 확인한다.
 * 2026-12-28: 기대수명·육아휴직·장기요양·주택소유 네 페이지가 새 통계 발표 뒤에도 지난해 수치로 남아 있었다.
 * 쓰는 법  node --env-file=.env scripts/check-100y-new-stats.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
const K = process.env.KOSIS_API_KEY, 폴더 = 'src/data/100yearmap'; const 쉼 = (ms) => new Promise((r) => setTimeout(r, ms));
const 목록 = [];
for (const f of fs.readdirSync(폴더).filter((n) => n.endsWith('.json') && !n.startsWith('_'))) {
  let t; try { t = fs.readFileSync(path.join(폴더, f), 'utf8'); } catch { continue; }
  const 표 = [...new Set([...t.matchAll(/\b(?:DT_|TX_|INH_)[A-Z0-9_]{4,}\b/g)].map((m) => m[0]))].slice(0, 4); if (!표.length) continue;
  const 기관 = [...new Set([...(t.match(/"orgId": *"([^"]*)"/)?.[1] || '').matchAll(/\d{3}/g)].map((m) => m[0]))]; if (!기관.length) 기관.push('101');
  const 머리 = t.slice(0, 200000); const 해 = [...머리.matchAll(/"(?:최신|최신해|기준해|기준연도|해|연도|year|기간|시점|기준)": *"?((?:19|20)\d{2})/g)].map((m) => m[1]).sort().pop() || [...머리.matchAll(/"((?:19|20)\d{2})(?:\d{2})?":/g)].map((m) => m[1]).sort().pop() || null;
  목록.push({ f, 표, 기관, 해 });
}
let 새 = 0, 못 = 0;
for (const r of 목록) for (const t of r.표) {
  let 끝 = null;
  for (const o of r.기관) { try { const j = await (await fetch(`https://kosis.kr/openapi/statisticsData.do?method=getMeta&type=PRD&apiKey=${K}&orgId=${o}&tblId=${t}&format=json&jsonVD=Y`)).json(); if (Array.isArray(j)) { 끝 = j.map((x) => String(x.END_PRD_DE)).sort().pop(); break; } } catch { } await 쉼(120); }
  if (!끝) { 못++; continue; }
  if (r.해 && 끝.slice(0, 4) > r.해) { 새++; console.log(`새 통계  ${r.f}  우리 ${r.해} → KOSIS ${끝}  ${t}`); } else if (!r.해) console.log(`연도 모름  ${r.f}  KOSIS ${끝}  ${t}`);
}
console.log(`끝 · 자료 ${목록.length}개 · 새 통계 ${새} · 조회 안 됨 ${못}`);
