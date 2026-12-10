// 중부매일-상태칸-본다.mjs — 기사 수정 화면의 상태(recog-*) 단추 이름과 지금 고른 것을 읽기만 한다. 저장하지 않는다.
//   CDP_ROOT='http://[::1]:9222' node scripts/중부매일-상태칸-본다.mjs <기사번호>
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 번호 = process.argv[2];
if (!/^\d{6,9}$/.test(번호 || '')) { console.error('기사번호를 준다'); process.exit(1); }
await 새탭에서('https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + 번호, async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await new Promise((r) => setTimeout(r, 3000));
  console.log(String(await 재기(c, `JSON.stringify([...document.querySelectorAll('input[id^=recog-]')].map((e) => ({ id: e.id, 값: e.value, 골랐나: e.checked, 이름: (document.querySelector('label[for=' + e.id + ']') || {}).innerText || '' })))`, 30000)));
});
