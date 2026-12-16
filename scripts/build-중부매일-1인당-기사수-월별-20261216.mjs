// 중부매일 기자 1인당 월별 기사수 — 기자마다 세 줄(기사·보도자료·초과량). 적정수 80건.
// 사장님 2026-12-16 「중부매일 기자 1인당 기사수 월별 집계를 해. 행 항목: 기사, 보도자료, 초과량 … 1인당 기사 적정수를 딱 2 배로 하면 불안함. 80건으로 함」
//   「1인당 기사수에 기자명에 외부 필진, 내부 공동필진도 넣어」
// 기사 = 보도자료를 뺀 기사. 초과량 = 기사 + 보도자료 − 80 (네이버: 보도자료도 일반 기사와 함께 집계)
// 사용: node scripts/build-중부매일-1인당-기사수-월별-20261216.mjs <월별자료.json> <낼 폴더>
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { 통만든다, 적는다 } from './lib/xlsx-쓴다.mjs';
const [파일, 방] = process.argv.slice(2); const 한도 = 80;
const 결 = JSON.parse(fs.readFileSync(파일, 'utf8')); const 월들 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; const 묶음 = ['외부 필진', '내부 공동필진'];
const 줄 = Object.entries(결).map(([이름, o]) => {
  const 전체 = 월들.map((m) => o[m]?.전체 || 0); const 보도 = 월들.map((m) => o[m]?.보도 || 0);
  return { 이름, 전체, 보도, 기사: 전체.map((x, i) => x - 보도[i]), 초과: 전체.map((x) => Math.max(0, x - 한도)) };
});
const 합 = (a) => a.reduce((s, x) => s + x, 0);
줄.sort((a, b) => 묶음.includes(a.이름) - 묶음.includes(b.이름) || 합(b.초과) - 합(a.초과) || 합(b.전체) - 합(a.전체));
const 총 = (k) => 월들.map((_, i) => 합(줄.map((r) => r[k][i])));
const 총기사 = 총('기사'); const 총보도 = 총('보도'); const 총초과 = 총('초과'); const 초과명 = 월들.map((_, i) => 줄.filter((r) => r.초과[i] > 0).length);

const 통 = 통만든다(); const 장 = 통.새장('1인당 월별 기사수'); 장.너비([15, 11, ...월들.map(() => 8), 10]); 장.틀고정('C2');
장.줄(['기자명', '항목', ...월들.map((m) => m + '월'), '합'].map((v) => ({ v, 꼴: '머리' })));
const 세줄 = (이름, 기, 보, 초) => {
  const a = 장.지금줄() + 1;
  장.줄([{ v: 이름, 꼴: '병합글' }, { v: '기사', 꼴: '글' }, ...기.map((v) => ({ v, 꼴: '수' })), { v: 합(기), 꼴: '굵은수' }]);
  장.줄([{ v: '', 꼴: '병합글' }, { v: '보도자료', 꼴: '글' }, ...보.map((v) => ({ v, 꼴: '수' })), { v: 합(보), 꼴: '굵은수' }]);
  장.줄([{ v: '', 꼴: '병합글' }, { v: '초과량', 꼴: '글' }, ...초.map((v) => ({ v, 꼴: v ? '노랑수' : '수' })), { v: 합(초), 꼴: 합(초) ? '노랑수' : '굵은수' }]);
  장.병합('A' + a, 'A' + (a + 2));
};
for (const r of 줄) 세줄(r.이름, r.기사, r.보도, r.초과);
세줄('합', 총기사, 총보도, 총초과);
const x = `${방}/중부매일-1인당-기사수-월별-2026.xlsx`; 적는다(통, x);

const 수 = (n) => n.toLocaleString('en-US'); const c = 'border:1px solid #999;padding:2px 5px;text-align:center;';
const 덩어리 = (이름, 기, 보, 초, 굵 = '') => `<tbody style="break-inside:avoid;${굵}"><tr><td rowspan="3" style="${c}font-weight:bold;">${이름}</td><td style="${c}">기사</td>${[...기, 합(기)].map((v) => `<td style="${c}">${수(v)}</td>`).join('')}</tr><tr><td style="${c}">보도자료</td>${[...보, 합(보)].map((v) => `<td style="${c}">${수(v)}</td>`).join('')}</tr><tr><td style="${c}">초과량</td>${[...초, 합(초)].map((v) => `<td style="${c}${v ? 'background:#ff0;color:#c00000;font-weight:bold;' : ''}">${수(v)}</td>`).join('')}</tr></tbody>`;
const 몸 = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:9mm}</style></head><body style="font-family:'맑은 고딕','Malgun Gothic',sans-serif;font-size:12px;color:#111;">
<p style="font-size:17px;font-weight:bold;margin:0 0 4px;">중부매일 기자 1인당 월별 기사수 (2026년 1~11월, 적정수 월 ${한도}건)</p>
<p style="margin:0 0 8px;line-height:1.5;">기사는 보도자료를 뺀 건수입니다. 초과량은 기사와 보도자료를 더한 값에서 ${한도}건을 뺀 것입니다.<br>내부 공동필진은 사설과 인사·부음·결혼·오신 손님 등 사람들 기사, 외부 필진은 칼럼·기고 등이며 각각 1명으로 셌습니다.</p>
<table style="border-collapse:collapse;font-size:12px;"><thead><tr style="background:#1f3864;color:#fff;font-weight:bold;">${['기자명', '항목', ...월들.map((m) => m + '월'), '합'].map((v) => `<td style="${c}min-width:44px;">${v}</td>`).join('')}</tr></thead>
${줄.map((r) => 덩어리(r.이름, r.기사, r.보도, r.초과)).join('\n')}
${덩어리('합', 총기사, 총보도, 총초과, 'background:#e7ecf5;font-weight:bold;')}</table></body></html>`;
const h = `${방}/jb-1인당.html`; fs.writeFileSync(h, 몸); const p = `${방}/중부매일-1인당-기사수-월별-2026.pdf`;
execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--user-data-dir=${방}/chrome-pdf`, `--print-to-pdf=${p}`, 'file:///' + encodeURI(h)], { stdio: 'ignore', timeout: 90000 });
console.log('기자 ' + 줄.length + ' | 월별 초과 ' + 총초과.join(' ') + ' = ' + 합(총초과) + ' | 초과 인원 ' + 초과명.join(' '));
for (const r of 줄.filter((r) => 합(r.초과))) console.log(r.이름, r.초과.join(' '), '=', 합(r.초과));
