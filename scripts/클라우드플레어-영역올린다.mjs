// 클라우드플레어-영역올린다.mjs — PQC 전환 1단계를 한 번에: 도메인 추가 → 무료 요금제 → 가져온 DNS 기록 확인 → 「활성화로 계속」 → 배정 네임서버 읽기.
// 네임서버는 바꾸지 않는다(손님 접속은 그대로다). 무료(US$0) 칸을 확실히 찾지 못하면 멈춘다.
//   CDP_ROOT=http://127.0.0.1:9222 node scripts/클라우드플레어-영역올린다.mjs 100yearmap.com
import puppeteer from 'puppeteer-core';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const [도메인] = process.argv.slice(2);
if (!/^[a-z0-9.-]+\.[a-z]+$/.test(도메인 || '')) { console.log('도메인을 적어 주십시오'); process.exit(1); }
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
const 본문 = async () => { const g = (await p.evaluate(() => document.body.innerText || '')).replace(/\n\s*\n+/g, '\n'); const i = g.indexOf('AI에게 물어보기'); return g.slice(i < 0 ? 0 : i); };
const 누른다 = (글) => p.evaluate((글) => { const x = [...document.querySelectorAll('button')].filter((e) => (e.innerText || '').trim() === 글 && !e.disabled).pop(); if (x) { x.click(); return true; } return false; }, 글);
try {
  await p.goto('https://dash.cloudflare.com/07a7e9caa8b34dde31392e3bf107024e/add-site', { waitUntil: 'networkidle2', timeout: 60000 }); await 쉰다(5000);
  const 칸 = await p.evaluateHandle(() => [...document.querySelectorAll('input')].find((e) => e.type === 'text' && e.offsetParent !== null && !/search|검색/i.test((e.placeholder || '') + (e.getAttribute('aria-label') || ''))));
  if (!(await 칸.asElement())) throw new Error('도메인 칸을 못 찾았다');
  await 칸.asElement().click({ clickCount: 3 }); await 칸.asElement().type(도메인, { delay: 40 }); await 쉰다(800);
  if (!(await 누른다('계속'))) throw new Error('「계속」을 못 눌렀다');
  await 쉰다(12000);
  if (!/select-plan/.test(p.url())) throw new Error('요금제 화면이 아니다 · ' + p.url() + ' · ' + (await 본문()).slice(0, 300));
  const 고름 = await p.evaluate(() => {
    for (const 단추 of [...document.querySelectorAll('button')].filter((e) => (e.innerText || '').trim() === '요금제 선택')) {
      let 칸 = 단추; for (let i = 0; i < 6 && 칸.parentElement; i += 1) { 칸 = 칸.parentElement; if (/US\$/.test(칸.innerText || '')) break; }
      const t = 칸.innerText || '';
      if (/US\$0(?!\d)/.test(t) && /무료/.test(t) && !/US\$25|US\$250/.test(t)) { 단추.click(); return true; }
    }
    return false;
  });
  if (!고름) throw new Error('무료 칸을 확실히 찾지 못해 멈췄다');
  console.log('무료 요금제를 골랐다'); await 쉰다(12000);
  const 기록글 = await 본문();
  const m = 기록글.match(/(\d+) DNS 레코드가 이 영역에 있습니다[\s\S]{0,80}/);
  console.log('가져온 기록: ' + (m ? m[0].replace(/\n/g, ' · ') : '못 읽음'));
  const 줄 = [...기록글.matchAll(/\n([^\n]*\.[a-z]+)\n(A|AAAA|CNAME|TXT|MX|CAA|NS)\n([^\n]+)\n(프록싱됨|DNS 전용)/g)].map((x) => x[2] + ' ' + x[1] + ' → ' + x[3].slice(0, 70) + ' · ' + x[4]);
  for (const x of 줄) console.log('  ' + x);
  if (!(await 누른다('활성화로 계속'))) throw new Error('「활성화로 계속」을 못 눌렀다');
  await 쉰다(12000);
  const 끝 = await 본문();
  const ns = [...끝.matchAll(/([a-z]+\.ns\.cloudflare\.com)/g)].map((x) => x[1]);
  console.log('배정 네임서버: ' + [...new Set(ns)].join(', ') + ' · 주소 ' + p.url().replace(/^.*\/\/[^/]+/, ''));
} catch (e) { console.log('🔴 ' + e.message); } finally { await p.close(); b.disconnect(); }
