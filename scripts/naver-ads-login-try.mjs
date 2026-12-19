// 네이버 광고 사이트에서 「로그인」을 눌러 지금 로그인된 네이버 아이디로 어디까지 들어가는지 본다. 비밀번호는 넣지 않는다.
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 본다 = (c) => 재기(c, `JSON.stringify({u:location.href,t:document.title,글:document.body.innerText.replace(/\\s+/g,' ').slice(0,700),입력:[...document.querySelectorAll('input')].map(e=>e.type+':'+(e.name||e.id)+':'+(e.type==='password'?(e.value?'채워짐':'빔'):String(e.value).slice(0,3))).slice(0,8)})`);
const r = await 새탭에서('https://ads.naver.com/', async (c) => { await 자리잡기(c, { 최대: 30000 }); await 쉰다(4000);
  const 눌렀나 = await 재기(c, `(()=>{const e=[...document.querySelectorAll('a,button')].find(x=>x.innerText.trim()==='로그인');if(!e)return '단추 없음';e.click();return '눌렀다 '+(e.href||'')})()`);
  await 쉰다(7000); const 하나 = await 본다(c);
  const 둘째 = await 재기(c, `(()=>{const e=[...document.querySelectorAll('a,button')].find(x=>/네이버 아이디로 로그인|네이버 로그인|네이버 아이디/.test(x.innerText));if(!e)return '없음';e.click();return '눌렀다 '+e.innerText.trim().slice(0,30)})()`);
  await 쉰다(8000); const 둘 = await 본다(c); return JSON.stringify({ 눌렀나, 하나, 둘째, 둘 }); });
console.log(r);
