// 중부매일-전면데스킹-한건-잰다.mjs — 묶음 파일에 없는 기사도 원문(원문/<번호>.json)과 견줘 네이버 방식 유사도를 잰다. 읽기만 한다.
//   node scripts/중부매일-전면데스킹-한건-잰다.mjs 1499222 1498811 [--폴더 가볍게]
import fs from 'node:fs';
import { 재기, 문장들 } from './중부매일-전면데스킹-네이버유사도-잰다.mjs';

const D = 'docs/자국/중부매일-전면데스킹-20261208/';
const i = process.argv.indexOf('--폴더');
const 폴더 = i > 0 ? process.argv[i + 1] : '가볍게';
const 글만 = (h) => String(h).replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<\/p>/g, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lsquo;/g, '‘').replace(/&rsquo;/g, '’').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&middot;/g, '·').replace(/&amp;/g, '&').replace(/&(nbsp|amp|middot|lsquo|rsquo|ldquo|rdquo|hellip|quot|apos|lt|gt|ndash|mdash|#39|#x27);/g, (m, k) => ({ nbsp: ' ', amp: '&', middot: '·', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', quot: '"', apos: "'", lt: '<', gt: '>', ndash: '–', mdash: '—', '#39': "'", '#x27': "'" })[k]).replace(/&[a-z]+;/g, ' ');
for (const n of process.argv.slice(2).filter((a) => /^\d{6,8}$/.test(a))) {
  const 원 = JSON.parse(fs.readFileSync(D + '원문/' + n + '.json', 'utf8'));
  const 새 = JSON.parse(fs.readFileSync(D + 폴더 + '/' + n + '.json', 'utf8'));
  const 원글 = 글만(원.본문);
  const r = 재기(새.문단.join('\n'), 원글);
  /* 숫자·인용 검사 — 새 원고의 숫자와 큰따옴표 안 글이 원문에 그대로 있는가 */
  const 새글 = 새.문단.join('\n');
  const 수 = [...new Set(새글.match(/\d[\d,.]*/g) || [])].filter((s) => !원글.includes(s) && !String(원.제목).includes(s));
  const 인용 = [...새글.matchAll(/“([^”]+)”/g)].map((m) => m[1]).filter((q) => !원글.includes(q));
  console.log(n + ' ' + (r.비중80 < 50 ? '🟢' : '🔴') + ' 문장 ' + r.문장수 + '(원문 ' + 문장들(원글).length + ') · 80% 이상 ' + r.n80 + '개(' + r.비중80 + '%) · 90% 이상 ' + r.n90 + '개(' + r.비중90 + '%) · 원문에 없는 숫자 ' + (수.join(' ') || '없음') + ' · 원문과 다른 인용 ' + (인용.length ? 인용.map((q) => q.slice(0, 20)).join(' / ') : '없음'));
}
