#!/usr/bin/env node
/**
 * 중부매일-운세-모의누적-잰다.mjs — 오늘의 운세(띠별·별자리) 원고를 날마다 «지금 생성기»로 지어,
 * 앞서 나간 우리 운세 전부와 문장 단위로 견준다. 읽기만 한다 — CMS 에 접속하지 않는다.
 *
 * 사장님 2026-12-12 「운세 중 박인택 기자가 쓴 기사는 네이버 기준(문장 간 유사도 90% 이상 문장의 비중이
 *   기사 전체 문장의 60% 이상이면 유사도 높은 기사)에 맞춰 자체기사인지 판정하고, 요건에 미치지 못하면 유사도를 낮춰 수정할 것」
 * 목표(사장님 2026-12-08 「네이버 기준에서 -10%P」): 모든 기사에서 80% 이상 문장 비중 50% 미만.
 *
 * 측정 방법은 `중부매일-운세-자체기사-판정.mjs` 와 같다 —
 *   본문 HTML 에서 figure·태그를 걷고(글로), `문장들` 로 나누고, 문장마다 «그 기사보다 앞서 나간 우리 운세 전부»의
 *   모든 문장과 `문장유사도`(글자 2개 조각 다이스 계수)로 견줘 가장 큰 값을 잡는다.
 *   같은 날은 띠별(00:05)이 별자리(00:30)보다 먼저 나가므로 별자리는 그날 띠별까지 견준다.
 * 빨리 재려고 후보를 먼저 거른다(드문 조각 앞부분 걸러내기). 80% 이상이 될 수 있는 후보는 빠짐없이 남기고,
 *   남은 후보는 `문장유사도` 로 다시 정확히 잰다 — 판정 값은 원래 함수가 낸다.
 *
 *   node scripts/중부매일-운세-모의누적-잰다.mjs [--시작 2026-11-19] [--끝 2027-03-31] [--자세히 2026-12-12]
 *   결과: docs/자국/중부매일-운세-모의누적.json · docs/자국/중부매일-운세-모의누적.tsv
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { 문장들, 문장유사도 } from './중부매일-전면데스킹-네이버유사도-잰다.mjs';

const KL = 'C:/Users/User/Documents/GitHub/klifemap';
const K = createRequire(KL + '/package.json');
const 띠원고 = K(KL + '/astro/cms원고-띠별.js');
const 별원고 = K(KL + '/astro/cms원고.js');
const { 오늘의별자리자료 } = K(KL + '/astro/오늘의별자리자료.js');
const { 열두띠수집 } = await import(pathToFileURL(KL + '/scripts/독립파일/CMS원고생성-띠별.mjs').href);

const 인자 = (이름, 기본) => { const i = process.argv.indexOf(이름); return i > 0 ? process.argv[i + 1] : 기본; };
const 읽날 = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const 시작 = 읽날(인자('--시작', '2026-11-19'));
const 끝 = 읽날(인자('--끝', '2027-03-31'));
const 자세히 = 인자('--자세히', null);
const 두 = (n) => String(n).padStart(2, '0');
const 날글 = (d) => d.getFullYear() + '-' + 두(d.getMonth() + 1) + '-' + 두(d.getDate());

/* 판정 도구와 같은 글로 바꾸기 */
const 글로 = (h) => String(h || '').replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<br\s*\/?>/g, '\n').replace(/<\/p>/g, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/[ \t]+/g, ' ');

/* 후보 거르기용 조각 — `문장유사도` 의 다듬·조각과 같은 규칙 */
const 다듬 = (t) => String(t).replace(/[^0-9A-Za-z가-힣]/g, '');
function 낱조각(s) {
  const d = 다듬(s); const 셈 = new Map(); const 낱 = [];
  for (let k = 0; k + 2 <= d.length; k += 1) {
    const g = d.slice(k, k + 2); const n = (셈.get(g) || 0) + 1; 셈.set(g, n); 낱.push(g + '#' + n);
  }
  return 낱;
}

/* ── 원고를 모두 짓는다 ─────────────────────────────── */
const 기사들 = [];
for (let d = new Date(시작); d <= 끝; d.setDate(d.getDate() + 1)) {
  const 날 = { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() };
  const 모음 = 열두띠수집(날);
  const 띠 = 모음 ? 띠원고.원고생성(모음, 날) : null;
  if (!띠) throw new Error('띠별 원고를 못 지었다 ' + 날글(d));
  기사들.push({ 날: 날글(d), 갈래: '띠별', 문장: 문장들(글로(띠.본문)) });
  const 별 = 별원고.원고만들기(오늘의별자리자료('ko', 날));
  if (!별) throw new Error('별자리 원고를 못 지었다 ' + 날글(d));
  기사들.push({ 날: 날글(d), 갈래: '별자리', 문장: 문장들(글로(별.글)) });
}

/* 조각이 얼마나 흔한지 — 드문 것부터 본다 */
const 빈도 = new Map();
for (const a of 기사들) for (const s of a.문장) for (const g of 낱조각(s)) 빈도.set(g, (빈도.get(g) || 0) + 1);

/* ── 앞선 것과 견준다 ────────────────────────────────── */
const 같은글 = new Map();       /* 다듬은 글 → 번호 */
const 앞글 = [];                 /* 번호 → 원래 문장 */
const 색인 = new Map();          /* 조각 → [번호] */
function 넣기(s) {
  const key = 다듬(s);
  if (같은글.has(key)) return;
  const id = 앞글.length; 앞글.push(s); 같은글.set(key, id);
  for (const g of new Set(낱조각(s))) { if (!색인.has(g)) 색인.set(g, []); 색인.get(g).push(id); }
}
function 가장비슷(s) {
  const key = 다듬(s);
  if (같은글.has(key)) return { 값: 1, 짝: 앞글[같은글.get(key)] };
  const 낱 = 낱조각(s);
  if (!낱.length) return { 값: 0, 짝: null };
  const 차례 = [...낱].sort((a, b) => (빈도.get(a) || 0) - (빈도.get(b) || 0));
  const 앞길이 = 낱.length - Math.ceil((0.8 / 1.2) * 낱.length) + 1;   /* 다이스 0.8 ⇒ 겹침 ≥ 2/3·n */
  const 후보 = new Set();
  for (const g of 차례.slice(0, Math.max(1, 앞길이))) for (const id of (색인.get(g) || [])) 후보.add(id);
  let 값 = 0; let 짝 = null;
  for (const id of 후보) { const v = 문장유사도(s, 앞글[id]); if (v > 값) { 값 = v; 짝 = 앞글[id]; } }
  return { 값, 짝 };
}

const 결과 = [];
for (const a of 기사들) {
  const 값들 = a.문장.map((s) => 가장비슷(s));
  const n90 = 값들.filter((v) => v.값 >= 0.9).length; const n80 = 값들.filter((v) => v.값 >= 0.8).length;
  const r = { 날: a.날, 갈래: a.갈래, 문장수: a.문장.length,
    비중90: a.문장.length ? Math.round((n90 / a.문장.length) * 1000) / 10 : 0,
    비중80: a.문장.length ? Math.round((n80 / a.문장.length) * 1000) / 10 : 0 };
  r.판정 = r.비중90 >= 60 ? '유사도 높은 기사' : '자체기사';
  r.목표충족 = r.비중80 < 50;
  결과.push(r);
  if (자세히 && a.날 === 자세히) {
    console.log('── ' + a.날 + ' ' + a.갈래 + ' — 80% 이상 문장');
    a.문장.forEach((s, i) => { if (값들[i].값 >= 0.8) console.log(Math.round(값들[i].값 * 100) + '% ' + s + '\n      ↔ ' + 값들[i].짝); });
  }
  for (const s of a.문장) 넣기(s);
}

fs.writeFileSync('docs/자국/중부매일-운세-모의누적.json', JSON.stringify(결과, null, 1), 'utf8');
fs.writeFileSync('docs/자국/중부매일-운세-모의누적.tsv',
  ['날\t갈래\t문장수\t비중90(%)\t비중80(%)\t판정\t목표(80%/50%)']
    .concat(결과.map((r) => [r.날, r.갈래, r.문장수, r.비중90, r.비중80, r.판정, r.목표충족 ? '충족' : '미달'].join('\t'))).join('\n') + '\n', 'utf8');

for (const 갈래 of ['띠별', '별자리']) {
  const 묶 = 결과.filter((r) => r.갈래 === 갈래);
  const 큰80 = 묶.reduce((m, r) => (r.비중80 > m.비중80 ? r : m), 묶[0]);
  const 큰90 = 묶.reduce((m, r) => (r.비중90 > m.비중90 ? r : m), 묶[0]);
  console.log(`■ ${갈래} ${묶.length}건 · 비중80 최대 ${큰80.비중80}% (${큰80.날}) · 비중90 최대 ${큰90.비중90}% (${큰90.날}) · 목표 미달 ${묶.filter((r) => !r.목표충족).length}건 · 유사도 높은 기사 ${묶.filter((r) => r.판정 !== '자체기사').length}건`);
}
const 미달 = 결과.filter((r) => !r.목표충족);
console.log(`■ 전체 ${결과.length}건 · 목표(80% 이상 문장 비중 50% 미만) 미달 ${미달.length}건` + (미달.length ? ' — ' + 미달.slice(0, 8).map((r) => r.날 + r.갈래 + ' ' + r.비중80 + '%').join(', ') : ''));
process.exit(미달.length ? 1 : 0);
