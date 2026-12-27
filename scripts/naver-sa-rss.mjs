#!/usr/bin/env node
// naver-sa-rss.mjs — Naver Search Advisor (signed in, site verified): submits one RSS address and reads the list back. Stops if a captcha box appears.
// usage: node scripts/naver-sa-rss.mjs https://klifemap.ai rss-naver.xml
import { 프로필탭 } from './chrome-profile-page.mjs';
import { createRequire } from 'node:module';
const puppeteer = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
const [, , site, p] = process.argv; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 }); const page = await 프로필탭(b, 'Profile 1');
page.on('dialog', async (d) => { console.log('dialog: ' + d.message().slice(0, 160)); await d.accept().catch(() => {}); });
const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')); const listed = async () => (await text()).split('제출된 RSS')[1]?.split('도움말')[0] || '';
try {
  await page.setViewport({ width: 1400, height: 1000 }); await page.goto('https://searchadvisor.naver.com/console/site/request/rss?site=' + encodeURIComponent(site), { waitUntil: 'domcontentloaded', timeout: 60000 }); await wait(9000);
  if ((await listed()).includes(p)) { console.log('already listed'); } else {
    const el = (await page.evaluateHandle(() => [...document.querySelectorAll('input[type=text], input:not([type])')].filter((e) => e.getBoundingClientRect().width > 100).pop() || null)).asElement(); if (!el) throw new Error('no input box');
    await el.click(); await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control'); await page.keyboard.press('Backspace'); await wait(300); await el.type(site.replace(/\/$/, '') + '/' + p, { delay: 15 }); await wait(500);
    console.log('pressed', await page.evaluate(() => { const e = [...document.querySelectorAll('button')].find((x) => (x.innerText || '').trim() === '확인' && x.getBoundingClientRect().width > 0); if (!e) return false; e.click(); return true; })); await wait(9000);
    const t = await text(); if (/자동입력 방지|보안문자|captcha/i.test(t)) console.log('STOP captcha box'); console.log('message:', (t.match(/[^.]{0,60}(완료|실패|오류|제한|올바르지|이미)[^.]{0,60}/) || [''])[0].slice(0, 160));
    await page.reload({ waitUntil: 'domcontentloaded' }); await wait(9000);
  }
  console.log('list:', (await listed()).trim().slice(0, 200));
} finally { await page.close().catch(() => {}); b.disconnect(); }
