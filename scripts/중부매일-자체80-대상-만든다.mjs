#!/usr/bin/env node
/**
 * 중부매일-자체80-대상-만든다.mjs — 자체기사 유사도 점검(80%/50%)에서 «유사도 높은 기사»로 나온 것을 다시 쓰기 대상으로 묶는다. 읽기만 한다.
 * 사장님 2026-12-12 「유사도 높은 기사 … 자체기사화 했지?」 「측정하지 못한 것 28건: 반드시 측정해서 자체기사화 해」
 *   ⇒ 먼저 나간 다른 매체 기사와 견줘 80% 이상 문장이 50% 이상인 자체기사를 본문·부제만 고쳐 30% 이하로 낮춘다. 제목·분류·기자·노출시간·사진은 그대로.
 *   node scripts/중부매일-자체80-대상-만든다.mjs [--묶음 10]
 *   선행 보도 본문은 월별 측정 파일의 선행본문(--본문채우기 로 채운다)에서 온다.
 */
import fs from 'node:fs';
import path from 'node:path';

const 곳 = 'docs/자국/중부매일-전면데스킹-20261208/';
const 대상파일 = 곳 + '대상-자체80.json';
const 선행방 = 곳 + '자체80-선행/';
const 묶음방 = 곳 + '자체80-묶음/';
const 고친방 = 곳 + '자체80/';
for (const d of [선행방, 묶음방, 고친방]) fs.mkdirSync(d, { recursive: true });

const 잰것 = {}; for (const m of ['01','02','03','04','05','06','07','08','09','10','11','12']) { const f = 'docs/자국/중부매일-유사도-2026/' + m + '.json'; if (fs.existsSync(f)) Object.assign(잰것, JSON.parse(fs.readFileSync(f, 'utf8'))); }
const 대상 = fs.existsSync(대상파일) ? JSON.parse(fs.readFileSync(대상파일, 'utf8')) : [];
const 있다 = new Set(대상.map((x) => x.번호));
let 더함 = 0;
for (const x of Object.values(잰것)) {
  if (x.판정 !== '유사도 높은 기사' || !x.선행본문) continue;
  fs.writeFileSync(선행방 + x.번호 + '.txt', x.선행본문, 'utf8');
  if (Array.isArray(x.선행본문들) && x.선행본문들.length) fs.writeFileSync(선행방 + x.번호 + '.all.json', JSON.stringify(x.선행본문들.map((y) => y.본문)), 'utf8');   /* 모든 선행 기사(2026-12-12) */
  if (있다.has(x.번호)) continue;
  대상.push({ 번호: x.번호, 월: String(x.시각 || '').slice(5, 7), 갈래: '그대로', 제목: x.제목, 날짜: String(x.시각 || '').replace('T', ' ').slice(0, 19), 선행: x.상대, 선행주소: x.상대주소, 비중80: x.비중80, 분류: x.분류 });
  있다.add(x.번호); 더함 += 1;
}
fs.writeFileSync(대상파일, JSON.stringify(대상, null, 1));
console.log('대상 ' + 대상.length + '건 (이번에 더한 것 ' + 더함 + ')');

const 묶음수 = (() => { const i = process.argv.indexOf('--묶음'); return i > 0 ? Number(process.argv[i + 1]) : 0; })();
if (묶음수) {
  const 이미묶음 = new Set();
  for (const f of fs.readdirSync(묶음방)) for (const y of JSON.parse(fs.readFileSync(묶음방 + f, 'utf8'))) 이미묶음.add(y.번호);
  const 글만 = (h) => String(h || '').replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<br\s*\/?>|<\/p>/g, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&(nbsp|amp|middot|lsquo|rsquo|ldquo|rdquo|hellip|quot|apos|lt|gt|ndash|mdash|#39|#x27);/g, (m, k) => ({ nbsp: ' ', amp: '&', middot: '·', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', quot: '"', apos: "'", lt: '<', gt: '>', ndash: '–', mdash: '—', '#39': "'", '#x27': "'" })[k]).replace(/&[a-z]+;/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  const 남은 = 대상.filter((x) => !이미묶음.has(x.번호) && !fs.existsSync(고친방 + x.번호 + '.json') && fs.existsSync(path.join(곳, '원문', x.번호 + '.json')));
  let n = fs.readdirSync(묶음방).length;
  for (let i = 0; i < 남은.length; i += 묶음수) {
    n += 1;
    const 묶 = 남은.slice(i, i + 묶음수).map((x) => {
      const 원 = JSON.parse(fs.readFileSync(path.join(곳, '원문', x.번호 + '.json'), 'utf8'));
      return { 번호: x.번호, 날짜: x.날짜, 기자: 원.상태?.기자명 || '', 원제목: 원.상태?.제목 || x.제목, 원부제: 원.부제 || '', 원본문: 글만(원.본문), 선행: x.선행, 선행본문: fs.readFileSync(선행방 + x.번호 + '.txt', 'utf8'), 선행본문들: fs.existsSync(선행방 + x.번호 + '.all.json') ? JSON.parse(fs.readFileSync(선행방 + x.번호 + '.all.json', 'utf8')) : undefined, 비중80: x.비중80, 분류: x.분류 };
    });
    fs.writeFileSync(묶음방 + String(n).padStart(3, '0') + '.json', JSON.stringify(묶, null, 1));
    console.log('묶음 ' + n + ' · ' + 묶.length + '건');
  }
}
