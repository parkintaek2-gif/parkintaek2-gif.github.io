// 스페이스십-네임서버-클라우드플레어로.mjs — Spaceship 도메인 관리자에서 한 도메인의 네임서버를 Cloudflare 두 곳으로 바꾼다.
// 사장님 2026-12-07 「우리 사이트들 PQC로 전환해」. ⚠ 먼저 Cloudflare 기록을 DNS 전용(프록시 끔)으로 둔다 — 인증서 발급 전 끊김 방지.
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/스페이스십-네임서버-클라우드플레어로.mjs 100yearmap.com
import puppeteer from 'puppeteer-core';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const [도메인] = process.argv.slice(2);
const NS = ['kami.ns.cloudflare.com', 'keenan.ns.cloudflare.com'];
if (!/^[a-z0-9.-]+\.[a-z]+$/.test(도메인 || '')) { console.log('도메인을 적어 주십시오'); process.exit(1); }
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = (await b.pages()).find((x) => x.url().includes('spaceship.com')) || await b.newPage();
const 네임서버글 = () => p.evaluate(() => { const t = document.body.innerText || ''; const i = t.indexOf('네임서버 & DNS'); return t.slice(i, i + 220).replace(/\s+/g, ' '); });
try {
  await p.goto('https://www.spaceship.com/application/domain-list-application/', { waitUntil: 'networkidle2', timeout: 60000 }); await 쉰다(5000);
  if (/\/auth\//.test(p.url())) throw new Error('Spaceship 로그인이 풀려 있다');
  let 골랐다 = false; for (const h of await p.$$('a,button,div,span')) { if (await h.evaluate((e, d) => (e.innerText || '').trim() === d && e.offsetParent !== null, 도메인)) { try { await h.click(); 골랐다 = true; break; } catch { /* 다음 후보 */ } } }
  if (!골랐다) throw new Error('목록에서 ' + 도메인 + ' 을 못 찾았다');
  await 쉰다(6000);
  /* 「네임서버 & DNS」는 스크립트 click() 으로는 안 열리고 «실제 마우스 클릭»으로만 열린다(2026-12-09 실측) */
  for (const h of await p.$$('a,button,div,span,li')) {
    if (!(await h.evaluate((e) => (e.innerText || '').trim() === '네임서버 & DNS' && e.offsetParent !== null))) continue;
    try { await h.click(); } catch { continue; }
    await 쉰다(3500);
    if (/launch1\.spaceship|kami\.ns/.test(await p.evaluate(() => document.body.innerText || ''))) break;
  }
  const 전 = await p.evaluate(() => { const t = document.body.innerText || ''; const i = t.search(/네임서버 & DNS\s*네임서버/); return i < 0 ? '' : t.slice(i, i + 220).replace(/\s+/g, ' '); });
  console.log('바꾸기 전: ' + 전);
  if (!전.includes('launch1.spaceship.net')) throw new Error('지금 네임서버가 Spaceship 이 아니다 — 손대지 않는다');
  /* 오른쪽 관리 칸의 제목(도메인) 바로 뒤에 「갱신 / 갱신일」이 온다 — 그 제목이 이 도메인인지 본다 */
  const 화면도메인 = await p.evaluate((d) => new RegExp(d.replace(/\./g, '\\.') + '\\s*갱신\\s*갱신일').test(document.body.innerText || ''), 도메인);
  if (!화면도메인) throw new Error('화면이 ' + 도메인 + ' 관리 화면인지 확신할 수 없다');
  await p.evaluate(() => { const x = [...document.querySelectorAll('button,a')].find((e) => (e.innerText || '').trim() === '변경'); x.click(); }); await 쉰다(4000);
  await p.evaluate(() => { const d = document.querySelector('[role=dialog]'); const x = [...d.querySelectorAll('*')].filter((e) => (e.innerText || '').trim() === '커스텀 네임서버').pop(); x.click(); }); await 쉰다(3000);
  const 칸 = []; for (const c of await p.$$('[role=dialog] input[type=text]')) if (await c.evaluate((e) => e.offsetParent !== null)) 칸.push(c);
  if (칸.length !== 2) throw new Error('입력 칸이 2개가 아니다: ' + 칸.length);
  for (let i = 0; i < 2; i += 1) { await 칸[i].click({ clickCount: 3 }); await 칸[i].type(NS[i], { delay: 30 }); }
  await 쉰다(1200);
  const 값 = await p.evaluate(() => [...document.querySelectorAll('[role=dialog] input[type=text]')].filter((e) => e.offsetParent !== null).map((e) => e.value));
  if (값[0] !== NS[0] || 값[1] !== NS[1]) throw new Error('넣은 값이 다르다 — 저장하지 않음: ' + 값.join(','));
  await p.evaluate(() => { const x = [...document.querySelectorAll('[role=dialog] button')].find((e) => (e.innerText || '').trim() === '네임서버 설정 저장'); x.click(); }); await 쉰다(5000);
  const 확인 = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].find((e) => (e.innerText || '').trim() === '예, Custom DNS로 변경'); if (x) { x.click(); return '확인 창 「예」'; } return '확인 창 없음'; });
  await 쉰다(9000);
  console.log(확인 + '\n바꾼 뒤: ' + (await 네임서버글()));
} catch (e) { console.log('🔴 ' + e.message); } finally { b.disconnect(); }
