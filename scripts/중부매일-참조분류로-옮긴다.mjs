// 중부매일-참조분류로-옮긴다.mjs — 대표 분류가 보도자료이고 참조섹션에 스포츠·문화가 함께 있던 기사를
// 그 참조 분류로 옮기고 참조섹션을 지운다(사장님 2026-12-08 「중복 분류된 기사는 스포츠나 문화만 남겨」).
// 승인된 기사만 다룬다. 제목·본문·기자명·게재 시각은 바꾸지 않는다. 요청 사이 4초 쉰다.
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/중부매일-참조분류로-옮긴다.mjs 1500701:S1N4:S2N23 1504306:S1N10:S2N82
import fs from 'node:fs';
import { 한건바꾸기 } from './중부매일-기자와분류-바꾼다.mjs';

const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 기록곳 = 'docs/자국/중부매일-참조분류로-옮긴기록-20261209.json';
const 기록 = fs.existsSync(기록곳) ? JSON.parse(fs.readFileSync(기록곳, 'utf8')) : [];
let 된 = 0; let 탈 = 0;
for (const 인자 of process.argv.slice(2)) {
  const [번호, 섹션1, 섹션2] = 인자.split(':');
  if (!/^\d{6,8}$/.test(번호) || !/^S1N\d+$/.test(섹션1 || '') || !/^S2N\d+$/.test(섹션2 || '')) { console.log('🔴 인자를 못 읽었다 — ' + 인자); 탈++; continue; }
  let r;
  try { r = await 한건바꾸기(번호, { 섹션1, 섹션2, 승인일때만: true, 참조지움: true }); } catch (e) { r = { 된것: false, 말: String(e.message).slice(0, 120) }; }
  console.log((r.된것 ? '✅ ' : '🔴 ') + 번호 + ' — ' + r.말);
  기록.push({ 번호, 섹션1, 섹션2, 된것: !!r.된것, 말: r.말, 전: r.전 || null, 때: new Date().toLocaleString('ko-KR') });
  fs.writeFileSync(기록곳, JSON.stringify(기록, null, 1));
  if (r.된것) 된++; else 탈++;
  await 쉰다(4000);
}
console.log('끝 · 옮김 ' + 된 + ' · 탈 ' + 탈);
process.exit(0);
