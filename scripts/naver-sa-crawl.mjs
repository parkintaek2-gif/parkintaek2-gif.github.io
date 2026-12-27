#!/usr/bin/env node
// naver-sa-crawl.mjs — Naver Search Advisor (signed in, site verified): files "웹 페이지 수집" requests one by one from a list of paths, reads the request list back.
// Stops without retrying at a captcha box, at a limit/refusal message, or when a path does not show up in the list. Opens its own tab and closes it.
// Requested addresses are appended to docs/naver-sa-crawl-done.tsv and skipped on later runs (the console shows only the latest 50; the 51st request of a day was not accepted on 2026-12-20).
// usage: node scripts/naver-sa-crawl.mjs https://100yearmap.com <file with one path or URL per line> [max=50]
import { 프로필탭 } from './chrome-profile-page.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
const puppeteer = require('puppeteer-core');
const [, , site, file, max] = process.argv;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const paths = fs.readFileSync(file, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((u) => decodeURIComponent(u.replace(site, '')).replace(/^\//, ''));
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://[::1]:9222', defaultViewport: null, protocolTimeout: 120000 });
let done = 0; let page = null; const said = [];
const doneFile = 'docs/naver-sa-crawl-done.tsv'; const already = new Set(fs.existsSync(doneFile) ? fs.readFileSync(doneFile, 'utf8').split(/\r?\n/).map((l) => l.split('\t')[2]).filter(Boolean) : []);
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
try {
  // 2026-12-27: reusing a Search Advisor tab left open (another profile or a stale page) gave "no 확인 button" and 0 requests from 12-24 to 12-27. Always open a fresh tab in the signed-in profile and close it at the end.
  page = await 프로필탭(b, 'Profile 1');
  // 2026-12-23: in a background tab the console stayed blank (its transitions wait for animation frames, which Chrome pauses). Run frames on a timer so the tab need not be brought to the front.
  await page.evaluateOnNewDocument(() => { window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); window.cancelAnimationFrame = (n) => clearTimeout(n); });
  const cdp = await page.createCDPSession(); await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {});
  page.on('dialog', async (d) => { said.push(d.message().slice(0, 140)); await d.accept().catch(() => {}); });
  await page.goto('https://searchadvisor.naver.com/console/site/request/crawl?site=' + encodeURIComponent(site), { waitUntil: 'domcontentloaded', timeout: 60000 });
  await wait(9000);
  const text = async () => (await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')));
  const listed = async () => (await text()).split('수집 요청 내역')[1] || '';
  for (const p0 of paths) {
    // 2026-12-28: a line starting with ! is a page changed after its last request, so it is requested again once a day until the mark is removed below
    const again = p0.startsWith('!'); const p = p0.replace(/^!/, '').replace(/^\//, '');
    if (done >= Number(max || 50)) break;
    if (!again && already.has(site + '/' + p)) continue;
    if (!again && (await listed()).replace(/\s+/g, '').includes(encodeURI('/' + p).slice(0, 60))) { console.log('already listed  ' + p); continue; }
    const box = await page.evaluateHandle(() => [...document.querySelectorAll('input[type=text], input:not([type])')].filter((e) => e.getBoundingClientRect().width > 100).pop() || null);
    const el = box.asElement(); if (!el) { console.log('STOP no input box'); break; }
    await el.click(); await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control'); await page.keyboard.press('Backspace'); await wait(300);
    await page.keyboard.sendCharacter(site + '/' + (process.env.SA_ENCODE ? encodeURI(p) : p)); await wait(500);
    const btn = await page.evaluate(() => { const e = [...document.querySelectorAll('button')].filter((x) => (x.innerText || '').trim() === '확인' && x.getBoundingClientRect().width > 0)[0]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    if (!btn) { console.log('STOP no 확인 button'); break; }
    const before = said.length; const list0 = await listed();
    await page.mouse.click(btn.x, btn.y); await wait(3500);
    const t = await text();
    if (/보안절차|이미지에 보이는|자동입력/.test(t)) { console.log('STOP captcha box at ' + p); break; }
    const msg = said.slice(before).join(' / ') + ' ' + ((t.match(/(초과|제한되었|할 수 없|실패|오류)[^.]{0,60}/) || [''])[0]);
    let ok = false; for (let k = 0; k < 8 && !ok; k++) { ok = (await listed()) !== list0; if (!ok) await wait(1000); }
    console.log((ok ? 'requested  ' : 'NOT LISTED ') + p + (msg.trim() ? '  | ' + msg.trim() : ''));
    if (!ok) { console.log('STOP'); break; }
    done++; fs.appendFileSync(doneFile, today() + '\t' + site + '\t' + site + '/' + p + '\n'); if (again) fs.writeFileSync(file, fs.readFileSync(file, 'utf8').split(/\r?\n/).map((l) => (l === p0 ? l.slice(1) : l)).join('\n')); await wait(1500);
  }
  console.log('requested ' + done + ' · list now: ' + (await listed()).slice(0, 300));
} finally { if (page) await page.close().catch(() => {}); b.disconnect(); }
