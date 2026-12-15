#!/usr/bin/env node
// jb-budongsan-scan-20261215.mjs — 읽기만 한다. 사장님 2026-12-15 「2026년에 출고한 구민정의 부동산 사용설명서를 외부칼럼의 기고로 재분류해. 다른 참조섹션은 모두 다 지우고.」
// ① CMS 검색에서 2026년 「부동산 사용설명서」 기사 목록 ② 1512090 서식에서 오피니언>외부칼럼 아래 연재(3차) 선택지 ③ 각 기사의 현재 분류·참조섹션·승인 상태를 docs/자국/jb-budongsan-plan-20261215.json 에 적는다.
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 찾는다 } from './중부매일-기사검색.mjs';
const lib = await import('./' + fs.readdirSync('scripts').find((f) => f.includes('기자와분류-바꾼다')));
const { 서식주소, 상태글, 골라넣기글 } = lib;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const readRefs = "(() => JSON.stringify([...document.querySelectorAll('#refer-section-list-div .refer-section-div')].map((d) => [...d.querySelectorAll('select')].map((s) => ({ v: s.value, t: ((s.selectedOptions[0] || {}).text || '').trim() })))))()";
const r = await 찾는다({ 낱말: '부동산 사용설명서', 부터: '2026-01-01', 까지: '2026-12-31' }, { 최대쪽: 10 });
const 것 = (r.것 || []).filter((x) => /부동산 사용설명서/.test(JSON.stringify(x)));
console.log('검색 ' + (r.것 || []).length + ' · 제목 맞음 ' + 것.length + (r.오류 ? ' · ' + r.오류 : ''));
const out = [];
let opts = null;
for (const x of 것) {
  const 번호 = String(x.번호 || x.idxno || x.id || '');
  if (!번호) { console.log('번호 없음', JSON.stringify(x).slice(0, 200)); continue; }
  const row = await 새탭에서(서식주소(번호), async (c) => {
    await 자리잡기(c, { 최대: 45000 }); await wait(3000);
    const s = JSON.parse(String(await 재기(c, 상태글, 25000)));
    const refs = JSON.parse(String(await 재기(c, readRefs, 25000))).filter((q) => q[0] && q[0].v);
    if (!opts) {
      await 재기(c, 골라넣기글('#sectionCode', 'S1N7'), 25000); await wait(2500);
      await 재기(c, 골라넣기글('#subSectionCode', 'S2N149'), 25000); await wait(2500);
      opts = JSON.parse(String(await 재기(c, "JSON.stringify([...document.querySelectorAll('#serialCode option')].map((o) => o.value + '=' + o.text.trim()))", 25000)));
    }
    return { 번호, 제목: s.제목, 기자: s.기자명, 노출: s.노출날 + ' ' + s.노출시각, 승인: s.승인, 주: s.섹션1글 + ' > ' + s.섹션2글 + (s.연재글 ? ' > ' + s.연재글 : ''), 주코드: [s.섹션1, s.섹션2, s.연재], 참조: refs.map((q) => q.map((c2) => c2.t).filter(Boolean).join(' > ')) };
  });
  console.log(row.번호 + ' | ' + row.노출 + ' | ' + (row.승인 ? '승인' : '미승인') + ' | ' + row.기자 + ' | ' + row.주 + ' | 참조 ' + (row.참조.join(' / ') || '없음') + ' | ' + row.제목);
  out.push(row);
  await wait(3000);
}
console.log('외부칼럼 연재 선택지: ' + JSON.stringify(opts));
fs.writeFileSync('docs/자국/jb-budongsan-plan-20261215.json', JSON.stringify({ 연재선택지: opts, 기사: out }, null, 1));
