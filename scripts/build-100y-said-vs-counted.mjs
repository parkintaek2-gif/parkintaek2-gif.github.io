#!/usr/bin/env node
/**
 * build-100y-said-vs-counted.mjs — 백년지도 「흔히 듣는 말과 공식 통계」 페이지 자료를 KOSIS에서 받는다.
 *
 * 받는 표 (모두 orgId 101)
 *   DT_1B26001_A04   국내인구이동통계 「시도/성/연령(5세)별 이동자수」      연간, 최신 1개 연도
 *   DT_1B8000F       인구동향조사 「인구동태건수 및 동태율 추이」          연간, 1970~최신
 *   DT_1DA7E08S_NEW  경제활동인구조사 「직업별 취업자」                   연간, 2013~최신
 *   DT_1ES3B28J      지역별고용조사 「전국 직업/연령/교육정도/종사상지위별 취업자」 반기, 최신 1개 반기
 *
 * 실행   node --env-file=.env scripts/build-100y-said-vs-counted.mjs
 * 결과   src/data/100yearmap/said-vs-counted.json
 *
 * 받은 값이 비었거나 「-」이면 null 로 둔다. 0 을 넣지 않는다.
 * 응답이 403·429 이면 그 자리에서 멈춘다.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const KEY = process.env.KOSIS_API_KEY;
if (!KEY) { console.error('KOSIS_API_KEY 가 없다 — node --env-file=.env 로 실행한다'); process.exit(1); }

const 쉼 = (ms) => new Promise((r) => setTimeout(r, ms));
const 수 = (v) => (v == null || v === '' || v === '-' || Number.isNaN(Number(v)) ? null : Number(v));

async function 받기(tbl, 조건) {
  const u = 'https://kosis.kr/openapi/Param/statisticsParameterData.do?method=getList'
    + `&apiKey=${KEY}&format=json&jsonVD=Y&orgId=101&tblId=${tbl}&${조건}`;
  const r = await fetch(u);
  if (r.status === 403 || r.status === 429) { console.error(`${tbl} — HTTP ${r.status}. 멈춘다`); process.exit(2); }
  const j = JSON.parse(await r.text());
  if (!Array.isArray(j) || !j.length) throw new Error(`${tbl} — ${JSON.stringify(j).slice(0, 200)}`);
  await 쉼(2000);
  return j;
}
const 수정일 = (rows) => rows.reduce((m, x) => (x.LST_CHN_DE > m ? x.LST_CHN_DE : m), '');
const 짧은 = (s) => s.replace(/특별자치시|특별자치도|특별시|광역시/, '')
  .replace(/^(충청|전라|경상)(북|남)도$/, (_, a, b) => ({ 충청: '충', 전라: '전', 경상: '경' })[a] + b).replace(/도$/, '');

/* ── 1. 시도 간 이동 ─────────────────────────────────────────── */
const 이동원 = await 받기('DT_1B26001_A04', 'itmId=T25+T40+T50+&objL1=ALL&objL2=0&objL3=ALL&prdSe=Y&newEstPrdCnt=1');
const 이동연도 = 이동원[0].PRD_DE;
const 연령이름 = new Map();
const 이동표 = new Map();
for (const x of 이동원) {
  연령이름.set(x.C3, x.C3_NM.replace(/\s/g, ''));
  if (!이동표.has(x.C1)) 이동표.set(x.C1, { 코드: x.C1, 이름: x.C1_NM, 칸: {} });
  const 칸 = (이동표.get(x.C1).칸[x.C3] ??= {});
  칸[{ T25: '순이동', T40: '전입', T50: '전출' }[x.ITM_ID]] = 수(x.DT);
}
const 연령코드 = [...연령이름.keys()].filter((c) => c !== '000').sort();
const 묶음 = { '20대': ['120', '130'], '30대': ['150', '160'], '40대': ['180', '190'], '50대': ['210', '230'], '60대': ['260', '280'], '70세 이상': ['310', '330', '340'] };
const 더하기 = (칸, 코드들, 키) => {
  let t = 0;
  for (const c of 코드들) { const v = 칸[c]?.[키]; if (v == null) return null; t += v; }
  return t;
};
const 이동정리 = (r) => {
  const 나이대 = {};
  for (const [이름, 코드들] of Object.entries(묶음)) {
    const 전입 = 더하기(r.칸, 코드들, '전입');
    const 전출 = 더하기(r.칸, 코드들, '전출');
    나이대[이름] = { 전입, 전출, 순이동: 전입 == null || 전출 == null ? null : 전입 - 전출 };
  }
  return {
    코드: r.코드, 이름: r.이름, 짧은: r.코드 === '00' ? '전국' : 짧은(r.이름),
    전체: { 전입: r.칸['000']?.전입 ?? null, 전출: r.칸['000']?.전출 ?? null, 순이동: r.칸['000']?.순이동 ?? null },
    나이대,
    다섯살: 연령코드.map((c) => ({ 칸: 연령이름.get(c), 전입: r.칸[c]?.전입 ?? null, 전출: r.칸[c]?.전출 ?? null })),
  };
};
const 이동전국 = 이동정리(이동표.get('00'));
const 이동시도 = [...이동표.values()].filter((r) => r.코드 !== '00').map(이동정리);
/* 자가대조 — 표가 주는 순이동(T25)과 시도간전입 − 시도간전출이 같은가 */
let 이동어긋남 = 0;
for (const r of 이동표.values()) for (const c of Object.keys(r.칸)) {
  const k = r.칸[c];
  if (k.순이동 != null && k.전입 != null && k.전출 != null && k.순이동 !== k.전입 - k.전출) 이동어긋남++;
}

/* ── 2. 혼인 건수·조혼인율 ───────────────────────────────────── */
const 혼인원 = await 받기('DT_1B8000F', 'itmId=ALL&objL1=41+42+&prdSe=Y&startPrdDe=1970&endPrdDe=2030');
const 혼인표 = new Map();
for (const x of 혼인원) {
  const r = 혼인표.get(x.PRD_DE) ?? { 연도: x.PRD_DE, 혼인건수: null, 조혼인율: null };
  if (x.C1 === '41') r.혼인건수 = 수(x.DT);
  if (x.C1 === '42') r.조혼인율 = 수(x.DT);
  혼인표.set(x.PRD_DE, r);
}
const 혼인 = [...혼인표.values()].filter((r) => r.혼인건수 != null || r.조혼인율 != null).sort((a, b) => a.연도.localeCompare(b.연도));

/* ── 3. 직업별 취업자 (연간) ─────────────────────────────────── */
const 직업원 = await 받기('DT_1DA7E08S_NEW', 'itmId=T30+&objL1=ALL&prdSe=Y&startPrdDe=2013&endPrdDe=2030');
const 직업표 = new Map();
for (const x of 직업원) {
  if (x.C1_NM.startsWith('*')) continue;
  if (!직업표.has(x.C1)) 직업표.set(x.C1, { 코드: x.C1, 이름: x.C1_NM.replace(/^\d\s*/, ''), 연도: {} });
  직업표.get(x.C1).연도[x.PRD_DE] = 수(x.DT);
}
const 직업연도들 = [...new Set(직업원.map((x) => x.PRD_DE))].sort();
const 직업 = [...직업표.values()].sort((a, b) => a.코드.localeCompare(b.코드));

/* ── 4. 직업 × 연령 (반기) ───────────────────────────────────── */
const 연령항목 = { T00: '취업자', T20: '15~29세', T21: '30~39세', T22: '40~49세', T23: '50~59세', T24: '60세 이상' };
const 연령원 = await 받기('DT_1ES3B28J', `itmId=${Object.keys(연령항목).join('+')}+&objL1=0+1+2+3+4+5+6+7+8+9+&prdSe=H&newEstPrdCnt=1`);
const 연령표 = new Map();
for (const x of 연령원) {
  if (!연령표.has(x.C1)) 연령표.set(x.C1, { 코드: x.C1, 이름: x.C1_NM });
  연령표.get(x.C1)[연령항목[x.ITM_ID]] = 수(x.DT);
}
const 반기이름 = (p) => `${p.slice(0, 4)}년 ${p.slice(4) === '01' ? '상반기' : p.slice(4) === '02' ? '하반기' : p.slice(4)}`;
const 직업연령 = [...연령표.values()].sort((a, b) => a.코드.localeCompare(b.코드));

const 결과 = {
  무엇: '흔히 듣는 말에 대응하는 공식 통계 — 시도 간 이동·혼인·직업별 취업자',
  만든날: new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }),
  이용허락범위: 'KOSIS 통계정보 활용약관 제8조 — 상업적 활용 가능',
  이동: {
    출처: { 기관: '국가데이터처(통계청)', 통계: '국내인구이동통계', 표: '시도/성/연령(5세)별 이동자수', 창구: 'KOSIS', orgId: '101', tblId: 'DT_1B26001_A04', 기준: `${이동연도}년`, 단위: '명', KOSIS수정일: 수정일(이동원) },
    연도: 이동연도,
    정의: '순이동 = 시도간전입 − 시도간전출. 나이대 값은 5세 칸을 더한 것',
    전국: 이동전국,
    시도: 이동시도,
    자가대조: { 무엇: '표의 순이동 항목과 시도간전입 − 시도간전출이 다른 칸 수', 어긋난칸: 이동어긋남 },
  },
  혼인: {
    출처: { 기관: '국가데이터처(통계청)', 통계: '인구동향조사', 표: '인구동태건수 및 동태율 추이(출생,사망,혼인,이혼)', 창구: 'KOSIS', orgId: '101', tblId: 'DT_1B8000F', 기준: `${혼인[0].연도}~${혼인.at(-1).연도}년`, 단위: '건 · 인구 1천 명당 건', KOSIS수정일: 수정일(혼인원) },
    연도별: 혼인,
  },
  직업: {
    출처: { 기관: '국가데이터처(통계청)', 통계: '경제활동인구조사', 표: '직업별 취업자', 창구: 'KOSIS', orgId: '101', tblId: 'DT_1DA7E08S_NEW', 기준: `${직업연도들[0]}~${직업연도들.at(-1)}년 연간`, 단위: '천 명', KOSIS수정일: 수정일(직업원) },
    연도들: 직업연도들,
    직업별: 직업,
  },
  직업연령: {
    출처: { 기관: '국가데이터처(통계청)', 통계: '지역별고용조사', 표: '전국 직업/연령/교육정도/종사상지위별 취업자', 창구: 'KOSIS', orgId: '101', tblId: 'DT_1ES3B28J', 기준: 반기이름(연령원[0].PRD_DE), 단위: '천 명', KOSIS수정일: 수정일(연령원) },
    시점: 연령원[0].PRD_DE,
    직업별: 직업연령,
  },
};

const 길 = path.join(ROOT, 'src/data/100yearmap/said-vs-counted.json');
fs.writeFileSync(길, JSON.stringify(결과, null, 1) + '\n');
console.log(`저장 ${길}`);
console.log(`이동 ${이동연도}년 · 시도 ${이동시도.length} · 어긋난 칸 ${이동어긋남}`);
console.log(`혼인 ${혼인[0].연도}~${혼인.at(-1).연도} · ${혼인.length}개 연도`);
console.log(`직업 ${직업연도들[0]}~${직업연도들.at(-1)} · ${직업.length}줄`);
console.log(`직업연령 ${연령원[0].PRD_DE} · ${직업연령.length}줄`);
