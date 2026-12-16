// 6월 외부 필진 기고 4건을 미승인으로 돌린다(삭제 아님). 사장님 2026-12-16 「1, 2, 4, 6」 (추천 8건 중 고르신 4건)
// 사용: node scripts/중부매일-외부기고-미승인-20261216.mjs
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 방 = 'docs/자국/중부매일-6월외부기고-미승인-20261216.json';
const 대상 = { 1506483: '에어로케이', 1506544: '기상레이더', 1506623: '안전 최우선 가치', 1505279: '현충일' };
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms)); const 서식 = (n) => 'https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n;
const 읽기 = '(() => { let b = ""; for (const k in CKEDITOR.instances) { b = CKEDITOR.instances[k].getData(); break; } const s = document.querySelector("input[name=recognition]:checked"); const q = (x) => (document.querySelector(x) || {}).value || ""; return JSON.stringify({ 제목: q("input[name=title], #title"), 본문: b, 상태: s ? s.id : "", 요약: q("textarea[name=summary]"), 노출날: q("#embargo_date"), 노출시각: q("#embargo_time"), 이름: q("input[name=user_name]"), 주소: location.href }); })()';
const 연다 = (n, f) => 새탭에서(서식(n), async (c) => { await 자리잡기(c, { 최대: 45000 }); await 쉰다(8000); await c.보내기('Page.enable', {}).catch(() => {}); c.듣기('Page.javascriptDialogOpening', (e) => { console.log('  창: ' + String((e && e.message) || '').slice(0, 100)); c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); }); return f(c, JSON.parse(String(await 재기(c, 읽기, 20000)))); });
const 저장누른다 = '(() => { for (const b of document.querySelectorAll("button, a, input[type=button], input[type=submit]")) if (((b.innerText || b.value || "") + "").trim() === "저장") { b.click(); return "저장 눌렀다"; } return "저장 단추 없음"; })()';
const 글자 = (h) => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s/g, '');
const 보관 = fs.existsSync(방) ? JSON.parse(fs.readFileSync(방, 'utf8')) : {};
for (const [n, 말] of Object.entries(대상)) {
  let 됐나 = false;
  await 연다(n, async (c, 앞) => {
    if (!앞.제목.includes(말) || !앞.본문) { console.log('🔴 제목이나 본문이 다르다 — 건드리지 않는다', n, 앞.제목); return; }
    if (!보관[n]) { 보관[n] = 앞; fs.writeFileSync(방, JSON.stringify(보관, null, 1)); }
    await 재기(c, '(() => { const d = document, r = d.querySelector("#recog-c"); r.click(); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); const l = d.querySelector("label[for=recog-c]"); if (l) l.click(); })()', 20000); await 쉰다(1500);
    const 전 = JSON.parse(String(await 재기(c, 읽기, 20000))); if (전.상태 !== 'recog-c') { console.log('🔴 미승인이 안 눌렸다 — 저장하지 않았다'); return; }
    console.log(await 재기(c, 저장누른다, 20000)); await 쉰다(12000); 됐나 = true;
  });
  if (!됐나) process.exit(1);
  await 연다(n, async (c, 뒤) => { const 맞 = 뒤.상태 === 'recog-c' && 글자(뒤.본문) === 글자(보관[n].본문); console.log((맞 ? '🟢 미승인 ' : '🔴 확인 필요 ') + n + ' ' + 뒤.제목); if (!맞) process.exit(1); });
  await 쉰다(4000);
}
