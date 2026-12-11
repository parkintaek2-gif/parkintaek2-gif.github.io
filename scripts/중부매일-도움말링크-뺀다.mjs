#!/usr/bin/env node
/**
 * 중부매일-도움말링크-뺀다.mjs
 *   — 오늘의 운세 기사 본문 끝 「도움말: KLifeMap.AI」에 걸린 링크(주소)를 뺀다. 글자 「KLifeMap.AI」는 남긴다.
 *
 * 🔴 [2026-12-11 · 사장님] 「처음 승인 운세 기사~어제 기사 내 url 삭제」
 *    「12월말까지 운세 예약할 때 url 넣지마. url 넣은 예약 기사에서도 빼」
 *
 * 무엇을 하나
 *   --목록   CMS 에서 「오늘의 운세」 기사 번호를 모두 모아 docs/자국/중부매일-도움말링크-뺀다-목록.json 에 적는다
 *   --뺀다   목록의 기사마다 수정 서식을 열어, 승인된 기사만 도움말 링크를 빼고 저장한 뒤 되읽어 본다
 *
 * ⛔ 승인 라디오·예약 시각·제목·분류·사진 링크는 건드리지 않는다 — 도움말 자리 a 태그만 벗긴다
 * ⛔ 미승인 기사는 건드리지 않는다
 *
 *   node scripts/중부매일-도움말링크-뺀다.mjs --자체검사
 */
import fs from 'node:fs';

const 목록파일 = 'docs/자국/중부매일-도움말링크-뺀다-목록.json';
const 기록파일 = process.argv.includes('--사진') ? 'docs/자국/중부매일-사진링크-뺀다-기록.tsv' : 'docs/자국/중부매일-도움말링크-뺀다-기록.tsv';
const 서식주소 = (n) => 'https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n;
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));

const 도움말링크 = /(도움말\s*:\s*(?:&nbsp;)?\s*)<a\b[^>]*klifemap\.ai[^>]*>([\s\S]*?)<\/a>/gi;
/* 🔴 [2026-12-11 · 사장님] 「사진 링크 걸린 거 지워」 — 그림을 감싼 klifemap 링크를 벗긴다. 그림은 남긴다 */
const 사진링크 = /<a\b[^>]*klifemap\.ai[^>]*>\s*(<img\b[^>]*>)\s*<\/a>/gi;
const 사진모드 = process.argv.includes('--사진');
export function 사진링크있나(본문) { 사진링크.lastIndex = 0; return 사진링크.test(String(본문 ?? '')); }
export function 사진링크빼기(본문) {
  let 수 = 0;
  const 글 = String(본문 ?? '').replace(사진링크, (_, 그림) => { 수 += 1; return 그림; });
  return { 글, 수 };
}
export function 링크있나(본문) { 도움말링크.lastIndex = 0; return 도움말링크.test(String(본문 ?? '')); }
export function 링크빼기(본문) {
  let 수 = 0;
  const 글 = String(본문 ?? '').replace(도움말링크, (_, 앞, 글자) => { 수 += 1; return 앞 + 글자; });
  return { 글, 수 };
}

if (process.argv.includes('--자체검사')) {
  let 탈 = 0;
  const 본다 = (이름, 참) => { console.log((참 ? '  ✅ ' : '  🔴 ') + 이름); if (!참) 탈 += 1; };
  const 실물 = '<p>계산한 것이다.</p>\n<p style="x">도움말: <a data-cke-saved-href="https://klifemap.ai/" href="https://klifemap.ai/" target="_blank" rel="noopener">KLifeMap.AI</a></p>';
  const 사진 = '<a href="https://klifemap.ai/unse/" target="_blank"><img src="/news/photo/a.jpg"></a>';
  본다('① 도움말 링크를 찾는다', 링크있나(실물));
  const r = 링크빼기(사진 + 실물);
  본다('② 링크를 벗기고 글자는 남긴다', r.수 === 1 && r.글.includes('도움말: KLifeMap.AI</p>'));
  본다('③ 사진 링크는 그대로 둔다', r.글.includes('href="https://klifemap.ai/unse/"'));
  본다('④ 뺀 뒤에는 링크가 없다', !링크있나(r.글));
  본다('⑤ 다른 집 링크는 안 건드린다', 링크빼기('도움말: <a href="https://www.jbnews.com/">ㄱ</a>').수 === 0);
  const 감싼 = '<p><a href="https://klifemap.ai/unse/" target="_blank"><img src="/news/photo/a.jpg" alt=""></a></p><p><img src="https://klifemap.ai/astro/ddi-color/01-rat.png"> 쥐띠</p>';
  const s2 = 사진링크빼기(감싼);
  본다('⑥ 사진 링크를 벗기고 그림은 남긴다', s2.수 === 1 && s2.글.includes('<img src="/news/photo/a.jpg" alt="">') && !사진링크있나(s2.글));
  본다('⑦ 링크 없는 띠 그림은 그대로다', s2.글.includes('01-rat.png'));
  본다('⑧ 사진 링크를 빼도 도움말 글자는 안 건드린다', 사진링크빼기(실물).수 === 0);
  process.exit(탈 ? 1 : 0);
}

const { 새탭에서, 자리잡기, 재기 } = await import('./lib/cdp.mjs');

const 읽는글 = `(function(){
  var d = document; var v = function(s){ var e = d.querySelector(s); return e ? (e.value || "") : ""; };
  var 작은 = d.querySelector("#subSectionCode, select[name=subSectionCode]");
  var 승인 = "모름"; var a = d.querySelector("#recog-e"), c = d.querySelector("#recog-c");
  if (a && a.checked) 승인 = "승인"; else if (c && c.checked) 승인 = "미승인";
  var 본문 = "", 어디 = "";
  var ta = d.querySelector("textarea[name=articleBody], textarea#articleBody, textarea[name=content]");
  try { if (window.CKEDITOR) { for (var k in CKEDITOR.instances) { 본문 = CKEDITOR.instances[k].getData(); 어디 = "ck:" + k; break; } } } catch (e) {}
  if (!본문 && ta) { 본문 = ta.value || ""; 어디 = "textarea"; }
  return JSON.stringify({ 제목: v("input[name=title], #title"), 분류: 작은 ? 작은.value : "", 승인: 승인,
    예약: (v("input[name=articleDate]") + " " + v("input[name=articleTime]")).trim(), 어디: 어디, 본문: 본문 });
})()`;

const 넣는글 = (새, 어디) => `(function(){
  var 새글 = ${JSON.stringify(새)}; var 어디 = ${JSON.stringify(어디)};
  if (어디.indexOf("ck:") === 0) { var ed = CKEDITOR.instances[어디.slice(3)]; ed.setData(새글); ed.updateElement && ed.updateElement(); return "넣었다"; }
  var ta = document.querySelector("textarea[name=articleBody], textarea#articleBody, textarea[name=content]");
  if (!ta) return "본문 칸이 없다"; ta.value = 새글; ta.dispatchEvent(new Event("change", { bubbles: true })); return "넣었다";
})()`;

const 저장글 = `(function(){
  var b = document.querySelectorAll("button, a, input[type=button], input[type=submit]");
  for (var i = 0; i < b.length; i++) { var g = ((b[i].innerText || b[i].value || "") + "").trim(); if (g === "저장") { b[i].click(); return "눌렀다"; } }
  return "저장 단추를 못 찾았다";
})()`;

async function 읽기(n) {
  let 것 = null;
  await 새탭에서(서식주소(n), async (붙음) => {
    await 자리잡기(붙음, { 최대: 45000 }); await 쉰다(6000);
    try { 것 = JSON.parse(String(await 재기(붙음, 읽는글, 30000))); } catch { 것 = null; }
  });
  return 것;
}

async function 모으기() {
  const 모 = new Map();
  await 새탭에서('https://cms.jbnews.com/news/articleList.html', async (c) => {
    await 자리잡기(c, { 최대: 45000 }); await 쉰다(3000);
    for (let p = 1; p <= 15; p += 1) {
      const 글 = '(async () => { const u = "https://cms.jbnews.com/news/articleList.html?sc_area=A&view_type=sm&sc_word=" + encodeURIComponent("오늘의 운세") + "&page=' + p + '";'
        + ' const d = new DOMParser().parseFromString(await (await fetch(u, { credentials: "include" })).text(), "text/html");'
        + ' return JSON.stringify([...d.querySelectorAll("ul.type2 > li")].filter((li) => li.querySelector("a[href*=idxno]")).map((li) => ({ 번호: (li.querySelector("a[href*=idxno]").getAttribute("href").split("idxno=")[1] || "").split("&")[0], 제목: ((li.querySelector("h4,h3,.titles") || {}).textContent || "").trim() }))); })()';
      const 줄 = JSON.parse(String(await 재기(c, 글, 60000)));
      const 새 = 줄.filter((x) => /오늘의 운세/.test(x.제목) && /(띠별|별자리) 운세/.test(x.제목) && !모.has(x.번호));
      for (const x of 새) 모.set(x.번호, x);
      console.log('  ' + p + '쪽 · ' + 줄.length + '줄 · 새 ' + 새.length);
      if (!줄.length) break;
      await 쉰다(2500);
    }
  });
  const 것 = [...모.values()].sort((a, b) => Number(a.번호) - Number(b.번호));
  fs.writeFileSync(목록파일, JSON.stringify(것, null, 1));
  console.log('■ 운세 기사 ' + 것.length + '건 → ' + 목록파일);
}

async function 빼기() {
  const 목록 = JSON.parse(fs.readFileSync(목록파일, 'utf8'));
  const 한것 = new Set(fs.existsSync(기록파일) ? fs.readFileSync(기록파일, 'utf8').split('\n').filter((l) => /\t(뺐다|링크 없음)/.test(l)).map((l) => l.split('\t')[1]) : []);
  let 뺌 = 0, 없음 = 0, 건너뜀 = 0, 탈 = 0;
  for (const x of 목록) {
    if (한것.has(x.번호)) continue;
    let 결과;
    const 앞 = await 읽기(x.번호);
    if (!앞) 결과 = '🔴 못 읽었다';
    else if (앞.승인 !== '승인') { 결과 = '건너뜀 · ' + 앞.승인; 건너뜀 += 1; }
    else if (!(사진모드 ? 사진링크있나(앞.본문) : 링크있나(앞.본문))) { 결과 = '링크 없음'; 없음 += 1; }
    else {
      const 고침 = 사진모드 ? 사진링크빼기(앞.본문) : 링크빼기(앞.본문);
      let 넣음 = '', 눌림 = '';
      await 새탭에서(서식주소(x.번호), async (붙음) => {
        await 자리잡기(붙음, { 최대: 45000 }); await 쉰다(6000);
        넣음 = String(await 재기(붙음, 넣는글(고침.글, 앞.어디), 40000));
        if (넣음 !== '넣었다') return;
        await 쉰다(1500);
        눌림 = String(await 재기(붙음, 저장글, 25000));
        if (눌림 === '눌렀다') await 쉰다(12000);
      });
      const 뒤 = (넣음 === '넣었다' && 눌림 === '눌렀다') ? await 읽기(x.번호) : null;
      if (!뒤) 결과 = '🔴 저장 못 함 · ' + 넣음 + ' · ' + 눌림;
      else {
        const 흠 = [];
        if (뒤.승인 !== 앞.승인) 흠.push('승인 바뀜');
        if (뒤.예약 !== 앞.예약) 흠.push('예약 바뀜 ' + 앞.예약 + '→' + 뒤.예약);
        if (뒤.제목 !== 앞.제목) 흠.push('제목 바뀜');
        if (뒤.분류 !== 앞.분류) 흠.push('분류 바뀜');
        if (사진모드 ? 사진링크있나(뒤.본문) : 링크있나(뒤.본문)) 흠.push('링크가 남았다');
        if (사진모드 && (뒤.본문.match(/<img\b/gi) || []).length !== (앞.본문.match(/<img\b/gi) || []).length) 흠.push('그림 수가 달라졌다');
        결과 = 흠.length ? '🔴 ' + 흠.join(' · ') : '뺐다';
      }
      if (결과 === '뺐다') 뺌 += 1;
    }
    if (/^🔴/.test(결과)) 탈 += 1;
    console.log('■ ' + x.번호 + ' ' + x.제목 + ' — ' + 결과);
    fs.appendFileSync(기록파일, [new Date().toLocaleString('sv-SE'), x.번호, x.제목, 결과].join('\t') + '\n');
    await 쉰다(3000);
  }
  console.log('끝 · 뺐다 ' + 뺌 + ' · 링크 없음 ' + 없음 + ' · 미승인 건너뜀 ' + 건너뜀 + ' · 🔴 ' + 탈);
}

if (process.argv.includes('--목록')) await 모으기();
if (process.argv.includes('--뺀다')) await 빼기();
