// 중부매일 「오늘의 운세」 기사가 네이버 뉴스 검색에 잡히는지 날짜별로 본다. 읽기만 한다. 새 탭을 열고 닫는다.
// 사장님 2026-12-08 「오늘의 운세 두 개가 갑자기 조회수가 1/10토막 났다. 검색에 안 잡히는 지 확인해봐」
//   node scripts/잰다-중부매일-운세-네이버검색.mjs
import puppeteer from 'puppeteer-core';
const 날들 = [['12월 3일', '목요일'], ['12월 4일', '금요일'], ['12월 5일', '토요일'], ['12월 6일', '일요일'], ['12월 7일', '월요일'], ['12월 8일', '화요일']];
const 물음들 = [];
for (const [날, 요일] of 날들) for (const 갈래 of ['띠별 운세', '별자리 운세']) 물음들.push({ 날, 갈래, 글: '[오늘의 운세] ' + 날 + ' ' + 요일 + ' ' + 갈래 });
물음들.push({ 날: '일반', 갈래: '오늘의 운세 중부매일', 글: '오늘의 운세 중부매일' });
물음들.push({ 날: '일반', 갈래: '오늘의 운세 (최신순)', 글: '오늘의 운세', 최신: true });
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
const p = await b.newPage();
try {
  for (const q of 물음들) {
    const 주소 = 'https://search.naver.com/search.naver?where=news&query=' + encodeURIComponent(q.글) + (q.최신 ? '&sort=1' : '') + '&nso=' + encodeURIComponent('so:' + (q.최신 ? 'dd' : 'r') + ',p:1w');
    await p.goto(주소, { waitUntil: 'domcontentloaded', timeout: 40000 });
    await new Promise((r) => setTimeout(r, 3500));
    const r = await p.evaluate(() => {
      const a = [...document.querySelectorAll('a[href]')];
      const jb = a.filter((x) => /jbnews\.com\/news\/articleView/.test(x.href)).map((x) => ({ 주소: x.href.replace(/^https?:\/\/www\./, ''), 글: (x.innerText || '').trim().slice(0, 50) })).filter((x) => x.글.length > 5);
      const 운세 = a.filter((x) => /운세/.test(x.innerText || '') && /^https?:/.test(x.href) && !/naver\.com/.test(x.href)).map((x) => { try { return new URL(x.href).hostname.replace(/^www\./, ''); } catch { return ''; } });
      const 없음 = /검색결과가 없습니다|에 대한 검색결과가 없/.test(document.body.innerText);
      return { jb: jb.slice(0, 4), 매체: [...new Set(운세)].slice(0, 12), 없음, 막힘: /비정상적인 검색|자동입력 방지/.test(document.body.innerText) };
    });
    console.log(q.날 + ' | ' + q.갈래 + ' | 중부매일 ' + r.jb.length + '건' + (r.없음 ? ' (검색결과 없음)' : '') + (r.막힘 ? ' 🔴 네이버가 검색을 막았다' : '') + (r.jb[0] ? ' | ' + r.jb.map((x) => x.주소.split('idxno=')[1] + ' ' + x.글.slice(0, 26)).join(' / ') : '') + (q.날 === '일반' ? ' | 나온 매체: ' + r.매체.join(', ') : ''));
    await new Promise((r2) => setTimeout(r2, 2500));
  }
} finally { await p.close(); b.disconnect(); }
