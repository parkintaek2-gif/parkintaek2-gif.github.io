#!/usr/bin/env node
// naver-login-click-id.mjs — boss 2026-12-21 "id를 클릭해야지": open the Naver login page, click the id box once (nothing cleared, nothing typed),
// then pick from Chrome's saved-account list with the arrow keys. The password is never typed or read (only whether the box is filled).
// Presses 로그인 only when the wanted id and its password are filled. usage: node scripts/naver-login-click-id.mjs <naver id> <return url>
import { 프로필탭 } from './chrome-profile-page.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
const puppeteer = require('puppeteer-core');
const [, , want, back] = process.argv;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 });
const page = await 프로필탭(b, 'Profile 1');
let done = false;
try {
  await page.bringToFront();
  /* The window sat at -32000,-32000 (minimized) while the debugging port still reported it as normal: Chrome opens its saved-account list only for a window on screen. */
  { const cdp = await page.target().createCDPSession(); const { windowId } = await cdp.send('Browser.getWindowForTarget'); await cdp.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'minimized' } }).catch(() => {}); await wait(700); await cdp.send('Browser.setWindowBounds', { windowId, bounds: { windowState: 'normal' } }); await wait(700); await cdp.send('Browser.setWindowBounds', { windowId, bounds: { left: 80, top: 60, width: 1280, height: 900 } }).catch(() => {}); await wait(1200); await page.bringToFront(); console.log('window at: ' + JSON.stringify(await page.evaluate(() => [window.screenX, window.screenY, document.visibilityState, document.hasFocus()]))); }
  const state = () => page.evaluate(() => { const id = document.querySelector('#id'), pw = document.querySelector('#pw'); return { at: location.href.slice(0, 60), id: id ? id.value : null, pwFilled: pw ? pw.value.length > 0 : null, captcha: !!document.querySelector('#captcha, #captchaimg, .captcha_wrap img') }; });
  for (let k = 1; k <= 4 && !done; k++) {
    await page.goto('https://nid.naver.com/nidlogin.login?url=' + encodeURIComponent(back), { waitUntil: 'networkidle2', timeout: 60000 });
    await wait(4000); await page.bringToFront();
    let s = await state();
    if (s.id === null) { console.log('no login form: ' + page.url().slice(0, 90)); done = true; break; }
    const box = await (await page.$('#id')).boundingBox();
    await page.mouse.move(box.x + 60, box.y + box.height / 2, { steps: 8 }); await wait(300);
    await page.mouse.down(); await wait(90); await page.mouse.up(); await wait(2500);
    for (let i = 0; i < k; i++) { await page.keyboard.press('ArrowDown'); await wait(400); }
    await page.keyboard.press('Enter'); await wait(2500);
    s = await state(); console.log('entry ' + k + ': ' + JSON.stringify(s));
    if (s.captcha) { console.log('STOP captcha shown'); break; }
    if (s.id === want && s.pwFilled) {
      await page.click('#loginBtn_row').catch(() => page.keyboard.press('Enter')); await wait(9000);
      console.log('after login press: ' + page.url().slice(0, 100)); console.log((await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))).slice(0, 200)); done = true;
    }
  }
  if (!done) console.log('STOP the list did not give ' + want);
  fs.writeFileSync(process.env.TEMP + '/naver-login-last.png', await page.screenshot());
} finally { await page.close().catch(() => {}); b.disconnect(); }
