#!/usr/bin/env node
// naver-kwtool-batch.mjs — Naver Ads «키워드 도구» for many keywords: queries five at a time in one tab and prints one line per result row
//   keyword | monthly searches PC | mobile | competition | (input or related)
// Naver ignores spaces inside a keyword, so spaces are removed before typing. Read-only use: never presses charge, ad-creation or add controls. The tab is closed at the end.
// usage: node scripts/naver-kwtool-batch.mjs <keywords file, one per line> [related rows to keep per query, default 5]
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
const puppeteer = require('puppeteer-core');
const list = [...new Set(fs.readFileSync(process.argv[2], 'utf8').split('\n').map((x) => x.replace(/\s+/g, '').trim()).filter(Boolean))];
const keep = Number(process.argv[3] || 5);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 240000 });
const p = await b.newPage();
const clickExact = async (label) => { const pt = await p.evaluate((m) => { const e = [...document.querySelectorAll('a, button, span, div')].filter((x) => (x.innerText || '').trim() === m && x.getBoundingClientRect().width > 0).pop(); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, label); if (!pt) return false; await p.mouse.click(pt.x, pt.y); return true; };
try {
  await p.setViewport({ width: 1600, height: 2200 });
  await p.goto('https://ads.naver.com/manage/ad-accounts/222347/sa/tool/keyword-planner', { waitUntil: 'domcontentloaded', timeout: 60000 }); await wait(9000);
  const seen = new Set();
  const step = Number(process.env.NKW_CHUNK || 5);
  for (let i = 0; i < list.length; i += step) {
    const chunk = list.slice(i, i + step);
    const ta = await p.evaluateHandle(() => [...document.querySelectorAll('textarea')].find((e) => !/질문/.test(e.placeholder || '')) || null).then((h) => h.asElement()); if (!ta) { console.log('ERR no textarea'); break; }
    /* the assistant panel takes the focus after the first query, so the words are put into the box itself instead of being typed */
    await ta.evaluate((e, v) => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }, chunk.join('\n')); await wait(600);
    let j = null, why = '';
    for (let t = 0; t < 3 && !j; t++) { /* a second query right after the first is sometimes not sent: wait and press again */
      await wait(t ? 5000 : 1200);
      const [res, pressed] = await Promise.all([
        p.waitForResponse((r) => /\/keywordstool\?/.test(r.url()) && r.request().method() === 'GET', { timeout: 15000 }).catch(() => null),
        p.evaluate(() => { const e = [...document.querySelectorAll('button')].find((x) => (x.innerText || '').trim() === '조회하기'); if (!e) return false; e.click(); return true; }),
      ]);
      why = !pressed ? 'no search button' : !res ? 'no request' : 'HTTP ' + res.status(); if (res && res.status() === 200) j = await res.json().catch(() => null);
    }
    if (!j) { console.log('ERR no answer: ' + why); break; }
    const num = (v) => (typeof v === 'number' ? v.toLocaleString('en-US') : String(v ?? ''));
    const rows = (j.keywordList || []).map((k) => ['', k.relKeyword, num(k.monthlyPcQcCnt), num(k.monthlyMobileQcCnt), '', '', '', '', k.compIdx]);
    let related = 0;
    for (const c of rows) {
      const kw = (c[1] || '').replace(/ ?(S|일부노출)( |$)/g, ' ').trim().split(' ')[0];
      if (!kw || seen.has(kw)) continue;
      const mine = chunk.includes(kw); if (!mine) { if (related >= keep) continue; related += 1; }
      seen.add(kw);
      console.log([kw, c[2], c[3], c[8] || c[c.length - 3] || '', mine ? 'input' : 'related'].join(' | '));
    }
    for (const k of chunk) if (!seen.has(k)) console.log(k + ' | (no row) | | | input');
  }
} finally { await p.close().catch(() => {}); b.disconnect(); }
