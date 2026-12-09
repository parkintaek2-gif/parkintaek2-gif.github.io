// 중부매일-스포츠로-참조섹션.mjs — 기사의 대표 분류를 스포츠·연예 > 스포츠로 바꾸고, 필요하면 참조섹션 한 줄을 더한다.
// 사장님 2026-12-09 「분류를 다 스포츠로 바꿔, 참조섹션에 포럼, 토론회로 하고」
// ⛔ 승인 기사만 다룬다. 제목·본문·기자·노출시간은 건드리지 않는다. 저장 뒤 다시 열어 확인한다.
//   node scripts/중부매일-스포츠로-참조섹션.mjs --본다 1498855              (분류와 참조섹션을 읽기만 한다)
//   node scripts/중부매일-스포츠로-참조섹션.mjs --줄본다 1498855            (참조섹션추가를 눌러 줄 구조만 읽는다. 저장하지 않는다)
//   node scripts/중부매일-스포츠로-참조섹션.mjs 1500317 1501415             (스포츠로만 바꾼다)
//   node scripts/중부매일-스포츠로-참조섹션.mjs --참조 S1N29,S2N181 1498855  (스포츠로 바꾸고 참조섹션을 더한다)
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 서식주소, 상태글, 승인고르기글, 저장누르기글, 참조읽는글, 참조진짜 } from './중부매일-기자와분류-바꾼다.mjs';

const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 인자 = process.argv.slice(2);
const 본다 = 인자.includes('--본다'); const 줄본다 = 인자.includes('--줄본다');
const i = 인자.indexOf('--참조'); const 참조 = i >= 0 ? 인자[i + 1].split(',') : null;
const 번호들 = 인자.filter((a) => /^\d{6,8}$/.test(a));
const 기록곳 = 'docs/자국/중부매일-스포츠로-참조섹션-기록-20261209.json';
const 기록 = fs.existsSync(기록곳) ? JSON.parse(fs.readFileSync(기록곳, 'utf8')) : [];
const 고르기 = (고르는곳, 값) => "(() => { const s = document.querySelector(" + JSON.stringify(고르는곳) + "); if (!s) return '칸 없음'; if (![...s.options].some((o) => o.value === " + JSON.stringify(값) + ")) return '값 없음 ' + [...s.options].map((o) => o.value + '=' + o.text.trim()).join(',').slice(0, 300); s.value = " + JSON.stringify(값) + "; s.dispatchEvent(new Event('change', { bubbles: true })); if (window.jQuery) window.jQuery(s).trigger('change'); return '골랐다'; })()";
const 줄구조글 = "(() => { const r = [...document.querySelectorAll('#refer-section-list-div .refer-section-div')].pop(); if (!r) return '줄 없음'; return JSON.stringify([...r.querySelectorAll('select')].map((s) => ({ name: s.name, id: s.id, cls: s.className, 값: s.value, 선택지: [...s.options].slice(0, 40).map((o) => o.value + '=' + o.text.trim()) }))); })()";
const 줄고르기 = (몇째, 값) => "(() => { const r = [...document.querySelectorAll('#refer-section-list-div .refer-section-div')].pop(); if (!r) return '줄 없음'; const s = r.querySelectorAll('select')[" + 몇째 + "]; if (!s) return '칸 없음'; if (![...s.options].some((o) => o.value === " + JSON.stringify(값) + ")) return '값 없음 ' + [...s.options].map((o) => o.value + '=' + o.text.trim()).join(',').slice(0, 400); s.value = " + JSON.stringify(값) + "; s.dispatchEvent(new Event('change', { bubbles: true })); if (window.jQuery) window.jQuery(s).trigger('change'); return '골랐다'; })()";

for (const 번호 of 번호들) {
  if (!본다 && !줄본다 && 기록.some((y) => String(y.번호) === 번호 && y.된것)) { console.log('이미 됨 ' + 번호); continue; }
  const r = await 새탭에서(서식주소(번호), async (c) => {
    c.듣기('Page.javascriptDialogOpening', () => { c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await 자리잡기(c, { 최대: 45000 }); await 쉰다(3500);
    let 전 = null; let 참조전 = null;
    try { 전 = JSON.parse(String(await 재기(c, 상태글, 25000))); 참조전 = JSON.parse(String(await 재기(c, 참조읽는글, 25000))); } catch { 전 = null; }
    if (!전 || !참조전) return { 된것: false, 말: '🔴 기사를 못 읽었다' };
    if (본다) return { 된것: true, 말: 전.섹션1 + '/' + 전.섹션2 + ' ' + 전.섹션1글 + ' > ' + 전.섹션2글 + ' · 참조 ' + (참조진짜(참조전).join(' / ') || '없음') + ' · ' + (전.승인 ? '승인' : '미승인') + ' · ' + 전.제목.slice(0, 30) };
    if (줄본다) {
      await 재기(c, "(() => { const b = document.querySelector('#refer-section-add-button'); if (!b) return '단추 없음'; b.click(); return '눌렀다'; })()", 25000); await 쉰다(1500);
      return { 된것: true, 말: String(await 재기(c, 줄구조글, 25000)).slice(0, 2500) };
    }
    if (!전.승인) return { 된것: false, 전, 말: '⏸ 미승인 기사라 건드리지 않았다' };
    const 한말 = [];
    let a = String(await 재기(c, 고르기('#sectionCode', 'S1N10'), 25000)); if (a !== '골랐다') return { 된것: false, 전, 말: '🔴 1차섹션 — ' + a };
    await 쉰다(3000);
    a = String(await 재기(c, 고르기('#subSectionCode', 'S2N82'), 25000)); if (a !== '골랐다') return { 된것: false, 전, 말: '🔴 2차섹션 — ' + a };
    await 쉰다(2000);
    if (참조) {
      /* 같은 참조섹션이 이미 있으면 더하지 않는다 */
      const 이름 = 참조[2] || '';
      if (!참조진짜(참조전).some((t) => 이름 && t.includes(이름))) {
        a = String(await 재기(c, "(() => { const b = document.querySelector('#refer-section-add-button'); if (!b) return '단추 없음'; b.click(); return '눌렀다'; })()", 25000));
        if (a !== '눌렀다') return { 된것: false, 전, 말: '🔴 참조섹션추가 — ' + a };
        await 쉰다(1500);
        a = String(await 재기(c, 줄고르기(0, 참조[0]), 25000)); if (a !== '골랐다') return { 된것: false, 전, 말: '🔴 참조 1차 — ' + a };
        await 쉰다(3000);
        a = String(await 재기(c, 줄고르기(1, 참조[1]), 25000)); if (a !== '골랐다') return { 된것: false, 전, 말: '🔴 참조 2차 — ' + a };
        await 쉰다(1500);
        한말.push('참조섹션 더함');
      } else 한말.push('참조섹션 이미 있음');
    }
    await 재기(c, 승인고르기글, 25000);
    const 저장 = String(await 재기(c, 저장누르기글, 25000));
    if (저장 !== '눌렀다') return { 된것: false, 전, 말: '🔴 저장을 못 눌렀다 — ' + 저장 };
    await 쉰다(9000); await 자리잡기(c, { 최대: 30000 });
    let 뒤 = null; let 참조뒤 = null;
    for (let k = 0; k < 2 && !뒤; k += 1) {
      try { await c.보내기('Page.navigate', { url: 서식주소(번호) }); await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000); 뒤 = JSON.parse(String(await 재기(c, 상태글, 25000))); 참조뒤 = JSON.parse(String(await 재기(c, 참조읽는글, 25000))); } catch { 뒤 = null; }
    }
    if (!뒤 || !참조뒤) return { 된것: false, 전, 말: '🔴 되읽기를 못 했다 (저장은 눌렀다)' };
    const 어긋남 = [];
    if (뒤.섹션1 !== 'S1N10' || 뒤.섹션2 !== 'S2N82') 어긋남.push('분류=' + 뒤.섹션1글 + ' > ' + 뒤.섹션2글);
    if (참조 && !참조진짜(참조뒤).some((t) => t.includes(참조[2] || ''))) 어긋남.push('참조섹션이 없다(' + (참조진짜(참조뒤).join(' / ') || '없음') + ')');
    for (const k of ['기자명', '기자id', '제목', '노출날', '노출시각']) if (뒤[k] !== 전[k]) 어긋남.push('🔴 ' + k + ' 가 ' + 전[k] + ' → ' + 뒤[k]);
    if (!뒤.승인) 어긋남.push('🔴 미승인으로 떨어졌다');
    return { 된것: 어긋남.length === 0, 전, 뒤, 참조뒤, 말: 어긋남.length ? '🔴 ' + 어긋남.join(' · ') : '됐다 · ' + 뒤.기자명 + ' · ' + 전.섹션1글 + ' > ' + 전.섹션2글 + ' → ' + 뒤.섹션1글 + ' > ' + 뒤.섹션2글 + ' · 참조 ' + (참조진짜(참조뒤).join(' / ') || '없음') + (한말.length ? ' · ' + 한말.join(' · ') : '') };
  }).catch((e) => ({ 된것: false, 말: '🔴 ' + String(e.message).slice(0, 100) }));
  console.log((r.된것 ? '✅ ' : '🔴 ') + 번호 + ' — ' + r.말);
  if (!본다 && !줄본다) { 기록.push({ 번호, ...r, 시각: new Date().toLocaleString('ko-KR') }); fs.writeFileSync(기록곳, JSON.stringify(기록, null, 1)); await 쉰다(4000); }
}
