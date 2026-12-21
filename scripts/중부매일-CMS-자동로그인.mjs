// 중부매일 CMS 접속이 끊겼을 때, 크롬에 저장된 계정이 «스스로 채워진 경우에만» 로그인 단추를 누른다.
// (사장님 2026-11-28 「자동로그인 되는 곳은 묻지 않고 로그인」, 2026-12-08 「자동로그인」) 비밀번호를 읽거나 입력하지 않는다.
// 관리자 로그인 주소는 사장님 크롬 방문 기록에서 찾았다: https://www.jbnews.com/admin/adminLoginForm.html
// ⛔ 키보드를 누르지 않는다(12-08 에 키 입력이 멈추면서 CMS 크롬이 닫혔다). 칸이 스스로 채워졌는지만 보고 단추를 누른다.
//   node scripts/중부매일-CMS-자동로그인.mjs                                   (CMS 크롬 [::1]:9222)
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/중부매일-CMS-자동로그인.mjs   (업무용 크롬)
import { 프로필탭 } from './chrome-profile-page.mjs';
import puppeteer from 'puppeteer-core';
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://[::1]:9222', defaultViewport: null, protocolTimeout: 30000 });
const p = await 프로필탭(b, 'Default');
p.on('dialog', async (d) => { console.log('알림창: ' + d.message().slice(0, 80)); await d.accept().catch(() => {}); });
const 시험주소 = 'https://cms.jbnews.com/news/articleList.html?sc_area=A';
const 들어갔나 = () => p.url().startsWith('https://cms.jbnews.com/news/articleList');
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await p.goto(시험주소, { waitUntil: 'domcontentloaded', timeout: 40000 });
  await 쉰다(3000);
  if (들어갔나()) console.log('이미 로그인되어 있다');
  else {
    console.log('끊겨 있다 → ' + p.url().slice(0, 80));
    await p.goto('https://www.jbnews.com/admin/adminLoginForm.html', { waitUntil: 'domcontentloaded', timeout: 40000 }).catch(() => {});
    await p.bringToFront().catch(() => {});
    await 쉰다(6000);
    console.log('로그인 화면 주소 ' + p.url().slice(0, 80));
    let 칸 = null;
    for (let i = 0; i < 3 && !칸; i += 1) {
      try {
        칸 = await p.evaluate(() => {
          const pw = document.querySelector('input[type=password]');
          const f = pw ? pw.closest('form') : null;
          const id = f ? f.querySelector('input[type=text], input[type=email], input:not([type])') : null;
          const 찼나 = (e) => !!e && (e.value.length > 0 || e.matches(':autofill') || e.matches(':-webkit-autofill'));
          return { 비번칸: !!pw, 아이디참: 찼나(id), 비번참: 찼나(pw), 단추: f ? [...f.querySelectorAll('button, input[type=submit], input[type=image], a')].map((x) => (x.innerText || x.value || x.alt || x.type || '').trim().slice(0, 12)).slice(0, 6) : [] };
        });
      } catch (e) { await 쉰다(3000); }
    }
    console.log(JSON.stringify(칸));
    if (칸 && 칸.비번칸 && 칸.아이디참 && 칸.비번참) {
      await p.evaluate(() => { const f = document.querySelector('input[type=password]').closest('form'); const 단추 = [...f.querySelectorAll('button, input[type=submit], input[type=image]')].find((x) => /로그인|login/i.test((x.innerText || x.value || x.alt || '') + '')) || f.querySelector('button[type=submit], input[type=submit], input[type=image], button'); if (단추) 단추.click(); else f.submit(); }).catch(() => {});
      await 쉰다(8000);
      console.log('누른 뒤 주소 ' + p.url().slice(0, 80));
    } else console.log('⏸ 저장된 계정이 스스로 채워지지 않았다 — 누르지 않는다');
    await p.goto(시험주소, { waitUntil: 'domcontentloaded', timeout: 40000 }).catch(() => {});
    await 쉰다(3000);
    console.log(들어갔나() ? '✅ 로그인됐다' : '🔴 여전히 끊겨 있다 → ' + p.url().slice(0, 80));
  }
} finally { await p.close().catch(() => {}); b.disconnect(); }
