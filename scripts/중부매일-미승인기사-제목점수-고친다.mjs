#!/usr/bin/env node
/**
 * 중부매일-미승인기사-제목점수-고친다.mjs — 내가 미승인으로 올린 기사의 제목과 점수 표기를 고친다.
 * 사장님 2026-12-07 「여자배구 >>>제목에 넣지말라고」 「스코어 4대 3 > 4-1로 써」 (점수는 「4-3」처럼 붙임표로)
 * ⛔ 미승인 기사만. 상태를 미승인으로 두고 저장한다. 승인·노출시간은 건드리지 않는다.
 *   node scripts/중부매일-미승인기사-제목점수-고친다.mjs --번호=1517753 [--제목앞뺌=여자배구]
 */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 인자 = (이름) => { const a = process.argv.find((x) => x.startsWith('--' + 이름 + '=')); return a ? a.slice(이름.length + 3) : ''; };
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
export const 점수고침 = (글) => String(글).replace(/(\d+)대\s?(\d+)/g, '$1-$2');
if (process.argv.includes('--자가시험')) {
  const 본 = [점수고침('4대 3 신승') === '4-3 신승', 점수고침('3대 1(28-26 25-17)') === '3-1(28-26 25-17)', 점수고침('23대23') === '23-23', 점수고침('세 시즌 대 한') === '세 시즌 대 한'];
  console.log(본.every(Boolean) ? '자가시험 4/4 통과' : '🔴 자가시험 실패 ' + JSON.stringify(본)); process.exit(본.every(Boolean) ? 0 : 1);
}
const 번호 = 인자('번호'); const 앞뺌 = 인자('제목앞뺌');
if (!/^[0-9]{6,9}$/.test(번호)) { console.error('--번호= 를 준다'); process.exit(1); }
/* 🔴 [2026-12-07] 승인된 기사는 손대지 않는다 — 사장님이 승인하신 GS칼텍스 기사를 이 도구가 미승인으로 되돌린 사고.
   수정 화면의 상태 표시는 믿을 수 없어, 공개 주소의 제목이 비었는지와 수정 화면의 미승인 선택을 둘 다 본다. */
export const 공개제목 = (html) => ((String(html).match(/<title>([^<]*)<\/title>/i) || [])[1] || '').trim();
if (!process.argv.includes('--자가시험')) {
  const 공개 = await fetch('https://www.jbnews.com/news/articleView.html?idxno=' + 번호, { headers: { 'user-agent': 'Mozilla/5.0' } }).then((r) => r.text()).catch(() => null);
  if (공개 === null) { console.error('🔴 공개 여부를 확인하지 못했다 — 손대지 않는다'); process.exit(1); }
  if (공개제목(공개)) { console.error('🔴 이미 공개(승인)된 기사다 — 손대지 않는다: ' + 공개제목(공개)); process.exit(1); }
}
const 결과 = await 새탭에서('https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + 번호, async (c) => {
  c.듣기('Page.javascriptDialogOpening', () => c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}));
  await c.보내기('Page.enable').catch(() => {});
  await 자리잡기(c, { 최대: 45000 });
  for (let i = 0; i < 20; i++) { if (String(await 재기(c, 'typeof CKEDITOR !== "undefined" && CKEDITOR.instances.FCKeditor1 && CKEDITOR.instances.FCKeditor1.status === "ready" ? "y" : "n"', 10000)) === 'y') break; await 쉰다(1500); }
  if (String(await 재기(c, '(document.querySelector("#recog-c") || {}).checked ? "y" : "n"', 10000)) !== 'y') return { 멈춤: '수정 화면에서 미승인이 아니다 — 손대지 않았다' };
  const 앞 = JSON.parse(String(await 재기(c, 'JSON.stringify({ 제목: document.querySelector("[name=title]").value, 부제: (document.querySelector("[name=sub_title]")||{}).value || "", 글: CKEDITOR.instances.FCKeditor1.getData() })', 20000)));
  let 새제목 = 점수고침(앞.제목); if (앞뺌) 새제목 = 새제목.replace(new RegExp('^' + 앞뺌 + '\s*'), '');
  const 새부제 = 점수고침(앞.부제);
  /* 본문은 태그 밖 글자만 고친다 */
  const 새글 = 앞.글.replace(/>([^<]+)</g, (m, t) => '>' + 점수고침(t) + '<');
  await 재기(c, '(() => { const t = document.querySelector("[name=title]"); t.value = ' + JSON.stringify(새제목) + '; t.dispatchEvent(new Event("input",{bubbles:true})); t.dispatchEvent(new Event("change",{bubbles:true})); const s = document.querySelector("[name=sub_title]"); if (s) { s.value = ' + JSON.stringify(새부제) + '; s.dispatchEvent(new Event("input",{bubbles:true})); s.dispatchEvent(new Event("change",{bubbles:true})); } return 1; })()', 20000);
  await 재기(c, '(() => new Promise((끝) => { CKEDITOR.instances.FCKeditor1.setData(' + JSON.stringify(새글) + ', { callback: () => 끝("적었다") }); }))()', 40000);
  await 쉰다(1500);
  await 재기(c, '(() => { const r = document.querySelector("#recog-c"); if (!r) return "없다"; r.click(); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); return "눌렀다"; })()', 20000);
  await 쉰다(1000);
  const 전 = JSON.parse(String(await 재기(c, 'JSON.stringify({ 제목: document.querySelector("[name=title]").value, 미승인: document.querySelector("#recog-c").checked, 그림: (CKEDITOR.instances.FCKeditor1.getData().match(/<img/g)||[]).length, 남은: (CKEDITOR.instances.FCKeditor1.getData().replace(/<[^>]+>/g," ").match(/\d+대\s?\d+/g)||[]).length })', 20000)));
  if (!전.미승인 || 전.제목 !== 새제목 || 전.남은 || 전.그림 !== (앞.글.match(/<img/g) || []).length) return { 멈춤: '저장 전 확인이 안 맞는다 — 저장하지 않았다', 전 };
  const 누름 = String(await 재기(c, '(() => { const b = document.querySelectorAll("button"); for (let i = 0; i < b.length; i++) if ((b[i].innerText || "").trim() === "저장") { b[i].click(); return "눌렀다"; } return "저장 단추를 못 찾았다"; })()', 20000));
  await 쉰다(10000); await 자리잡기(c, { 최대: 30000 });
  return { 앞제목: 앞.제목, 새제목, 새부제, 저장: 누름, 뒤주소: String(await 재기(c, 'location.href', 20000)) };
});
console.log(JSON.stringify(결과, null, 1));
