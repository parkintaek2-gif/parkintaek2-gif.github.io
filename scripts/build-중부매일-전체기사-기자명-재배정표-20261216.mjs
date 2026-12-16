#!/usr/bin/env node
// 전체기사-기자명-재배정안.xlsx — 1인당 월 80건 기준. 실제 기자명 변경은 하지 않는다.
// 사장님 2026-12-16 「<중부매일-보도자료-기자명-재배정안-70건> 이 파일도 업데이트 해. 파일명: 전체기사-기자명-재배정안」 「80건으로 함」
//   계산: JB_HANDO=80 JB_NO_FALLBACK=1 JB_JCR=1 JB_EXTRA=송창희 node scripts/중부매일-보도자료-기자명-재배정-20261215.mjs
//   node scripts/build-중부매일-전체기사-기자명-재배정표-20261216.mjs <낼 파일>
import fs from 'node:fs';
import { 통만든다, 적는다 } from './lib/xlsx-쓴다.mjs';
const J = JSON.parse(fs.readFileSync('docs/자국/중부매일-전체기사-기자명-재배정-80건-20261216.json', 'utf8'));
const 월별 = JSON.parse(fs.readFileSync('docs/자국/중부매일-1인당-기사수-월별-20261216.json', 'utf8'));
const 월들 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; const 한도 = J.한도; const 합 = (a) => a.reduce((s, x) => s + x, 0);
const 머 = (v) => ({ v, 꼴: '머리' }); const 수 = (v) => (v ? { v, 꼴: '수' } : { v: '', 꼴: '글' }); const 글 = (v) => ({ v, 꼴: '글' });
/* 보도자료 목록에 제목이 없는 기사는 섹션 목록의 제목으로 채운다 */
const 제목방 = 'docs/자국/중부매일-섹션별-기사목록-제목-2026/'; const 제목표 = new Map(); for (const f of fs.readdirSync(제목방)) for (const r of JSON.parse(fs.readFileSync(제목방 + f, 'utf8')).것) 제목표.set(String(r[0]), r);
for (const x of J.배정) for (const a of x.기사) { const r = 제목표.get(String(a.번호)); if (r) { a.제목 ||= r[3]; a.시각 ||= r[4]; } }
const 통 = 통만든다(); const 월머 = 월들.map((m) => 머(m + '월'));
{
  const 장 = 통.새장('1 누가 누구에게'); 장.너비([11, 11, ...월들.map(() => 7), 9]); 장.틀고정('C2'); 장.줄([머('주는 기자'), 머('받는 기자'), ...월머, 머('합계')]);
  const 쌍 = {}; for (const x of J.배정) { const o = (쌍[x.준 + '→' + x.받] ||= {}); o[x.월] = (o[x.월] || 0) + x.건수; }
  for (const [준, 받들] of Object.entries(J.고정)) {
    const a = 장.지금줄() + 1; let 첫 = true;
    for (const 받 of 받들) { const o = 쌍[준 + '→' + 받]; if (!o) continue; 장.줄([{ v: 첫 ? 준 : '', 꼴: '병합글' }, 글(받), ...월들.map((m) => 수(o[m])), { v: 합(Object.values(o)), 꼴: '굵은수' }]); 첫 = false; }
    const z = 장.지금줄(); if (z > a) 장.병합('A' + a, 'A' + z);
  }
  const t = 월들.map((m) => 합(J.배정.filter((x) => x.월 === m).map((x) => x.건수))); 장.줄([{ v: '합계', 꼴: '병합글' }, 글(''), ...t.map((v) => ({ v, 꼴: '굵은수' })), { v: 합(t), 꼴: '굵은수' }]);
  장.줄([]); for (const s of [`1인당 월 ${한도}건이 되도록 맞췄습니다. 건수는 기사와 보도자료를 더한 전체 기사로 셌고, 기자명을 바꾸는 것은 보도자료뿐입니다.`, '박인택 기자는 7월 20일 이후, 정채린 기자는 10월 2일 이후 보도자료만 받습니다. 송창희 기자는 연중 받습니다.', '조혁연·김성식 기자는 받지 않습니다. 받는 기자 한 명은 주는 기자 두 명까지만 받습니다.']) 장.줄([{ v: s, 꼴: '주석' }]);
}
{
  const 장 = 통.새장('2 기자별 월 기사 수'); 장.너비([14, 11, ...월들.map(() => 7)]); 장.틀고정('C2'); 장.줄([머('기자'), 머('구분'), ...월머]);
  const 최대 = (s) => Math.max(...월들.map((m) => J.수[s]?.[m] || 0));
  for (const s of Object.keys(J.뒤).filter((s) => 월들.some((m) => J.수[s]?.[m] || J.뒤[s][m])).sort((a, b) => 최대(b) - 최대(a))) {
    const 전 = 월들.map((m) => J.수[s]?.[m] || 0); const 뒤 = 월들.map((m) => J.뒤[s][m]);
    if (전.every((v, i) => v === 뒤[i])) { 장.줄([{ v: s, 꼴: '병합글' }, 글('변동 없음'), ...전.map((v) => ({ v, 꼴: '수' }))]); continue; }
    const a = 장.지금줄() + 1; 장.줄([{ v: s, 꼴: '병합글' }, 글('지금'), ...전.map((v) => ({ v, 꼴: v > 한도 ? '빨강수' : '수' }))]);
    장.줄([{ v: '', 꼴: '병합글' }, 글('바꾼 뒤'), ...뒤.map((v) => ({ v, 꼴: v > 한도 ? '노랑수' : '굵은수' }))]); 장.병합('A' + a, 'A' + (a + 1));
  }
  for (const s of ['내부 공동필진', '외부 필진']) 장.줄([{ v: s, 꼴: '병합글' }, 글('변동 없음'), ...월들.map((m) => { const v = 월별[s][m]?.전체 || 0; return { v, 꼴: v > 한도 ? '노랑수' : '수' }; })]);
  장.줄([]); 장.줄([{ v: `빨간 수는 지금 ${한도}건을 넘는 곳, 노랑 칸은 바꾼 뒤에도 ${한도}건을 넘는 곳입니다. 내부 공동필진과 외부 필진은 각각 1명으로 셌습니다.`, 꼴: '주석' }]);
}
let 줄수 = 0;
{
  const 장 = 통.새장('3 바꿀 기사 목록'); 장.너비([6, 10, 18, 60, 10, 10]); 장.틀고정('A2'); 장.줄(['월', '기사번호', '입력 시각', '제목', '지금 기자', '바꿀 기자'].map(머));
  const 줄 = []; for (const x of J.배정) for (const a of x.기사) 줄.push([x.월, String(a.번호), (a.시각 || '').replace('T', ' ').slice(0, 16), a.제목 || '', x.준, x.받]);
  줄.sort((a, b) => a[0] - b[0] || a[4].localeCompare(b[4]) || a[2].localeCompare(b[2])); 줄수 = 줄.length;
  for (const r of 줄) 장.줄([{ v: r[0], 꼴: '수' }, 글(r[1]), 글(r[2]), { v: r[3], 꼴: '글왼쪽' }, 글(r[4]), 글(r[5])]);
}
{
  const 장 = 통.새장('4 남은 초과량'); 장.너비([16, ...월들.map(() => 7), 8]); 장.줄([머('구분'), ...월머, 머('합계')]);
  const 넣 = (이름, v) => 장.줄([{ v: 이름, 꼴: '병합글' }, ...v.map((n) => ({ v: n, 꼴: n ? '노랑수' : '수' })), { v: 합(v), 꼴: 합(v) ? '노랑수' : '굵은수' }]);
  넣('기자 전체', 월들.map((m) => 합(Object.values(J.뒤).map((o) => Math.max(0, o[m] - 한도)))));
  for (const s of ['내부 공동필진', '외부 필진']) 넣(s, 월들.map((m) => Math.max(0, (월별[s][m]?.전체 || 0) - 한도)));
}
적는다(통, process.argv[2]);
const 번호 = new Set(J.배정.flatMap((x) => x.기사.map((a) => a.번호)));
console.log('✅ 바꿀 기사 ' + 합(J.배정.map((x) => x.건수)) + ' · 목록 줄 ' + 줄수 + ' · 서로 다른 번호 ' + 번호.size + ' · 제목 없는 것 ' + J.배정.flatMap((x) => x.기사).filter((a) => !a.제목).length + ' · 바꾼 뒤 최대 ' + Math.max(...Object.values(J.뒤).flatMap((o) => 월들.map((m) => o[m]))));
console.log(월들.map((m) => m + '월 전 ' + 합(Object.values(J.수).map((o) => o[m] || 0)) + ' 뒤 ' + 합(Object.values(J.뒤).map((o) => o[m]))).join(' | '));
