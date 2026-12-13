// 중부매일-5월-선거기사-복귀.mjs — 5월 보도자료 분류에 있는 이잎새 기자 선거 기사 33건을 정치 > 행정·자치로 되돌린다(승인 기사만, 제목·본문·기자·노출시간 그대로).
// 사장님 2026-12-13 「5월 400건 초과, 5% 룰 지키게 재조정해」
//   5월 5개 영역 합 391건(일반 기사 395건) → 424건. 스포츠 27건 6.4%, 문화 38건 9.0%. 이잎새 기자 5월 일반 기사 6건 → 39건(70건 이하).
//   대상: 분류변경 대상 파일의 5월 「보도자료→행정자치」 33건(기자가 복귀를 요청한 선거 기사, 사장님 2026-12-09 「선거도 나중에 재분류」)
//   node scripts/중부매일-5월-선거기사-복귀.mjs
import fs from 'node:fs';
import { 한건바꾸기 } from './중부매일-기자와분류-바꾼다.mjs';

const 대상 = JSON.parse(fs.readFileSync('docs/자국/중부매일-분류변경-대상-20261204.json', 'utf8'))
  .filter((x) => x.월 === '2026-05' && /보도자료/.test(x.지금섹션 || '') && x.분류 === '행정자치');
const 기록곳 = 'docs/자국/중부매일-5월-선거기사-복귀-기록-20261213.json';
const 기록 = fs.existsSync(기록곳) ? JSON.parse(fs.readFileSync(기록곳, 'utf8')) : [];
console.log('대상 ' + 대상.length + '건');
for (const x of 대상) {
  if (기록.some((y) => String(y.번호) === String(x.번호) && y.된것)) { console.log('이미 됨 ' + x.번호); continue; }
  let r;
  try { r = await 한건바꾸기(x.번호, { 섹션1: 'S1N1', 섹션2: 'S2N3', 승인일때만: true }); }
  catch (e) { r = { 된것: false, 말: '🔴 ' + String(e.message).slice(0, 100) }; }
  console.log((r.된것 ? '✅ ' : '🔴 ') + x.번호 + ' | ' + String(x.제목).slice(0, 40) + ' — ' + r.말);
  기록.push({ 번호: x.번호, 제목: x.제목, 기자: x.기자, 된것: r.된것, 말: r.말, 전: r.전 || null, 뒤: r.뒤 || null, 시각: new Date().toLocaleString('sv-SE') });
  fs.writeFileSync(기록곳, JSON.stringify(기록, null, 1));
  await new Promise((끝) => setTimeout(끝, 4000));
}
console.log('끝 · 됨 ' + 기록.filter((y) => y.된것).length);
