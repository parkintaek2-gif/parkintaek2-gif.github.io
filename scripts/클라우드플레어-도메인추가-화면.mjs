// 클라우드플레어-도메인추가-화면.mjs — Cloudflare 「도메인 연결」 화면에서 도메인 이름을 넣고 「계속」을 누른 뒤,
// 다음 화면(요금제 고르기)의 글을 읽어 보여 준다. 요금제는 여기서 고르지 않는다(돈이 드는 것을 실수로 고르지 않게).
// AI·검색 크롤러 칸은 기본값(허용)을 그대로 둔다. DNS 기록은 「자동 가져오기」(기본값).
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-도메인추가-화면.mjs seoulmarkets.com
import puppeteer from 'puppeteer-core';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const [도메인] = process.argv.slice(2);
if (!/^[a-z0-9.-]+\.[a-z]+$/.test(도메인 || '')) { console.log('도메인을 적어 주십시오'); process.exit(1); }
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
const 글 = async (n = 2500) => (await p.evaluate(() => document.body.innerText || '')).replace(/\n\s*\n+/g, '\n');
try {
  await p.goto('https://dash.cloudflare.com/07a7e9caa8b34dde31392e3bf107024e/add-site', { waitUntil: 'networkidle2', timeout: 60000 }); await 쉰다(5000);
  const 칸 = await p.evaluateHandle(() => [...document.querySelectorAll('input')].find((e) => e.type === 'text' && e.offsetParent !== null && !/search|검색/i.test(e.placeholder + e.getAttribute('aria-label'))));
  if (!칸 || !(await 칸.asElement())) { console.log('🔴 도메인 칸을 못 찾았다'); process.exit(1); }
  await 칸.asElement().click({ clickCount: 3 }); await 칸.asElement().type(도메인, { delay: 40 }); await 쉰다(800);
  const 눌렀다 = await p.evaluate(() => { const x = [...document.querySelectorAll('button')].filter((e) => (e.innerText || '').trim() === '계속' && !e.disabled).pop(); if (x) { x.click(); return true; } return false; });
  console.log('계속 ' + (눌렀다 ? '누름' : '🔴 못 누름'));
  await 쉰다(12000);
  const g = await 글();
  const i = Math.max(0, g.search(/요금제|Free|무료|플랜/));
  console.log('주소 ' + p.url() + '\n' + g.slice(i, i + 2500));
} finally { b.disconnect(); }
