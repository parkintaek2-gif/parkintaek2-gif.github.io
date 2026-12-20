// 네이버 광고 사이트: 저장된 계정이 자동으로 채워질 때만 로그인 단추를 누르고, 그 아이디로 어디까지 들어가는지 본다. 비밀번호는 직접 넣지 않는다.
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 본다 = (c) => 재기(c, `JSON.stringify({u:location.href,t:document.title,글:document.body.innerText.replace(/\\s+/g,' ').slice(0,900)})`);
const r = await 새탭에서('https://nid.naver.com/nidlogin.login?url=https%3A%2F%2Fads.naver.com%2F', async (c) => { await 자리잡기(c, { 최대: 30000 }); await 쉰다(6000);
  const 처음 = await 재기(c, `JSON.stringify({u:location.href,id:(document.querySelector('#id')||{}).value||'',pw:((document.querySelector('#pw')||{}).value||'').length})`);
  const o = JSON.parse(처음); let 눌렀나 = '안 눌렀다';
  if (/nidlogin/.test(o.u) && o.id && o.pw > 0) { 눌렀나 = await 재기(c, `(()=>{const b=document.querySelector('#log\\\\.login')||[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='로그인');if(!b)return '단추 없음';b.click();return '눌렀다'})()`); await 쉰다(9000); }
  const 하나 = await 본다(c);
  await 재기(c, `location.href='https://ads.naver.com/'`); await 쉰다(9000); const 둘 = await 본다(c);
  return JSON.stringify({ 처음: 처음.replace(/"id":"(..)[^"]*"/, '"id":"$1…"'), 눌렀나, 하나, 둘 }); });
console.log(r);
