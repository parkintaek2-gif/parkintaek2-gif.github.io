import fs from 'node:fs';
import { 알린다 as 바이라인규칙알린다 } from './lib/jb-byline-rule.mjs';
if (!process.argv.includes('--자가시험') && !process.argv.includes('--selftest')) 바이라인규칙알린다();   /* 사장님 2026-12-19 — 1인당 기사량 작업은 시작할 때 이 규칙을 확인한다 */
// per-month culture / sports article counts by home section, recomputed from the lists the same way as the recount
const D = 'docs/자국/' + fs.readdirSync('docs/자국').find((d) => d.includes('섹션별-기사목록-2026')) + '/';
const A = new Map();
for (const f of fs.readdirSync(D)) { const m = f.match(/^(S1N\d+)-(\d\d)\.json$/); if (!m) continue; for (const [n, name] of JSON.parse(fs.readFileSync(D + f, 'utf8')).것) { const k = String(n); if (!A.has(k)) A.set(k, { m: m[2], name, s: new Set() }); A.get(k).s.add(m[1]); } }
const cnt = {}; for (const a of A.values()) for (const s of a.s) { cnt[a.name] = cnt[a.name] || {}; cnt[a.name][s] = (cnt[a.name][s] || 0) + 1; }
const out = {};
for (const a of A.values()) { const home = a.s.size === 1 ? [...a.s][0] : Object.entries(cnt[a.name]).sort((x, y) => y[1] - x[1])[0][0]; const k = home === 'S1N4' ? '문화' : home === 'S1N10' ? '스포츠' : null; if (!k) continue; out[a.m] = out[a.m] || {}; out[a.m][k] = (out[a.m][k] || 0) + 1; }
fs.writeFileSync(process.env.TEMP + '/area-month.json', JSON.stringify(out));
