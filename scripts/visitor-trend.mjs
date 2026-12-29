// 방문자 추이 보고 (사장님 2026-12-29 「최대한 정확+추이 파악할 수 있게」). 평균을 쓰지 않고 날짜별 수치와 지난주 같은 요일을 비교한다. 수치는 ga4-real-visitors.mjs 한 곳의 기준만 쓴다.
// 쓰는 법: node scripts/visitor-trend.mjs [--json 파일]
import { execFileSync } from 'node:child_process'; import fs from 'node:fs';
const t = execFileSync(process.execPath, ['scripts/ga4-real-visitors.mjs', '14', '--byday=14'], { encoding: 'utf8', timeout: 120000 });
const s = t.split('\n').filter((l) => l.includes('days by day')).map((l) => [...l.split(': ')[1].matchAll(/(\d{4}) (\d+)/g)].map((m) => [m[1], Number(m[2])])); const 이름 = ['케이라이프맵', '서울마켓츠', '백년지도'];
if (s.length !== 3 || s.some((x) => x.length !== 14)) { console.log('측정하지 못했다', s.map((x) => x.length)); process.exit(1); }
const 요일 = (d) => '일월화수목금토'[new Date(`${new Date().getFullYear() - (d > '1200' && new Date().getMonth() === 0 ? 1 : 0)}-${d.slice(0, 2)}-${d.slice(2)}T12:00:00`).getDay()];
const 차 = (a, b) => (b - a > 0 ? '+' : '') + (b - a); const rows = [['일자', ...이름.flatMap((n) => [n, '지난주 대비'])]];
for (let i = 7; i < 14; i++) rows.push([`${Number(s[0][i][0].slice(0, 2))}월 ${Number(s[0][i][0].slice(2))}일(${요일(s[0][i][0])})`, ...s.flatMap((x) => [String(x[i][1]), 차(x[i - 7][1], x[i][1])])]);
const 합 = s.map((x) => [x.slice(0, 7), x.slice(7)].map((y) => y.reduce((a, b) => a + b[1], 0))); rows.push(['7일 합계', ...합.flatMap(([a, b]) => [b.toLocaleString(), `${차(a, b)}${a ? ` (${b >= a ? '+' : ''}${Math.round((b - a) / a * 100)}%)` : ''}`])]);
for (const r of rows) console.log(r.join(' | ')); const i = process.argv.indexOf('--json'); if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(rows));
