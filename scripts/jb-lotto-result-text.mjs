#!/usr/bin/env node
// 동행복권 공식 추첨 결과 화면(lt645/result)의 글을 새 탭에서 읽어 출력한다(읽기 전용). 사용: node scripts/jb-lotto-result-text.mjs
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
await 새탭에서('https://www.dhlottery.co.kr/lt645/result', async (c) => {
  await 자리잡기(c, { 최대: 40000 }); await new Promise((r) => setTimeout(r, 4000));
  const t = String(await 재기(c, `(() => { const m = document.querySelector('main, #container, .content, #content') || document.body; return m.innerText.replace(/\\n{2,}/g, '\\n').slice(0, 6000); })()`, 20000));
  const i = t.search(/\d{4}회/); console.log(t.slice(Math.max(0, i - 100), i + 2500));
});
