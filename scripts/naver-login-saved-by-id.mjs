#!/usr/bin/env node
// naver-login-saved-by-id.mjs — second way to sign in to Naver with an account saved in Chrome, for when Chrome's saved-account list does not open.
// Types only the account id, leaves the id box with Tab and looks whether Chrome filled the saved password by itself. The password is never typed or read
// (only whether the box is filled). Presses 로그인 only when the id matches and the password box is filled. A captcha stops it.
// usage: node scripts/naver-login-saved-by-id.mjs <naver id> <return url>
import { 프로필탭 } from './chrome-profile-page.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
const puppeteer = require('puppeteer-core');
const [, , want, back] = process.argv;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 });
const page = await 프로필탭(b, 'Profile 1');
try {
  await page.bringToFront();
  await page.goto('https://nid.naver.com/nidlogin.login?url=' + encodeURIComponent(back), { waitUntil: 'domcontentloaded', timeout: 60000 });
  await wait(5000);
  const state = () => page.evaluate(() => { const id = document.querySelector('#id'), pw = document.querySelector('#pw'); return { at: location.href.slice(0, 70), id: id ? id.value : null, pwFilled: pw ? pw.value.length > 0 : null, captcha: !!document.querySelector('#captcha, #captchaimg, .captcha_wrap img') }; });
  let s = await state(); console.log('login page: ' + JSON.stringify(s));
  if (s.id === null) console.log('no login form: already signed in or redirected to ' + page.url().slice(0, 90));
  else {
    await page.click('#id'); await page.keyboard.type(want, { delay: 90 }); await wait(1500);
    s = await state(); console.log('after typing id: ' + JSON.stringify(s));
    if (!s.pwFilled) { await page.keyboard.press('ArrowDown'); await wait(400); await page.keyboard.press('Enter'); await wait(1500); s = await state(); console.log('after list key: ' + JSON.stringify(s)); }
    if (!s.pwFilled) { await page.keyboard.press('Tab'); await wait(1500); await page.click('#pw'); await wait(1500); s = await state(); console.log('after focus on password box: ' + JSON.stringify(s)); }
    if (s.captcha) console.log('STOP captcha shown');
    else if (s.id !== want || !s.pwFilled) console.log('STOP Chrome did not fill a saved password for ' + want);
    else { await page.click('#loginBtn_row').catch(() => page.keyboard.press('Enter')); await wait(9000); console.log('after login press: ' + page.url().slice(0, 100)); console.log((await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))).slice(0, 300)); }
  }
  fs.writeFileSync(process.env.TEMP + '/naver-login-last.png', await page.screenshot());
} finally { await page.close().catch(() => {}); b.disconnect(); }
