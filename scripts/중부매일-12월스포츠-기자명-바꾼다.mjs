/**
 * 중부매일-12월스포츠-기자명-바꾼다.mjs — 박인택 기자 이름의 12월 스포츠 기사 3건을 이장희 기자로 바꾼다.
 * 사장님 2026-12-08 「12월 스포츠 기사 3건(오버워치 2건, 체육회장 선거 기획)의 기자명을 이장희 기자로 바꿔」
 * 바꾸는 것: 기자명·메일·user_id, 본문 첫머리의 ［중부매일 박인택 기자］ 표기. 그 밖은 건드리지 않는다.
 * 승인 기사 2건은 승인 그대로, 미승인 기사 1건은 «미승인 그대로» 저장한다(승인으로 내보내지 않는다).
 *   node scripts/중부매일-12월스포츠-기자명-바꾼다.mjs
 */
import { 한건바꾸기, 이장희, 서식주소, 상태글, 기자바꾸기글, 본문읽는글, 본문넣는글, 본문기자바꾸기, 저장누르기글 } from './중부매일-기자와분류-바꾼다.mjs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 승인기사 = ['1517754', '1517679'];
const 미승인기사 = ['1517836'];
const 미승인고르기글 = '(() => { const r = document.getElementById("recog-c"); if (!r) return "미승인 칸이 없다"; r.click(); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); const e = document.getElementById("recog-e"); return r.checked && !(e && e.checked) ? "골랐다" : "🔴 안 켜졌다"; })()';

for (const n of 승인기사) {
  let r;
  try { r = await 한건바꾸기(n, { 기자: 이장희, 본문기자: { 옛: '박인택', 새: '이장희' }, 승인일때만: true }); } catch (e) { r = { 된것: false, 말: '🔴 ' + String(e.message).slice(0, 100) }; }
  console.log('■ ' + n + ' — ' + (r.된것 ? '🟢 ' : '') + r.말 + (r.전 ? ' · 전 ' + r.전.기자명 + ' · ' + r.전.제목.slice(0, 24) : ''));
  await 쉰다(4000);
}

for (const n of 미승인기사) {
  const r = await 새탭에서(서식주소(n), async (c) => {
    c.듣기('Page.javascriptDialogOpening', () => { c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await 자리잡기(c, { 최대: 45000 }); await 쉰다(3500);
    const 전 = JSON.parse(String(await 재기(c, 상태글, 25000)));
    if (!전.제목) return { 된것: false, 말: '🔴 기사를 못 읽었다' };
    if (전.승인 || !전.미승인) return { 된것: false, 말: '🔴 미승인 기사가 아니다 — 건드리지 않았다' };
    const g = String(await 재기(c, 기자바꾸기글(이장희), 25000));
    if (g !== '바꿨다') return { 된것: false, 말: '🔴 ' + g };
    const b = JSON.parse(String(await 재기(c, 본문읽는글, 25000)));
    if (!b.본문) return { 된것: false, 말: '🔴 본문을 못 읽었다' };
    const { 새글, 몇곳 } = 본문기자바꾸기(b.본문, '박인택', '이장희');
    if (몇곳 > 0) {
      if (새글.length !== b.본문.length) return { 된것: false, 말: '🔴 본문 길이가 달라진다' };
      const w = String(await 재기(c, 본문넣는글(새글, b.어디), 25000));
      if (w !== '넣었다') return { 된것: false, 말: '🔴 본문 — ' + w };
    }
    const m = String(await 재기(c, 미승인고르기글, 25000));
    if (m !== '골랐다') return { 된것: false, 말: '🔴 미승인 — ' + m };
    const s = String(await 재기(c, 저장누르기글, 25000));
    if (s !== '눌렀다') return { 된것: false, 말: '🔴 저장 — ' + s };
    await 쉰다(9000); await 자리잡기(c, { 최대: 30000 });
    await c.보내기('Page.navigate', { url: 서식주소(n) });
    await 자리잡기(c, { 최대: 45000 }); await 쉰다(3500);
    const 뒤 = JSON.parse(String(await 재기(c, 상태글, 25000)));
    const b2 = JSON.parse(String(await 재기(c, 본문읽는글, 25000)));
    const 탈 = [];
    if (뒤.기자명 !== 이장희.이름 || 뒤.기자메일 !== 이장희.메일 || 뒤.기자id !== 이장희.id) 탈.push('기자 ' + 뒤.기자명 + '/' + 뒤.기자id);
    if (뒤.승인 || !뒤.미승인) 탈.push('🔴🔴 승인 상태가 됐다');
    if (뒤.제목 !== 전.제목) 탈.push('제목이 달라졌다');
    if (뒤.섹션1 !== 전.섹션1 || 뒤.섹션2 !== 전.섹션2) 탈.push('분류가 달라졌다');
    if (본문기자바꾸기(b2.본문, '박인택', '박인택').몇곳 > 0) 탈.push('본문에 옛 기자 표기가 남았다');
    if (b2.본문.length !== b.본문.length) 탈.push('본문 길이 ' + b.본문.length + ' → ' + b2.본문.length);
    return { 된것: 탈.length === 0, 말: 탈.length ? '🔴 ' + 탈.join(' · ') : '됐다 · ' + 뒤.기자명 + ' · 미승인 그대로 · 본문 표기 ' + 몇곳 + '곳 · ' + 뒤.제목.slice(0, 24) };
  });
  console.log('■ ' + n + ' — ' + (r.된것 ? '🟢 ' : '') + r.말);
}
