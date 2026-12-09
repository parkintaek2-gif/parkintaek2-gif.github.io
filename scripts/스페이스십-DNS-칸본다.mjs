// Spaceship 고급 DNS 화면에서 klifedesign.net 의 레코드 줄과 입력 칸 구성을 읽는다. 읽기만 한다.
//   node scripts/스페이스십-DNS-칸본다.mjs
import puppeteer from 'puppeteer-core';
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
try {
  await p.goto('https://www.spaceship.com/ko/application/advanced-dns-application/manage/klifedesign.net/', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 6000));
  const r = await p.evaluate(() => {
    const 칸들 = [...document.querySelectorAll('input, textarea, select')].filter((e) => e.type !== 'hidden' && e.offsetParent !== null);
    const 줄 = 칸들.map((e) => {
      let 조상 = e; for (let i = 0; i < 8 && 조상.parentElement; i += 1) { 조상 = 조상.parentElement; if (/\b(MX|TXT|CNAME|A)\b/.test((조상.innerText || '').slice(0, 200)) && 조상.querySelectorAll('input, textarea').length <= 6) break; }
      return { 종류: e.tagName + ':' + (e.type || ''), 이름: (e.name || e.id || e.getAttribute('aria-label') || e.placeholder || '').slice(0, 40), 값: String(e.value || '').slice(0, 70), 읽기전용: e.readOnly || e.disabled, 줄글: (조상.innerText || '').replace(/\s+/g, ' ').slice(0, 60) };
    });
    const 단추 = [...document.querySelectorAll('button')].filter((x) => x.offsetParent !== null).map((x) => (x.innerText || x.getAttribute('aria-label') || '').trim().slice(0, 20)).filter(Boolean);
    return { 줄, 단추: [...new Set(단추)].slice(0, 40) };
  });
  for (const x of r.줄) console.log(JSON.stringify(x));
  console.log('단추', JSON.stringify(r.단추));
} finally { await p.close(); b.disconnect(); }
