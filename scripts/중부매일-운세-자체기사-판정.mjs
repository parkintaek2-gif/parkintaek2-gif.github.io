#!/usr/bin/env node
/**
 * 중부매일-운세-자체기사-판정.mjs — 박인택 기자 이름의 오늘의 운세가 네이버 기준 «자체 생산 기사»인지 판정한다. 읽기만 한다.
 * 사장님 2026-12-12 「운세 중 박인택 기자가 쓴 기사는 <(ㄱ) 자체 생산 기사 … (ㄴ) ‘유사도 높은 기사’란 ‘네이버’에 전송된 기사 중
 *   해당 기사보다 앞서 전송된 다른 기사와 … 문장 간 유사도가 구십(90)% 이상인 문장의 비중이 기사 전체 문장의 육십(60)% 이상인 기사>에 맞춰
 *   자체기사인 지 판정하고, 요건에 미치지 못하는 경우엔 유사도 낮춰 수정할 것」
 *
 * 견줄 «앞서 전송된 다른 기사»: 그 기사보다 먼저 나간 우리 운세 전부(띠별·별자리 모두). 문장마다 앞선 기사 «모든 문장» 가운데 가장 비슷한 것과 견준다.
 *   (운세는 날마다 같은 틀로 나가 앞날 우리 기사와 겹치는 것이 가장 큰 위험이다. 다른 매체 운세는 따로 본다.)
 * 판정: 90% 이상 문장 비중 60% 이상 → 유사도 높은 기사(네이버 기준 미달)
 * 목표(사장님 2026-12-08 「네이버 기준에서 -10%P」): 80% 이상 문장 비중 50% 미만
 *   node scripts/중부매일-운세-자체기사-판정.mjs [--고친것]   (--고친것: docs/자국/중부매일-운세-고친것/<번호>.json 문단을 본문으로 쓴다)
 */
import fs from 'node:fs';
import { 문장들, 문장유사도 } from './중부매일-전면데스킹-네이버유사도-잰다.mjs';

const 원방 = 'docs/자국/중부매일-전면데스킹-20261208/원문/';
const 고친방 = 'docs/자국/중부매일-운세-고친것/';
const 고친것쓰기 = process.argv.includes('--고친것');
const 목록 = JSON.parse(fs.readFileSync('docs/자국/중부매일-운세-박인택-목록.json', 'utf8'));
const 글로 = (h) => String(h || '').replace(/<figure[\s\S]*?<\/figure>/g, ' ').replace(/<br\s*\/?>/g, '\n').replace(/<\/p>/g, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/[ \t]+/g, ' ');
const 날 = (t) => { const m = String(t).match(/(\d{1,2})월 (\d{1,2})일/); return m ? Number(m[1]) * 100 + Number(m[2]) : 0; };
const 기사들 = 목록.map((x) => {
  const f = 원방 + x.n + '.json';
  if (!fs.existsSync(f)) return null;
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  let 본문 = 글로(o.본문);
  if (고친것쓰기 && fs.existsSync(고친방 + x.n + '.json')) 본문 = JSON.parse(fs.readFileSync(고친방 + x.n + '.json', 'utf8')).문단.join('\n');
  return { n: x.n, 제목: x.제목, 날: 날(x.제목), 갈래: x.제목.includes('별자리') ? '별자리' : '띠별', 문장: 문장들(본문) };
}).filter(Boolean).sort((a, b) => a.날 - b.날 || Number(a.n) - Number(b.n));

const 결과 = [];
for (let i = 0; i < 기사들.length; i += 1) {
  const a = 기사들[i];
  const 앞 = 기사들.slice(0, i).flatMap((b) => b.문장);   /* 원문 문장(앞선 기사는 이미 나간 그대로) */
  const 값 = a.문장.map((s) => (앞.length ? Math.max(...앞.map((o) => 문장유사도(s, o))) : 0));
  const n90 = 값.filter((v) => v >= 0.9).length; const n80 = 값.filter((v) => v >= 0.8).length;
  const r = { n: a.n, 제목: a.제목, 문장수: a.문장.length, 비중90: a.문장.length ? Math.round((n90 / a.문장.length) * 100) : 0, 비중80: a.문장.length ? Math.round((n80 / a.문장.length) * 100) : 0 };
  r.판정 = r.비중90 >= 60 ? '유사도 높은 기사' : '자체기사';
  r.목표충족 = r.비중80 < 50;
  결과.push(r);
  console.log(a.n + ' ' + (r.판정 === '자체기사' ? (r.목표충족 ? '🟢' : '🟡') : '🔴') + ' 90%↑ ' + r.비중90 + '% · 80%↑ ' + r.비중80 + '% · 문장 ' + r.문장수 + ' | ' + a.제목.slice(0, 40));
}
fs.writeFileSync('docs/자국/중부매일-운세-자체기사-판정' + (고친것쓰기 ? '-고친뒤' : '') + '.json', JSON.stringify(결과, null, 1), 'utf8');
const 높 = 결과.filter((r) => r.판정 !== '자체기사').length; const 노 = 결과.filter((r) => r.판정 === '자체기사' && !r.목표충족).length;
console.log('■ ' + 결과.length + '건 · 유사도 높은 기사(90%/60%) ' + 높 + ' · 자체기사이나 여유 목표(80%/50%) 미달 ' + 노 + ' · 목표 충족 ' + (결과.length - 높 - 노));
