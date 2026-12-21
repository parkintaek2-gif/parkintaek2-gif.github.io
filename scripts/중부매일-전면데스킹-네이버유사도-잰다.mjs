/**
 * 중부매일-전면데스킹-네이버유사도-잰다.mjs — 네이버 규정 방식으로 유사도를 잰다. 읽기만 한다.
 *
 * 네이버 뉴스 제휴 규정 제8조 제2항 가)호 (ㄴ)목 「유사도 높은 기사」:
 *   문장 간 유사도가 90% 이상인 문장의 비중이 기사 전체 문장의 60% 이상인 기사
 * 사장님 2026-12-08 「유사도도 네이버 기준에서 -10%P만 맞춰」
 *   ⇒ 우리 목표: 유사도 80% 이상인 문장의 비중이 전체 문장의 50% 미만 (두 수치 모두 10%p 여유)
 *
 * 견줄 글은 보도자료 원문이 없어 「고치기 전 기사 본문」으로 한다(보도자료를 거의 그대로 실은 기사들이다).
 * 문장 유사도 = 두 문장의 글자 2개 조각이 겹치는 정도(다이스 계수, 공백·문장부호 제외). 새 문장마다 원문 문장 가운데 가장 비슷한 것과 견준다.
 *
 *   node scripts/중부매일-전면데스킹-네이버유사도-잰다.mjs            (고친것 전체)
 *   node scripts/중부매일-전면데스킹-네이버유사도-잰다.mjs --폴더 가볍게  (고친것 대신 다른 폴더)
 */
import fs from 'node:fs';
const D = 'docs/자국/중부매일-전면데스킹-20261208/';
const i = process.argv.indexOf('--폴더');
const 폴더 = i > 0 ? process.argv[i + 1] : '고친것';
const 묶음 = {};
for (const f of fs.readdirSync(D + '묶음')) for (const x of JSON.parse(fs.readFileSync(D + '묶음/' + f, 'utf8'))) 묶음[x.번호] = x;
const 다듬 = (t) => String(t).replace(/[^0-9A-Za-z가-힣]/g, '');
export const 문장들 = (t) => String(t).replace(/［[^］]*］|\[중부매일[^\]]*\]/g, ' ').split(/(?<=[다요죠음함임됨][.!?]["”’']?)\s+|\n+/).map((s) => s.trim()).filter((s) => 다듬(s).length >= 8);
const 조각 = (s) => { const d = 다듬(s); const m = new Map(); for (let k = 0; k + 2 <= d.length; k += 1) { const g = d.slice(k, k + 2); m.set(g, (m.get(g) || 0) + 1); } return m; };
export function 문장유사도(a, b) {
  const x = 조각(a); const y = 조각(b); let 겹 = 0; let nx = 0; let ny = 0;
  for (const v of x.values()) nx += v; for (const v of y.values()) ny += v;
  for (const [g, v] of x) if (y.has(g)) 겹 += Math.min(v, y.get(g));
  return nx + ny ? (2 * 겹) / (nx + ny) : 0;
}
export function 재기(새본문, 원본문) {
  const 새 = 문장들(새본문); const 원 = 문장들(원본문);
  const 값 = 새.map((s) => Math.max(0, ...원.map((o) => 문장유사도(s, o))));
  const n90 = 값.filter((v) => v >= 0.9).length; const n80 = 값.filter((v) => v >= 0.8).length;
  /* 보도자료 기준 — 사장님 2026-12-11 「문장간 유사도 85 이상인 문장의 비중이 전체 문장의 50%이상」「보도자료의 경우야」 */
  const n85 = 값.filter((v) => v >= 0.85).length;
  /* 사장님 2026-12-21 — 매월 1일 정기 검사 전용 기준(88%·58%)에 쓴다. 다른 판정은 그대로 85%·55% */
  const n88 = 값.filter((v) => v >= 0.88).length;
  return { 문장수: 새.length, n90, n88, n85, n80, 비중88: 새.length ? Math.round((n88 / 새.length) * 100) : 0, 비중90: 새.length ? Math.round((n90 / 새.length) * 100) : 0, 비중85: 새.length ? Math.round((n85 / 새.length) * 100) : 0, 비중80: 새.length ? Math.round((n80 / 새.length) * 100) : 0 };
}
if (process.argv[1] && process.argv[1].endsWith('네이버유사도-잰다.mjs')) {
  let 통과 = 0; let 걸림 = 0;
  for (const f of fs.readdirSync(D + 폴더).filter((x) => x.endsWith('.json')).sort()) {
    const g = JSON.parse(fs.readFileSync(D + 폴더 + '/' + f, 'utf8'));
    const o = 묶음[g.번호];
    if (!o || g.버림 || !g.문단) continue;
    const r = 재기(g.문단.join('\n'), o.원본문);
    const 됨 = r.비중80 < 50;
    if (됨) 통과 += 1; else 걸림 += 1;
    console.log(g.번호 + ' ' + (됨 ? '🟢' : '🔴') + ' 문장 ' + r.문장수 + ' · 80% 이상 ' + r.n80 + '개(' + r.비중80 + '%) · 90% 이상 ' + r.n90 + '개(' + r.비중90 + '%)');
  }
  console.log('목표(80% 이상 문장이 50% 미만) 통과 ' + 통과 + ' · 걸림 ' + 걸림);
}
