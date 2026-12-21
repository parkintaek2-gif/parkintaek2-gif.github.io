#!/usr/bin/env node
/** 중부매일-이력-본다.mjs — CMS 기사 화면에서 수정 이력으로 가는 링크와 이력 화면의 글을 읽는다(읽기만). node … <번호> [이력주소] */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const [n, 주소] = process.argv.slice(2);
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서(주소 || 'https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(7000);
  const 읽기 = 주소
    ? '(() => document.body.innerText.slice(0, 6000))()'
    : '(() => { const o = []; for (const a of document.querySelectorAll("a, button, input[type=button]")) { const t = ((a.innerText || a.value || "") + "").trim(); const h = (a.getAttribute("href") || "") + " " + (a.getAttribute("onclick") || ""); if (/이력|히스토리|history|log|복원|버전/i.test(t + h)) o.push(t + " | " + h.slice(0, 200)); } let b = ""; for (const k in CKEDITOR.instances) { b = CKEDITOR.instances[k].getData(); break; } return JSON.stringify({ 링크: o, 본문: b.replace(/<[^>]+>/g, " ").replace(/\\s+/g, " ") }); })()';
  console.log(String(await 재기(c, 읽기, 20000)));
});
