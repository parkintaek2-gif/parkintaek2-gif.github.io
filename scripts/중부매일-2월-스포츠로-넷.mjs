// 중부매일-2월-스포츠로-넷.mjs — 2월 기사 4건의 분류를 스포츠·연예 > 스포츠로 바꾼다(승인 기사만, 제목·본문·기자·노출시간은 그대로).
// 사장님 2026-12-09 「보도자료로 바꿀 기사 중 3건은 미리 스포츠로 분류해놔」 「419건+21건으로 맞추자...1건도 스포츠로 분류해놔」
//   node scripts/중부매일-2월-스포츠로-넷.mjs
import fs from 'node:fs';
import { 한건바꾸기 } from './중부매일-기자와분류-바꾼다.mjs';

const 대상 = JSON.parse(fs.readFileSync('docs/자국/중부매일-2월-보도자료후보-20261209.json', 'utf8')).스포츠3;
const 기록곳 = 'docs/자국/중부매일-2월-스포츠분류-기록-20261209.json';
const 기록 = fs.existsSync(기록곳) ? JSON.parse(fs.readFileSync(기록곳, 'utf8')) : [];
for (const x of 대상) {
  if (기록.some((y) => String(y.번호) === String(x.번호) && y.된것)) { console.log('이미 됨 ' + x.번호); continue; }
  let r;
  try { r = await 한건바꾸기(x.번호, { 섹션1: 'S1N10', 섹션2: 'S2N82', 승인일때만: true }); }
  catch (e) { r = { 된것: false, 말: '🔴 ' + String(e.message).slice(0, 100) }; }
  console.log((r.된것 ? '✅ ' : '🔴 ') + x.번호 + ' ' + x.기자 + ' | ' + String(x.제목).slice(0, 40) + ' — ' + r.말);
  기록.push({ 번호: x.번호, 제목: x.제목, 기자: x.기자, 앞분류: x.섹션, 된것: r.된것, 말: r.말, 전: r.전 || null, 뒤: r.뒤 || null, 시각: new Date().toLocaleString('ko-KR') });
  fs.writeFileSync(기록곳, JSON.stringify(기록, null, 1));
  await new Promise((끝) => setTimeout(끝, 4000));
}
