// klm-entry-crawl.mjs - open every root-level page of KLifeMap (local or live), read what the customer sees, and list
// (a) product entries (links/buttons that lead to checkout/pricing or carry a price) and (b) visible price figures.
// usage: CDP_ROOT=http://[::1]:9222 node scripts/klm-entry-crawl.mjs <base url> <lang> <out.json> [extra paths file]
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const [base, lang, out, extra] = process.argv.slice(2);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pub = 'C:/Users/User/Documents/GitHub/klifemap/public/';
let pages = fs.readdirSync(pub).filter((f) => f.endsWith('.html') && !/^(google|naver|404|500|admin|reset-password|login|signup|verify|auth)/.test(f)).map((f) => '/' + f);
if (extra && fs.existsSync(extra)) pages = pages.concat(fs.readFileSync(extra, 'utf8').split('\n').map((x) => x.trim()).filter(Boolean));
const js = `(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const priceRe = /([$][ ]?[0-9]+([.][0-9]+)?|₩[ ]?[0-9,]+|[0-9][0-9,]{2,7}[ ]?(원|ウォン|韩元|韓元|KRW)|KRW[ ]?[0-9,]+)/g;
  const text = document.body ? document.body.innerText : '';
  const prices = {}; for (const m of text.match(priceRe) || []) prices[m.replace(/\s+/g, '')] = (prices[m.replace(/\s+/g, '')] || 0) + 1;
  const entries = [];
  for (const e of document.querySelectorAll('a[href], button, [data-wallet-svc], [data-paid], [onclick]')) {
    const href = e.getAttribute('href') || ''; const t = (e.innerText || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 70);
    const svc = e.getAttribute('data-wallet-svc') || '';
    const pay = /checkout|pricing|service=|wallet|topup/i.test(href) || svc || priceRe.test(t) || /결제|구매|충전|보기 ·|buy|purchase|top.?up|購入|决済|決済|结算|购买/i.test(t);
    priceRe.lastIndex = 0;
    if (pay) entries.push({ tag: e.tagName, href: href.slice(0, 120), svc, text: t, visible: vis(e) });
  }
  return JSON.stringify({ title: document.title.slice(0, 80), prices, entries });
})()`;
const res = {};
await 새탭에서(base + '/pricing.html', async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await 재기(c, "(() => { try { localStorage.setItem('bj_lang', " + JSON.stringify(lang) + "); } catch (e) {} return 1; })()", 10000);
  for (const p of pages) {
    try {
      await c.보내기('Page.navigate', { url: base + p + (lang !== 'ko' && !p.includes('?') ? '?lang=' + lang : '') });
      await wait(900); await 자리잡기(c, { 최대: 30000 }); await wait(5200);
      res[p] = JSON.parse(String(await 재기(c, js, 20000)));
    } catch (e) { res[p] = { error: String(e.message).slice(0, 100) }; }
    fs.writeFileSync(out, JSON.stringify(res, null, 1));
  }
});
console.log('pages ' + Object.keys(res).length + ' errors ' + Object.values(res).filter((x) => x.error).length);
