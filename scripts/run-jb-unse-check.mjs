// 오늘의 운세가 네이버 뉴스 검색에 잡히는지, CMS 분류가 무엇으로 되어 있는지 확인해 사장님께 메일로 보고한다.
// 사장님 2026-12-08 「오늘의 운세를 30분 뒤에 검색해봐, 생활/문화로 카테고리 바뀌엇는 지 확인해서 메일로 보고해」
// PC 예약 작업 SeoulMarkets-jb-unse-check 가 한 번 부른다. 읽기만 한다(CMS·네이버 어느 것도 바꾸지 않는다).
import { 프로필탭 } from './chrome-profile-page.mjs';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 지금 = new Date().toLocaleString('sv-SE').slice(0, 16);
const 기사 = [
  ['12월 7일', '월요일', '1517089', '1517090'], ['12월 8일', '화요일', '1517091', '1517092'],
  ['12월 9일', '수요일', '1517093', '1517094'], ['12월 10일', '목요일', '1517095', '1517096'],
];

// ① 네이버 뉴스 검색
const 검색 = [];
{
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
  const p = await 프로필탭(b, 'Default');
  try {
    for (const [날, 요일, 띠, 별] of 기사.slice(0, 2)) {
      for (const [갈래, 번호] of [['띠별 운세', 띠], ['별자리 운세', 별]]) {
        const q = '[오늘의 운세] ' + 날 + ' ' + 요일 + ' ' + 갈래;
        await p.goto('https://search.naver.com/search.naver?where=news&query=' + encodeURIComponent(q) + '&nso=' + encodeURIComponent('so:r,p:1w'), { waitUntil: 'domcontentloaded', timeout: 40000 });
        await new Promise((r) => setTimeout(r, 3500));
        const r = await p.evaluate((n) => ({ 있음: [...document.querySelectorAll('a[href]')].some((a) => a.href.includes('jbnews.com') && a.href.includes('idxno=' + n)), 막힘: /비정상적인 검색|자동입력 방지/.test(document.body.innerText) }), 번호);
        검색.push({ 날, 갈래, 번호, ...r });
        await new Promise((r2) => setTimeout(r2, 2500));
      }
    }
    await p.goto('https://search.naver.com/search.naver?where=news&query=' + encodeURIComponent('오늘의 운세 중부매일') + '&sort=1&nso=' + encodeURIComponent('so:dd,p:1w'), { waitUntil: 'domcontentloaded', timeout: 40000 });
    await new Promise((r) => setTimeout(r, 3500));
    const 최신 = await p.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].filter((a) => /jbnews\.com\/news\/articleView/.test(a.href) && (a.innerText || '').includes('운세')).map((a) => (a.innerText || '').trim().slice(0, 40)))].slice(0, 6));
    검색.최신 = 최신;
  } finally { await p.close(); b.disconnect(); }
}

// ② CMS 분류와 독자용 페이지의 분류 표기
const 분류 = [];
for (const [날, , 띠] of 기사) {
  let cms = '읽지 못함';
  try {
    const 글 = execFileSync(process.execPath, [path.join(뿌리, 'scripts', '중부매일-기사서식-견준다.mjs'), 띠], { cwd: 뿌리, env: { ...process.env, CDP_ROOT: 'http://[::1]:9222' }, encoding: 'utf8', timeout: 120000 });
    const 섹 = (글.match(/sectionCode : ([^\n‖]+)/) || [])[1]; const 섹2 = (글.match(/subSectionCode : ([^\n‖]+)/) || [])[1];
    cms = (섹 || '').trim() + ' / ' + (섹2 || '').trim();
  } catch (e) { cms = '읽지 못함'; }
  let 독자 = '아직 나가지 않음';
  try {
    const h = await (await fetch('https://www.jbnews.com/news/articleView.html?idxno=' + 띠, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
    const m = h.match(/<meta property="article:section" content="([^"]*)"/);
    if (m) 독자 = m[1];
  } catch (e) { 독자 = '읽지 못함'; }
  분류.push({ 날, 번호: 띠, cms, 독자 });
}

// ③ 메일
const 줄 = [];
줄.push('사장님, ' + 지금.slice(11) + '에 「오늘의 운세」의 네이버 뉴스 검색 여부와 분류를 다시 확인한 결과입니다.');
줄.push('');
줄.push('1. 네이버 뉴스 검색 (기사 제목으로 검색, 기간 1주)');
for (const x of 검색) 줄.push('- ' + x.날 + ' ' + x.갈래 + ': ' + (x.막힘 ? '네이버가 검색을 막아 확인하지 못했습니다' : x.있음 ? '검색됩니다' : '검색되지 않습니다'));
줄.push('- 「오늘의 운세 중부매일」 최신순 검색에 나온 중부매일 운세 기사: ' + (검색.최신 && 검색.최신.length ? 검색.최신.join(' / ') : '없습니다'));
줄.push('');
줄.push('2. 분류');
for (const x of 분류) 줄.push('- ' + x.날 + ' 띠별 운세: CMS 분류는 ' + x.cms + ', 독자용 페이지 분류 표기는 「' + x.독자 + '」입니다.');
줄.push('');
const 오늘됨 = 검색.filter((x) => x.날 === '12월 8일').every((x) => x.있음);
줄.push('3. 판단');
줄.push(오늘됨 ? '- 12월 8일 운세 두 건이 네이버 뉴스 검색에 잡힙니다. 카테고리 변경이 반영된 것으로 보입니다.' : '- 12월 8일 운세 두 건은 아직 네이버 뉴스 검색에 잡히지 않습니다. 카테고리를 바꾸셨더라도 이미 나간 기사에는 아직 반영되지 않았거나, 반영에 시간이 더 걸리는 것으로 보입니다.');
줄.push('- 네이버 미디어스튜디오의 카테고리 매핑 화면은 제가 열 수 없어, 네이버 쪽 카테고리가 「생활/문화」로 바뀌었는지는 직접 확인하지 못했습니다. 위 검색 결과와 CMS 분류로만 확인했습니다.');
줄.push('- CMS와 네이버 매핑은 읽기만 했고 바꾸지 않았습니다.');
const 글곳 = path.join(뿌리, 'docs/자국/중부매일-운세-재확인-' + 지금.replace(/[: ]/g, '-') + '.txt');
fs.writeFileSync(글곳, 줄.join('\n') + '\n');
console.log(줄.join('\n'));
if (process.env.JB_NO_SEND) process.exit(0); /* 시험: 메일을 보내지 않는다 */
const 보냄 = execFileSync(process.execPath, [path.join(뿌리, 'scripts', 'send-mail.mjs'), '--받는곳=parkintaek2@gmail.com', '--보내는곳=admin@klifedesign.net', '--제목=중부매일 오늘의 운세 재확인 — ' + (오늘됨 ? '12월 8일 기사가 네이버 검색에 잡힙니다' : '12월 8일 기사는 아직 네이버 검색에 잡히지 않습니다') + ' (' + 지금.slice(11) + ')', '--글=' + 글곳, '--봤다', '--보낸다'], { cwd: 뿌리, env: { ...process.env, CLAUDE_SEAT: '5' }, encoding: 'utf8', timeout: 180000 });
console.log(보냄.split('\n').filter((l) => /보냈다|🔴|⛔/.test(l)).join('\n'));
