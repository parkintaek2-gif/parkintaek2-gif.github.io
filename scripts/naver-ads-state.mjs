// 네이버 광고 키워드 도구에 들어가지는지 본다(읽기만). 사용: node scripts/naver-ads-state.mjs [주소]
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 주소 = process.argv[2] || 'https://ads.naver.com/';
const r = await 새탭에서(주소, async (c) => { await 자리잡기(c, { 최대: 30000 }); await new Promise((r) => setTimeout(r, 5000));
  return 재기(c, `JSON.stringify({u:location.href,t:document.title,글:document.body.innerText.replace(/\\s+/g,' ').slice(0,500),단추:[...document.querySelectorAll('a,button')].map(e=>e.innerText.trim()).filter(x=>x&&x.length<16).slice(0,40)})`); });
console.log(r);
