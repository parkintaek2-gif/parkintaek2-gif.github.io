// jb-people-section-20261219.mjs — 보도자료 섹션에 있는 결혼·부음·인사 기사를 사람들 섹션으로 옮긴다.
// 사장님 2026-12-19 「결혼·부음·인사 기사>>>카테고리 바꾸고, 같은 날의 인사 등은 기사 1건으로 묶어」
// 분류만 바꾼다. 제목·본문·기자명·노출시간·승인은 그대로.  node scripts/jb-people-section-20261219.mjs <번호=결혼|인사|부음> …
import { 한건바꾸기 } from './중부매일-기자와분류-바꾼다.mjs';
const 코드 = { 결혼: 'S2N191', 인사: 'S2N192', 부음: 'S2N193', 오신손님: 'S2N194' };
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
for (const a of process.argv.slice(2)) {
  const [n, k] = a.split('='); if (!코드[k]) { console.log(n, '🔴 갈래를 모른다', k); continue; }
  const r = await 한건바꾸기(n, { 섹션1: 'S1N30', 섹션2: 코드[k], 승인일때만: true });
  console.log(n, k, r.된것 ? '🟢' : '🔴', r.말);
  await 쉰다(4000);
}
