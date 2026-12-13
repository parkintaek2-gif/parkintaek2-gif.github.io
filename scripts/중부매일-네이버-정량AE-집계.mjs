// 중부매일-네이버-정량AE-집계.mjs — 네이버 제휴 평가 규정 제8조 정량평가 A~E 가운데 집계할 수 있는 값을 월별로 낸다(읽기만).
// 사장님 2026-12-12 「A-E에 대해 네가 집계할 수 있는 항목을 집계해서 표로 만들어 이메일로 보고해」
//   node scripts/중부매일-네이버-정량AE-집계.mjs   → docs/자국/중부매일-네이버-정량AE-집계.json
import fs from 'node:fs';
import { 묶음 } from './중부매일-네이버영역-월별-센다.mjs';
const d = 'docs/자국/중부매일-유사도-2026/'; const D = 'docs/자국/중부매일-전면데스킹-20261208/';
const 저장 = new Set([...JSON.parse(fs.readFileSync(D + '저장기록-보도자료85.json', 'utf8')), ...JSON.parse(fs.readFileSync(D + '저장기록-자체80.json', 'utf8'))].filter((x) => x.된것).map((x) => String(x.번호)));
const 보도 = Object.values(JSON.parse(fs.readFileSync(d + '보도자료.json', 'utf8')));
const 월들 = []; const 기자월 = {};
for (let m = 1; m <= 11; m += 1) {
  const mm = String(m).padStart(2, '0');
  const 일반 = Object.values(JSON.parse(fs.readFileSync(d + mm + '.json', 'utf8')));
  const 보 = 보도.filter((r) => String(r.시각).slice(5, 7) === mm);
  const 높 = (a) => a.filter((r) => r.비중90 >= 60); const 지금높 = (a) => 높(a).filter((r) => !저장.has(String(r.번호)));
  const 못 = (a) => a.filter((r) => r.비중90 == null).length;
  /* 영역: 섹션별 목록(대표 분류) */
  const 영 = { 정치: 0, 경제: 0, 사회: 0, 문화: 0, 스포츠: 0 }; const 본 = new Set(); let 기획 = 0; const 기획본 = new Set();
  for (const 섹 of ['S1N1', 'S1N2', 'S1N3', 'S1N4', 'S1N10', 'S1N32', 'S1N9', 'S1N27', 'S1N29']) {
    for (const [번호, 이름] of JSON.parse(fs.readFileSync('docs/자국/중부매일-섹션별-기사목록-2026/' + 섹 + '-' + mm + '.json', 'utf8')).것) {
      if (섹 === 'S1N29' && !기획본.has(번호)) { 기획본.add(번호); 기획 += 1; }
      if (본.has(번호)) continue; 본.add(번호); const k = 묶음(이름); if (k in 영) 영[k] += 1;
    }
  }
  /* 2026-12-13 사장님 「운세도 자체기사 기준 충족하잖아. 문화이므로 평가 대상이고」 — 오늘의 운세(S1N33)를 문화와 기자별 건수에 더한다 */
  let 운세 = 0; const 운세곳 = 'docs/자국/중부매일-섹션별-기사목록-2026/S1N33-' + mm + '.json';
  if (fs.existsSync(운세곳)) for (const [번호, , 기자] of JSON.parse(fs.readFileSync(운세곳, 'utf8')).것) { if (본.has(번호)) continue; 본.add(번호); 영.문화 += 1; 운세 += 1; const k = 기자 || '(없음)'; (기자월[k] ||= {})[m] = (기자월[k][m] || 0) + 1; }
  for (const r of 일반) { const k = r.바이라인 || '(없음)'; (기자월[k] ||= {})[m] = (기자월[k][m] || 0) + 1; }
  월들.push({ 월: m, 운세, 일반: 일반.length + 운세, 보도자료: 보.length, 일반높_전: 높(일반).length, 일반높_지금: 지금높(일반).length, 보도높_전: 높(보).length, 보도높_지금: 지금높(보).length, 못잼: 못(일반) + 못(보), 영, 기획, 공통바이라인: 일반.filter((r) => r.공통바이라인).length + 보.filter((r) => r.공통바이라인).length });
}
const 비 = (높, 전체) => Math.round((1 - 높 / 전체) * 1000) / 10;
console.log('월\t일반\t보도자료\t일반 유사도높음(전→지금)\t보도 유사도높음(전→지금)\t자체비율 일반만(전→지금)\t자체비율 보도포함(전→지금)\t5영역합\t문화%\t스포츠%\t기획·특집\t공통바이라인\t못잼');
for (const r of 월들) {
  const 합 = Object.values(r.영).reduce((s, v) => s + v, 0);
  r.자체비율 = { 일반만_전: 비(r.일반높_전, r.일반), 일반만_지금: 비(r.일반높_지금, r.일반), 포함_전: 비(r.일반높_전 + r.보도높_전, r.일반 + r.보도자료), 포함_지금: 비(r.일반높_지금 + r.보도높_지금, r.일반 + r.보도자료) };
  r.영역합 = 합; r.영역비 = Object.fromEntries(Object.entries(r.영).map(([k, v]) => [k, Math.round(v / 합 * 1000) / 10]));
  console.log([r.월 + '월', r.일반, r.보도자료, r.일반높_전 + '→' + r.일반높_지금, r.보도높_전 + '→' + r.보도높_지금, r.자체비율.일반만_전 + '→' + r.자체비율.일반만_지금, r.자체비율.포함_전 + '→' + r.자체비율.포함_지금, 합, r.영역비.문화, r.영역비.스포츠, r.기획, r.공통바이라인, r.못잼].join('\t'));
}
const 줄 = Object.entries(기자월).map(([k, v]) => ({ 기자: k, 월: v, 최대: Math.max(...Object.values(v)), 평균: Math.round(Object.values(v).reduce((s, x) => s + x, 0) / Object.keys(v).length * 10) / 10, 초과월: Object.values(v).filter((x) => x > 70).length })).sort((a, b) => b.최대 - a.최대);
console.log('\n기자 ' + 줄.length + '명 · 일반 기사 월 70건 초과 기자×월 ' + 줄.reduce((s, x) => s + x.초과월, 0));
for (const x of 줄.slice(0, 12)) console.log(x.기자 + '\t최대 ' + x.최대 + '\t월평균 ' + x.평균 + '\t초과 월 ' + x.초과월);
fs.writeFileSync('docs/자국/중부매일-네이버-정량AE-집계.json', JSON.stringify({ 만든때: new Date().toLocaleString('sv-SE'), 월들, 기자: 줄 }, null, 1));
