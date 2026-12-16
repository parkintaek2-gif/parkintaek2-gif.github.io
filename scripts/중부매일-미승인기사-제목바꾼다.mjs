#!/usr/bin/env node
// 중부매일-미승인기사-제목바꾼다.mjs — 미승인 기사의 제목 칸만 바꾸고, «미승인을 다시 체크한 뒤» 저장한다.
// ⚠ 수정 화면은 열릴 때 상태 칸이 승인으로 떠 있다. 미승인을 누르지 않고 저장하면 승인으로 바뀐다.
//   node scripts/중부매일-미승인기사-제목바꾼다.mjs <번호> <바꿀제목이 든 파일>
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const [n, 파일] = process.argv.slice(2);
const 새 = fs.readFileSync(파일, 'utf8').trim();
if (!/^\d{6,8}$/.test(n || '') || !새) { console.log('쓰는 법: <번호> <제목파일>'); process.exit(1); }
const 주소 = 'https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n;
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 읽기 = '(() => { const s = document.querySelector("input[name=recognition]:checked"); return JSON.stringify({ 제목: (document.querySelector("input[name=title], #title") || {}).value || "", 상태: s ? s.id : "" }); })()';
await 새탭에서(주소, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(6000);
  await c.보내기('Page.enable', {}).catch(() => {});
  c.듣기('Page.javascriptDialogOpening', () => { c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
  console.log('■ 앞 — ' + await 재기(c, 읽기, 20000));
  await 재기(c, '(() => { const e = document.querySelector("input[name=title], #title"); e.value = ' + JSON.stringify(새) + '; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); })()', 20000);
  await 재기(c, '(() => { const d = document; const r = d.querySelector("#recog-c"); if (!r) return "없다"; r.click(); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); const lb = d.querySelector("label[for=recog-c]"); if (lb) lb.click(); return "눌렀다"; })()', 20000);
  await 쉰다(1000);
  const 전 = JSON.parse(String(await 재기(c, 읽기, 20000)));
  console.log('■ 저장 전 — ' + JSON.stringify(전));
  if (전.제목 !== 새 || 전.상태 !== 'recog-c') { console.log('🔴 저장 전 확인이 안 맞는다 — 저장하지 않았다'); return; }
  console.log('■ 저장 — ' + await 재기(c, '(() => { for (const b of document.querySelectorAll("button")) if ((b.innerText || "").trim() === "저장") { b.click(); return "눌렀다"; } return "단추 없음"; })()', 20000));
  await 쉰다(12000);
});
