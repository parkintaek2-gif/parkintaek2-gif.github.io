#!/usr/bin/env node
/**
 * jb-내부칼럼-되돌린다-20261206.mjs — 범위 밖인데 잘못 바꾼 기사를 원래 분류(오피니언 > 내부칼럼, 참조섹션 없음)로 되돌린다.
 * 사장님 2026-12-06 「올해 9월1일/9월3일~오늘 이 범위에서 찾아 … 이전 껄 바꾸면 절대 안됨」
 * 1427757(2024년 기사)을 범위 확인 없이 바꿨다. 그것만 되돌린다.
 *
 *   node scripts/jb-내부칼럼-되돌린다-20261206.mjs --읽기만 1427757 <번호…>
 *   node scripts/jb-내부칼럼-되돌린다-20261206.mjs 1427757
 */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 서식주소, 상태글, 골라넣기글, 승인고르기글, 저장누르기글 } from './중부매일-기자와분류-바꾼다.mjs';

const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 읽기만 = process.argv.includes('--읽기만');
const 번호들 = process.argv.slice(2).filter((x) => /^\d+$/.test(x));
const 참조읽는글 = `(() => JSON.stringify([...document.querySelectorAll('#refer-section-list-div .refer-section-div')].map((d) => {
  const g = (c) => { const e = d.querySelector('select.' + c); return e ? (e.value && e.selectedOptions[0] ? e.selectedOptions[0].textContent.trim() : '') : ''; };
  return [g('refer_section_code'), g('refer_sub_section_code'), g('refer_serial_code')].filter(Boolean).join(' > ');
})))()`;
/* 내가 넣은 「오피니언 > 내부칼럼」 참조 줄만 지운다 — 원래 있던 참조(예: 1427976 의 문화 > 학술·문화재)는 남긴다.
   되돌린 뒤 주 분류가 학술·문화재가 아니므로, 같은 학술·문화재 참조가 두 줄이면 하나만 남긴다. 남은 내부칼럼 줄 수를 돌려준다. */
const 참조지우는글 = `(() => {
  const 줄 = () => [...document.querySelectorAll('#refer-section-list-div .refer-section-div')];
  for (const d of 줄()) { const s = d.querySelector('select.refer_sub_section_code'); if (s && s.value === 'S2N148') d.querySelector('.refer-section-del-button').click(); }
  const 본 = new Set();
  for (const d of 줄()) { const k = [...d.querySelectorAll('select')].map((s) => s.value).join('/'); if (본.has(k)) d.querySelector('.refer-section-del-button').click(); else 본.add(k); }
  return 줄().filter((d) => { const s = d.querySelector('select.refer_sub_section_code'); return s && s.value === 'S2N148'; }).length;
})()`;
const 읽는다 = async (c) => ({ 상태: JSON.parse(String(await 재기(c, 상태글, 25000))), 참조: JSON.parse(String(await 재기(c, 참조읽는글, 25000))) });
const 글 = (x) => [x.상태.섹션1글, x.상태.섹션2글, x.상태.연재글].filter((v) => v && !/^(1차섹션|2차섹션|연재)$/.test(v)).join(' > ') + (x.참조.length ? ' + 참조[' + x.참조.join(' / ') + ']' : '') + ' · ' + x.상태.노출날 + ' ' + x.상태.노출시각 + ' · ' + (x.상태.승인 ? '승인' : '미승인') + ' · ' + x.상태.기자명;

for (const 번호 of 번호들) {
  await 새탭에서(서식주소(번호), async (c) => {
    c.듣기('Page.javascriptDialogOpening', () => { c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
    const 전 = await 읽는다(c);
    console.log('■ ' + 번호 + ' 지금 — ' + 글(전) + ' · ' + 전.상태.제목);
    if (읽기만) return;
    if (전.상태.섹션1 !== 'S1N4' || 전.상태.섹션2 !== 'S2N27') { console.log('   ⬜ 학술·문화재가 아니다 — 손대지 않는다'); return; }
    const 남은 = Number(await 재기(c, 참조지우는글, 25000));
    if (남은 !== 0) { console.log('   🔴 참조 줄이 남았다 — 저장하지 않았다'); return; }
    let r = String(await 재기(c, 골라넣기글('#sectionCode', 'S1N7'), 25000)); await 쉰다(2200);
    if (r !== '골랐다') { console.log('   🔴 1차 오피니언 — ' + r); return; }
    r = String(await 재기(c, 골라넣기글('#subSectionCode', 'S2N148'), 25000)); await 쉰다(1500);
    if (r !== '골랐다') { console.log('   🔴 2차 내부칼럼 — ' + r); return; }
    const 중간 = await 읽는다(c);
    if (중간.상태.섹션1 !== 'S1N7' || 중간.상태.섹션2 !== 'S2N148' || 중간.상태.연재 || 중간.참조.some((x) => /내부칼럼/.test(x))) { console.log('   🔴 저장 전 상태가 다르다 — ' + 글(중간)); return; }
    if (전.상태.승인) await 재기(c, 승인고르기글, 25000);
    const 저장 = String(await 재기(c, 저장누르기글, 25000));
    if (저장 !== '눌렀다') { console.log('   🔴 저장 — ' + 저장); return; }
    await 쉰다(6000);
    await c.보내기('Page.navigate', { url: 서식주소(번호) }); await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
    const 뒤 = await 읽는다(c);
    const 됨 = 뒤.상태.섹션1 === 'S1N7' && 뒤.상태.섹션2 === 'S2N148' && !뒤.참조.some((x) => /내부칼럼/.test(x)) && 뒤.상태.승인 === 전.상태.승인 && 뒤.상태.노출날 === 전.상태.노출날;
    console.log('   ' + (됨 ? '✅ 되돌렸다' : '🔴 되읽기가 다르다') + ' — ' + 글(뒤));
  }, { 뿌리: 'http://[::1]:9222' });
  await 쉰다(5000);
}
