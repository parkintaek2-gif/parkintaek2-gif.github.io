/**
 * 스페이스십-프로필복사로-연다.mjs — 사장님 기본 크롬 프로필(「내 Chrome」, parkintaek2)의 복사본으로 Spaceship 에 들어가
 * klifedesign.net 의 DNS 기록을 읽는다. (klifemap/tools/publish-posts.js --profile 과 같은 방식)
 * 사장님 2026-12-08 「parkintaek2 프로필의 크롬으로 작업한 히스토리를 찾아서 알아서 해」 「자동로그인」
 * 비밀번호를 읽거나 입력하지 않는다. 브라우저가 저장된 값을 스스로 채운 경우에만 로그인 단추를 누른다.
 *   node scripts/스페이스십-프로필복사로-연다.mjs            (DNS 기록을 읽기만 한다)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((f) => fs.existsSync(f));
const src = path.join(os.homedir(), 'AppData', 'Local', 'Google', 'Chrome', 'User Data');
const dst = path.join(os.tmpdir(), 'spaceship-profile-copy');
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(path.join(dst, 'Default'), { recursive: true });
try { fs.copyFileSync(path.join(src, 'Local State'), path.join(dst, 'Local State')); } catch { /* 없어도 된다 */ }
const 복사 = [];
for (const f of ['Preferences', 'Login Data', 'Login Data For Account', 'Web Data', 'Network']) {
  try { fs.cpSync(path.join(src, 'Default', f), path.join(dst, 'Default', f), { recursive: true, force: true }); 복사.push(f); } catch { /* 잠긴 파일은 건너뛴다 */ }
}
console.log('복사한 것: ' + 복사.join(', '));

const 주소 = 'https://www.spaceship.com/application/advanced-dns-application/manage/klifedesign.net/';
const b = await puppeteer.launch({ executablePath: CHROME, headless: false, userDataDir: dst, defaultViewport: null, args: ['--no-first-run', '--no-default-browser-check', '--window-position=2400,100', '--window-size=1200,900'] });
const p = await b.newPage();
const 채워졌나 = () => p.evaluate(() => { const e = document.querySelector('input[type=password]'); return !!e && (e.value.length > 0 || e.matches(':autofill') || e.matches(':-webkit-autofill')); });
try {
  await p.goto(주소, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 5000));
  if (/\/auth\//.test(p.url())) {
    const 화면 = await p.evaluate(() => (document.querySelector('main') || document.body).innerText.replace(/\s+/g, ' ').match(/Spaceship에 로그인.{0,120}/)?.[0] || '');
    console.log('로그인 화면: ' + 화면);
    const 메일칸 = await p.$('input[type=email], input[name=email], input[name=username]');
    let 됨 = await 채워졌나().catch(() => false);
    if (!됨 && (await p.$('input[type=password]'))) { await p.click('input[type=password]'); await new Promise((r) => setTimeout(r, 1500)); 됨 = await 채워졌나(); }
    if (!됨 && (await p.$('input[type=password]'))) { await p.keyboard.press('ArrowDown'); await new Promise((r) => setTimeout(r, 800)); await p.keyboard.press('Enter'); await new Promise((r) => setTimeout(r, 1500)); 됨 = await 채워졌나(); }
    console.log('주소 칸 ' + (메일칸 ? '있음' : '없음') + ' · 비밀번호 칸 ' + (됨 ? '저장된 값으로 채워짐' : '채워지지 않음'));
    if (됨) {
      await p.evaluate(() => { const 단추 = [...document.querySelectorAll('button')].find((x) => /^(로그인|Log in|Login|Sign in)$/i.test((x.innerText || '').trim())) || document.querySelector('button[type=submit]'); if (단추) 단추.click(); });
      await new Promise((r) => setTimeout(r, 12000));
      if (!/\/auth\//.test(p.url()) && !p.url().includes('advanced-dns')) { await p.goto(주소, { waitUntil: 'networkidle2', timeout: 60000 }); await new Promise((r) => setTimeout(r, 6000)); }
    }
  }
  if (/\/auth\//.test(p.url())) console.log('⏸ 들어가지 못했다 — ' + (await p.evaluate(() => (document.querySelector('main') || document.body).innerText.replace(/\s+/g, ' ').slice(0, 200))));
  else {
    const 글 = await p.evaluate(() => (document.body.innerText || '').replace(/[ \t]+/g, ' ').split('\n').map((x) => x.trim()).filter(Boolean).join(' / '));
    const 자리 = 글.search(/\bMX\b/);
    console.log('들어갔다 · ' + p.url().slice(0, 100));
    console.log(글.slice(Math.max(0, 자리 - 500), 자리 + 1600));
  }
} finally { await b.close(); fs.rmSync(dst, { recursive: true, force: true }); }
