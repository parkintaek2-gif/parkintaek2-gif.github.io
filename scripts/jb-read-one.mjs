// jb-read-one.mjs — CMS 수정 화면에서 기사 한 건의 상태를 읽기만 한다(저장하지 않는다).  node scripts/jb-read-one.mjs <번호>
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const n = process.argv[2];
const r = await 새탭에서('https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n, async (c) => {
  await 자리잡기(c);
  return await 재기(c, `(()=>{const v=(k)=>{const e=document.querySelector('[name="'+k+'"]');return e?e.value:null};const s=document.querySelector('input[name=recognition]:checked');let b='';try{b=CKEDITOR.instances.FCKeditor1.getData()}catch(e){b=''}return JSON.stringify({주소:location.href,제목:v('title'),기자:v('user_name'),아이디:v('user_id'),노출:v('embargo_date')+' '+v('embargo_time'),상태:s?s.id:null,본문길이:b.length,첫줄:b.replace(/<[^>]+>/g,' ').trim().slice(0,80)})})()`);
});
console.log(r);
