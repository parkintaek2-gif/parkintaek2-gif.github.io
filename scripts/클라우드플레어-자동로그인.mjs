// Cloudflare 로그인 화면에서 브라우저에 «저장된» 계정으로 자동 로그인을 시도한다(사장님 2026-12-08 「자동로그인」, 12-07 「PQC전환부터 해」).
// 이메일 칸을 눌러 브라우저의 저장된 계정 목록을 띄우고 첫 항목을 고른다. 비밀번호 칸이 채워지면 로그인 단추를 누른다.
// 비밀번호를 읽거나 직접 입력하지 않는다. 채워졌는지만 본다. 채워지지 않으면 아무것도 하지 않고 끝낸다.
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-자동로그인.mjs
import puppeteer from 'puppeteer-core';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
const 채워졌나 = () => p.evaluate(() => { const e = document.querySelector('input[type=password]'); return !!e && (e.value.length > 0 || e.matches(':autofill') || e.matches(':-webkit-autofill')); });
try {
  await p.goto('https://dash.cloudflare.com/login', { waitUntil: 'networkidle2', timeout: 60000 });
  await p.bringToFront();
  await 쉰다(4000);
  if (!/\/login/.test(p.url())) { console.log('이미 들어가 있다 ' + p.url().slice(0, 90)); }
  else {
    let 됨 = await 채워졌나();
    for (const 칸 of ['input[type=email], input[name=email]', 'input[type=password]']) {
      if (됨) break;
      const 있다 = await p.$(칸);
      if (!있다) continue;
      await p.click(칸); await 쉰다(1500); 됨 = await 채워졌나();
      if (!됨) { await p.keyboard.press('ArrowDown'); await 쉰다(800); await p.keyboard.press('Enter'); await 쉰다(1800); 됨 = await 채워졌나(); }
    }
    console.log('비밀번호 칸 ' + (됨 ? '저장된 값으로 채워짐' : '채워지지 않음'));
    if (됨) {
      await p.evaluate(() => { const 단추 = [...document.querySelectorAll('button')].find((x) => /^(로그인|Log in|Login|Sign in)$/i.test((x.innerText || '').trim())) || document.querySelector('button[type=submit]'); if (단추) 단추.click(); });
      await 쉰다(15000);
      const 글 = await p.evaluate(() => (document.body.innerText || '').replace(/\s+/g, ' ').slice(0, 240));
      console.log('로그인 뒤 ' + p.url().slice(0, 100) + (/\/login/.test(p.url()) ? ' · 화면: ' + 글 : ' · 들어감 · 화면: ' + 글.slice(0, 160)));
    }
  }
} finally { await p.close(); b.disconnect(); }
