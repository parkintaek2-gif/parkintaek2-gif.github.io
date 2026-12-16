// 1월 28~30일 [인사] 13건을 하루 1건씩 묶는다. 사장님 2026-12-16 「오케이」
//   (1월 28~30일 인사 13건을 하루 1건씩 3건으로 묶고, 나머지 10건을 미승인으로 — 삭제하지 않는다)
// 사용: node scripts/중부매일-인사묶기-20261216.mjs --읽는다 | --만든다 | --묶는다=<번호> | --내린다=<번호>
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 방 = 'docs/자국/중부매일-1월인사묶기-20261216/'; const 원본 = 방 + 'CMS-원본.json'; const 새본 = 방 + '묶은본문.json';
// 남길 기사 → 함께 담을 기사(나간 차례의 거꾸로, 남길 기사가 맨 앞)
const 묶음 = { 1497924: [1497925, 1497919, 1497909], 1497986: [1497978, 1497963, 1497938], 1498077: [1498078, 1498071, 1498070, 1498061] };
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms)); const 서식 = (n) => 'https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n;
const 읽기 = '(() => { let b = ""; for (const k in CKEDITOR.instances) { b = CKEDITOR.instances[k].getData(); break; } const s = document.querySelector("input[name=recognition]:checked"); const q = (x) => (document.querySelector(x) || {}).value || ""; return JSON.stringify({ 제목: q("input[name=title], #title"), 본문: b, 상태: s ? s.id : "", 요약: q("textarea[name=summary]"), 노출날: q("#embargo_date"), 노출시각: q("#embargo_time"), 이름: q("input[name=user_name]"), 주소: location.href }); })()';
const 연다 = (n, f) => 새탭에서(서식(n), async (c) => { await 자리잡기(c, { 최대: 45000 }); await 쉰다(8000); await c.보내기('Page.enable', {}).catch(() => {}); c.듣기('Page.javascriptDialogOpening', (e) => { console.log('  창: ' + String((e && e.message) || '').slice(0, 100)); c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); }); return f(c, JSON.parse(String(await 재기(c, 읽기, 20000)))); });
const 저장누른다 = '(() => { for (const b of document.querySelectorAll("button, a, input[type=button], input[type=submit]")) if (((b.innerText || b.value || "") + "").trim() === "저장") { b.click(); return "저장 눌렀다"; } return "저장 단추 없음"; })()';
const 글자 = (h) => String(h).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/\s/g, '');
const 인 = (k) => (process.argv.find((a) => a.startsWith(k + '=')) || '').split('=')[1];

if (process.argv.includes('--읽는다')) {
  const o = {}; for (const [a, bs] of Object.entries(묶음)) for (const n of [a, ...bs]) { o[n] = await 연다(n, async (c, x) => x); console.log(n, o[n].제목, o[n].상태, '글자', 글자(o[n].본문).length, '요약', o[n].요약.length, o[n].노출날, o[n].노출시각, o[n].이름); await 쉰다(2500); }
  fs.writeFileSync(원본, JSON.stringify(o, null, 1));
}
if (process.argv.includes('--만든다')) {
  const o = JSON.parse(fs.readFileSync(원본, 'utf8')); const r = {};
  for (const [a, bs] of Object.entries(묶음)) { const 들 = [a, ...bs].map(String); const 곳 = 들.map((n) => o[n].제목.replace(/^\[인사\]\s*/, '').trim());
    r[a] = { 제목: '[인사] ' + 곳.join('·'), 본문: 들.map((n, i) => '<p><strong>■ ' + 곳[i] + '</strong></p>\n' + o[n].본문.trim()).join('\n\n') };
    const 있나 = 들.every((n) => 글자(r[a].본문).includes(글자(o[n].본문))); console.log(a, r[a].제목, '글자', 글자(r[a].본문).length, '원문이 모두 들어 있나', 있나); if (!있나) process.exit(1); }
  fs.writeFileSync(새본, JSON.stringify(r, null, 1));
}
const 묶 = 인('--묶는다');
if (묶) {
  const 새 = JSON.parse(fs.readFileSync(새본, 'utf8'))[묶]; const 원 = JSON.parse(fs.readFileSync(원본, 'utf8'))[묶]; if (!새) process.exit(1);
  await 연다(묶, async (c, 앞) => {
    if (앞.상태 !== 'recog-e' || 글자(앞.본문) !== 글자(원.본문)) { console.log('🔴 원본과 다르다 — 멈춘다', 앞.상태); process.exitCode = 1; return; }
    await 재기(c, '(() => { const e = document.querySelector("input[name=title], #title"); e.value = ' + JSON.stringify(새.제목) + '; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); for (const k in CKEDITOR.instances) { CKEDITOR.instances[k].setData(' + JSON.stringify(새.본문) + '); CKEDITOR.instances[k].updateElement(); break; } })()', 20000);
    await 쉰다(2500); const 전 = JSON.parse(String(await 재기(c, 읽기, 20000)));
    if (전.제목 !== 새.제목 || 글자(전.본문) !== 글자(새.본문) || 전.상태 !== 'recog-e') { console.log('🔴 저장 전 확인이 안 맞는다 — 저장하지 않았다'); process.exitCode = 1; return; }
    console.log(await 재기(c, 저장누른다, 20000)); await 쉰다(12000);
  });
  if (!process.exitCode) await 연다(묶, async (c, 뒤) => { console.log(뒤.제목 === 새.제목 && 글자(뒤.본문) === 글자(새.본문) && 뒤.상태 === 'recog-e' && 뒤.노출날 === 원.노출날 && 뒤.노출시각 === 원.노출시각 ? '🟢 묶었다 ' + 뒤.제목 : '🔴 확인 필요 ' + JSON.stringify({ ...뒤, 본문: 글자(뒤.본문).length })); });
}
const 내 = 인('--내린다');
if (내) {
  const a = Object.keys(묶음).find((k) => 묶음[k].map(String).includes(내)); if (!a) { console.log('🔴 대상이 아니다'); process.exit(1); }
  const 원 = JSON.parse(fs.readFileSync(원본, 'utf8'))[내];
  const h = await (await fetch('https://www.jbnews.com/news/articleView.html?idxno=' + a + '&t=' + Date.now(), { headers: { 'User-Agent': 'Mozilla/5.0' } })).text(); const 몸 = (h.match(/id="article-view-content-div"[^>]*>([\s\S]*?)<\/article>/) || [])[1] || '';
  const 첫 = 글자(원.본문).slice(0, 20); if (!글자(몸).includes(첫)) { console.log('🔴 묶은 기사 공개 화면에 아직 내용이 없다 — 내리지 않는다'); process.exit(1); }
  await 연다(내, async (c, 앞) => {
    if (앞.제목 !== 원.제목) { console.log('🔴 제목이 다르다'); process.exitCode = 1; return; }
    await 재기(c, '(() => { const d = document, r = d.querySelector("#recog-c"); r.click(); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); const l = d.querySelector("label[for=recog-c]"); if (l) l.click(); })()', 20000); await 쉰다(1500);
    const 전 = JSON.parse(String(await 재기(c, 읽기, 20000))); if (전.상태 !== 'recog-c') { console.log('🔴 미승인이 안 눌렸다 — 저장하지 않았다'); process.exitCode = 1; return; }
    console.log(await 재기(c, 저장누른다, 20000)); await 쉰다(12000);
  });
  if (!process.exitCode) await 연다(내, async (c, 뒤) => { console.log((뒤.상태 === 'recog-c' && 글자(뒤.본문) === 글자(원.본문) ? '🟢 미승인 ' : '🔴 확인 필요 ' + 뒤.상태 + ' ') + 내 + ' ' + 뒤.제목); });
}
