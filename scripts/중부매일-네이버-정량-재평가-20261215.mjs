#!/usr/bin/env node
// ⛔ 2026-12-15 정정: 아래 「기준79·기준70」은 기준값이 아니다. 기준값은 산술평균 39.1건(2배 78.1건부터 감점) — docs/메일-5번-20261215-E항목-기준값-정정.txt
/**
 * 중부매일-네이버-정량-재평가-20261215.mjs — 네이버 답변(2026-12-15 사장님 전달)에 맞춰 정량평가 A·B·C·E 를 다시 센다(읽기만).
 *
 * 🔴 사장님 2026-12-15 「네이버에게 묻고 답변을 받은 거야 … 이 기준에 따라 정량평가를 다시 해봐. 특히, 1인당 적정 기사량/월
 *     (외부필진 전체를 1명으로 해 집계함), 자체기사 비율을 유의해서 봐」
 * 네이버 답변에서 바뀐 전제
 *   · 자체기사 평가는 인사·부고·동정·속보까지 «3개월 전체 기사» 대상 (제8조 제2항 나호·제3항 나호)
 *   · 뉴스 분류 <보도자료>도 전체 기사로 제출한다 (「네 맞습니다」) — 12-13 전제(보도자료는 평가 대상 아님)를 뒤집는다
 *   · 외부 필진(칼럼·기고·시민기자 등)은 회사 바이라인으로 써도 되나, 제8조 제6항 가호 (ㄹ)목에 따라 인원과 무관하게 1명으로 합산
 * 자료: docs/자국/중부매일-섹션별-기사목록-2026 (섹션별 [번호, 하위분류, 바이라인], 2026-12-13 23시 받음)
 *       docs/자국/중부매일-유사도-2026 (일반·보도자료·운세의 문장 유사도) + 전면데스킹 저장 기록(다시 쓴 기사)
 * 규정 기준: 유사도 높은 기사 = 앞선 기사와 90% 이상 같은 문장이 60% 이상. 못 잰 기사는 「못 잼」으로 따로 센다.
 *   node scripts/중부매일-네이버-정량-재평가-20261215.mjs   → docs/자국/중부매일-네이버-정량-재평가-20261215.json
 */
import fs from 'node:fs';
import { 알린다 as 바이라인규칙알린다 } from './lib/jb-byline-rule.mjs';
if (!process.argv.includes('--자가시험') && !process.argv.includes('--selftest')) 바이라인규칙알린다();   /* 사장님 2026-12-19 — 1인당 기사량 작업은 시작할 때 이 규칙을 확인한다 */

const 목록방 = 'docs/자국/중부매일-섹션별-기사목록-2026/';
const 유방 = 'docs/자국/중부매일-유사도-2026/';
const 데방 = 'docs/자국/중부매일-전면데스킹-20261208/';
const 섹이름 = { S1N1: '정치', S1N2: '경제', S1N3: '사회', S1N4: '문화', S1N10: '스포츠', S1N7: '오피니언', S1N31: '보도자료', S1N30: '?S1N30', S1N29: '기획', S1N9: '?S1N9', S1N27: '?S1N27', S1N32: '?S1N32', S1N33: '운세', S1N11: '?S1N11', S1N15: '?S1N15' };

/* 유사도: 번호 → 비중90 (일반 월 파일 · 보도자료 · 운세 · 낱건) */
const 유 = new Map();
const 넣 = (o) => { for (const r of Object.values(o)) if (r && r.번호 != null) { const k = String(r.번호); if (!유.has(k) || 유.get(k) == null) 유.set(k, r.비중90 ?? null); } };
for (const f of fs.readdirSync(유방).filter((x) => x.endsWith('.json'))) { try { 넣(JSON.parse(fs.readFileSync(유방 + f, 'utf8'))); } catch { /* 꼴이 다른 파일은 건너뛴다 */ } }
const 다시씀 = new Set();
for (const f of ['저장기록-보도자료85.json', '저장기록-자체80.json']) { try { for (const x of JSON.parse(fs.readFileSync(데방 + f, 'utf8'))) if (x.된것) 다시씀.add(String(x.번호)); } catch { /* 없으면 그만 */ } }

/* 바이라인 갈래: 상시 기자(실명 「○○○ 기자」) · 통합(회사명) · 외부(시민기자·전문기자·그 밖) */
/* 2026-12-15 고침: 수습기자는 상시 기자다(뒤에 같은 이름의 「기자」로 나온다). 「김미나 기자·황인제 기자」 꼴도 상시 기자.
   바이라인에 이름만 있고 직함이 없는 것은 「확인 필요」로 따로 세고, 외부 묶음에 넣는다(보수적으로). */
const 갈래 = (by) => {
  const b = String(by || '').trim();
  if (!b || b === '(없음)') return '바이라인 없음';
  if (/^중부매일|뉴스팀|편집국|디지털|온라인/.test(b)) return '회사 바이라인';
  if (/시민기자|학생기자|명예기자|기고|객원|칼럼니스트|필진|교수|위원|대표|원장|회장|작가|시인|소장/.test(b)) return '외부';
  if (/전문기자/.test(b)) return '외부?';   // 상시 고용 여부를 모른다 — 따로 보인다
  if (/^[가-힣]{2,4}\s*(수습)?기자(\s*·\s*[가-힣]{2,4}\s*(수습)?기자)*$/.test(b) || /^[가-힣]{2,4}(·[가-힣]{2,4})*\s*(수습)?기자$/.test(b)) return '상시 기자';
  return '확인 필요';
};
const 사람들 = (by) => String(by).replace(/\s*(수습)?기자/g, '').split('·').map((s) => s.trim()).filter(Boolean);
/* 외부 묶음(규정 제8조 제6항 가호 (ㄹ)목 — 1명으로 합산)의 갈래: 섹션·하위분류·바이라인으로 가른다 */
const 외부갈래 = (a, g) => {
  if (a.섹 === 'S1N7' && a.sub === '외부칼럼') return '외부칼럼';
  if (a.섹 === 'S1N7' && a.sub === '사설') return '사설';
  if (/시민기자|학생기자/.test(a.by)) return '시민·학생기자';
  if (a.섹 === 'S1N30') return '인사·부음·결혼(회사 바이라인)';
  if (a.섹 === 'S1N31') return '보도자료(회사 바이라인)';
  if (g === '외부?') return '전문기자(고용 형태 확인 필요)';
  if (g === '확인 필요') return '직함 없는 이름(확인 필요)';
  return '그 밖의 회사 바이라인·외부';
};

/* 2026-12-15 CMS에서 바꾼 것을 반영 — 「구민정의 부동산 사용설명서」 14건: 오피니언 > 외부칼럼 > 기고, 바이라인 「중부매일」 (docs/자국/jb-budongsan-done-20261215.json) */
const 바꾼것 = new Set((fs.existsSync('docs/자국/jb-budongsan-done-20261215.json') ? JSON.parse(fs.readFileSync('docs/자국/jb-budongsan-done-20261215.json', 'utf8')) : []).filter((x) => x.ok && !x.dry).map((x) => String(x.번호)));
const 결과 = [];
for (let m = 1; m <= 12; m += 1) {
  const mm = String(m).padStart(2, '0');
  const 파일 = fs.readdirSync(목록방).filter((f) => f.endsWith('-' + mm + '.json'));
  if (!파일.length) continue;
  /* 대표 섹션 우선순위: 하위 묶음 파일(S1N4_S2N…)보다 큰 섹션 파일이 먼저 잡히게 */
  파일.sort((a, b) => a.includes('_') - b.includes('_'));
  const 기사 = new Map();
  for (const f of 파일) { const 섹 = f.replace('-' + mm + '.json', '').split('_')[0]; for (const [n, sub, by] of JSON.parse(fs.readFileSync(목록방 + f, 'utf8')).것) if (!기사.has(String(n))) 기사.set(String(n), 바꾼것.has(String(n)) ? { 섹: 'S1N7', sub: '외부칼럼', by: '중부매일' } : { 섹, sub, by: by || '(없음)' }); }

  const 섹수 = {}; const 갈래수 = {}; const 사람수 = {}; const 외부묶음 = { 건: 0, 내역: {} };
  let 잰 = 0, 못잰 = 0, 높 = 0, 못잰_섹 = {};
  for (const [n, a] of 기사) {
    섹수[섹이름[a.섹] || a.섹] = (섹수[섹이름[a.섹] || a.섹] || 0) + 1;
    const g = 갈래(a.by); 갈래수[g] = (갈래수[g] || 0) + 1;
    if (g === '상시 기자') for (const s of 사람들(a.by)) 사람수[s] = (사람수[s] || 0) + 1;
    else { 외부묶음.건 += 1; const k = 외부갈래(a, g); 외부묶음.내역[k] = (외부묶음.내역[k] || 0) + 1; }
    const v = 유.has(n) ? 유.get(n) : undefined;
    if (v == null) { 못잰 += 1; const s = 섹이름[a.섹] || a.섹; 못잰_섹[s] = (못잰_섹[s] || 0) + 1; } else { 잰 += 1; if (v >= 60 && !다시씀.has(n)) 높 += 1; }
  }
  const 전체 = 기사.size;
  const 기자줄 = Object.entries(사람수).sort((a, b) => b[1] - a[1]);
  결과.push({ 월: m, 전체, 섹수, 갈래수, 기자수: 기자줄.length, 기자줄, 외부묶음: { 건: 외부묶음.건, 내역: Object.entries(외부묶음.내역).sort((a, b) => b[1] - a[1]) },
    자체: { 잰, 못잰, 못잰_섹, 높, 비율_잰것만: 잰 ? Math.round((1 - 높 / 잰) * 1000) / 10 : null, 비율_못잰건자체로: Math.round((1 - 높 / 전체) * 1000) / 10, 비율_못잰건높음으로: Math.round((1 - (높 + 못잰) / 전체) * 1000) / 10 } });
}

/* 1인당 기준과 감점(표.9) — 기준값은 우리가 9월 전수조사로 잰 79건(네이버 공개값 아님), 사내 안전 기준 70건 */
/* 표.9 (규정 18쪽, pdftotext -raw 로 다시 읽음): 평균 2배 이하 8점 · 2~2.5배 -1 · 2.5~3배 -1.5 · 3~3.5배 -2 · 3.5~4배 -3 · 4배 초과 -4 (기자마다)
   · 통합 바이라인 기사 1건 이상 -4. 앞서(이 파일 첫 판) 구간을 한 칸 어긋나게 적었다 — 고쳤다. */
const 감점 = (건, 기준) => { const r = 건 / 기준; if (r <= 2) return 0; if (r <= 2.5) return 1; if (r <= 3) return 1.5; if (r <= 3.5) return 2; if (r <= 4) return 3; return 4; };
for (const r of 결과) {
  for (const 기준 of [79, 70]) {
    const 넘 = r.기자줄.filter(([, n]) => 감점(n, 기준) > 0).map(([s, n]) => [s, n, 감점(n, 기준)]);
    const 외 = 감점(r.외부묶음.건, 기준);
    r['기준' + 기준] = { 넘은기자: 넘, 외부묶음감점: 외, 감점합: 넘.reduce((s, x) => s + x[2], 0) + 외, 점수: Math.max(0, 8 - (넘.reduce((s, x) => s + x[2], 0) + 외)) };
  }
}

/* C. 카테고리 5% — 분자는 12-13 보고의 5개 영역 수(대표 분류, docs/자국/중부매일-네이버-정량AE-집계.json), 분모를 「일반 기사 5개 영역 합」과 「전체 기사」 두 가지로 낸다 */
const AE = JSON.parse(fs.readFileSync('docs/자국/중부매일-네이버-정량AE-집계.json', 'utf8'));
for (const r of 결과) {
  const a = (AE.월들 || []).find((x) => x.월 === r.월);
  if (!a) continue;
  const 영 = a.영; const 합 = Object.values(영).reduce((s, v) => s + v, 0);
  r.카테고리 = { 영, 일반합: 합, 전체: r.전체,
    일반합기준: Object.fromEntries(Object.entries(영).map(([k, v]) => [k, Math.round(v / 합 * 1000) / 10])),
    전체기준: Object.fromEntries(Object.entries(영).map(([k, v]) => [k, Math.round(v / r.전체 * 1000) / 10])) };
  r.카테고리.전체기준_5미만 = Object.entries(r.카테고리.전체기준).filter(([, p]) => p < 5).map(([k, p]) => k + ' ' + p + '%');
}

for (const r of 결과) {
  console.log(`\n== ${r.월}월`);
  if (r.카테고리) console.log(`   카테고리 5%: 일반 합 ${r.카테고리.일반합}건 기준 ${JSON.stringify(r.카테고리.일반합기준)} | 전체 ${r.전체}건 기준 ${JSON.stringify(r.카테고리.전체기준)} → 5% 미만 ${r.카테고리.전체기준_5미만.join(', ') || '없음'}`);
  console.log(`   전체 ${r.전체} · 섹션 ${JSON.stringify(r.섹수)}`);
  console.log(`   바이라인 갈래 ${JSON.stringify(r.갈래수)} · 상시 기자 ${r.기자수}명 · 최다 ${r.기자줄.slice(0, 6).map(([s, n]) => s + ' ' + n).join(', ')}`);
  console.log(`   외부 묶음(1명으로 합산) ${r.외부묶음.건}건: ${r.외부묶음.내역.slice(0, 6).map(([k, n]) => k + ' ' + n).join(', ')}`);
  console.log(`   79건 기준: 넘은 기자 ${r.기준79.넘은기자.length}명, 외부 묶음 감점 ${r.기준79.외부묶음감점} → 점수 ${r.기준79.점수}/8   |   70건 기준: 넘은 기자 ${r.기준70.넘은기자.length}명 → 점수 ${r.기준70.점수}/8`);
  console.log(`   자체기사: 잰 ${r.자체.잰} · 못 잰 ${r.자체.못잰} ${JSON.stringify(r.자체.못잰_섹)} · 유사도 높음 ${r.자체.높} → 잰 것만 ${r.자체.비율_잰것만}% · 못 잰 것을 자체로 ${r.자체.비율_못잰건자체로}% · 못 잰 것을 높음으로 ${r.자체.비율_못잰건높음으로}%`);
}
fs.writeFileSync('docs/자국/중부매일-네이버-정량-재평가-20261215.json', JSON.stringify({ 만든때: new Date().toLocaleString('sv-SE'), 유사도_있는번호: 유.size, 다시쓴기사: 다시씀.size, 결과 }, null, 1));
console.log('\n유사도 자료 번호 ' + 유.size + ' · 다시 쓴 기사 ' + 다시씀.size);
