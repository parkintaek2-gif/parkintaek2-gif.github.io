// 중부매일-참조섹션-칸본다.mjs — 기사 수정 화면에서 참조섹션을 더하는 칸과 단추의 구조를 읽는다(읽기만, 저장하지 않는다).
//   node scripts/중부매일-참조섹션-칸본다.mjs <기사번호>
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 서식주소 } from './중부매일-기자와분류-바꾼다.mjs';

const 번호 = process.argv[2];
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서(서식주소(번호), async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(3500);
  const 글 = "(() => { const d = document.querySelector('#refer-section-list-div'); const 밖 = d ? d.parentElement : null; const 단추 = [...document.querySelectorAll('button,a,input[type=button]')].filter((b) => /refer|참조/i.test((b.id || '') + ' ' + (b.className || '') + ' ' + (b.textContent || '') + ' ' + (b.getAttribute('onclick') || ''))).map((b) => ({ tag: b.tagName, id: b.id, cls: b.className, 글: (b.textContent || b.value || '').trim().slice(0, 30), onclick: (b.getAttribute('onclick') || '').slice(0, 120) })); return JSON.stringify({ 안: d ? d.outerHTML.slice(0, 2500) : '없음', 밖: 밖 ? 밖.outerHTML.replace(d ? d.outerHTML : '', '[목록]').slice(0, 1500) : '', 단추 }); })()";
  const r = JSON.parse(String(await 재기(c, 글, 25000)));
  console.log('── 목록 안\n' + r.안);
  console.log('── 목록 밖\n' + r.밖);
  console.log('── 단추\n' + JSON.stringify(r.단추, null, 1));
});
