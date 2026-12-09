// Spaceship 로그인 화면에 어떤 로그인 방법(단추·링크)이 있는지 읽는다. 읽기만 한다.
//   CDP_ROOT=http://[::1]:9222 node scripts/본다-스페이스십-로그인방법.mjs
import puppeteer from 'puppeteer-core';
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://[::1]:9222', defaultViewport: null });
const p = await b.newPage();
try {
  await p.goto('https://www.spaceship.com/application/advanced-dns-application/manage/klifedesign.net/', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 5000));
  const r = await p.evaluate(() => {
    const 뿌리 = document.querySelector('main') || document.body;
    const 단추 = [...뿌리.querySelectorAll('button, a, [role=button]')].map((e) => ({ 글: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 40), 주소: (e.getAttribute('href') || '').slice(0, 80), 꼴: e.tagName })).filter((x) => x.글 && /로그인|login|sign|google|구글|passkey|패스키|계정|다른|magic|코드|code|이메일|email|비밀번호/i.test(x.글 + x.주소));
    const 칸 = [...document.querySelectorAll('input')].filter((e) => e.type !== 'hidden').map((e) => e.type + ':' + (e.name || e.id || e.placeholder || '').slice(0, 20) + (e.type !== 'password' && e.value ? '=' + (e.value.includes('@') ? '(주소 @' + e.value.split('@')[1] + ')' : '(채워짐)') : ''));
    return { 단추: 단추.slice(0, 30), 칸, 주소: location.href.slice(0, 100) };
  });
  console.log(JSON.stringify(r, null, 1));
} finally { await p.close(); b.disconnect(); }
