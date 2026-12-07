#!/usr/bin/env node
/**
 * jb-1511296-분류-20261206.mjs — 사장님 2026-12-06 「다른 9건과 같은 분류로 바꿔」
 * 1511296(김성식 · 달천 22. 목도강 구간): 기획·특집 → 주 분류 문화 > 학술·문화재 + 참조 기획·특집 > 달천, 50주간의 생태기록(S1N29/S2N200).
 * ⛔ 제목·기자·본문·사진·노출시간·승인 그대로. 웹출판·삭제 없음.
 */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 서식주소, 상태글, 골라넣기글, 승인고르기글, 저장누르기글 } from './중부매일-기자와분류-바꾼다.mjs';

const 번호 = '1511296';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 참조읽는글 = `(() => JSON.stringify([...document.querySelectorAll('#refer-section-list-div .refer-section-div')].map((d) => [...d.querySelectorAll('select')].map((s) => s.value).join('/'))))()`;
const 읽는다 = async (c) => ({ 상태: JSON.parse(String(await 재기(c, 상태글, 25000))), 참조: JSON.parse(String(await 재기(c, 참조읽는글, 25000))) });

await 새탭에서(서식주소(번호), async (c) => {
  c.듣기('Page.javascriptDialogOpening', () => { c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(5000);
  const 전 = await 읽는다(c);
  console.log('전 — ' + JSON.stringify({ s1: 전.상태.섹션1, s2: 전.상태.섹션2, 참조: 전.참조, 날: 전.상태.노출날 + ' ' + 전.상태.노출시각, 승인: 전.상태.승인, 기자: 전.상태.기자명 }));
  if (!/김성식/.test(전.상태.기자명) || 전.상태.섹션1 !== 'S1N29' || 전.참조.length) { console.log('🔴 예상한 상태가 아니다 — 손대지 않는다'); return; }
  /* 참조 줄 */
  await 재기(c, `document.querySelector('#refer-section-add-button').click()`, 25000); await 쉰다(1500);
  const id = String(await 재기(c, `(() => { const s = [...document.querySelectorAll('#refer-section-list-div select.refer_section_code')].pop(); return s ? s.id.replace('refer_section_code_', '') : ''; })()`, 25000));
  if (!id) { console.log('🔴 참조 줄 없음 — 저장 안 함'); return; }
  let r = String(await 재기(c, 골라넣기글('#refer_section_code_' + id, 'S1N29'), 25000)); await 쉰다(2200);
  if (r !== '골랐다') { console.log('🔴 참조 1차 — ' + r); return; }
  r = String(await 재기(c, 골라넣기글('#refer_sub_section_code_' + id, 'S2N200'), 25000)); await 쉰다(1500);
  if (r !== '골랐다') { console.log('🔴 참조 2차 — ' + r); return; }
  /* 주 분류 */
  r = String(await 재기(c, 골라넣기글('#sectionCode', 'S1N4'), 25000)); await 쉰다(2200);
  if (r !== '골랐다') { console.log('🔴 1차 문화 — ' + r); return; }
  r = String(await 재기(c, 골라넣기글('#subSectionCode', 'S2N27'), 25000)); await 쉰다(1500);
  if (r !== '골랐다') { console.log('🔴 2차 학술·문화재 — ' + r); return; }
  const 중간 = await 읽는다(c);
  if (중간.상태.섹션1 !== 'S1N4' || 중간.상태.섹션2 !== 'S2N27' || 중간.상태.연재 || JSON.stringify(중간.참조) !== JSON.stringify(['S1N29/S2N200/'])) { console.log('🔴 저장 전 상태 다름 — ' + JSON.stringify(중간.참조)); return; }
  if (전.상태.승인) await 재기(c, 승인고르기글, 25000);
  const 저장 = String(await 재기(c, 저장누르기글, 25000));
  if (저장 !== '눌렀다') { console.log('🔴 저장 — ' + 저장); return; }
  await 쉰다(6000);
  await c.보내기('Page.navigate', { url: 서식주소(번호) }); await 자리잡기(c, { 최대: 45000 }); await 쉰다(5000);
  const 뒤 = await 읽는다(c);
  const 됨 = 뒤.상태.섹션1 === 'S1N4' && 뒤.상태.섹션2 === 'S2N27' && JSON.stringify(뒤.참조) === JSON.stringify(['S1N29/S2N200/']) && 뒤.상태.승인 === 전.상태.승인 && 뒤.상태.노출날 === 전.상태.노출날 && 뒤.상태.제목 === 전.상태.제목;
  console.log((됨 ? '✅ ' : '🔴 ') + '뒤 — ' + JSON.stringify({ s1: 뒤.상태.섹션1글, s2: 뒤.상태.섹션2글, 참조: 뒤.참조, 날: 뒤.상태.노출날 + ' ' + 뒤.상태.노출시각, 승인: 뒤.상태.승인 }));
}, { 뿌리: 'http://[::1]:9222' });
