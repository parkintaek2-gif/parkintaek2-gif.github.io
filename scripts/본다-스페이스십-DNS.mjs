// Spaceship 도메인 관리 화면을 열어 klifedesign.net 의 DNS 기록을 읽는다. 업무용 크롬의 «모든 프로필»에서 차례로 해 본다.
// 사장님 2026-12-08 「parkintaek2 프로필의 크롬으로 작업한 히스토리를 찾아서 알아서 해」 「자동로그인」
// 세션이 풀려 있으면, 브라우저가 저장된 비밀번호를 «스스로 채운 경우에만» 로그인 단추를 누른다.
// 비밀번호를 읽거나 입력하지 않는다. 칸이 채워졌는지만 본다.
//   node scripts/본다-스페이스십-DNS.mjs            (읽기만)
import puppeteer from 'puppeteer-core';
const 주소 = 'https://www.spaceship.com/application/advanced-dns-application/manage/klifedesign.net/';
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
try {
  for (const c of b.browserContexts()) {
    const 이름 = c.id || '(기본)';
    const p = await c.newPage();
    try {
      await p.goto('https://myaccount.google.com/', { waitUntil: 'domcontentloaded', timeout: 40000 }).catch(() => {});
      await new Promise((r) => setTimeout(r, 2500));
      const 계정 = await p.evaluate(() => { const m = (document.body.innerText || '').match(/[A-Za-z0-9._-]+@[A-Za-z0-9.-]+/); const a = document.querySelector('a[aria-label*="@"]'); return (a ? a.getAttribute('aria-label') : '') || (m ? m[0] : ''); }).catch(() => '');
      await p.goto(주소, { waitUntil: 'networkidle2', timeout: 60000 });
      await new Promise((r) => setTimeout(r, 5000));
      let 상태 = /\/auth\//.test(p.url()) ? '로그인 화면' : '들어가 있음';
      if (상태 === '로그인 화면') {
        const 칸 = await p.evaluate(() => { const e = document.querySelector('input[type=password]'); return e ? { 있음: true, 채워짐: e.value.length > 0 || e.matches(':autofill') || e.matches(':-webkit-autofill') } : { 있음: false }; });
        상태 += ' · 비밀번호 칸 ' + (칸.있음 ? (칸.채워짐 ? '자동으로 채워짐' : '비어 있음') : '없음');
        if (칸.있음 && 칸.채워짐) {
          await p.evaluate(() => { const 단추 = [...document.querySelectorAll('button')].find((x) => /^(로그인|Log in|Login|Sign in)$/i.test((x.innerText || '').trim())) || document.querySelector('button[type=submit]'); if (단추) 단추.click(); });
          await new Promise((r) => setTimeout(r, 12000));
          상태 += ' → 단추 누름 → ' + (/\/auth\//.test(p.url()) ? '여전히 로그인 화면' : '들어감');
          if (!/\/auth\//.test(p.url()) && !p.url().includes('advanced-dns')) { await p.goto(주소, { waitUntil: 'networkidle2', timeout: 60000 }); await new Promise((r) => setTimeout(r, 6000)); }
        }
      }
      console.log('프로필 ' + 이름.slice(0, 8) + ' · 구글 계정 ' + (계정 || '확인 못함').slice(0, 60) + ' · Spaceship ' + 상태);
      if (!/\/auth\//.test(p.url())) {
        const 글 = await p.evaluate(() => (document.body.innerText || '').replace(/[ \t]+/g, ' ').split('\n').map((x) => x.trim()).filter(Boolean).join(' / '));
        const 자리 = 글.search(/\bMX\b/);
        console.log('   DNS 화면 ' + p.url().slice(0, 100));
        console.log('   ' + 글.slice(Math.max(0, 자리 - 600), 자리 + 1500));
        await p.close();
        break;
      }
    } catch (e) { console.log('프로필 ' + 이름.slice(0, 8) + ' 탈 ' + String(e.message).slice(0, 100)); }
    await p.close().catch(() => {});
  }
} finally { b.disconnect(); }
