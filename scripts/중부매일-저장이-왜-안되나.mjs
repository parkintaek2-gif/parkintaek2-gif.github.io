// 저장이 들어가지 않는 기사에서 저장을 눌렀을 때 화면이 무슨 말을 하는지 읽는다.
// 참조섹션을 지우고 승인 상태 그대로 저장을 누른 뒤, 뜬 알림창 글과 저장 뒤 주소·화면 글을 적는다.
//   node scripts/중부매일-저장이-왜-안되나.mjs 1511759
import { 서식주소, 상태글, 저장누르기글 } from './중부매일-기자와분류-바꾼다.mjs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const n = process.argv[2];
await 새탭에서(서식주소(n), async (c) => {
  const 알림 = [];
  c.듣기('Page.javascriptDialogOpening', (e) => { 알림.push((e.type || '') + ': ' + String(e.message || '').slice(0, 300)); c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  const 전 = JSON.parse(String(await 재기(c, 상태글, 25000)));
  console.log('전', JSON.stringify(전).slice(0, 400));
  const 칸 = String(await 재기(c, '(() => { const f = document.querySelector("form[name=articleWriteForm], form#articleWriteForm, form"); const 빈 = [...document.querySelectorAll("input[required], select[required], textarea[required]")].filter((e) => !e.value).map((e) => e.name || e.id); const 본 = (() => { try { return CKEDITOR.instances.FCKeditor1.getData().length; } catch (e) { return -1; } })(); const 참 = [...document.querySelectorAll("#refer-section-list-div .refer-section-div")].map((d) => [...d.querySelectorAll("select")].map((s) => s.value + ":" + ((s.selectedOptions[0] || {}).text || "")).join(" > ")); const 키 = document.querySelector("#keyword"); const 요 = document.querySelector("#summary"); return JSON.stringify({ 폼: f ? (f.name || f.id) + " " + (f.action || "").slice(-50) : null, 비어있는필수: 빈, 본문길이: 본, 참조: 참, 제목길이: (document.querySelector("#title") || {}).value?.length, 부제길이: (document.querySelector("#subTitle") || {}).value?.length, 키워드: 키 ? 키.value : null, 요약길이: 요 ? 요.value.length : null }); })()', 25000));
  console.log('칸', 칸);
  const 지움 = String(await 재기(c, '(() => { let n = 0; for (let i = 0; i < 10; i++) { const b = document.querySelector("#refer-section-list-div .refer-section-div .refer-section-del-button"); if (!b) break; b.click(); n++; } return "지운 줄 " + n + " · 남은 줄 " + document.querySelectorAll("#refer-section-list-div .refer-section-div").length; })()', 25000));
  console.log(지움);
  await 쉰다(1500);
  console.log('저장', String(await 재기(c, 저장누르기글, 25000)));
  await 쉰다(10000);
  await 자리잡기(c, { 최대: 30000 }).catch(() => {});
  const 뒤글 = String(await 재기(c, '(() => JSON.stringify({ 주소: location.href.slice(0, 120), 글: (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 300) }))()', 25000));
  console.log('알림창', JSON.stringify(알림));
  console.log('저장 뒤', 뒤글);
});
