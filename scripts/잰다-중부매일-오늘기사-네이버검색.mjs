// 중부매일이 최근 낸 일반 기사가 네이버 뉴스 검색에 잡히는지 본다(운세만 빠졌는지, 사이트 전체가 빠졌는지 가린다). 읽기만 한다.
//   node scripts/잰다-중부매일-오늘기사-네이버검색.mjs
import { 프로필탭 } from './chrome-profile-page.mjs';
import puppeteer from 'puppeteer-core';
const 목록 = await (await fetch('https://www.jbnews.com/news/articleList.html?view_type=sm', { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
const 기사 = [...목록.matchAll(/articleView\.html\?idxno=([0-9]+)"[^>]*>([^<]{8,90})</g)].map((m) => ({ 번호: m[1], 제목: m[2].trim() })).filter((x, i, a) => a.findIndex((y) => y.번호 === x.번호) === i).slice(0, 40);
const 날 = [...목록.matchAll(/([0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2})/g)].map((m) => m[1]);
console.log('사이트 최신 목록 ' + 기사.length + '건 · 첫 시각 ' + 날[0] + ' · 끝 시각 ' + 날[Math.min(날.length - 1, 기사.length - 1)]);
const 고른 = [기사[0], 기사[3], 기사[8], 기사[14], 기사[20], 기사[27], 기사[34], 기사[39]].filter(Boolean);
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
const p = await 프로필탭(b, 'Default');
try {
  for (const x of 고른) {
    await p.goto('https://search.naver.com/search.naver?where=news&query=' + encodeURIComponent('"' + x.제목.replace(/&[a-z#0-9]+;/g, ' ').slice(0, 40) + '"'), { waitUntil: 'domcontentloaded', timeout: 40000 });
    await new Promise((r) => setTimeout(r, 3500));
    const n = await p.evaluate((번호) => [...document.querySelectorAll('a[href]')].filter((a) => a.href.includes('jbnews.com') && a.href.includes('idxno=' + 번호)).length, x.번호);
    console.log((n ? '🟢 잡힘 ' : '🔴 안 잡힘 ') + x.번호 + ' ' + x.제목.slice(0, 44));
    await new Promise((r) => setTimeout(r, 2500));
  }
} finally { await p.close(); b.disconnect(); }
