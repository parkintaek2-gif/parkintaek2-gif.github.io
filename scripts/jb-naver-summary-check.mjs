#!/usr/bin/env node
/**
 * 중부매일-네이버요약-바뀌었나.mjs — 승인 기사를 고쳐 «저장»한 뒤 네이버 뉴스 검색 요약이 새 본문으로 바뀌었나 본다. 읽기만 한다.
 * 사장님 2026-12-11 「오늘 22시에 요약이 바뀌었는지 다시 확인해」 (저장만으로 재전송되는지 확인)
 *   node scripts/중부매일-네이버요약-바뀌었나.mjs
 */
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 대상 = [
  { 번호: '1497438', 검색: '아산 음봉지역대 119안전센터 승격', 옛: '소방청이 충남 아산시에 위치한', 새: '산업단지 5곳이 들어선 아산 음봉면' },
  { 번호: '1496271', 검색: '김지철 충남교육감 학생 꿈 키우는 교육 지평', 옛: '희망찬 병오년, 새해 복 많이', 새: '협력적 주도성' },
];
const 줄 = [];
for (const x of 대상) {
  let 요약 = '';
  await 새탭에서('https://search.naver.com/search.naver?where=news&query=' + encodeURIComponent(x.검색), async (c) => {
    await 자리잡기(c, { 최대: 30000 }); await new Promise((r) => setTimeout(r, 3000));
    const t = String(await 재기(c, 'document.body.innerText', 15000)).split('\n').map((s) => s.trim()).filter(Boolean);
    const i = t.findIndex((s, k) => k > 3 && s === '중부매일');
    요약 = i < 0 ? '' : t.slice(i, i + 8).join(' ');
  });
  const 판정 = !요약 ? '중부매일 결과 없음' : 요약.includes(x.새) ? '🟢 새 본문으로 바뀌었다' : 요약.includes(x.옛) ? '🔴 아직 옛 본문' : '판정 못 함';
  줄.push(new Date().toLocaleString('sv-SE') + '\t' + x.번호 + '\t' + 판정 + '\t' + 요약.slice(0, 200));
  await new Promise((r) => setTimeout(r, 4000));
}
fs.appendFileSync('docs/자국/중부매일-네이버요약-확인.tsv', 줄.join('\n') + '\n');
console.log(줄.join('\n'));
