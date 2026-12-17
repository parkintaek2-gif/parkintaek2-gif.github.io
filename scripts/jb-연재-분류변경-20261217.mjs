#!/usr/bin/env node
/**
 * jb-연재-분류변경-20261217.mjs — 사장님 2026-12-17 「학술/문화재로 분류 바꿔」 · 「(3편) 심층보도로 내려면 분류를 바꿔야 합니다 >>> 바꿔」
 * 네 건만 바꾼다. 같은 연재의 다른 회차와 같은 분류로 맞춘다.
 * ⛔ 제목·기자·본문·노출시간·승인은 그대로 둔다. 웹출판·삭제는 누르지 않는다. 저장 뒤 다시 열어 확인한다.
 *   node scripts/jb-연재-분류변경-20261217.mjs [번호…]
 */
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 서식주소, 상태글, 골라넣기글, 승인고르기글, 저장누르기글 } from './중부매일-기자와분류-바꾼다.mjs';

const 할일 = {
  1511308: { 전1: 'S1N7', 일차: 'S1N4', 이차: 'S2N27', 참조: ['S1N7', 'S2N148'], 제목: '전황이 곡황보다' },
  1513305: { 전1: 'S1N31', 일차: 'S1N10', 이차글: '스포츠', 제목: '제천 배구전용체육관' },
  1510621: { 전1: 'S1N31', 일차: 'S1N3', 제목: '충북 특사경 下' },
  1516358: { 전1: 'S1N31', 일차: 'S1N3', 제목: '단양국유림관리소' },
};
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 참조글 = `(() => JSON.stringify([...document.querySelectorAll('#refer-section-list-div .refer-section-div')].map((d) => [...d.querySelectorAll('select')].map((s) => s.value).filter(Boolean).join('/')).filter(Boolean)))()`;
const 본문글 = `(() => { const e = document.querySelector('[name=content]') || document.querySelector('textarea[id*=content]'); return e ? String(e.value.length) : '없음'; })()`;
const 읽는다 = async (c) => ({ ...JSON.parse(String(await 재기(c, 상태글, 25000))), 참조: JSON.parse(String(await 재기(c, 참조글, 25000))), 본문: String(await 재기(c, 본문글, 25000)) });
const 짧게 = (x) => `${x.섹션1글}>${x.섹션2글} 참조${JSON.stringify(x.참조)} ${x.노출날} ${x.노출시각} ${x.승인 ? '승인' : '미승인'} ${x.기자명} 본문${x.본문}`;
const 고른다 = (c, 칸, 값) => 재기(c, 골라넣기글(칸, 값), 25000).then(String);
const 일지 = [];
const 번호들 = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(할일);
let 멈춤 = false;
for (const 번호 of 번호들) {
  const w = 할일[번호]; if (!w || 멈춤) continue;
  await 새탭에서(서식주소(번호), async (c) => {
    const 안됨 = (말) => { console.log('🔴 ' + 번호 + ' ' + 말); 일지.push({ 번호, 된것: false, 말 }); 멈춤 = true; };
    c.듣기('Page.javascriptDialogOpening', (e) => { console.log('   알림: ' + ((e && (e.message || (e.params || {}).message)) || JSON.stringify(e || '')).slice(0, 200)); c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await 자리잡기(c, { 최대: 45000 }); await 쉰다(5000);
    const 전 = await 읽는다(c); console.log('■ ' + 번호 + ' ' + 전.제목 + '\n   전 ' + 짧게(전));
    if (!전.제목.includes(w.제목) || 전.섹션1 !== w.전1 || !전.승인 || !전.노출날) return 안됨('예상한 상태가 아니다 — 손대지 않았다');
    if (w.참조) {
      await 재기(c, `document.querySelector('#refer-section-add-button').click()`, 25000); await 쉰다(1500);
      const id = String(await 재기(c, `(() => { const s = [...document.querySelectorAll('#refer-section-list-div select.refer_section_code')].pop(); return s ? s.id.replace('refer_section_code_', '') : ''; })()`, 25000));
      if (!id) return 안됨('참조 줄이 없다');
      if (await 고른다(c, '#refer_section_code_' + id, w.참조[0]) !== '골랐다') return 안됨('참조 1차'); await 쉰다(2200);
      if (await 고른다(c, '#refer_sub_section_code_' + id, w.참조[1]) !== '골랐다') return 안됨('참조 2차'); await 쉰다(1500);
    }
    if (await 고른다(c, '#sectionCode', w.일차) !== '골랐다') return 안됨('1차 분류'); await 쉰다(2500);
    let 이차 = w.이차;
    if (w.이차글) 이차 = String(await 재기(c, `(() => { const o = [...document.querySelector('#subSectionCode').options].find((x) => x.text.trim() === '${w.이차글}'); return o ? o.value : ''; })()`, 25000));
    if (w.이차글 && !이차) return 안됨('2차 분류 목록에 없다');
    if (이차) { if (await 고른다(c, '#subSectionCode', 이차) !== '골랐다') return 안됨('2차 분류'); await 쉰다(1500); }
    const 중 = await 읽는다(c);
    if (중.섹션1 !== w.일차 || (중.섹션2 || '') !== (이차 || '') || 중.본문 !== 전.본문) return 안됨('저장 전 상태가 다르다 — ' + 짧게(중));
    await 재기(c, 승인고르기글, 25000);
    /* 누르는 명령 안에서 바로 누르면 화면 이동과 겹쳐 응답이 끊긴다(2026-12-17) — 0.3초 뒤에 눌리게 한다 */
    await 재기(c, `setTimeout(() => { ${저장누르기글}; }, 300); 1`, 25000);
    await 쉰다(10000);
    console.log('   저장 뒤 주소 ' + String(await 재기(c, 'location.href', 20000).catch((e) => e.message)));
    /* 같은 탭의 이동이 막힐 수 있어 새 탭에서 다시 읽는다 */
    const 뒤 = await 새탭에서(서식주소(번호), async (c2) => { await 자리잡기(c2, { 최대: 45000 }); await 쉰다(5000); return 읽는다(c2); }); console.log('   뒤 ' + 짧게(뒤));
    const 탈 = [뒤.섹션1 !== w.일차 && '1차', (뒤.섹션2 || '') !== (이차 || '') && '2차', w.참조 && !뒤.참조.some((x) => x.startsWith(w.참조.join('/'))) && '참조', 뒤.제목 !== 전.제목 && '제목', 뒤.기자명 !== 전.기자명 && '기자', 뒤.노출날 !== 전.노출날 && '노출날', 뒤.노출시각 !== 전.노출시각 && '노출시각', !뒤.승인 && '승인', Math.abs(뒤.본문 - 전.본문) > 50 && '본문'].filter(Boolean);
    if (탈.length) return 안됨('되읽기가 다르다 — ' + 탈.join(','));
    console.log('   ✅ 바뀌었다'); 일지.push({ 번호, 된것: true, 전: 짧게(전), 뒤: 짧게(뒤), 때: new Date().toLocaleString('sv') });
  });
  await 쉰다(6000);
}
fs.writeFileSync('docs/자국/중부매일-연재-분류변경-일지-20261217.json', JSON.stringify(일지, null, 1));
process.exit(멈춤 ? 1 : 0);
