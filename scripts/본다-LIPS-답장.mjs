// LIPS 운영사 답장 감시 — 사장님 2026-12-08 「답장이 오면 즉시 내가 보고받을 수 있는 장치를 만들어. 빠뜨리면 절대 안됨」
// admin@ 메일함(업무용 크롬 127.0.0.1:9222 에 로그인됨)을 검색해, 운영사 세 곳에서 온 메일과
// 립스 관련 낱말이 든 메일을 찾고, 새 메일이면 사장님께 바로 알림 메일을 보낸다.
// 서비스 계정에는 메일 읽기 권한이 없어(보내기만 됨) 크롬으로 읽는다.
// PC 예약 작업 SeoulMarkets-lips-reply-watch 가 5분마다 부른다.
//   node --env-file=.env scripts/본다-LIPS-답장.mjs            한 번 본다
//   node --env-file=.env scripts/본다-LIPS-답장.mjs --알리지않음 찾기만 하고 알림·기록을 하지 않는다
//   node --env-file=.env scripts/본다-LIPS-답장.mjs --시험알림   알림 메일 길을 한 번 시험한다
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { 메일보내기 } from '../src/lib/gmail-send.mjs';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 메일함 = 'admin@klifedesign.net';
const 사장님 = 'parkintaek2@gmail.com';
const 기록곳 = path.join(뿌리, 'docs/자국/LIPS-답장-감시.json');
const 일지 = path.join(뿌리, 'docs/lips-reply-watch.log');
const 운영사 = [
  { 이름: '케이드림파트너스', 주소: 'kdream2060@gmail.com', 도메인: null },
  { 이름: '세종창조경제혁신센터', 주소: 'sjinvest@ccei.kr', 도메인: 'ccei.kr' },
  { 이름: '알파브라더스', 주소: 'invest@alphabrothers.co.kr', 도메인: 'alphabrothers.co.kr' },
];
const 물음들 = [
  'in:anywhere after:2026/12/07 {from:kdream2060@gmail.com from:ccei.kr from:alphabrothers.co.kr}',
  'in:anywhere after:2026/12/07 {립스 LIPS 투자제안서 케이드림 알파브라더스 창조경제혁신센터}',
];
// 시험: LIPS_TEST_Q 에 검색식을 주면 그 검색으로 읽기 기능만 확인한다(알림·기록 없음).
if (process.env.LIPS_TEST_Q) { 물음들.length = 0; 물음들.push(process.env.LIPS_TEST_Q); }
const 알리지않음 = process.argv.includes('--알리지않음') || !!process.env.LIPS_TEST_Q;
const 적는다 = (글) => { const 줄 = '[' + new Date().toLocaleString('sv-SE') + '] ' + 글; console.log(줄); fs.appendFileSync(일지, 줄 + '\n'); };
const 기록읽기 = () => (fs.existsSync(기록곳) ? JSON.parse(fs.readFileSync(기록곳, 'utf8')) : { 알린것: [] });

async function 알린다(제목, 글) {
  const r = await 메일보내기({ 받는곳: 사장님, 제목, 글, 보내는곳: 메일함, 이름: 'KLifeDesign', 대신할주소: 메일함 });
  적는다((r.ok ? '알림 보냄 ' + r.id : '🔴 알림 실패 ' + r.왜) + ' · ' + 제목);
  return r.ok;
}

if (process.argv.includes('--시험알림')) {
  const 됨 = await 알린다('[LIPS 답장 감시] 알림 시험', '사장님, LIPS 운영사 답장 감시 장치의 알림 시험입니다. 운영사 답장이 오면 이 주소로 같은 형식의 메일이 바로 갑니다.\n');
  process.exit(됨 ? 0 : 1);
}

/* 사장님 2026-12-17 「프로필 클릭하면 세 계정이 나오잖아, 거기서 계정만 클릭하면 되는데 왜 내 손을 빌리나...알아서 하라니까」
   계정이 어긋났으면 구글 계정 선택 화면에서 admin 줄을 누른다. 비밀번호 칸이 나오면 입력하지 않고 멈춘다. */
async function 계정고르기() {
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
  const p = await b.newPage();
  try {
    await p.goto('https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent('https://mail.google.com/mail/'), { waitUntil: 'domcontentloaded', timeout: 60000 });
    await new Promise((r) => setTimeout(r, 4000));
    const 줄 = await p.$('[data-identifier="' + 메일함 + '"], [data-email="' + 메일함 + '"]');
    if (!줄) return { 글: '계정 선택 화면에 admin 줄이 없다', 길: '' };
    await 줄.click();
    for (let i = 0; i < 30; i += 1) {
      await new Promise((r) => setTimeout(r, 1000));
      const 주소 = p.url();
      if (/\/challenge\/|\/signin\/v2\/|\/identifier/.test(주소)) return { 글: 'admin 계정이 비밀번호를 다시 묻는다', 길: '' };
      const 칸 = 주소.match(/mail\.google\.com\/mail\/u\/(\d+)/);
      if (칸 && (await p.title().catch(() => '')).includes(메일함)) return { 글: 'admin 계정을 골랐다(자리 ' + 칸[1] + ')', 길: 칸[1] };
    }
    return { 글: '계정을 눌렀으나 메일함이 열리지 않았다', 길: '' };
  } finally { await p.close().catch(() => {}); b.disconnect(); }
}

/** 한 번 막혔다고 끝내지 않는다 — 같은 자리 한 번 더, 다른 자리, 계정 선택 화면 순서로 이어 간다 */
async function 끝까지읽기() {
  const 까닭 = [];
  for (const 자리 of ['0', '0', '1', '2']) {
    try { return await 메일함읽기(자리); }
    catch (e) { 까닭.push('자리 ' + 자리 + ': ' + String(e.message).slice(0, 90)); await new Promise((r) => setTimeout(r, 3000)); }
  }
  try {
    const 고름 = await 계정고르기();
    까닭.push(고름.글);
    if (고름.길) return await 메일함읽기(고름.길);
  } catch (e) { 까닭.push('계정 선택: ' + String(e.message).slice(0, 90)); }
  throw new Error(까닭.join(' / '));
}

async function 메일함읽기(자리 = '0') {
  const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null });
  const p = await b.newPage();
  const 찾은것 = [];
  try {
    for (const q of 물음들) {
      await p.goto('https://mail.google.com/mail/u/' + 자리 + '/#search/' + encodeURIComponent(q), { waitUntil: 'domcontentloaded', timeout: 60000 });
      // 검색 결과가 그려질 때까지 기다린다. 주소가 검색 화면이고, 줄이 있거나 「일치하는 대화 없음」이 떠야 한다.
      let 판 = null;
      for (let i = 0; i < 30; i += 1) {
        await new Promise((r) => setTimeout(r, 1000));
        판 = await p.evaluate(() => {
          const 제목 = document.title;
          const 주 = document.querySelector('div[role="main"]');
          if (!주) return { 제목, 준비: false };
          const 줄 = [...주.querySelectorAll('tr.zA')];
          // 2026-12-17 08:45 쯤 지메일 문구가 「일치하는 결과 없음」으로 바뀌어 일곱 번 실패로 적혔다
          const 없음 = /일치하는 (대화|메일|결과)|No (messages|results|conversations) (matched|found)|결과가 없습니다|결과 없음/.test(주.innerText || '');
          return {
            제목, 준비: 줄.length > 0 || 없음, 없음,
            줄: 줄.map((tr) => {
              const 이 = [...tr.querySelectorAll('span[email]')].map((s) => s.getAttribute('email'));
              const 제 = tr.querySelector('span.bog');
              const 대 = tr.querySelector('[data-legacy-thread-id]') || tr.querySelector('[data-thread-id]');
              const 때 = tr.querySelector('td.xW span[title]');
              const 미 = tr.querySelector('span.y2');
              return {
                보낸이: [...new Set(이)], 제목: 제 ? 제.innerText : '', 대화: 대 ? (대.getAttribute('data-legacy-thread-id') || 대.getAttribute('data-thread-id')) : '',
                때: 때 ? 때.getAttribute('title') : '', 앞부분: 미 ? 미.innerText.slice(0, 300) : '', 안읽음: tr.classList.contains('zE'),
              };
            }),
          };
        });
        if (!/admin@klifedesign\.net/.test(판.제목) && i > 8) break;
        if (판.준비) break;
      }
      if (!판 || !/admin@klifedesign\.net/.test(판.제목)) throw new Error('admin 메일함이 열리지 않았다(화면 제목: ' + String(판 && 판.제목).slice(0, 60) + ')');
      if (!판.준비) throw new Error('검색 결과 화면이 그려지지 않았다');
      for (const x of 판.줄 || []) 찾은것.push({ ...x, 근거: q === 물음들[0] ? '운영사 주소에서 온 메일' : '립스 관련 낱말이 든 메일' });
    }
  } finally {
    await p.close().catch(() => {});
    b.disconnect();
  }
  return 찾은것;
}

let 찾은것;
try {
  찾은것 = process.argv.includes('--계정고르기부터')
    ? await 계정고르기().then((x) => { console.log(x.글); return 메일함읽기(x.길 || '0'); })
    : await 끝까지읽기();
} catch (e) {
  적는다('🔴 메일함을 읽지 못했다 — ' + String(e.message).slice(0, 500));
  // ⛔ 읽지 못했다는 알림을 사장님께 보내지 않는다(2026-12-17). 두 시간 점검(check-LIPS-감시가-살아있나.mjs)이 5번에게 알린다.
  const 기록 = 기록읽기();
  기록.연속실패 = (기록.연속실패 || 0) + 1;
  if (!알리지않음) fs.writeFileSync(기록곳, JSON.stringify(기록, null, 1));
  process.exit(1);
}

const 기록 = 기록읽기();
let 새것 = 0;
const 본것 = new Set();
for (const x of 찾은것) {
  // 같은 대화에 답장이 또 달리면 시각이 바뀌므로 「대화 + 시각」을 한 건으로 본다.
  const 열쇠 = x.대화 + '|' + x.때;
  if (본것.has(열쇠)) continue;
  본것.add(열쇠);
  // 시험: LIPS_ALLOW_INTERNAL=1 이면 사내 다른 주소에서 온 메일도 답장으로 본다(전 과정 시험용).
  const 사내 = (m) => m.toLowerCase().endsWith('@klifedesign.net');
  const 남 = x.보낸이.filter((m) => m && (process.env.LIPS_ALLOW_INTERNAL ? m.toLowerCase() !== 메일함 : !사내(m)));
  if (process.env.LIPS_TEST_Q) { console.log('읽은 줄:', JSON.stringify({ 보낸이: x.보낸이.map((m) => m.split('@')[0].slice(0, 3) + '…@' + m.split('@')[1]), 제목: x.제목.slice(0, 30), 대화: x.대화, 때: x.때, 앞부분길이: x.앞부분.length })); continue; }
  if (!남.length) continue; // 우리가 보낸 것만 있는 대화
  if (기록.알린것.includes(열쇠)) continue;
  const 곳 = 운영사.find((u) => 남.some((m) => m.toLowerCase() === u.주소 || (u.도메인 && m.toLowerCase().endsWith('@' + u.도메인))));
  console.log('새 메일:', 곳 ? 곳.이름 : '', 남.join(','), '|', x.제목.slice(0, 60), '|', x.때);
  if (알리지않음) continue;
  const 글 = '사장님, LIPS 관련 메일이 admin 메일함에 도착했습니다.\n\n'
    + '- 보낸 곳: ' + (곳 ? 곳.이름 + ' ' : '') + 남.join(', ') + '\n'
    + '- 제목: ' + (x.제목 || '(제목 없음)') + '\n'
    + '- 받은 시각: ' + (x.때 || '확인하지 못함') + '\n'
    + '- 찾은 근거: ' + x.근거 + '\n\n'
    + '내용 앞부분:\n' + x.앞부분 + '\n\n'
    + '원문은 admin@klifedesign.net 메일함에서 확인하실 수 있습니다.\n';
  const 됨 = await 알린다('[LIPS 답장 도착] ' + (곳 ? 곳.이름 : 남[0]) + ' — ' + (x.제목 || '').slice(0, 60), 글);
  if (됨) { 기록.알린것.push(열쇠); 새것 += 1; } // 알림이 실패하면 기록하지 않아 다음 회차에 다시 시도한다
}
if (!알리지않음) {
  기록.마지막 = new Date().toLocaleString('sv-SE');
  기록.연속실패 = 0;
  delete 기록.고장알림;
  fs.writeFileSync(기록곳, JSON.stringify(기록, null, 1));
}
적는다('확인 끝 · 찾은 대화 ' + 본것.size + ' · 새로 알린 것 ' + 새것);
