#!/usr/bin/env node
/**
 * 잰다-중부매일-문이-열려있나.mjs
 *
 * 🔴🔴 [2026-10-15 · 5번] **왜 이 자가 필요한가.**
 * ─────────────────────────────────────────────────────────────────────
 * 사장님 — 「스포츠기사 예약이 잘 작동을 하지 않는 것 같은데… 조치를 해라」
 *
 * 재 보니 예약은 멀쩡했다. **들어갈 문이 막혀 있었다.**
 *   업무용 크롬(9222)의 claude.ai 로그인이
 *   중부매일 계정(jbnews0001@gmail.com) → u5@klifedesign.net 으로 «덮였다».
 * 그래서 회차를 못 읽고, 쓴 기사를 거두지도 못했다.
 *
 * ⛔ 더 나쁜 것 — **10-14 11시에 덮였는데 10-15 11:40 에 사장님이 말씀하실
 *   때까지 아무도 몰랐다.** 하루치 기사가 통째로 비었다.
 *   거두기는 날마다 돌았다. 돌면서 «아무것도 못 거두고» 조용히 끝났다.
 *   ⭐ 「돌았다」와 「됐다」는 다른 일이다.
 *
 * ⇒ 이 자는 **문이 열려 있나만** 잰다. 열려 있으면 조용하고, 막혔으면 운다.
 *
 * ⛔ 이 자는 고치지 않는다. 로그인은 사람이 해야 한다(자격증명은 우리가 못 가진다).
 * ⚠ 못 보는 것 — 「회차가 좋은 기사를 썼나」는 못 잰다. 그건 데스킹이 본다.
 *
 * 쓰기:  node scripts/잰다-중부매일-문이-열려있나.mjs
 *       node scripts/잰다-중부매일-문이-열려있나.mjs --자가시험
 */
import { 프로필탭 } from './chrome-profile-page.mjs';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** 중부매일 계정의 조직인가. ⛔ 못 받았으면 false 가 아니라 null 이다 */
export function 문이열렸나(답) {
  if (!답 || typeof 답 !== 'object') return null;
  if (답.상태 === null || 답.상태 === undefined) return null;
  if (답.상태 === 200) return true;
  // 2026-12-26: a single 429/5xx answer was read as "logged out" and a false alarm mail went out at 16:10.
  // Only 401/403 mean the login is gone. Anything else is "not measured".
  if (답.상태 === 401 || 답.상태 === 403) return false;
  return null;
}

/** 사람이 읽을 말로. ⛔ 「못 쟀다」와 「막혔다」를 가른다 */
export function 판정(결과) {
  if (결과 === null) return { 빛: '⬜', 말: '못 쟀다 — 크롬이 안 떠 있거나 붙지 못했다' };
  if (결과) return { 빛: '✅', 말: '문이 열려 있다 — 중부매일 계정으로 회차를 읽을 수 있다' };
  return { 빛: '🔴', 말: '문이 막혔다 — 중부매일 계정 로그인이 덮였다. 기사가 안 나간다' };
}

/** 어느 포트들을 볼까 — 9222 가 본래 자리, 9224 는 따로 띄운 자리 */
export const 볼포트 = [9222, 9224];

async function 한포트(포트, 조직) {
  const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
  const puppeteer = require('puppeteer-core');
  let b;
  try {
    b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:' + 포트, defaultViewport: null });
  } catch { return { 포트, 상태: null, 계정: null }; }
  const page = await 프로필탭(b, 'Default');
  try {
    await page.goto('https://claude.ai/new', { waitUntil: 'domcontentloaded', timeout: 30000 });
    await new Promise((r) => setTimeout(r, 2500));
    const r = await page.evaluate(async (조직2) => {
      let 계정 = null;
      try {
        const a = await fetch('/api/bootstrap', { headers: { accept: 'application/json' } });
        if (a.ok) 계정 = (await a.json())?.account?.email_address ?? null;
      } catch { /* 모르면 null */ }
      const c = await fetch('/api/organizations/' + 조직2 + '/cowork/scheduled_tasks', { headers: { accept: 'application/json' } });
      return { 상태: c.status, 계정 };
    }, 조직);
    await page.close();
    return { 포트, ...r };
  } catch {
    try { await page.close(); } catch { /* 이미 닫혔다 */ }
    return { 포트, 상태: null, 계정: null };
  } finally {
    /* ⛔ b.close() 금지 — 사장님 창이 닫힌다 */
    await b.disconnect();
  }
}

/** 이 PC 는 이미 KST 다 — toISOString() 을 쓰지 않는다 */
export function 이제문자열(이제 = new Date()) {
  return 이제.toLocaleDateString('sv-SE') + ' ' + 이제.toLocaleTimeString('en-GB', { hour12: false });
}

/** 오늘 이미 울었나 — 하루 한 번만 운다. 같은 말을 열 번 보내면 안 읽히게 된다 */
export const 울었다자국 = 'docs/고정업무-마커/중부매일-문막힘-울었다.txt';
export function 오늘울었나(적힌것, 오늘) {
  return String(적힌것 ?? 0).trim().slice(0, 10) === 오늘;
}

/**
 * 🔴🔴 [2026-11-20] **로그에만 적는 것은 알리는 것이 아니다.**
 *   이 검사는 「🔴 문이 막혔다」를 126번 찍고 있었다. 모두 로그 파일 안이었다.
 *   11-19 하루 기사가 통째로 비었고, 사장님이 물으실 때까지 아무도 몰랐다.
 *   2026-10-15 에 같은 일을 겪고 이 검사를 만들었는데 «우는 곳»을 안 두었다.
 * ⛔ 하루 한 번만 운다 — 같은 말이 열 번 가면 다음 진짜를 안 열어 보신다.
 */
/* 🔴 2026-12-27 사장님 「또 클로드 로그아웃 얘기 하지 않도록」 — 사장님께 메일을 보내지 않는다.
 * 북마크(중부매일 > 클로드 project)의 주소를 parkintaek2 프로필에서 다시 열고, 그래도 안 되면 5번이 볼 기록만 남긴다.
 * ⛔ 이 자리에 메일 발송을 다시 넣지 않는다. */
export const 북마크주소 = 'https://claude.ai/projects';
export const 할일기록 = 'docs/고정업무-마커/중부매일-접속-5번할일.txt';
async function 북마크로연다() {
  const puppeteer = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
  let b; try { b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null }); } catch { return false; }
  let page; try {
    page = await 프로필탭(b, 'Profile 1'); await page.goto(북마크주소, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await new Promise((r) => setTimeout(r, 12000)); return !/\/login/.test(page.url());
  } catch { return false; } finally { if (page) await page.close().catch(() => {}); await b.disconnect(); }
}
async function 기록만남긴다() {
  const fs = await import('node:fs');
  const 줄 = 이제문자열() + ' 중부계정 접속 해제. 5번이 할 일: 업무용 크롬을 Profile 1 로 다시 띄우고 ' + 북마크주소 + ' 를 연다. 사장님께 알리지 않는다.\n';
  fs.default.appendFileSync('C:/Users/User/Documents/GitHub/dataeconomics/' + 할일기록, 줄, 'utf8'); console.log('   기록했다 — ' + 할일기록);
}

async function 돈다() {
  const { 조직 } = await import('./set-jbnews-sports-prompt.mjs');
  console.log('■ 중부매일 계정으로 들어갈 «문»이 열려 있나  [' + 이제문자열() + ']');
  console.log('  ⛔ 예약이 살아 있어도 이 문이 막히면 기사는 한 편도 안 나간다.');
  console.log('');

  let 하나라도열림 = false;
  let 다못쟀다 = true;
  for (const 포트 of 볼포트) {
    let r = await 한포트(포트, 조직);
    let 열림 = 문이열렸나(r);
    if (열림 === false) { // measure once more after 90 seconds before calling it closed
      await new Promise((res) => setTimeout(res, 90000));
      r = await 한포트(포트, 조직); 열림 = 문이열렸나(r);
    }
    if (열림 !== null) 다못쟀다 = false;
    if (열림) 하나라도열림 = true;
    const p = 판정(열림);
    console.log('  ' + p.빛 + ' 포트 ' + 포트 + '  '
      + (r.계정 ? '로그인 ' + r.계정 : '로그인 (못 봤다)').padEnd(34) + p.말);
  }

  console.log('');
  if (다못쟀다) {
    console.log('⬜ 두 포트 다 «못 쟀다» — 크롬이 안 떠 있다. 「막혔다」가 아니다.');
    process.exit(0);
  }
  if (하나라도열림) {
    console.log('✅ 들어갈 길이 있다.');
    process.exit(0);
  }
  console.log('🔴 접속이 해제됐다 — 북마크 주소를 다시 연다.');
  if (await 북마크로연다()) { const r = await 한포트(9222, 조직); if (문이열렸나(r)) { console.log('✅ 북마크로 다시 열어 정상이다.'); process.exit(0); } }
  await 기록만남긴다();
  process.exit(1);
}

/* ── 자가시험 ─────────────────────────────────────────────────────── */
function 자가시험() {
  const 내글 = readFileSync(fileURLToPath(import.meta.url), 'utf8');
  let 통 = 0, 탈 = 0;
  const T = (뜻, 참) => { if (참) { 통++; console.log('  ✅ ' + 뜻); } else { 탈++; console.log('  🔴 ' + 뜻); } };

  console.log('■ 자가시험');
  T('200 이면 문이 열린 것이다', 문이열렸나({ 상태: 200 }) === true);
  T('404 는 측정하지 못한 것이다 — 접속 해제는 401·403 뿐이다', 문이열렸나({ 상태: 404 }) === null);
  T('🔴 403 도 막힌 것이다 — 로그아웃', 문이열렸나({ 상태: 403 }) === false);
  T('⛔ 못 받았으면 null — false 로 적지 않는다', 문이열렸나(null) === null);
  T('⛔ 상태가 없으면 null 이다', 문이열렸나({ 계정: 'a@b' }) === null);
  T('⛔ 엉뚱한 것도 null 이다', 문이열렸나('200') === null);

  T('열렸으면 ✅', 판정(true).빛 === '✅');
  T('🔴 막혔으면 🔴 이고 «기사가 안 나간다»고 말한다',
    판정(false).빛 === '🔴' && 판정(false).말.includes('안 나간다'));
  T('⛔ 못 쟀으면 ⬜ 이고 «못 쟀다»고 말한다 — 「막혔다」로 읽히면 안 된다',
    판정(null).빛 === '⬜' && 판정(null).말.includes('못 쟀다'));

  T('본래 자리(9222)를 먼저 본다', 볼포트[0] === 9222);

  /* 🔴 [2026-11-20] 로그에만 적던 것을 메일로 울게 고쳤다 — 그 자리들을 잰다 */
  T('시각을 날짜와 시간으로 찍는다 — 언제 막혔는지 알아야 한다',
    /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(이제문자열(new Date(2026, 10, 20, 8, 30, 5))));
  T('⛔ toISOString 을 쓰지 않는다 — 이 PC 가 이미 KST 다',
    이제문자열(new Date(2026, 10, 20, 8, 30, 5)).startsWith('2026-11-20 08:30'));
  T('오늘 이미 울었으면 다시 울지 않는다', 오늘울었나('2026-11-20', '2026-11-20') === true);
  T('어제 운 것은 오늘 운 것이 아니다', 오늘울었나('2026-11-19', '2026-11-20') === false);
  T('⛔ 자국이 비었으면 운다', 오늘울었나('', '2026-11-20') === false);
  T('⛔ 자국이 없어도 안 터진다', 오늘울었나(null, '2026-11-20') === false);
  T('뒤에 글이 더 붙어 있어도 날짜로 읽는다', 오늘울었나('2026-11-20 08:30 보냄', '2026-11-20') === true);
  T('🔴 사장님께 메일을 보내는 코드가 없다 (2026-12-27)', !/send-mail\.mj[s]/.test(내글));
  T('따로 띄운 자리(9224)도 본다', 볼포트.includes(9224));

  console.log('\n자가시험 — 통과 ' + 통 + ' · 실패 ' + 탈);
  process.exit(탈 ? 1 : 0);
}

const 곧바로부른것 = (() => {
  const 나 = decodeURIComponent(new URL(import.meta.url).pathname).split('/').pop();
  const 부른것 = String(process.argv[1] || '').split('/').pop().split(String.fromCharCode(92)).pop();
  return 나 !== '' && 나 === 부른것;
})();

if (!곧바로부른것) { /* 불러 쓰는 중이다 */ }
else if (process.argv.includes('--자가시험')) 자가시험();
else 돈다().catch((e) => { console.error('⬜ 못 쟀다 —', e.message); process.exit(0); });
