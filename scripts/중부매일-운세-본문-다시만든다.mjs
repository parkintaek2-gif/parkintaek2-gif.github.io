#!/usr/bin/env node
/**
 * 중부매일-운세-본문-다시만든다.mjs — 박인택 기자 이름의 오늘의 운세 가운데 네이버 기준 미달 기사의 본문을
 *   고친 생성기(klifemap/astro/운세기사문장.js 반영)로 다시 만들어 CMS 에서 갈아 끼운다.
 * 사장님 2026-12-12 「운세 중 박인택 기자가 쓴 기사는 … 90% … 60% … 에 맞춰 자체기사인 지 판정하고, 요건에 미치지 못하는 경우엔 유사도 낮춰 수정할 것」
 *
 * 판정(엔진)은 그대로, 표현만 바뀐다. 제목·부제·분류·기자·노출시간·승인·대표사진(figure)은 그대로 둔다.
 *   node scripts/중부매일-운세-본문-다시만든다.mjs --보기 1517099      새 본문만 만들어 docs/자국/중부매일-운세-고친것/<번호>.html 로 남긴다
 *   node scripts/중부매일-운세-본문-다시만든다.mjs 1517099 1517100 …   CMS 에 저장
 *   node scripts/중부매일-운세-본문-다시만든다.mjs --미달전부           판정 파일의 미달 기사 전부
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { 한건바꾸기 } from './중부매일-기자와분류-바꾼다.mjs';

const K = createRequire(import.meta.url);
const KL = 'C:/Users/User/Documents/GitHub/klifemap';
const 띠C = K(KL + '/astro/cms원고-띠별.js');
const 별C = K(KL + '/astro/cms원고.js');
const { 오늘의별자리자료 } = K(KL + '/astro/오늘의별자리자료.js');
const { 열두띠수집 } = await import('file:///C:/Users/User/Documents/GitHub/klifemap/scripts/%EB%8F%85%EB%A6%BD%ED%8C%8C%EC%9D%BC/CMS%EC%9B%90%EA%B3%A0%EC%83%9D%EC%84%B1-%EB%9D%A0%EB%B3%84.mjs');

const 목록 = JSON.parse(fs.readFileSync('docs/자국/중부매일-운세-박인택-목록.json', 'utf8'));
const 제목들 = Object.fromEntries(목록.map((x) => [x.n, x.제목]));
const 방 = 'docs/자국/중부매일-운세-고친것/'; fs.mkdirSync(방, { recursive: true });
const 인자 = process.argv.slice(2);
let 번호들 = 인자.filter((a) => /^\d{6,8}$/.test(a));
if (인자.includes('--미달전부')) {
  const 판 = JSON.parse(fs.readFileSync('docs/자국/중부매일-운세-자체기사-판정.json', 'utf8'));
  번호들 = 판.filter((r) => r.판정 !== '자체기사' || !r.목표충족).map((r) => r.n);
}
const 보기만 = 인자.includes('--보기');

export function 새본문(번호) {
  const 제목 = 제목들[번호] || '';
  const m = 제목.match(/(\d{1,2})월 (\d{1,2})일/);
  if (!m) return null;
  const 날 = { y: 2026, m: Number(m[1]), d: Number(m[2]) };
  if (제목.includes('별자리')) { const o = 별C.원고만들기(오늘의별자리자료('ko', 날)); return o ? o.글 : null; }
  const 모음 = 열두띠수집(날); const o = 모음 ? 띠C.원고생성(모음, 날) : null; return o ? o.본문 : null;
}
/* 옛 본문 맨 앞의 대표사진(figure)들은 그대로 두고 그 뒤를 새 본문으로 바꾼다 */
export function 갈아끼우기(옛, 새, 피겨덮기) {
  /* 대표사진 figure 는 바이라인 앞 어디에 있든 모두 그대로 옮긴다(2026-12-12 첫 시험에서 맨 앞만 보다가 사진을 잃었다) */
  /* 11월 기사는 figure 가 아니라 <p><img></p> 꼴이다 — 바이라인 문단 앞의 덩어리를 통째로 옮긴다 */
  const 글 = String(옛); const 끝 = 글.indexOf('[중부매일');
  const 문단시작 = 끝 > 0 ? 글.lastIndexOf('<p', 끝) : -1;
  const 앞 = 문단시작 > 0 ? 글.slice(0, 문단시작).trim() : '';
  const 피겨 = 피겨덮기 || (/<img\b/i.test(앞) ? 앞 : '');
  if (!피겨) return null;   /* 사진을 못 찾으면 저장하지 않는다 */
  return 피겨 + '\n' + 새;
}

/* 사진을 잃은 기사는 저장 전 받아 둔 원문에서 figure 를 되살린다: --피겨=<번호>@<원문 json 경로> */
const 피겨들 = {};
for (const a of 인자.filter((x) => x.startsWith('--피겨='))) { const [n, p] = a.slice('--피겨='.length).split('@'); const o = JSON.parse(fs.readFileSync(p, 'utf8')); 피겨들[n] = (String(o.본문).match(/<figure[\s\S]*?<\/figure>/g) || []).join('\n'); }
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
for (const n of 번호들) {
  const 새 = 새본문(n);
  if (!새) { console.log('■ ' + n + ' — 🔴 새 본문을 만들지 못했다'); continue; }
  fs.writeFileSync(방 + n + '.html', 새, 'utf8');
  if (보기만) { console.log('■ ' + n + ' — 새 본문 ' + 새.length + '자 · ' + (제목들[n] || '').slice(0, 30)); continue; }
  let r;
  try { r = await 한건바꾸기(n, { 승인일때만: true, 본문통째: (옛) => 갈아끼우기(옛, 새, 피겨들[n]) }); } catch (e) { r = { 된것: false, 말: '🔴 ' + String(e.message).slice(0, 100) }; }
  const 전 = r.전 || {}; const 뒤 = r.뒤 || {};
  const 탈 = [];
  if (r.된것) {
    if (!/오늘의 운세/.test(전.제목 || '')) 탈.push('운세 기사가 아니다');
    if (뒤.제목 !== 전.제목) 탈.push('제목이 달라졌다');
    if ((전.노출날 + 전.노출시각) !== (뒤.노출날 + 뒤.노출시각)) 탈.push('노출시간이 달라졌다');
  }
  console.log('■ ' + n + ' — ' + (r.된것 && !탈.length ? '🟢 ' : '') + r.말 + (탈.length ? ' · 🔴 ' + 탈.join(' · ') : '') + ' · ' + String(전.제목 || '').slice(0, 34));
  fs.appendFileSync('docs/자국/중부매일-운세-본문-다시만든다.log', new Date().toLocaleString('sv-SE') + '\t' + n + '\t' + (r.된것 && !탈.length ? '됐다' : '탈') + '\t' + r.말 + '\n', 'utf8');
  await 쉰다(4000);
}
