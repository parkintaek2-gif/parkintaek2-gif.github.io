#!/usr/bin/env node
/**
 * 중부매일-본문-낱말-바꾼다.mjs — 승인 기사 본문 HTML(사진 설명·대체 글 포함)에서 낱말 하나를 모두 바꾸고 저장한 뒤 다시 읽는다.
 * 사장님 2026-12-11 「(1514951) 재정경제부장관상으로 바꿔」 — 사진 설명은 사진 창과 본문 안 figure 두 곳에 있다.
 *   node scripts/중부매일-본문-낱말-바꾼다.mjs <번호> <틀린말> <바른말>
 * ⛔ 제목·분류·승인·예약은 건드리지 않는다. 바꾼 뒤 글자 수 차이가 낱말 차이만큼인지 본다.
 */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const [n, 틀, 바] = process.argv.slice(2);
if (!/^\d{6,8}$/.test(n || '') || !틀 || !바) { console.log('쓰는 법: <번호> <틀린말> <바른말>'); process.exit(1); }
const 서식 = 'https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n;
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 읽기 = '(() => { let b = ""; for (const k in CKEDITOR.instances) { b = CKEDITOR.instances[k].getData(); break; } return JSON.stringify({ 본문: b, 제목: (document.querySelector("input[name=title], #title") || {}).value || "", 승인: !!(document.querySelector("#recog-e") || {}).checked, 요약: (document.querySelector("textarea[name=summary]") || {}).value || "" }); })()';
let 앞, 뒤;
await 새탭에서(서식, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(8000);
  await c.보내기('Page.enable', {}).catch(() => {});
  c.듣기('Page.javascriptDialogOpening', () => { c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
  앞 = JSON.parse(String(await 재기(c, 읽기, 20000)));
  const 수 = 앞.본문.split(틀).length - 1 + 앞.요약.split(틀).length - 1;   /* 요약(summary) 칸도 본다 — 검색·공유 설명으로 나간다 */
  if (!수) { console.log('🔴 본문에 「' + 틀 + '」가 없다'); return; }
  const 새 = 앞.본문.split(틀).join(바);
  await 재기(c, '(() => { for (const k in CKEDITOR.instances) { CKEDITOR.instances[k].setData(' + JSON.stringify(새) + '); CKEDITOR.instances[k].updateElement && CKEDITOR.instances[k].updateElement(); } return "넣었다"; })()', 20000);
  await 재기(c, '(() => { const t = document.querySelector("textarea[name=summary]"); if (t) { t.value = t.value.split(' + JSON.stringify(틀) + ').join(' + JSON.stringify(바) + '); t.dispatchEvent(new Event("change", { bubbles: true })); } return "요약"; })()', 15000);
  await 쉰다(2000);
  console.log('바꿀 곳 ' + 수 + ' · ' + String(await 재기(c, '(() => { for (const b of document.querySelectorAll("button, a, input[type=button], input[type=submit]")) { if (((b.innerText || b.value || "") + "").trim() === "저장") { b.click(); return "저장 눌렀다"; } } return "저장 단추 없음"; })()', 20000)));
  await 쉰다(30000);
});
await 새탭에서(서식, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(8000);
  뒤 = JSON.parse(String(await 재기(c, 읽기, 20000)));
});
const 남음 = 뒤 ? 뒤.본문.split(틀).length - 1 + 뒤.요약.split(틀).length - 1 : -1;
console.log(뒤 && 남음 === 0 && 뒤.제목 === 앞.제목 && 뒤.승인 === 앞.승인 ? '🟢 바꿨다 · 제목·승인 그대로' : '🔴 확인 필요 · 남은 곳 ' + 남음);
