#!/usr/bin/env node
// 2026-12-13 재집계 결과(기자별 월 기사 수 · 문화·스포츠 참조섹션)를 엑셀로 낸다.
import fs from 'node:fs';
import { 통만든다, 적는다 } from './lib/xlsx-쓴다.mjs';
import { 잰다 } from './lib/xlsx-읽어본다.mjs';
const j = JSON.parse(fs.readFileSync('docs/자국/중부매일-기자월-참조섹션-재집계-20261213.json', 'utf8'));
const T = JSON.parse(fs.readFileSync(process.env.TEMP + '/titles.json', 'utf8'));
T['1518224'] = '충주다이브페스티벌, 혈세 20억원 쓰고도 지역경제 기여도는 ‘글쎄’';
const 월들 = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
const 통 = 통만든다();
const a = 통.새장('기자별 월 기사 수');
a.너비([16, ...월들.map(() => 7), 9]);
a.틀고정('B2');
a.줄([{ v: '기자', 꼴: '머리' }, ...월들.map((m) => ({ v: Number(m) + '월', 꼴: '머리' })), { v: '최대', 꼴: '머리' }]);
const 줄들 = Object.entries(j.기자표).map(([g, ms]) => [g, 월들.map((m) => ms[m] || 0)]).filter(([, v]) => Math.max(...v) >= 1).sort((x, y) => Math.max(...y[1]) - Math.max(...x[1]) || y[1].reduce((p, q) => p + q, 0) - x[1].reduce((p, q) => p + q, 0));
for (const [g, v] of 줄들) a.줄([{ v: g + ' 기자', 꼴: '글' }, ...v.map((n) => ({ v: n, 꼴: n > 70 ? '빨강글' : '수' })), { v: Math.max(...v), 꼴: '굵은수' }]);
a.빈줄();
a.줄([{ v: '기준 — 2026-12-13 CMS 기사 목록(1~12월). 보도자료·오피니언·사람들 기사는 제외. 공동 취재는 기자마다 1건. 12월은 13일 게재분까지(오늘의 운세는 예약분 포함).', 꼴: '주석' }]);
a.줄([{ v: '월 70건을 넘는 기자·월: ' + j.넘은.length + '건.', 꼴: '주석' }]);
const b = 통.새장('문화·스포츠 분류 둘 이상');
b.너비([7, 9, 60, 14, 22, 48]);
b.틀고정('A2');
b.줄(['월', '영역', '제목', '기자', '대표 분류', '함께 걸린 분류(참조섹션)'].map((v) => ({ v, 꼴: '머리' })));
const 앞 = (x) => (x.영역 === '문화' ? '문화 > ' : '스포츠·연예 > ') + x.대표;
for (const x of [...j.둘이상].sort((p, q) => p.월.localeCompare(q.월) || p.영역.localeCompare(q.영역))) b.줄([{ v: Number(x.월) + '월', 꼴: '글' }, { v: x.영역, 꼴: '글' }, { v: T[x.번호] || '', 꼴: '글왼쪽' }, { v: x.기자, 꼴: '글' }, { v: 앞(x), 꼴: '글' }, { v: x.걸린분류.filter((s) => s !== 앞(x)).join(', '), 꼴: '글왼쪽' }]);
const c = 통.새장('다른 분류 기사에 문화·스포츠가 걸림');
c.너비([7, 60, 14, 22, 22]);
c.줄(['월', '제목', '기자', '대표 분류', '참조섹션으로 걸린 영역'].map((v) => ({ v, 꼴: '머리' })));
for (const x of j.참조로걸린) c.줄([{ v: Number(x.월) + '월', 꼴: '글' }, { v: T[x.번호] || '', 꼴: '글왼쪽' }, { v: x.기자, 꼴: '글' }, { v: x.대표, 꼴: '글' }, { v: x.걸린분류.join(', '), 꼴: '글' }]);
const d = 통.새장('월별 요약');
d.너비([8, 12, 14, 12, 14]);
d.줄(['월', '문화 기사', '분류 둘 이상', '스포츠 기사', '분류 둘 이상'].map((v) => ({ v, 꼴: '머리' })));
const 요약 = Object.fromEntries(월들.map((m) => [m, [0, 0, 0, 0]]));
const 전체 = JSON.parse(fs.readFileSync(process.env.TEMP + '/area-month.json', 'utf8'));
for (const m of 월들) { 요약[m][0] = 전체[m]?.문화 || 0; 요약[m][2] = 전체[m]?.스포츠 || 0; }
for (const x of j.둘이상) 요약[x.월][x.영역 === '문화' ? 1 : 3] += 1;
for (const m of 월들) d.줄([{ v: Number(m) + '월', 꼴: '글' }, ...요약[m].map((n) => ({ v: n, 꼴: '수' }))]);
d.줄([{ v: '합계', 꼴: '굵은글' }, ...[0, 1, 2, 3].map((i) => ({ v: 월들.reduce((p, m) => p + 요약[m][i], 0), 꼴: '굵은수' }))]);
const 낼곳 = 'docs/보고/중부매일-기자별월기사수-참조섹션-재집계-20261213.xlsx';
적는다(통, 낼곳);
const { 탈 } = 잰다(낼곳);
if (탈.length) { for (const t of 탈) console.error('BAD ' + t); process.exit(1); }
console.log('wrote ' + 낼곳 + ' reporters ' + 줄들.length + ' multi ' + j.둘이상.length + ' notitle ' + j.둘이상.filter((x) => !T[x.번호]).length);
console.log(JSON.stringify(요약));
