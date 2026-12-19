// jb-read-state.mjs — CMS 수정 화면에서 기사 상태(분류·기자·승인·노출·본문)를 읽기만 한다.  node scripts/jb-read-state.mjs <번호> [번호…]
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 상태글, 서식주소 } from './중부매일-기자와분류-바꾼다.mjs';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
for (const n of process.argv.slice(2)) {
  const r = await 새탭에서(서식주소(n), async (c) => { await 자리잡기(c, { 최대: 45000 }); await 쉰다(3500);
    const a = JSON.parse(String(await 재기(c, 상태글, 25000)));
    const b = String(await 재기(c, '(()=>{let b="";try{for(const k in CKEDITOR.instances){b=CKEDITOR.instances[k].getData();break}}catch(e){}return b})()', 20000));
    return { ...a, 본문: b }; });
  console.log(n, JSON.stringify(r));
  await 쉰다(3000);
}
