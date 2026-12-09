// 기사 한 건의 지금 상태(제목·부제·분류·승인·노출시간·본문)를 CMS 수정 서식에서 읽는다. 읽기만 한다.
//   node scripts/중부매일-전면데스킹-지금본다.mjs 1498217
import { 서식주소, 상태글 } from './중부매일-기자와분류-바꾼다.mjs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 읽는글 = [
  '(() => {',
  '  const v = (q) => { const e = document.querySelector(q); return e ? String(e.value || "") : null; };',
  '  let 원본 = null; try { 원본 = CKEDITOR.instances.FCKeditor1.getData(); } catch (e) { 원본 = null; }',
  '  return JSON.stringify({ 부제: v("#subTitle"), 요약: v("#summary"), 본문: 원본 });',
  '})()',
].join('\n');
for (const 번호 of process.argv.slice(2)) {
  const r = await 새탭에서(서식주소(번호), async (c) => {
    await 자리잡기(c, { 최대: 45000 });
    await new Promise((r) => setTimeout(r, 4000));
    return { 상태: JSON.parse(String(await 재기(c, 상태글, 25000))), 글: JSON.parse(String(await 재기(c, 읽는글, 25000))) };
  });
  console.log(JSON.stringify(r.상태));
  console.log('부제:', r.글.부제);
  console.log(r.글.본문);
}
