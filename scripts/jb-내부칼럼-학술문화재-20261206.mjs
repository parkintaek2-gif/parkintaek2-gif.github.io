#!/usr/bin/env node
/**
 * jb-내부칼럼-학술문화재-20261206.mjs
 *
 * 사장님 2026-12-06 — 「내부칼럼으로 분류된 김성식, 조혁연 기자 제1 기사분류-학술/문화재, 내부칼럼은 참조섹션으로 분류해」
 *
 * 한 건마다 —
 *   ① 수정 화면을 열어 분류·참조섹션·승인·노출시간·제목·기자를 읽는다. 주 분류가 오피니언 > 내부칼럼이 아니면 건너뛴다.
 *   ② 지금 주 분류(오피니언 > 내부칼럼 > 연재)를 그대로 둔 채 「참조섹션추가」를 눌러 참조 줄로 옮긴다
 *   ③ 주 분류를 문화(S1N4) > 학술·문화재(S2N27), 연재 없음으로 고른다
 *   ④ 승인이던 기사만 승인을 다시 고르고 저장한다 — 미승인 기사는 고치지 않고 건너뛴다
 *   ⑤ 다시 열어 읽는다: 주 분류 문화 > 학술·문화재 · 참조에 오피니언 > 내부칼럼 · 승인·노출시간·제목·기자 그대로
 * 한 건이라도 어긋나면 거기서 멈춘다. ⛔ 웹출판·삭제는 누르지 않는다. 요청 사이 쉰다(2026-12-05 접속 차단 교훈).
 *
 *   node scripts/jb-내부칼럼-학술문화재-20261206.mjs --대상 <json> --몇건 1
 */
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 서식주소, 상태글, 골라넣기글, 승인고르기글, 저장누르기글 } from './중부매일-기자와분류-바꾼다.mjs';

const 인자값 = (이름, 기본) => { const i = process.argv.indexOf(이름); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : 기본; };
const 대상곳 = 인자값('--대상', 'docs/자국/중부매일-내부칼럼-대상-20261206.json');
const 일지곳 = 인자값('--일지', 'docs/자국/중부매일-내부칼럼-학술문화재-일지-20261206.json');
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));

const 참조읽는글 = `(() => JSON.stringify([...document.querySelectorAll('#refer-section-list-div .refer-section-div')].map((d) => {
  const g = (c) => { const e = d.querySelector('select.' + c) || d.querySelector('[name*="' + c + '"]'); return e ? { 값: e.value, 글: e.value && e.selectedOptions && e.selectedOptions[0] ? e.selectedOptions[0].textContent.trim() : '' } : { 값: '', 글: '' }; };
  return { 일차: g('refer_section_code'), 이차: g('refer_sub_section_code'), 연재: g('refer_serial_code') };
})))()`;
const 참조추가글 = `(() => { const b = document.querySelector('#refer-section-add-button'); if (!b) return '단추없음'; b.click(); return '눌렀다'; })()`;

async function 읽는다(붙음) {
  let 상태 = null; let 참조 = null;
  try { 상태 = JSON.parse(String(await 재기(붙음, 상태글, 25000))); } catch { 상태 = null; }
  try { 참조 = JSON.parse(String(await 재기(붙음, 참조읽는글, 25000))); } catch { 참조 = null; }
  return { 상태, 참조 };
}
const 내부칼럼참조인가 = (r) => r.일차.값 === 'S1N7' && r.이차.값 === 'S2N148';

export async function 한건고친다(번호) {
  return 새탭에서(서식주소(번호), async (붙음) => {
    붙음.듣기('Page.javascriptDialogOpening', () => { 붙음.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await 자리잡기(붙음, { 최대: 45000 }); await 쉰다(2500);
    let 전 = await 읽는다(붙음);
    for (let 다시 = 0; 다시 < 2 && 전.상태 && (!전.상태.섹션1 || !전.상태.노출날 || !전.상태.제목); 다시 += 1) { await 쉰다(6000); 전 = await 읽는다(붙음); }
    if (!전.상태 || !전.참조) return { 된것: false, 말: '기사를 못 읽었다' };
    if (!전.상태.섹션1 || !전.상태.노출날 || !전.상태.제목) return { 된것: false, 전, 말: '수정 화면이 덜 떴다 — 아무것도 하지 않았다' };
    if (!/조혁연|김성식/.test(전.상태.기자명)) return { 된것: true, 건너뜀: true, 전, 말: '두 기자 기사가 아니라 건너뛴다' };
    /* 🔴 사장님 2026-12-06 「이전 껄 바꾸면 절대 안됨」 — 입사일(김성식 9/1 · 조혁연 9/3) 전 기사는 열기만 하고 멈춘다 */
    const 입사일 = /김성식/.test(전.상태.기자명) ? '2026-09-01' : '2026-09-03';
    if (!(전.상태.노출날 >= 입사일)) return { 된것: false, 전, 말: '입사일(' + 입사일 + ') 전 기사다 — 손대지 않고 멈춘다' };
    if (전.상태.섹션1 === 'S1N4' && 전.상태.섹션2 === 'S2N27' && 전.참조.some(내부칼럼참조인가)) return { 된것: true, 건너뜀: true, 전, 말: '이미 고쳤다' };
    if (!(전.상태.섹션1 === 'S1N7' && 전.상태.섹션2 === 'S2N148')) return { 된것: true, 건너뜀: true, 전, 말: '주 분류가 내부칼럼이 아니라 건너뛴다' };
    if (!전.상태.승인) return { 된것: true, 건너뜀: true, 전, 말: '미승인 기사라 고치지 않았다' };

    /* ② 지금 주 분류를 참조 줄로 */
    /* 「참조섹션추가」는 빈 줄(refer_section_code_imsi_N)을 하나 더할 뿐이다 — 그 줄의 고르개를 차례로 고른다 */
    if (!전.참조.some(내부칼럼참조인가)) {
      const r0 = String(await 재기(붙음, 참조추가글, 25000));
      if (r0 !== '눌렀다') return { 된것: false, 전, 말: '참조섹션추가 단추 — ' + r0 };
      await 쉰다(1500);
      const 줄id = String(await 재기(붙음, `(() => { const s = [...document.querySelectorAll('#refer-section-list-div select.refer_section_code')].pop(); return s ? s.id.replace('refer_section_code_', '') : ''; })()`, 25000));
      if (!줄id) return { 된것: false, 전, 말: '새 참조 줄을 못 찾았다 — 저장하지 않았다' };
      let r1 = String(await 재기(붙음, 골라넣기글('#refer_section_code_' + 줄id, 'S1N7'), 25000));
      if (r1 !== '골랐다') return { 된것: false, 전, 말: '참조 1차 오피니언 — ' + r1 };
      await 쉰다(2200);
      r1 = String(await 재기(붙음, 골라넣기글('#refer_sub_section_code_' + 줄id, 'S2N148'), 25000));
      if (r1 !== '골랐다') return { 된것: false, 전, 말: '참조 2차 내부칼럼 — ' + r1 };
      await 쉰다(2000);
      /* 연재는 참조 줄 목록에 있을 때만 옮긴다. 「역사 그리고 말글」(SRN568)은 참조 내부칼럼의 연재 목록에 없다 —
         그때는 복명복창한 대로 「오피니언 > 내부칼럼」까지만 넣는다(2026-12-06) */
      if (전.상태.연재) {
        const 있나 = String(await 재기(붙음, `[...document.querySelector('#refer_serial_code_${줄id}').options].some((o) => o.value === '${전.상태.연재}') ? 'Y' : 'N'`, 25000));
        if (있나 === 'Y') {
          r1 = String(await 재기(붙음, 골라넣기글('#refer_serial_code_' + 줄id, 전.상태.연재), 25000));
          if (r1 !== '골랐다') return { 된것: false, 전, 말: '참조 연재 ' + 전.상태.연재글 + ' — ' + r1 };
          await 쉰다(800);
        }
      }
    }
    const 둘 = await 읽는다(붙음);
    const 새줄 = (둘.참조 || []).find(내부칼럼참조인가);
    if (!새줄) return { 된것: false, 전, 중간: 둘, 말: '참조 줄에 오피니언 > 내부칼럼이 안 들어갔다 — 저장하지 않았다' };
    if (전.상태.연재 && 새줄.연재.값 && 새줄.연재.값 !== 전.상태.연재) return { 된것: false, 전, 중간: 둘, 말: '참조 줄의 연재가 원래 연재와 다르다 — 저장하지 않았다' };

    /* ③ 주 분류를 문화 > 학술·문화재 */
    let r = String(await 재기(붙음, 골라넣기글('#sectionCode', 'S1N4'), 25000));
    if (r !== '골랐다') return { 된것: false, 전, 말: '1차 문화를 못 골랐다 — ' + r };
    await 쉰다(2200);
    r = String(await 재기(붙음, 골라넣기글('#subSectionCode', 'S2N27'), 25000));
    if (r !== '골랐다') return { 된것: false, 전, 말: '2차 학술·문화재를 못 골랐다 — ' + r };
    await 쉰다(1500);
    const 중간 = await 읽는다(붙음);
    if (!중간.상태 || 중간.상태.섹션1 !== 'S1N4' || 중간.상태.섹션2 !== 'S2N27' || 중간.상태.연재 || !(중간.참조 || []).some(내부칼럼참조인가)) {
      return { 된것: false, 전, 중간, 말: '저장 전 화면이 바라는 상태가 아니다 — 저장하지 않았다' };
    }
    await 재기(붙음, 승인고르기글, 25000);
    const 저장 = String(await 재기(붙음, 저장누르기글, 25000));
    if (저장 !== '눌렀다') return { 된것: false, 전, 말: '저장을 못 눌렀다 — ' + 저장 };
    await 쉰다(6000); await 자리잡기(붙음, { 최대: 30000 });

    let 뒤 = { 상태: null, 참조: null };
    for (let 다시 = 0; 다시 < 3; 다시 += 1) {
      try { await 붙음.보내기('Page.navigate', { url: 서식주소(번호) }); await 자리잡기(붙음, { 최대: 45000 }); await 쉰다(2500 + 다시 * 4000); 뒤 = await 읽는다(붙음); } catch { 뒤 = { 상태: null, 참조: null }; }
      if (뒤.상태 && 뒤.참조 && 뒤.상태.섹션1 && 뒤.상태.노출날) break;
    }
    if (!뒤.상태 || !뒤.참조 || !뒤.상태.섹션1) return { 된것: false, 전, 말: '저장은 눌렀으나 되읽기를 못 했다' };
    const 탈 = [];
    if (뒤.상태.섹션1 !== 'S1N4' || 뒤.상태.섹션2 !== 'S2N27') 탈.push('주 분류=' + 뒤.상태.섹션1글 + '>' + 뒤.상태.섹션2글);
    if (!뒤.참조.some(내부칼럼참조인가)) 탈.push('참조에 내부칼럼 없음');
    if (뒤.상태.노출날 !== 전.상태.노출날) 탈.push('노출 날짜가 바뀌었다');
    if (!뒤.상태.승인) 탈.push('미승인으로 떨어졌다');
    if (뒤.상태.제목 !== 전.상태.제목) 탈.push('제목이 바뀌었다');
    if (뒤.상태.기자id !== 전.상태.기자id || 뒤.상태.기자명 !== 전.상태.기자명) 탈.push('기자가 바뀌었다');
    const 시각 = 뒤.상태.노출시각 !== 전.상태.노출시각 ? ' (노출시각 ' + 전.상태.노출시각 + '→' + 뒤.상태.노출시각 + ')' : '';
    return { 된것: 탈.length === 0, 전, 뒤, 말: 탈.length ? 탈.join(' · ') : '학술·문화재 + 참조 내부칼럼으로 고쳤다' + 시각 };
  });
}

const 분류글 = (x) => !x || !x.상태 ? '' : [x.상태.섹션1글, x.상태.섹션2 ? x.상태.섹션2글 : '', x.상태.연재 ? x.상태.연재글 : ''].filter(Boolean).join(' > ')
  + ((x.참조 || []).length ? ' + 참조[' + x.참조.map((r) => [r.일차.글, r.이차.글, r.연재.글].filter(Boolean).join(' > ')).join(' / ') + ']' : '');

if ((process.argv[1] || '').includes('jb-내부칼럼-학술문화재')) {
  const 대상 = JSON.parse(fs.readFileSync(대상곳, 'utf8'));
  const 일지 = fs.existsSync(일지곳) ? JSON.parse(fs.readFileSync(일지곳, 'utf8')) : [];
  const 끝난 = new Set(일지.filter((x) => x.된것).map((x) => x.번호));
  const 할것 = 대상.filter((o) => !끝난.has(o.번호));
  const 자리 = process.argv.indexOf('--몇건');
  const 몇건 = 자리 > 0 ? Number(process.argv[자리 + 1]) : 할것.length;
  console.log('대상 ' + 대상.length + '건 · 끝난 것 ' + 끝난.size + '건 · 이번 ' + Math.min(몇건, 할것.length) + '건');
  for (const o of 할것.slice(0, 몇건)) {
    let r;
    try { r = await 한건고친다(o.번호); } catch (e) { r = { 된것: false, 말: '오류 ' + String(e.message).slice(0, 80) }; }
    일지.push({ 번호: o.번호, 제목: o.제목, 기자: o.기자, 때: new Date().toLocaleString('sv'), 된것: !!r.된것, 건너뜀: !!r.건너뜀, 말: r.말, 전분류: 분류글(r.전), 뒤분류: 분류글(r.뒤), 중간분류: 분류글(r.중간) });
    fs.writeFileSync(일지곳, JSON.stringify(일지, null, 1));
    console.log((r.된것 ? (r.건너뜀 ? '⬜ ' : '✅ ') : '🔴 ') + o.번호 + ' | ' + 분류글(r.전) + ' → ' + (r.건너뜀 ? '(그대로)' : 분류글(r.뒤) || 분류글(r.중간)) + ' | ' + r.말);
    if (!r.된것) { console.log('🔴 어긋났다 — 여기서 멈춘다'); process.exit(1); }
    await 쉰다(8000);
  }
  console.log('끝 — 일지 ' + 일지곳);
}
