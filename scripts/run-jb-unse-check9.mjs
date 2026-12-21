// 12월 9일자 「오늘의 운세」가 나간 직후 네이버 뉴스 검색에 잡히는지 확인해 사장님께 메일로 보고한다.
// 사장님 2026-12-08 「12월 9일 00시 10분, 40분에 각각 확인해」 (예약분을 수정·저장한 뒤 카테고리 변경이 반영되는지 보려는 것)
// PC 예약 작업 SeoulMarkets-jb-unse-0010 · SeoulMarkets-jb-unse-0040 이 부른다. 읽기만 한다.
import { 프로필탭 } from './chrome-profile-page.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 지금 = new Date().toLocaleString('sv-SE').slice(0, 16);
const 볼것 = [
  { 이름: '12월 9일 띠별 운세', 번호: '1517093', 글: '[오늘의 운세] 12월 9일 수요일 띠별 운세', 예약: '00:05' },
  { 이름: '12월 9일 별자리 운세', 번호: '1517094', 글: '[오늘의 운세] 12월 9일 수요일 별자리 운세', 예약: '00:30' },
  { 이름: '12월 8일 띠별 운세(어제)', 번호: '1517091', 글: '[오늘의 운세] 12월 8일 화요일 띠별 운세', 예약: '어제' },
];
const 결과 = [];
// ① 독자용 사이트에 나갔는지
for (const x of 볼것) {
  try {
    const h = await (await fetch('https://www.jbnews.com/news/articleView.html?idxno=' + x.번호, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
    const t = h.match(/<meta property="og:title" content="([^"]*)"/); const s = h.match(/<meta property="article:section" content="([^"]*)"/);
    x.나감 = !!(t && t[1].includes('운세')); x.분류표기 = s ? s[1] : '';
  } catch (e) { x.나감 = null; }
}
// ② 네이버 뉴스 검색
let 최신 = [];
try {
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
  const p = await 프로필탭(b, 'Default');
  try {
    for (const x of 볼것) {
      await p.goto('https://search.naver.com/search.naver?where=news&query=' + encodeURIComponent(x.글) + '&nso=' + encodeURIComponent('so:r,p:1w'), { waitUntil: 'domcontentloaded', timeout: 40000 });
      await new Promise((r) => setTimeout(r, 3500));
      const r = await p.evaluate((n) => ({ 있음: [...document.querySelectorAll('a[href]')].some((a) => a.href.includes('jbnews.com') && a.href.includes('idxno=' + n)), 막힘: /비정상적인 검색|자동입력 방지/.test(document.body.innerText) }), x.번호);
      x.검색 = r.막힘 ? null : r.있음;
      await new Promise((r2) => setTimeout(r2, 2500));
    }
    await p.goto('https://search.naver.com/search.naver?where=news&query=' + encodeURIComponent('오늘의 운세 중부매일') + '&sort=1&nso=' + encodeURIComponent('so:dd,p:1d'), { waitUntil: 'domcontentloaded', timeout: 40000 });
    await new Promise((r) => setTimeout(r, 3500));
    최신 = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].filter((a) => /jbnews\.com\/news\/articleView/.test(a.href) && (a.innerText || '').includes('운세')).map((a) => (a.innerText || '').trim().slice(0, 40)))].slice(0, 6));
  } finally { await p.close(); b.disconnect(); }
} catch (e) { for (const x of 볼것) if (x.검색 === undefined) x.검색 = null; 결과.push('검색 확인 중 오류: ' + String(e.message).slice(0, 120)); }

const 말 = (x) => (x.검색 === null ? '확인하지 못했습니다' : x.검색 ? '검색됩니다' : '검색되지 않습니다');
const 줄 = [];
줄.push('사장님, ' + 지금.slice(11) + '에 12월 9일자 「오늘의 운세」가 네이버 뉴스 검색에 잡히는지 확인한 결과입니다.');
줄.push('');
for (const x of 볼것) {
  줄.push('- ' + x.이름 + ' (예약 ' + x.예약 + ')');
  줄.push('  독자용 사이트: ' + (x.나감 === null ? '확인하지 못했습니다' : x.나감 ? '나갔습니다(분류 표기 「' + x.분류표기 + '」)' : '아직 나가지 않았습니다'));
  줄.push('  네이버 뉴스 검색: ' + 말(x));
}
줄.push('- 「오늘의 운세 중부매일」 최신순(1일) 검색에 나온 중부매일 운세 기사: ' + (최신.length ? 최신.join(' / ') : '없습니다'));
for (const r of 결과) 줄.push('- ' + r);
줄.push('');
const 나간것 = 볼것.slice(0, 2).filter((x) => x.나감);
const 잡힌것 = 나간것.filter((x) => x.검색);
let 판단;
if (!나간것.length) 판단 = '12월 9일자 기사가 아직 독자용 사이트에 나가지 않았습니다.';
else if (잡힌것.length === 나간것.length) 판단 = '나간 12월 9일자 운세 ' + 나간것.length + '건이 모두 네이버 뉴스 검색에 잡힙니다. 카테고리 변경이 반영된 것으로 보입니다.';
else if (잡힌것.length) 판단 = '나간 12월 9일자 운세 ' + 나간것.length + '건 가운데 ' + 잡힌것.length + '건만 검색됩니다.';
else 판단 = '나간 12월 9일자 운세 ' + 나간것.length + '건이 아직 네이버 뉴스 검색에 잡히지 않습니다. 다만 기사가 나간 지 몇 분밖에 지나지 않아, 네이버에 반영되는 데 걸리는 시간 때문일 수도 있습니다.';
줄.push('판단: ' + 판단);
줄.push('읽기만 했고 CMS와 네이버 매핑은 바꾸지 않았습니다.');
const 글곳 = path.join(뿌리, 'docs/자국/중부매일-운세-9일자확인-' + 지금.replace(/[: ]/g, '-') + '.txt');
fs.writeFileSync(글곳, 줄.join('\n') + '\n');
console.log(줄.join('\n'));
if (process.env.JB_NO_SEND) process.exit(0); /* 시험: 메일을 보내지 않는다 */
const 보냄 = execFileSync(process.execPath, [path.join(뿌리, 'scripts', 'send-mail.mjs'), '--받는곳=parkintaek2@gmail.com', '--보내는곳=admin@klifedesign.net', '--제목=중부매일 12월 9일 운세 네이버 검색 확인 (' + 지금.slice(11) + ') — ' + (잡힌것.length ? 잡힌것.length + '건 검색됨' : '아직 검색되지 않음'), '--글=' + 글곳, '--봤다', '--보낸다'], { cwd: 뿌리, env: { ...process.env, CLAUDE_SEAT: '5' }, encoding: 'utf8', timeout: 180000 });
console.log(보냄.split('\n').filter((l) => /보냈다|🔴|⛔/.test(l)).join('\n'));
