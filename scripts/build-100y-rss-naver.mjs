#!/usr/bin/env node
// build-100y-rss-naver.mjs — after astro build: dist/100y/rss-naver.xml, the full text of the area reports that are not in the Naver index yet (order: docs/100y-naver-crawl-queue.txt).
// 2026-12-27: Search Advisor had no RSS for 100yearmap. Indexed area pages bring almost all visitors (90 indexed 2,382 people, 168 not indexed 3 people, 2026-12-20).
// Existing pages only. A page with noindex or without a file is left out.
import fs from 'node:fs';
const S = 'https://100yearmap.com', D = 'dist/100y'; const dates = JSON.parse(fs.readFileSync('src/data/100yearmap/lastmod.json', 'utf8'));
const paths = fs.readFileSync('docs/100y-naver-crawl-queue.txt', 'utf8').split(/\r?\n/).map((s) => s.trim()).filter((s) => s.startsWith('/report/area/'));
const one = (h, re) => (re.exec(h) || [])[1] || ''; const cdata = (s) => '<![CDATA[' + s.replace(/\]\]>/g, ']]&gt;') + ']]>'; const items = []; const left = [];
const stamp = (p) => { const d = (dates['날'] || {})[p]; return d ? `<pubDate>${new Date(d + 'T00:00:00+09:00').toUTCString()}</pubDate>` : ''; }; // no known date, no pubDate
// Naver warns about the feed size: keep whole sections (split at h2) up to about 7 KB per page.
const cut = (t) => { const part = t.split(/(?=<h2>)/); let out = part[0]; for (const x of part.slice(1)) { if (Buffer.byteLength(out + x) > 7000 && out.includes('<table')) break; out += x; } return out; };
for (const p of paths) {
  const f = D + p + '.html'; if (!fs.existsSync(f)) { left.push(p); continue; } const h = fs.readFileSync(f, 'utf8'); if (/name="robots"[^>]*noindex/.test(h)) { left.push(p); continue; }
  const a = h.indexOf('<h1'); const ends = ['<section class="nextq-pick"', '<aside', '<footer'].map((x) => h.indexOf(x, a)).filter((x) => x > 0); const img = one(h, /property="og:image" content="([^"]*)"/); const title = one(h, /<title>([^<]*)/).replace(/ — 백년지도\s*$/, '');
  const body = cut(h.slice(a, Math.min(...ends)).replace(/<(script|style|svg|form|button)[\s\S]*?<\/\1>/g, '').replace(/<span class="spread-dot"[^>]*><\/span>/g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/ (class|style|id|title|data-[\w-]+|aria-[\w-]+)="[^"]*"/g, '').replace(/ data-astro-cid-\w+/g, '').replace(/<div>\s*<\/div>/g, '').replace(/<\/?a\b[^>]*>/g, ''));
  if (a < 0 || body.length < 500 || !title) { left.push(p); continue; }
  items.push(`<item><title>${cdata(title)}</title><link>${S}${encodeURI(p)}</link><guid isPermaLink="true">${S}${encodeURI(p)}</guid>${stamp(p)}<description>${cdata((img ? `<p><img src="${encodeURI(decodeURI(img))}" alt="${title.replace(/"/g, '')}"></p>` : '') + body)}</description></item>`);
}
if (items.length < 20) { console.log('⚠ 100y rss-naver: too few items ' + items.length); process.exit(1); }
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>백년지도</title><link>${S}/</link><description>시군구별 고등학교 진학률과 진로 통계</description><language>ko</language>\n${items.join('\n')}\n</channel></rss>`;
fs.writeFileSync(D + '/rss-naver.xml', xml); console.log(`100y rss-naver.xml ${items.length} items · ${Math.round(Buffer.byteLength(xml) / 1024)} KB · left out ${left.length}`);
