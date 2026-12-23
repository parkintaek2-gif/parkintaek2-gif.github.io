#!/usr/bin/env node
/**
 * 사장님이 지우라고 지시하신 «미승인» 기사 한 건을 지운다. 번호와 제목 일부를 함께 받아, 둘이 맞고 미승인일 때만 지운다.
 *   node scripts/중부매일-지시받은-미승인기사-지운다.mjs 1518801 "모마 26점" [--정말지운다]
 */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 목록화면, 체크켜기글, 삭제누르기글, 남았나글, 속보기 } from './중부매일-빈기사-지운다.mjs';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 번호 = process.argv[2]; const 조각 = process.argv[3] || ''; const 정말 = process.argv.includes('--정말지운다');
if (!/^[0-9]{6,9}$/.test(번호 || '') || 조각.length < 4) { console.error('번호와 제목 일부를 준다'); process.exit(1); }
const 속 = await 속보기(번호); console.log('속', JSON.stringify(속).slice(0, 300));
const 끝 = await 새탭에서(목록화면, async (붙음) => {
  붙음.듣기?.('Page.javascriptDialogOpening', () => { 붙음.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
  await 붙음.보내기('Page.enable').catch(() => {});
  await 자리잡기(붙음, { 최대: 45000 }); await 쉰다(3000);
  const 줄 = String(await 재기(붙음, `(() => { const c = [...document.querySelectorAll('input[type=checkbox]')].find((x) => x.value === '${번호}'); const tr = c && c.closest('tr, li, div'); return tr ? tr.innerText.replace(/\\s+/g, ' ').slice(0, 300) : ''; })()`, 20000));
  console.log('목록 줄', 줄);
  if (!줄.includes(조각)) { console.error('제목이 다르다. 멈춘다'); return 1; }
  if (/승인완료|웹출판/.test(줄) && !/미승인/.test(줄)) { console.error('미승인이 아닌 것 같다. 멈춘다'); return 1; }
  if (!정말) { console.log('보기만 했다'); return 0; }
  const 켬 = JSON.parse(String(await 재기(붙음, 체크켜기글([번호]), 25000)));
  if (켬.못찾음.length || 켬.켜진것.join(',') !== 번호) { console.error('체크가 다르다', JSON.stringify(켬)); return 1; }
  console.log('선택삭제', String(await 재기(붙음, 삭제누르기글, 25000)));
  await 쉰다(8000);
  await 붙음.보내기('Page.navigate', { url: 목록화면 }); await 자리잡기(붙음, { 최대: 45000 }); await 쉰다(3000);
  const 남은 = JSON.parse(String(await 재기(붙음, 남았나글([번호]), 25000)));
  console.log(남은.length ? '아직 남았다' : '지워졌다'); return 남은.length ? 1 : 0;
});
process.exit(끝 || 0);
