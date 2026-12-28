#!/usr/bin/env node
// 네이버 서치어드바이저의 노출·클릭을 매일 수집한다(읽기 전용). 사장님 2026-12-27 「그전에는?」 — 1월 3일까지 기다리지 않고 매일 측정한다.
// 사용 방법: node scripts/naver-expose-daily.mjs [--요청보기]   결과: docs/자국/네이버노출-일별.tsv, docs/자국/네이버노출/<사이트>-<기준일>-<기간>.json
import fs from 'node:fs'; import { createRequire } from 'node:module';
import { 프로필탭 } from './chrome-profile-page.mjs';
const puppeteer = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
const 사이트들 = [['케이라이프맵', 'https://klifemap.ai'], ['백년지도', 'https://100yearmap.com']]; const 곳 = 'docs/자국/네이버노출'; fs.mkdirSync(곳, { recursive: true });
const 표파일 = 'docs/자국/네이버노출-일별.tsv'; const 표 = new Map(); if (fs.existsSync(표파일)) for (const l of fs.readFileSync(표파일, 'utf8').split('\n').slice(1)) { const c = l.split('\t'); if (c.length > 3) 표.set(c[0] + c[1], c); }
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://[::1]:9222', defaultViewport: null, protocolTimeout: 120000 }); const page = await 프로필탭(b, 'Profile 1'); let 실패 = 0;
// 뒤에 있는 탭에서는 화면 전환이 멈춰 자료 요청이 나가지 않는다. 수집 요청 도구와 같은 방법으로 처리한다.
await page.evaluateOnNewDocument(() => { window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 16); window.cancelAnimationFrame = (n) => clearTimeout(n); }); await (await page.createCDPSession()).send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {});
try {
  for (const [이름, 주소] of 사이트들) {
    let 받은 = null, 요청 = ''; const 듣기 = async (r) => { try { if (/api-console/.test(r.url()) && /expose|report/.test(r.url())) { const j = await r.json(); if (process.argv.includes('--요청보기')) console.log(r.request().method(), r.url().slice(0, 220), (r.request().postData() || '').slice(0, 200)); if (j.items && j.items[0] && j.items[0].logs) { 받은 = j; 요청 = r.url(); } } } catch { /* JSON 이 아닌 응답 */ } };
    page.on('response', 듣기); for (let 회 = 1; 회 <= 3 && !받은; 회++) { await page.goto('https://searchadvisor.naver.com/console/site/report/expose?site=' + encodeURIComponent(주소), { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {}); for (let i = 0; i < 15 && !받은; i++) await new Promise((r) => setTimeout(r, 1000)); } page.off('response', 듣기);
    if (!받은) { console.log('실패: ' + 이름 + ' 자료를 받지 못했다 · 현재 주소 ' + page.url().slice(0, 90)); 실패++; continue; }
    const 기준일 = 받은.meta.latestDate; fs.writeFileSync(`${곳}/${이름}-${기준일}-30일.json`, JSON.stringify(받은));
    for (const x of 받은.items[0].logs) if (!x.wmtSite) 표.set(x.date + 이름, [x.date, 이름, x.exposeCount, x.clickCount, x.ctr]);
    // 하루 단위 페이지별 자료: 같은 주소에서 기간만 1일로 바꿔 받는다
    if (/period=30/.test(요청)) { const 하루 = await page.evaluate((u) => fetch(u, { credentials: 'include' }).then((r) => r.json()).catch(() => null), 요청.replace('period=30', 'period=1').replace('topN=30', 'topN=1000')); if (하루 && 하루.items && 하루.items[0]) { fs.writeFileSync(`${곳}/${이름}-${기준일}-1일.json`, JSON.stringify(하루)); const u = 하루.items[0].urls || []; console.log(이름, 기준일, '하루 페이지', u.length, u.slice(0, 5).map((x) => decodeURIComponent(x.key).replace(주소, '') + ' 노출 ' + x.exposeCount + ' 클릭 ' + x.clickCount).join(' | ')); } else console.log(이름, '하루 단위 응답 없음', JSON.stringify(하루).slice(0, 120)); }
    // 2026-12-27 에 고친 글 묶음별 하루 합계. 상위 목록에 든 페이지만 합산되므로 「확인된 최소값」이다.
    const 하루파일 = `${곳}/${이름}-${기준일}-1일.json`;
    if (fs.existsSync(하루파일)) { const 묶음 = 이름 === '케이라이프맵' ? [['유명인 사주', /\/content\/star-/], ['택일', /\/content\/taekil-/], ['직업', /\/content\/career-/], ['설명문 고친 3편', /ipchundaegil-geonyang|12ganji-sibiji-order|january-born-ddi/], ['띠별 운세 모음', /\/unse\/(index\.html)?$/], ['띠별 운세', /\/unse\//], ['육십갑자', /yuksipgapja/], ['기타', /./]] : [['지역 리포트', /\/report\/area\//], ['고등학교', /\/(school|report)\//], ['대학', /\/(university|college-major)\//], ['기타', /./]]; const 합 = {}; for (const x of JSON.parse(fs.readFileSync(하루파일, 'utf8')).items[0].urls || []) { const g = 묶음.find(([, r]) => r.test(decodeURIComponent(x.key)))[0]; const v = (합[g] ||= [0, 0, 0]); v[0]++; v[1] += x.exposeCount; v[2] += x.clickCount; }
      const 묶음파일 = 'docs/자국/네이버노출-묶음별.tsv'; const 앞줄 = fs.existsSync(묶음파일) ? fs.readFileSync(묶음파일, 'utf8').split('\n').filter((l) => l && !l.startsWith('날짜') && !l.startsWith(기준일 + '\t' + 이름 + '\t')) : []; for (const [g, v] of Object.entries(합)) 앞줄.push([기준일, 이름, g, ...v].join('\t')); fs.writeFileSync(묶음파일, '날짜\t사이트\t묶음\t페이지\t노출\t클릭\n' + 앞줄.sort().join('\n') + '\n'); console.log(이름, 기준일, Object.entries(합).map(([g, v]) => `${g} ${v[0]}페이지 노출 ${v[1]} 클릭 ${v[2]}`).join(' · ')); }
    const 최근 = 받은.items[0].logs.filter((x) => !x.wmtSite).sort((a, c) => (a.date < c.date ? 1 : -1)).slice(0, 4); console.log(이름, 최근.map((x) => `${x.date} 노출 ${x.exposeCount} 클릭 ${x.clickCount}`).join(' · '));
  }
} finally { await page.close(); await b.disconnect(); }
fs.writeFileSync(표파일, ['날짜\t사이트\t노출\t클릭\t클릭률', ...[...표.values()].sort((a, c) => (a[0] + a[1] < c[0] + c[1] ? -1 : 1)).map((c) => c.join('\t'))].join('\n') + '\n'); console.log('저장 ' + 표.size + '행'); process.exit(실패 ? 1 : 0);
