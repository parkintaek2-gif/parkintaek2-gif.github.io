#!/usr/bin/env node
/** 중부매일-기사-읽는다.mjs <기사번호> — CMS 수정 화면을 읽기만 하고 한 줄 JSON 을 낸다(제목·기자·승인·사진·관련).
 *  ⛔ 아무것도 누르거나 저장하지 않는다. 자동 등록 도구가 메일 전에 다시 확인하는 데 쓴다. */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 번호 = process.argv[2];
if (!/^[0-9]{6,9}$/.test(String(번호 || ''))) { console.log('{}'); process.exit(1); }
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서('https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + 번호, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(5000);
  console.log(String(await 재기(c, "(()=>{const v=s=>(document.querySelector(s)||{}).value||'';const b=window.CKEDITOR&&CKEDITOR.instances.FCKeditor1?CKEDITOR.instances.FCKeditor1.getData():'';return JSON.stringify({번호:" + JSON.stringify(번호) + ",제목:v('input[name=title]'),기자:v('input[name=user_name]'),아이디:v('input[name=user_id]'),승인:(document.querySelector('input[name=recognition]:checked')||{}).value||'',사진:(b.match(/<figure/g)||[]).length,설명:(b.match(/<figcaption>\\s*[^<\\s]/g)||[]).length,관련:document.querySelectorAll('#relation-ul li').length,섹션:v('#sectionCode')+'/'+v('#subSectionCode')})})()", 20000)));
});
