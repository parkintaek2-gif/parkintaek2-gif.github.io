#!/usr/bin/env node
// 중부매일-제목-고친다.mjs — 승인 기사 제목의 오탈자 한 곳을 고친다. 제목 칸만 바꾸고 저장한 뒤 다시 읽어 본다.
// 사장님 2026-12-11 「제목 오탈자는 당연히 고쳐」
//   node scripts/중부매일-제목-고친다.mjs <번호> <틀린말> <바른말>
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const [n, 틀, 바] = process.argv.slice(2);
if (!/^\d{6,8}$/.test(n || '') || !틀 || !바) { console.log('쓰는 법: <번호> <틀린말> <바른말>'); process.exit(1); }
const 주소 = 'https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n;
const 읽기 = '(() => JSON.stringify({ 제목: (document.querySelector("input[name=title], #title") || {}).value || "", 승인: !!(document.querySelector("#recog-e") || {}).checked, 노출: ((document.querySelector("input[name=articleDate]") || {}).value || "") + " " + ((document.querySelector("input[name=articleTime]") || {}).value || "") }))()';
let 앞, 뒤;
await 새탭에서(주소, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await new Promise((r) => setTimeout(r, 6000));
  await c.보내기('Page.enable', {}).catch(() => {});
  c.듣기('Page.javascriptDialogOpening', () => { c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
  앞 = JSON.parse(String(await 재기(c, 읽기, 20000)));
  if (!앞.제목.includes(틀)) { console.log('🔴 제목에 「' + 틀 + '」가 없다 — ' + 앞.제목); return; }
  const 새 = 앞.제목.split(틀).join(바);
  await 재기(c, '(() => { const e = document.querySelector("input[name=title], #title"); e.value = ' + JSON.stringify(새) + '; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return e.value; })()', 15000);
  await new Promise((r) => setTimeout(r, 1000));
  console.log(String(await 재기(c, '(() => { for (const b of document.querySelectorAll("button, a, input[type=button], input[type=submit]")) { if (((b.innerText || b.value || "") + "").trim() === "저장") { b.click(); return "눌렀다"; } } return "저장 단추 없음"; })()', 20000)));
  await new Promise((r) => setTimeout(r, 12000));
});
await 새탭에서(주소, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await new Promise((r) => setTimeout(r, 6000));
  뒤 = JSON.parse(String(await 재기(c, 읽기, 20000)));
});
console.log('앞 ', JSON.stringify(앞)); console.log('뒤 ', JSON.stringify(뒤));
console.log(뒤 && !뒤.제목.includes(틀) && 뒤.제목.includes(바) && 뒤.승인 === 앞.승인 && 뒤.노출 === 앞.노출 ? '🟢 고쳤다' : '🔴 확인 필요');
