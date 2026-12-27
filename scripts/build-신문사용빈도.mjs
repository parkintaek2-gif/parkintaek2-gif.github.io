#!/usr/bin/env node
// 저장된 신문 기사 본문에서 표준국어대사전 순한글이 실제로 쓰인 기사 비율을 계산한다. 결과: data/순한글-신문빈도.json
// 사장님 2026-12-27 「순한글 사전 다운로드 했다며」「현대 한국어로」 — 사전에 순한글로 있고 신문에서 거의 쓰지 않는 표현을 차단 목록으로 삼는다.
import fs from 'node:fs'; import path from 'node:path'; import { 덩어리에서찾는다 } from './잰다-한자어로-썼나.mjs'; import { 사전고유어 } from '../data/사전-고유어-전부.js';
const 고유어 = new Set(사전고유어); const 글들 = new Map(); const 넣는다 = (t) => { if (typeof t === 'string' && t.length > 300 && /[가-힣]{2}/.test(t)) { const k = t.replace(/\s+/g, '').slice(20, 90); if (!글들.has(k)) 글들.set(k, t); } };
const 파고든다 = (o, d = 0) => { if (d > 6 || !o) return; if (Array.isArray(o)) o.forEach((x) => 파고든다(x, d + 1)); else if (typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (/본문/.test(k) && typeof v === 'string') 넣는다(v); else if (typeof v === 'object') 파고든다(v, d + 1); } };
const 훑다 = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) 훑다(p); else if (/\.json$/.test(e.name) && fs.statSync(p).size < 8e7) { try { 파고든다(JSON.parse(fs.readFileSync(p, 'utf8'))); } catch { /* 형식이 다른 파일 */ } } } };
for (const d of fs.readdirSync('docs/자국')) if (/^중부매일-(유사도|전면데스킹|재분류|판매정보)/.test(d) && fs.statSync('docs/자국/' + d).isDirectory()) 훑다('docs/자국/' + d);
const 셈 = {}; for (const t of 글들.values()) { const 본 = new Set(); for (const w of t.match(/[가-힣]+/g) || []) { const f = 덩어리에서찾는다(w, 고유어); if (f) 본.add(f); } for (const f of 본) 셈[f] = (셈[f] || 0) + 1; }
fs.writeFileSync('data/순한글-신문빈도.json', JSON.stringify({ 기사수: 글들.size, 날짜: new Date().toLocaleString('sv-SE'), 셈 })); console.log('기사', 글들.size, '순한글', Object.keys(셈).length);
