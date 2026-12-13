// jb-naver-unse-search.mjs - read Naver news search results for the daily fortune articles of the outlet (read only).
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
import fs from 'node:fs';
const q = encodeURIComponent(process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8').trim() : '중부매일 오늘의 운세');
function page() {
  const out = [];
  for (const a of document.querySelectorAll('a')) {
    if (!/jbnews\.com/.test(a.href)) continue;
    const t = (a.innerText || '').trim().split(/\s+/).join(' ');
    if (t.length > 8) out.push(t.slice(0, 90) + ' | ' + a.href.slice(0, 90));
  }
  const lines = document.body.innerText.split('\n').map((x) => x.trim()).filter(Boolean);
  return JSON.stringify({ url: location.href.slice(0, 120), links: [...new Set(out)].slice(0, 14), press: lines.filter((x) => x.includes('중부매일')).slice(0, 12), opinion: lines.filter((x) => x.includes('오피니언')).slice(0, 5), n: lines.length });
}
await 새탭에서('https://search.naver.com/search.naver?where=news&query=' + q + '&sort=1', async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await wait(4000);
  console.log(String(await 재기(c, '(' + page.toString() + ')()', 20000)));
});
