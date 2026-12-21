#!/usr/bin/env node
// naver-login-prefilled.mjs — Chrome fills the saved Naver account by itself when the login page opens (2026-12-21, parkintaek2 profile).
// This only checks that the wanted id and a password are already filled and presses 로그인. Nothing is typed or read. A captcha stops it.
// usage: node scripts/naver-login-prefilled.mjs <naver id> <return url>
import { 프로필탭 } from './chrome-profile-page.mjs';
import { createRequire } from 'node:module';
const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
const puppeteer = require('puppeteer-core');
const [, , want, back] = process.argv;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 });
const page = await 프로필탭(b, 'Profile 1');
try {
  await page.goto('https://nid.naver.com/nidlogin.login?url=' + encodeURIComponent(back), { waitUntil: 'networkidle2', timeout: 60000 }); await wait(4000);
  const s = await page.evaluate(() => { const id = document.querySelector('#id'), pw = document.querySelector('#pw'); return { id: id ? id.value : null, pwFilled: pw ? pw.value.length > 0 : null, captcha: !!document.querySelector('#captcha, #captchaimg, .captcha_wrap img') }; });
  console.log('login page: ' + JSON.stringify(s));
  if (s.id === null) console.log('no login form — already signed in: ' + page.url().slice(0, 90));
  else if (s.captcha) console.log('STOP captcha shown');
  else if (s.id !== want || !s.pwFilled) console.log('STOP Chrome filled "' + s.id + '", wanted ' + want);
  else { await page.click('#loginBtn_row').catch(() => page.click('.btn_login')); await wait(9000); if (/deviceConfirm/.test(page.url())) { /* 사장님 2026-12-21: register this browser so the screen stops appearing */ await page.evaluate(() => { const el = [...document.querySelectorAll('a,button')].find((e) => e.textContent.trim() === '등록'); if (el) el.click(); }); await wait(7000); } console.log('after login press: ' + page.url().slice(0, 100)); console.log((await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))).slice(0, 250)); }
} finally { await page.close().catch(() => {}); b.disconnect(); }
