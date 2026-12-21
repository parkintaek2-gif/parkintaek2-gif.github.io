// CMS 접속 상태를 CMS 크롬 안에서 확인한다. 새 탭을 열고 닫는다.
import { 프로필탭 } from './chrome-profile-page.mjs';
import puppeteer from 'puppeteer-core';
const b = await puppeteer.connect({ browserURL: 'http://[::1]:9222', defaultViewport: null });
const p = await 프로필탭(b, 'Default');
try {
  const r = await p.goto('https://cms.jbnews.com/news/articleList.html?sc_area=A&sc_sdate=2026-12-08&sc_edate=2026-12-08', { waitUntil: 'domcontentloaded', timeout: 40000 });
  const 글 = await p.evaluate(() => document.body ? document.body.innerText.slice(0, 200) : '');
  console.log('상태', r ? r.status() : '없음', '| 주소', p.url().slice(0, 90));
  console.log('글', 글.split('\n').join(' / ').slice(0, 200));
} catch (e) {
  console.log('탈', String(e.message).slice(0, 200));
} finally {
  await p.close();
  b.disconnect();
}
