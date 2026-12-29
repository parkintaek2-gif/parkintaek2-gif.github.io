#!/usr/bin/env node
// bing-keyword-volume.mjs — Bing Webmaster Tools keyword research: impressions on Bing for the last 3 months, by country, plus related and question keywords.
// The numbers are Bing impressions only (not Google, not a monthly average). Uses the work Chrome session of parkintaek2; types nothing secret.
// usage: node scripts/bing-keyword-volume.mjs <utf8 file: one "country<TAB>language<TAB>keyword" per line> [out.tsv]     country us|gb|jp|tw|hk|sg|in|"" language en-US|ja-JP|zh-TW|""
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { 프로필탭 } from './chrome-profile-page.mjs';
const puppeteer = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
const rows = fs.readFileSync(process.argv[2], 'utf8').split(/\r?\n/).filter((x) => x.trim()).map((x) => x.split('\t')); const out = process.argv[3]; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 }); const t = await 프로필탭(b, 'Profile 1'); let head = null; t.on('request', (r) => { if (/keywordresearch\/(related|stats)/.test(r.url()) && r.method() === 'POST') head = r.headers(); });
try {
  await t.setViewport({ width: 1500, height: 1100 }); await t.goto('https://www.bing.com/webmasters/keywordresearch?siteUrl=https://klifemap.ai/', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {}); await wait(11000);
  if (!/keywordresearch/.test(t.url()) || /about/.test(t.url())) { console.log('NOT SIGNED IN — run the sign-in first'); process.exitCode = 2; } else {
    await t.mouse.click(800, 159); await t.keyboard.type('saju', { delay: 60 }); await t.keyboard.press('Enter'); await wait(1200); await t.mouse.click(1310, 159); for (let i = 0; i < 20 && !head; i += 1) await wait(1000); if (!head) throw new Error('no request seen');
    const h = Object.fromEntries(Object.entries(head).filter(([k]) => !/^(:|host|content-length|cookie|origin|referer|user-agent|sec-|accept-encoding)/i.test(k))); const end = new Date(Date.now() - 3 * 864e5).toISOString().slice(0, 10), start = new Date(Date.now() - 91 * 864e5).toISOString().slice(0, 10); const lines = [];
    for (const [country, language, keyword] of rows) {
      const r = await t.evaluate(async (h, body) => { const go = async (p, x) => { const r = await fetch('https://www.bing.com/webmasters/api/keywordresearch/' + p, { method: 'POST', credentials: 'include', headers: h, body: JSON.stringify({ ...body, ...x }) }); return r.ok ? r.json() : { error: r.status }; }; return { g: await go('statswithglobalbreakdown', { Country: '', Language: '' }), k: await go('relatedkeywords', { Pagination: { pageSize: 25, pageNum: 1 } }) }; }, h, { keyword, siteUrl: 'https://klifemap.ai/', StartDate: start + 'T00:00:00.000Z', EndDate: end + 'T00:00:00.000Z', Country: country || '', Language: language || '', Vertical: '' }).catch((e) => ({ g: { error: e.message.slice(0, 60) } }));
      const G = (r.g && r.g.GlobalBreakDownData) || []; const sum = G.reduce((a, x) => a + (x.Impressions || 0), 0); const top = G.filter((x) => x.Impressions > 0).sort((a, z) => z.Impressions - a.Impressions).slice(0, 5).map((x) => x.Country + ' ' + x.Impressions).join(', '); const rel = ((r.k && r.k.KeywordStats) || []).sort((a, z) => z.ImpressionCount - a.ImpressionCount).slice(0, 12).map((x) => x.Query + ' ' + x.ImpressionCount).join(' / ');
      const line = [country, keyword, r.g && r.g.error ? 'ERR ' + r.g.error : sum, top, rel].join('\t'); lines.push(line); console.log(line); await wait(900);
    }
    if (out) fs.writeFileSync(out, `Bing impressions ${start} to ${end}\ncountry\tkeyword\ttotal of listed countries\tby country\trelated\n` + lines.join('\n') + '\n');
  }
} finally { await t.close().catch(() => {}); b.disconnect(); }
