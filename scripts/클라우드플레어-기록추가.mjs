// 클라우드플레어-기록추가.mjs — Cloudflare DNS 화면의 「레코드 추가」로 기록 하나를 넣는다(프록시는 끈 채로).
// 값이 긴 TXT(DKIM 등)는 파일로 받는다 — 셸에 올리지 않는다.
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-기록추가.mjs klifemap.ai TXT ncpcompubkr._domainkey --값파일 <파일>
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-기록추가.mjs klifemap.ai CNAME @ mrx7gvusf2945e82.sel3.cloudtype.app
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 인자 = process.argv.slice(2);
const i = 인자.indexOf('--값파일');
const [도메인, 형식, 이름, 값인자] = 인자.filter((x, k) => !(k === i || k === i + 1) || i < 0);
const 값 = i >= 0 ? fs.readFileSync(인자[i + 1], 'utf8').trim() : 값인자;
if (!도메인 || !형식 || !이름 || !값) { console.log('도메인 형식 이름 값 을 적어 주십시오'); process.exit(1); }
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 60000 });
const p = await b.newPage();
try {
  await p.goto('https://dash.cloudflare.com/07a7e9caa8b34dde31392e3bf107024e/' + 도메인 + '/dns/records', { waitUntil: 'networkidle2', timeout: 60000 }); await 쉰다(5000);
  await p.evaluate(() => { [...document.querySelectorAll('button')].find((e) => (e.innerText || '').trim() === '레코드 추가').click(); }); await 쉰다(3000);
  const 양식 = async () => p.evaluateHandle(() => { const 저장 = [...document.querySelectorAll('button[type=submit]')].find((e) => (e.innerText || '').trim() === '저장'); let f = 저장; for (let k = 0; k < 10 && f.parentElement; k += 1) { f = f.parentElement; if (/형식/.test(f.innerText || '') && /이름/.test(f.innerText || '')) break; } return f; });
  // 형식 고르기
  const f1 = await 양식();
  const 콤보 = await f1.$('button[role=combobox]'); await 콤보.click(); await 쉰다(1500);
  const 골랐다 = await p.evaluate((형식) => { const o = [...document.querySelectorAll('[role=option]')].find((e) => (e.innerText || '').trim() === 형식); if (o) { o.click(); return true; } return false; }, 형식);
  if (!골랐다) throw new Error('형식 ' + 형식 + ' 을 고르지 못했다');
  await 쉰다(2000);
  const f = await 양식();
  const 이름칸 = await f.$('input[placeholder*="@"]'); await 이름칸.click({ clickCount: 3 }); await 이름칸.type(이름, { delay: 20 });
  const 값칸 = (await f.$('textarea')) || (await f.$$('input[type=text]')).slice(-2)[0];
  const 값칸들 = await f.$$('input[type=text], textarea');
  let 넣은 = false;
  for (const c of 값칸들) {
    const 정보 = await c.evaluate((e) => ({ ph: e.placeholder || '', v: e.value || '', 숨김: /hidden-input/.test(e.getAttribute('aria-label') || e.id || '') || e.offsetParent === null }));
    if (정보.숨김 || /@/.test(정보.ph) || 정보.v) continue;
    await c.click(); await c.type(값, { delay: 2 }); 넣은 = true; break;
  }
  if (!넣은 && 값칸) { await 값칸.click(); await 값칸.type(값, { delay: 2 }); 넣은 = true; }
  if (!넣은) throw new Error('값 칸을 못 찾았다');
  const 스위치 = await f.$('button[role=switch][aria-label="프록시 상태"]');
  if (스위치 && (await 스위치.evaluate((e) => e.getAttribute('aria-checked') === 'true'))) await 스위치.click();
  await 쉰다(800);
  await p.evaluate(() => { [...document.querySelectorAll('button[type=submit]')].find((e) => (e.innerText || '').trim() === '저장').click(); });
  await 쉰다(6000);
  const 오류 = await p.evaluate(() => [...document.querySelectorAll('[role=alert],[class*=error],[class*=Error]')].map((e) => (e.innerText || '').trim()).filter(Boolean).slice(0, 3));
  const 줄 = await p.evaluate(() => [...document.querySelectorAll('[role=row]')].map((r) => (r.innerText || '').replace(/\s+/g, ' ')).filter((t) => /(^| )(A|CNAME|TXT) /.test(t)).map((t) => t.slice(0, 110)));
  console.log((오류.length ? '⚠ ' + 오류.join(' / ') + '\n' : '') + '지금 기록:\n' + 줄.join('\n'));
} catch (e) { console.log('🔴 ' + e.message); } finally { await p.close(); b.disconnect(); }
