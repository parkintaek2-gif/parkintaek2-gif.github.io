#!/usr/bin/env node
// 중부매일-미승인후보-20261215.mjs — 읽기만 한다. CMS를 바꾸지 않는다.
// 사장님 2026-12-15 「1. 외부칼럼 중 <미승인: 삭제는 안 함>으로 바꿀만 한 걸 리스트업해 2. 인사, 부음 등을 같은 날 인사를 다 모아서 인사 1건, 부음 1건 씩으로
//   바꾸면 몇 건이 되는 지 집계해 3. 기자명 변경 후에도 초과되는 보도자료 중 <미승인>으로 할 만한 걸 리스트 업 해」
// 전제: 한도 70건/월, 외부 필진 1명 합산·사설 제외·김성식 기자 9월부터 상시, 정정·반론보도와 알림은 손대지 않는다.
//   부동산 사용설명서 14건 재분류(바이라인 중부매일)를 반영한다.
// → docs/자국/중부매일-미승인후보-20261215.json
import fs from 'node:fs';

/* 2026-12-16 사장님 「4번은 바로 수정해」 — 바이라인에 「기자」가 빠진 상시 기자 기사(예: 「이장희」)와
 * 김성식 환경생태전문기자(9월부터 상시)를 그 기자 수에 넣는다. 전에는 외부 필진 묶음에 들어가거나 아무 데도 안 들어갔다. */
const 기자꼴 = (b) => /^[가-힣]{2,4}\s*(수습)?기자(\s*·\s*[가-힣]{2,4}\s*(수습)?기자)*$/.test(b) || /^[가-힣]{2,4}(·[가-힣]{2,4})*\s*(수습)?기자$/.test(b);
const 알려진기자 = (() => { const s = new Set(); const 방 = 'docs/자국/중부매일-섹션별-기사목록-2026/';
  for (const f of fs.readdirSync(방)) for (const [, , by] of JSON.parse(fs.readFileSync(방 + f, 'utf8')).것) if (기자꼴(by || '')) for (const x of String(by).replace(/\s*(수습)?기자/g, '').split('·')) s.add(x.trim()); return s; })();
const 맨이름 = (b) => /^[가-힣]{2,4}(·[가-힣]{2,4})*$/.test(b) && String(b).split('·').every((x) => 알려진기자.has(x));
const 김성식상시 = (b, m) => /김성식/.test(b) && /전문기자/.test(b) && m >= 9;
const 상시 = (b, m = 12) => 기자꼴(b) || 맨이름(b) || 김성식상시(b, m);
const 사람 = (b) => String(b).replace(/\s*환경생태전문기자/g, '').replace(/\s*(수습)?기자/g, '').split('·').map((s) => s.trim()).filter(Boolean);

const 한도 = 70;
const 월들 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const 목록방 = 'docs/자국/중부매일-섹션별-기사목록-2026/';
const 제목방 = 'docs/자국/중부매일-섹션별-기사목록-제목-2026/';
const 바꾼것 = new Set(JSON.parse(fs.readFileSync('docs/자국/jb-budongsan-done-20261215.json', 'utf8')).filter((x) => x.ok && !x.dry).map((x) => String(x.번호)));

/* 제목·시각 */
const 제목 = new Map();
for (const f of fs.readdirSync(제목방)) for (const r of JSON.parse(fs.readFileSync(제목방 + f, 'utf8')).것) if (!제목.has(String(r[0]))) 제목.set(String(r[0]), { 섹이름: r[1], by: r[2], 제목: r[3], 시각: r[4] });
const 보도 = JSON.parse(fs.readFileSync('docs/자국/중부매일-유사도-2026/보도자료.json', 'utf8'));
const 보도정보 = new Map(Object.values(보도).map((r) => [String(r.번호), r]));
const 다시씀 = new Set();
for (const f of ['저장기록-보도자료85.json', '저장기록-자체80.json']) { try { for (const x of JSON.parse(fs.readFileSync('docs/자국/중부매일-전면데스킹-20261208/' + f, 'utf8'))) if (x.된것) 다시씀.add(String(x.번호)); } catch { /* 없으면 그만 */ } }

/* 월별 기사(정량 집계와 같은 방식: 대표 섹션 파일 우선, 번호로 한 번만) */
const 월기사 = {};
for (const m of 월들) {
  const mm = String(m).padStart(2, '0');
  const 파일 = fs.readdirSync(목록방).filter((f) => f.endsWith('-' + mm + '.json')).sort((a, b) => a.includes('_') - b.includes('_'));
  const 기사 = new Map();
  for (const f of 파일) { const 섹 = f.replace('-' + mm + '.json', '').split('_')[0]; for (const [n, sub, by] of JSON.parse(fs.readFileSync(목록방 + f, 'utf8')).것) if (!기사.has(String(n))) 기사.set(String(n), 바꾼것.has(String(n)) ? { 섹: 'S1N7', sub: '외부칼럼', by: '중부매일' } : { 섹, sub, by: by || '(없음)' }); }
  월기사[m] = 기사;
}

/* 외부 필진 묶음(사설 제외, 김성식 9월부터 상시) */
const 외부인가 = (a, m) => { if (상시(a.by, m)) return false; if (a.섹 === 'S1N7' && a.sub === '사설') return false; if (/전문기자/.test(a.by) && /김성식/.test(a.by) && m >= 9) return false; return true; };
const 사람들갈래 = (t) => { const s = String(t || ''); if (/정정|반론/.test(s)) return '정정·반론'; if (/^\s*\[?알림\]?|알림\]/.test(s)) return '알림'; if (/부음|별세|부고/.test(s)) return '부음'; if (/인사|승진|전보|임명/.test(s)) return '인사'; if (/결혼|화촉/.test(s)) return '결혼'; if (/오신 ?손님/.test(s)) return '오신손님'; return '그 밖'; };

const 표 = { 외부: {}, 사람들: {}, 외부칼럼: {} };
const 사람들목록 = [];
for (const m of 월들) {
  let 외 = 0; const 사 = {}; const 날별 = {};
  for (const [n, a] of 월기사[m]) {
    if (!외부인가(a, m)) continue;
    외 += 1;
    if (a.섹 === 'S1N30') {
      const t = 제목.get(n) || {}; const g = 사람들갈래(t.제목 || a.sub); const 날 = String(t.시각 || '').slice(0, 10) || '날짜 모름';
      사[g] = (사[g] || 0) + 1; ((날별[g] ||= {})[날] ||= []).push(n);
      사람들목록.push({ 월: m, 번호: n, 갈래: g, 날, 제목: t.제목 || '', 하위: a.sub });
    }
  }
  /* 같은 날 같은 갈래는 1건으로 — 인사·부음(사장님 지시). 결혼·오신손님은 같은 방식으로 따로 보인다. 정정·알림은 그대로. */
  const 묶은수 = {}; for (const [g, o] of Object.entries(날별)) 묶은수[g] = ['인사', '부음', '결혼', '오신손님'].includes(g) ? Object.keys(o).length : Object.values(o).reduce((s, x) => s + x.length, 0);
  표.외부[m] = 외; 표.사람들[m] = { 지금: 사, 묶은뒤: 묶은수 };
}
console.log('■ 2. 인사·부음 같은 날 1건으로 묶으면 (외부 필진, 1~11월)');
const 합 = (o, k) => 월들.reduce((s, m) => s + ((표.사람들[m][o] || {})[k] || 0), 0);
for (const g of ['인사', '부음', '결혼', '오신손님', '정정·반론', '알림', '그 밖']) console.log('  ' + g + ': ' + 합('지금', g) + '건 → ' + 합('묶은뒤', g) + '건  | 월별 ' + 월들.map((m) => m + '월 ' + ((표.사람들[m].지금[g] || 0)) + '→' + ((표.사람들[m].묶은뒤[g] || 0))).join(', '));
const 줄임 = (m, 결혼도) => ['인사', '부음', ...(결혼도 ? ['결혼', '오신손님'] : [])].reduce((s, g) => s + ((표.사람들[m].지금[g] || 0) - (표.사람들[m].묶은뒤[g] || 0)), 0);
const 뒤외부 = Object.fromEntries(월들.map((m) => [m, 표.외부[m] - 줄임(m, false)]));
console.log('  외부 필진 지금: ' + 월들.map((m) => 표.외부[m]).join(' ') + ' | 초과 ' + 월들.reduce((s, m) => s + Math.max(0, 표.외부[m] - 한도), 0));
console.log('  인사·부음 묶은 뒤: ' + 월들.map((m) => 뒤외부[m]).join(' ') + ' | 초과 ' + 월들.reduce((s, m) => s + Math.max(0, 뒤외부[m] - 한도), 0));

/* 1. 외부칼럼 미승인 후보 — 묶은 뒤에도 70건을 넘는 달만, 넘는 만큼 */
const 연재 = (t) => { const x = String(t || '').match(/^\s*\[([^\]]+)\]/); return x ? x[1].trim() : '(머리말 없음)'; };
const 외부칼럼후보 = [];
for (const m of 월들) {
  const 넘 = 뒤외부[m] - 한도; if (넘 <= 0) continue;
  const 칼럼 = [...월기사[m]].filter(([n, a]) => 외부인가(a, m) && a.섹 === 'S1N7' && a.sub === '외부칼럼').map(([n, a]) => ({ 번호: n, ...(제목.get(n) || {}), by: (제목.get(n) || {}).by || a.by }));
  const 연재수 = {}; for (const c of 칼럼) { const k = 연재(c.제목); 연재수[k] = (연재수[k] || 0) + 1; }
  외부칼럼후보.push({ 월: m, 넘: 넘, 칼럼수: 칼럼.length, 연재수, 칼럼 });
}
/* 3. 기자명 변경 뒤에도 넘는 보도자료 */
const J = JSON.parse(fs.readFileSync('docs/자국/중부매일-보도자료-기자명-재배정-70건-20261215.json', 'utf8'));
const 옮김 = new Set(J.배정.flatMap((x) => x.번호들.map(String)));
const 보도후보 = [];
for (const r of J.남긴초과) {
  const 남은 = [...월기사[r.월]].filter(([n, a]) => a.섹 === 'S1N31' && 상시(a.by) && a.by.replace(/\s*(수습)?기자/g, '').trim() === r.준 && !옮김.has(n)).map(([n]) => {
    const p = 보도정보.get(n) || {}; const t = 제목.get(n) || {};
    const 넘음 = /^고칠 것/.test(String(p.보도자료판정 || '')) && !다시씀.has(n);
    return { 번호: n, 제목: p.제목 || t.제목 || '', 시각: String(p.시각 || t.시각 || '').slice(0, 16).replace('T', ' '), 비중85: p.비중85 ?? null, 유사도: p.유사도 ?? null, 문장수: p.문장수 ?? null, 판정: p.보도자료판정 || '', 기준넘음: 넘음, 다시씀: 다시씀.has(n) };
  }).filter((x) => !/정정|반론|알림/.test(x.제목));
  const 단순 = /기탁|기부|성금|후원금|전달|나눔|봉사|협약|MOU|수상|선정|표창|개최|열어|성료|발대식|간담회|캠페인|위촉|기념식/;
  for (const x of 남은) { x.단순 = 단순.test(x.제목); x.이유 = x.단순 ? '단순 알림형(' + (x.제목.match(단순) || [''])[0] + ')' : ((x.문장수 ?? 99) <= 8 ? '짧은 기사(' + x.문장수 + '문장)' : '겹침 ' + (x.비중85 ?? '측정 안 됨') + '%'); }
  남은.sort((a, b) => (b.단순 - a.단순) || ((a.문장수 ?? 99) - (b.문장수 ?? 99)) || ((b.비중85 ?? -1) - (a.비중85 ?? -1)));
  보도후보.push({ 기자: r.준, 월: r.월, 넘: r.건수, 남은보도: 남은.length, 고른것: 남은.slice(0, r.건수) });
}
console.log('■ 3. 보도자료 미승인 후보: ' + 보도후보.map((x) => x.기자 + ' ' + x.월 + '월 ' + x.넘 + '건(남은 보도자료 ' + x.남은보도 + '건, 기준 넘는 것 ' + x.고른것.filter((y) => y.기준넘음).length + ')').join(' · '));
console.log('■ 1. 외부칼럼 미승인 필요: ' + 외부칼럼후보.map((x) => x.월 + '월 ' + x.넘 + '건/칼럼 ' + x.칼럼수).join(' · '));
fs.writeFileSync('docs/자국/중부매일-미승인후보-20261215.json', JSON.stringify({ 만든때: new Date().toLocaleString('sv-SE'), 한도, 외부: 표.외부, 사람들: 표.사람들, 뒤외부, 사람들목록, 외부칼럼후보, 보도후보 }, null, 1));
