// 「아산시, 은행나무길~현충사 야간경관 콘덴츠 운영」(1511759)이 저장되지 않는 문제를 고친다.
// 원인: 사진설명의 「있다../아산시 제공」에 든 글자 「../」 를 서버 방화벽이 공격 문자열로 보고 저장 요청을 400 으로 거절한다.
// 조치: 「../」 를 「. / 」 로 바꾸고, 참조섹션을 지우고, 사장님이 하신 대로 미승인으로 저장한다(사장님 2026-12-08 「세 건 중 1번>미승인」).
//   node scripts/중부매일-아산야간경관-고친다.mjs
import { 서식주소, 상태글, 저장누르기글 } from './중부매일-기자와분류-바꾼다.mjs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const n = '1511759';
const 읽기 = '(() => { let d = null; try { d = CKEDITOR.instances.FCKeditor1.getData(); } catch (e) {} const 참 = document.querySelectorAll("#refer-section-list-div .refer-section-div").length; return JSON.stringify({ 본문: d, 참조: 참 }); })()';
await 새탭에서(서식주소(n), async (c) => {
  const 알림 = [];
  c.듣기('Page.javascriptDialogOpening', (e) => { 알림.push(String(e.message || '').slice(0, 200)); c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  const 전 = JSON.parse(String(await 재기(c, 상태글, 25000)));
  if (전.제목 !== '아산시, 은행나무길~현충사 야간경관 콘덴츠 운영') { console.log('🔴 다른 기사다 — 멈춘다 ' + 전.제목); return; }
  const 한일 = String(await 재기(c, [
    '(() => {',
    '  const 말 = [];',
    '  const d = CKEDITOR.instances.FCKeditor1.getData();',
    '  const 몇 = d.split("../").length - 1;',
    '  CKEDITOR.instances.FCKeditor1.setData(d.split("../").join(". / "));',
    '  말.push("본문 " + 몇 + "곳");',
    '  let 칸 = 0;',
    '  for (const e of document.querySelectorAll("input[type=text], input[type=hidden], textarea")) { if (e.id === "FCKeditor1") continue; if (typeof e.value === "string" && e.value.includes("../")) { e.value = e.value.split("../").join(". / "); 칸++; } }',
    '  말.push("다른 칸 " + 칸 + "곳");',
    '  let 줄 = 0; for (let i = 0; i < 10; i++) { const b = document.querySelector("#refer-section-list-div .refer-section-div .refer-section-del-button"); if (!b) break; b.click(); 줄++; }',
    '  말.push("참조섹션 " + 줄 + "줄 지움");',
    '  const r = document.getElementById("recog-c"); r.click(); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true }));',
    '  말.push("미승인 " + (r.checked ? "고름" : "🔴 안 됨"));',
    '  return 말.join(" · ");',
    '})()',
  ].join('\n'), 25000));
  console.log(한일);
  await 쉰다(2500);
  console.log('저장', String(await 재기(c, 저장누르기글, 25000)));
  await 쉰다(10000); await 자리잡기(c, { 최대: 30000 }).catch(() => {});
  const 뒤화면 = String(await 재기(c, '(() => location.href.slice(0, 90) + " | " + (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 80))()', 25000));
  console.log('저장 뒤 화면', 뒤화면, '· 알림', JSON.stringify(알림));
  await c.보내기('Page.navigate', { url: 서식주소(n) });
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  const 뒤 = JSON.parse(String(await 재기(c, 상태글, 25000)));
  const 글 = JSON.parse(String(await 재기(c, 읽기, 25000)));
  console.log('다시 읽음 · 승인=' + 뒤.승인 + ' 미승인=' + 뒤.미승인 + ' · 참조섹션 ' + 글.참조 + '줄 · 본문에 「../」 ' + ((글.본문 || '').split('../').length - 1) + '곳 · 분류 ' + 뒤.섹션1글 + ' · 기자 ' + 뒤.기자명 + ' · 노출 ' + 뒤.노출날 + ' ' + 뒤.노출시각 + ' · 제목 같음 ' + (뒤.제목 === 전.제목));
});
