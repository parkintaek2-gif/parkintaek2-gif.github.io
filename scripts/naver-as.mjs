#!/usr/bin/env node
// naver-as.mjs — make the parkintaek2 Chrome profile be signed in to Naver as the wanted account (사장님 2026-12-21: one profile, two Naver ids;
// Search Advisor = parkintaek, 케이라이프맵 blog = klifemapai; they cannot be signed in together, so a tool switches before it works).
// Signs out if another account is in, then picks the saved account: the id is typed, Chrome fills the saved password. The password is never typed or read.
// usage: node scripts/naver-as.mjs <naver id>      exit 0 = signed in as that id
import { 프로필탭 } from './chrome-profile-page.mjs';
import { createRequire } from 'node:module';
const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
const puppeteer = require('puppeteer-core');
const want = process.argv[2]; const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 });
const page = await 프로필탭(b, 'Profile 1'); let ok = false;
// 2026-12-22: the account page did not show the id and a signed-in klifemapai was read as "not signed in"; the blog's own redirect is the reliable sign.
const blogOf = { klifemap: 'klifemapai', 'luck-to-you': 'parkintaek' };
const whoByBlog = async () => { await page.goto('https://blog.naver.com/MyBlog.naver', { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {}); await wait(3000); const m = page.url().match(/blog\.naver\.com\/([A-Za-z0-9_-]+)\/?$/); return m ? (blogOf[m[1]] || null) : null; };
const whoByPage = async () => { await page.goto('https://nid.naver.com/user2/help/myInfoV2?lang=ko_KR', { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {}); await wait(3000); if (/nidlogin/.test(page.url())) return null; return await page.evaluate(() => { const m = document.body.innerText.match(/([a-z0-9_-]{4,20})@naver\.com/); return m ? m[1] : '?'; }); };
const who = async () => (await whoByBlog()) || (await whoByPage());
try {
  let now = await who(); console.log('signed in as: ' + now);
  if (now !== want) {
    if (now === '?') { console.log('STOP signed in, but the account could not be read; not signing out'); process.exitCode = 1; throw new Error('unknown account'); }
    if (now) { await page.goto('https://nid.naver.com/nidlogin.logout?returl=https%3A%2F%2Fwww.naver.com', { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {}); await wait(3000); }
    await page.goto('https://nid.naver.com/nidlogin.login?url=https%3A%2F%2Fwww.naver.com', { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {}); await wait(3500); await page.bringToFront();
    const st = () => page.evaluate(() => ({ id: document.querySelector('#id')?.value, pw: (document.querySelector('#pw')?.value || '').length > 0, captcha: !!document.querySelector('#captcha, #captchaimg, .captcha_wrap img') }));
    let s = await st();
    // 사장님 2026-12-21: click the id box and choose the account from Chrome's saved-account list
    const clear = async () => { await page.click('#id'); await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control'); await page.keyboard.press('Backspace'); await page.evaluate(() => { const w = document.querySelector('#pw'); if (w) w.value = ''; }); await wait(500); };
    if (!(s.id === want && s.pw)) { // first way: type the id, leave the box — Chrome fills the saved password for a matching id
      await clear(); await page.keyboard.type(want, { delay: 90 }); await wait(1200); await page.keyboard.press('Tab'); await wait(2000); s = await st(); console.log('typed id: ' + JSON.stringify({ id: s.id, pwFilled: s.pw }));
      if (s.id === want && !s.pw) { await page.click('#pw'); await wait(1500); await page.keyboard.press('ArrowDown'); await wait(500); await page.keyboard.press('Enter'); await wait(1800); s = await st(); console.log('password box list: ' + JSON.stringify({ id: s.id, pwFilled: s.pw })); }
    }
    for (let k = 1; k <= 4 && !(s.id === want && s.pw); k++) {
      await page.goto('https://nid.naver.com/nidlogin.login?url=https%3A%2F%2Fwww.naver.com', { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {}); await wait(2500); await clear(); await page.click('#id'); await wait(1500);
      for (let i = 0; i < k; i++) { await page.keyboard.press('ArrowDown'); await wait(450); }
      await page.keyboard.press('Enter'); await wait(1500); s = await st(); console.log('list entry ' + k + ': ' + JSON.stringify({ id: s.id, pwFilled: s.pw }));
      
    }
    if (s.captcha) console.log('STOP captcha shown');
    else if (s.id !== want || !s.pw) console.log('STOP Chrome did not fill the saved password for ' + want);
    else { await page.click('#loginBtn_row').catch(() => page.keyboard.press('Enter')); await wait(8000);
      if (/deviceConfirm/.test(page.url())) { await page.evaluate(() => { const el = [...document.querySelectorAll('a,button')].find((e) => e.textContent.trim() === '등록'); if (el) el.click(); }); await wait(6000); }
      now = await who(); console.log('now signed in as: ' + now + ' | ' + page.url().slice(0, 70)); }
  }
  ok = now === want;
} finally { await page.close().catch(() => {}); b.disconnect(); }
process.exitCode = ok ? 0 : 1;
