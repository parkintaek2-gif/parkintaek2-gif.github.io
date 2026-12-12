#!/usr/bin/env node
/**
 * 중부매일-보도자료85-잰다.mjs — 고친 보도자료 원고를 «같은 선행 보도»와 다시 견준다. 읽기만 한다.
 * 기준(사장님 2026-12-11): 85% 이상 문장 비중이 50% 미만이어야 한다. 여유를 두어 30% 이하를 맞춘 것으로 본다.
 *
 *   node scripts/중부매일-보도자료85-잰다.mjs 1499426 1499581
 *   node scripts/중부매일-보도자료85-잰다.mjs --전체
 */
import fs from 'node:fs';
import { 재기 } from './중부매일-전면데스킹-네이버유사도-잰다.mjs';

const 곳 = 'docs/자국/중부매일-전면데스킹-20261208/';
let 번호들 = process.argv.slice(2).filter((a) => /^\d{6,8}$/.test(a));
if (process.argv.includes('--전체')) 번호들 = fs.readdirSync(곳 + '보도자료85').filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''));
let 됨 = 0; let 안됨 = 0;
for (const n of 번호들) {
  const 고친 = JSON.parse(fs.readFileSync(곳 + '보도자료85/' + n + '.json', 'utf8'));
  if (고친.버림) { console.log(n + ' ⏸ 버림 — ' + (고친.이유 || '')); continue; }
  /* 2026-12-12 사장님 「비교 대상 기사=모든 선행기사?」 — 남겨 둔 선행 기사 «전부»와 견줘 가장 많이 겹치는 것으로 판정한다 */
  const 모두파일 = 곳 + '보도자료85-선행/' + n + '.all.json';
  const 선행들 = fs.existsSync(모두파일) ? JSON.parse(fs.readFileSync(모두파일, 'utf8')) : [fs.readFileSync(곳 + '보도자료85-선행/' + n + '.txt', 'utf8')];
  const r = 선행들.map((선행) => 재기(고친.문단.join('\n'), 선행)).reduce((a, b) => (b.비중85 > a.비중85 ? b : a));
  r.몇건 = 선행들.length;
  const 좋다 = r.비중85 <= 30;
  if (좋다) 됨 += 1; else 안됨 += 1;
  console.log(n + ' ' + (좋다 ? '🟢' : '🔴') + ' 85% 이상 문장 ' + r.n85 + '/' + r.문장수 + '(' + r.비중85 + '%) · 80% 이상 ' + r.비중80 + '%' + ' · 선행 ' + r.몇건 + '건과 대조');
}
console.log('맞춘 것 ' + 됨 + ' · 더 고칠 것 ' + 안됨);
