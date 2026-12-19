#!/usr/bin/env node
// jb-recount-20261213.mjs — 2026-12-13 지시 두 가지를 새로 받은 섹션별 목록으로 집계한다(읽기만).
//  ① 기자별 월 기사 수(보도자료·오피니언·사람들 제외) — 월 70건을 넘는 기자·월이 있는가
//  ② 문화·스포츠 기사는 분류가 하나뿐이어야 한다 — 다른 목록에도 나타나는(참조섹션이 걸린) 기사가 있는가
// 목록 한 줄 = [번호, 대표 섹션 이름, 기자]. 한 기사가 여러 목록에 나타나면 그 목록 수만큼 분류가 걸린 것이다.
import fs from 'node:fs';
import { 알린다 as 바이라인규칙알린다 } from './lib/jb-byline-rule.mjs';
if (!process.argv.includes('--자가시험') && !process.argv.includes('--selftest')) 바이라인규칙알린다();   /* 사장님 2026-12-19 — 1인당 기사량 작업은 시작할 때 이 규칙을 확인한다 */
const D = 'docs/자국/' + fs.readdirSync('docs/자국').find((d) => d.includes('섹션별-기사목록-2026')) + '/';
const 일차이름 = { S1N1: '정치', S1N2: '경제', S1N3: '사회', S1N4: '문화', S1N7: '오피니언', S1N9: '포토', S1N10: '스포츠·연예', S1N11: '라이프', S1N15: '임시', S1N27: '중부매일TV', S1N29: '기획·특집', S1N30: '사람들', S1N31: '보도자료', S1N32: '충청', S1N33: '오늘의 운세' };
const 이차이름 = { S2N22: '문화 > 일반·문화', S2N23: '문화 > 공연·전시', S2N24: '문화 > 문학·출판', S2N26: '문화 > 종교', S2N27: '문화 > 학술·문화재', S2N176: '문화 > 언론', S2N183: '문화 > 영화', S2N198: '문화 > 독자권익위원회', S2N201: '문화 > 여행·레저', S2N202: '문화 > 맛·멋', S2N82: '스포츠·연예 > 스포츠' };
const 기사 = new Map(); // 번호 -> { 월, 대표, 기자, 일차:Set, 이차:Set }
const 받은 = { 일차: 0, 이차: 0 };
for (const f of fs.readdirSync(D)) {
  const m = f.match(/^(S1N\d+)(?:_(S2N\d+))?-(\d\d)\.json$/); if (!m) continue;
  const j = JSON.parse(fs.readFileSync(D + f, 'utf8'));
  if (m[2]) 받은.이차 += 1; else 받은.일차 += 1;
  for (const [번호, 대표, 기자] of j.것) {
    const k = String(번호);
    if (!기사.has(k)) 기사.set(k, { 번호: k, 월: m[3], 대표, 기자, 일차: new Set(), 이차: new Set() });
    const a = 기사.get(k);
    if (m[2]) a.이차.add(m[2]); else a.일차.add(m[1]);
  }
}
// 대표 섹션 이름 -> 그 이름이 가장 많이 나타나는 1차 섹션(= 그 이름의 본래 1차 섹션)
const 이름셈 = {};
for (const a of 기사.values()) for (const s of a.일차) { 이름셈[a.대표] = 이름셈[a.대표] || {}; 이름셈[a.대표][s] = (이름셈[a.대표][s] || 0) + 1; }
const 본래 = (a) => {
  if (a.일차.size === 1) return [...a.일차][0];
  const c = 이름셈[a.대표] || {}; return Object.entries(c).sort((x, y) => y[1] - x[1])[0]?.[0] || '';
};
for (const a of 기사.values()) a.본 = 본래(a);

// ① 기자별 월 기사 수
const 뺀다 = new Set(['S1N31', 'S1N7', 'S1N30']);
const 기자들 = (t) => String(t || '').replace(/기자/g, '').split(/[·,\/]/).map((x) => x.trim()).filter(Boolean);
const 표 = {}; // 기자 -> 월 -> 건수
let 센기사 = 0;
for (const a of 기사.values()) {
  if (뺀다.has(a.본) || !a.본) continue;
  센기사 += 1;
  for (const g of 기자들(a.기자)) { 표[g] = 표[g] || {}; 표[g][a.월] = (표[g][a.월] || 0) + 1; }
}
const 넘은 = [];
for (const [g, ms] of Object.entries(표)) for (const [m, n] of Object.entries(ms)) if (n > 70) 넘은.push({ 기자: g, 월: m, 건수: n });
넘은.sort((x, y) => x.월.localeCompare(y.월) || y.건수 - x.건수);

// ② 문화·스포츠 기사 가운데 분류가 둘 이상인 것
const 둘이상 = [];
let 문화수 = 0, 스포츠수 = 0;
for (const a of 기사.values()) {
  if (a.본 !== 'S1N4' && a.본 !== 'S1N10') continue;
  if (a.본 === 'S1N4') 문화수 += 1; else 스포츠수 += 1;
  const 다른일차 = [...a.일차].filter((s) => s !== a.본);
  if (다른일차.length || a.이차.size > 1) 둘이상.push({ 번호: a.번호, 월: a.월, 영역: a.본 === 'S1N4' ? '문화' : '스포츠', 대표: a.대표, 기자: a.기자, 걸린분류: [...[...a.이차].map((s) => 이차이름[s] || s), ...다른일차.map((s) => 일차이름[s] || s)] });
}
// 대표 분류는 다른 섹션인데 문화·스포츠 목록에 나타나는 기사(문화·스포츠가 참조섹션으로 걸린 것)
const 참조로걸린 = [];
for (const a of 기사.values()) {
  if (a.본 === 'S1N4' || a.본 === 'S1N10') continue;
  const 걸림 = [...a.일차].filter((s) => s === 'S1N4' || s === 'S1N10');
  if (걸림.length) 참조로걸린.push({ 번호: a.번호, 월: a.월, 대표: (일차이름[a.본] || a.본) + ' > ' + a.대표, 기자: a.기자, 걸린분류: 걸림.map((s) => 일차이름[s]) });
}
const 낸다 = { 만든때: new Date().toLocaleString('sv-SE'), 받은목록: 받은, 기사수: 기사.size, 센기사, 기자표: 표, 넘은, 문화수, 스포츠수, 둘이상, 참조로걸린 };
fs.writeFileSync('docs/자국/중부매일-기자월-참조섹션-재집계-20261213.json', JSON.stringify(낸다, null, 1));
console.log('lists ' + JSON.stringify(받은) + ' articles ' + 기사.size + ' counted ' + 센기사 + ' over70 ' + 넘은.length + ' culture ' + 문화수 + ' sports ' + 스포츠수 + ' multi ' + 둘이상.length + ' refOnly ' + 참조로걸린.length);
for (const x of 넘은) console.log('OVER ' + x.월 + ' ' + x.건수);
