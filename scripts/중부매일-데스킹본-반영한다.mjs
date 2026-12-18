#!/usr/bin/env node
/**
 * 중부매일-데스킹본-반영한다.mjs — 데스킹 수정본의 본문 문단으로 기사 본문을 바꿔 저장한다.
 * 사장님 2026-12-18 「여자배구 기사는 네가 직접 수정해서 저장하도록 해」「nc 새 외국인 기사도」
 *   node scripts/중부매일-데스킹본-반영한다.mjs <번호> <문단.json(문자열 배열, 기자 크레딧 없이)>
 * 바꾸는 것: 본문 문단과 요약. 사진(figure)·제목·부제·기자·분류·노출시간·승인 상태는 그대로 둔다.
 * ⛔ 저장 전에 상태·사진 수·본문 글자를 확인하고, 안 맞으면 저장하지 않는다. 저장 뒤 다시 열어 읽는다.
 */
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const [n, 파일] = process.argv.slice(2);
if (!/^\d{6,8}$/.test(n || '') || !파일) { console.log('쓰는 법: <번호> <문단.json>'); process.exit(1); }
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 문단 = JSON.parse(fs.readFileSync(파일, 'utf8'));
const 맨글 = (h) => h.replace(/<figure[\s\S]*?<\/figure>/g, '').replace(/<[^>]+>/g, '').replace(/&middot;/g, '·').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'").replace(/&frac13;/g, '⅓').replace(/&amp;/g, '&').replace(/\s+/g, '');
const 읽기 = '(() => { const r = document.querySelector("input[name=recognition]:checked"); const v = (k) => (document.getElementsByName(k)[0] || {}).value || ""; return JSON.stringify({ 본문: CKEDITOR.instances.FCKeditor1.getData(), 상태: r ? r.id : "", 번호: v("idxno"), 기자: v("user_name"), 제목: v("title"), 부제: v("subTitle"), 노출: v("embargo_date") + " " + v("embargo_time") }); })()';
const 주소 = 'https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n;
const 결과 = await 새탭에서(주소, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(8000);
  await c.보내기('Page.enable', {}).catch(() => {});
  c.듣기('Page.javascriptDialogOpening', (e) => { console.log('[대화창] ' + String(e?.message || '').slice(0, 120)); c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
  const 앞 = JSON.parse(String(await 재기(c, 읽기, 20000)));
  const 그림 = 앞.본문.match(/<figure[\s\S]*?<\/figure>/g) || [];
  const 머리 = (앞.본문.replace(/<figure[\s\S]*?<\/figure>/g, '').replace(/<[^>]+>/g, '').trim().match(/^［중부매일 [^］]+］/) || [''])[0];
  if (앞.번호 !== n || !머리 || 그림.length > 1) return { 멈춤: '기사 상태가 예상과 다르다 — 저장하지 않았다', 그림: 그림.length, 머리 };
  const 글 = 문단.slice(); 글[0] = 머리 + ' ' + 글[0]; const 바랄 = 글.join('').replace(/\s+/g, '');
  const 새 = (그림[0] ? 그림[0] + '\n\n' : '') + 글.map((p) => '<p>' + p.replace(/&/g, '&amp;') + '</p>').join('\n\n');
  await 재기(c, '(() => { CKEDITOR.instances.FCKeditor1.setData(' + JSON.stringify(새) + '); const s = document.getElementsByName("summary")[0]; if (s) s.value = ' + JSON.stringify(글.join('').slice(0, 150)) + '; return 1; })()', 20000); await 쉰다(3000);
  /* 상태 칸은 열렸을 때 고른 것을 그대로 다시 고른다 */
  await 재기(c, '(() => { const r = document.getElementById(' + JSON.stringify(앞.상태) + '); if (r) { r.click(); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); } return 1; })()', 20000); await 쉰다(1500);
  const 전 = JSON.parse(String(await 재기(c, 읽기, 20000)));
  const 맞 = 전.상태 === 앞.상태 && 전.기자 === 앞.기자 && 전.제목 === 앞.제목 && 전.부제 === 앞.부제 && 전.노출 === 앞.노출 && (전.본문.match(/<figure/g) || []).length === 그림.length && (전.본문.match(/<figcaption/g) || []).length === (앞.본문.match(/<figcaption/g) || []).length && 맨글(전.본문) === 바랄;
  if (!맞) return { 멈춤: '저장 전 확인이 안 맞는다 — 저장하지 않았다', 상태: [앞.상태, 전.상태], 길이: [맨글(전.본문).length, 바랄.length] };
  const 누름 = String(await 재기(c, '(() => { const b = document.querySelectorAll("button"); for (let i = 0; i < b.length; i++) if ((b[i].innerText || "").trim() === "저장") { b[i].click(); return "눌렀다"; } return "못 찾았다"; })()', 20000));
  await 쉰다(12000);
  let 뒤 = null;
  try { await c.보내기('Page.navigate', { url: 주소 }); await 자리잡기(c, { 최대: 45000 }); await 쉰다(6000); 뒤 = JSON.parse(String(await 재기(c, 읽기, 20000))); } catch (e) { return { 누름, 되읽기: '못 했다 ' + String(e.message).slice(0, 80) }; }
  return { 누름, 본문같나: 맨글(뒤.본문) === 바랄, 상태: [앞.상태, 뒤.상태], 노출같나: 뒤.노출 === 앞.노출, 기자: 뒤.기자, 사진: (뒤.본문.match(/<figure/g) || []).length, 설명: (뒤.본문.match(/<figcaption/g) || []).length };
});
console.log(JSON.stringify(결과));
