#!/usr/bin/env node
// 고친 글이 네이버 검색 결과에 새 제목·설명문으로 나오는지, 몇 번째 결과인지 확인한다(읽기 전용). 사장님 2026-12-29 「이렇게 시간 끌지 않기로 했잖아」 — 고친 다음 날부터 매일 본다.
// 사용 방법: node scripts/naver-snippet-check.mjs   결과: docs/자국/네이버-설명문-반영.tsv
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { 프로필탭 } from './chrome-profile-page.mjs';
const puppeteer = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core');
// [검색어, 우리 주소, 새 설명문이나 제목에만 있는 표현]
const 표 = [['67년생 나이', 'born-1967-age', '세는 나이로 61세'], ['68년생 나이', 'born-1968-age', '세는 나이로 60세'], ['08년생 나이', 'born-2008-age', '세는 나이로 20세'], ['2027년 나이표', 'age-table-2027', '2027년 나이를 태어난 해별로'], ['장 담그는 날', 'jang-damgeuneun', '정월에 장 담그기 좋은 말날'], ['오방색', 'obangsaek-meaning', '오방색은 청'], ['2027년 띠', 'ipchundaegil-geonyang', '정미년, 양띠 해입니다'], ['12간지 순서', '12ganji-sibiji-order', '12간지 순서는 자'], ['1월생 띠', 'january-born-ddi', '1월생의 띠는 대부분'], ['2027년 1월 이사하기 좋은 날', 'taekil-moving-2027-01', '용띠 5·11'], ['2027년 1월 수술하기 좋은 날', 'taekil-surgery-2027-01', '용띠 1·5'], ['2027년 1월 개업하기 좋은 날', 'taekil-opening-2027-01', '용띠 '], ['법원직 공무원 연봉', 'career-003', '하위·중위·상위'], ['범죄심리사 1급', 'career-008', '하위·중위·상위'], ['전문상담교사 연봉', 'career-011', '하위·중위·상위'], ['띠별 오늘의 운세', '/unse', '내일 운세를 모았습니다']];
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://[::1]:9222', defaultViewport: null, protocolTimeout: 60000 }); const g = await 프로필탭(b, 'Profile 1'); const 날 = new Date().toLocaleDateString('sv-SE'); const 줄 = [];
try {
  for (const [q, 길, 새말] of 표) {
    await g.goto('https://search.naver.com/search.naver?where=web&query=' + encodeURIComponent(q), { waitUntil: 'domcontentloaded', timeout: 40000 }).catch(() => {}); await new Promise((r) => setTimeout(r, 2500));
    for (let k = 0; k < 6 && (await g.evaluate(() => document.querySelectorAll('#main_pack a[href^="http"]').length)) < 25; k++) await new Promise((r) => setTimeout(r, 1500));
    const r = await g.evaluate((길) => { const 본 = []; const A = [...document.querySelectorAll('#main_pack a[href^="http"]')].filter((a) => a.innerText.trim().length > 8 && !/naver\.com|naver\.me/.test(new URL(a.href).hostname)); for (const a of A) { const u = a.href.split('?')[0]; if (!본.includes(u)) 본.push(u); } const i = 본.findIndex((u) => u.includes('klifemap.ai') && u.includes(길)); const 다른 = 본.findIndex((u) => u.includes('klifemap.ai')); if (i < 0) return { 순위: 0, 다른: 다른 + 1, 다른주소: 다른 >= 0 ? decodeURIComponent(본[다른]).slice(20, 80) : '', 글: '', 수: 본.length }; const a = A.find((x) => x.href.split('?')[0] === 본[i]); let n = a; for (let k = 0; k < 9 && n.parentElement && n.innerText.length < 160; k++) n = n.parentElement; return { 순위: i + 1, 다른: 다른 + 1, 다른주소: '', 글: n.innerText.replace(/\s+/g, ' ').slice(0, 420), 수: 본.length }; }, 길);
    const 새것 = r.순위 ? (r.글.includes(새말) ? '새 설명문' : '이전 설명문') : (r.다른 ? '우리 다른 페이지 ' + r.다른주소 : '첫 화면에 없음'); console.log(q, '|', r.순위 || r.다른 || '-', '/', r.수, '|', 새것, '|', r.글.slice(0, 150)); 줄.push([날, q, r.순위 || '', 새것].join('\t')); await new Promise((r) => setTimeout(r, 1500));
  }
} finally { await g.close(); await b.disconnect(); }
const f = 'docs/자국/네이버-설명문-반영.tsv'; const 앞 = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter((l) => l && !l.startsWith('날짜') && !l.startsWith(날)) : []; fs.writeFileSync(f, ['날짜\t검색어\t순위\t상태', ...앞, ...줄].join('\n') + '\n');
