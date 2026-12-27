/**
 * 중부매일-전면데스킹-저장한다.mjs — 전면 데스킹한 기사(제목·부제·본문)를 CMS에 저장하고 분류를 바꾼다.
 * 사장님 2026-12-08 「전면 데스킹해서 분류 바꿔」 (네이버 5개 영역 5% 맞추기, 1~7월 보도자료 → 스포츠·문화)
 *
 * 바꾸는 것: 제목, 부제, 본문 글, 요약, 분류(1차·2차 섹션).
 * 그대로 두는 것: 기자, 사진과 사진설명, 노출시간, 키워드. 사진 블록은 원문에서 그대로 옮긴다.
 * ⛔ 미승인 기사는 저장하지 않는다. ⛔ 웹출판·삭제를 누르지 않는다. ⛔ 노출시간이 바뀌면 빨간불.
 * 원문은 docs/자국/중부매일-전면데스킹-20261208/원문/<번호>.json 에 남아 있어 되돌릴 수 있다.
 *
 *   node scripts/중부매일-전면데스킹-저장한다.mjs 1499426 1499581     (번호를 준 것만)
 *   node scripts/중부매일-전면데스킹-저장한다.mjs --전체               (고친것 폴더 전체. 끝난 것은 건너뛴다)
 *   node scripts/중부매일-전면데스킹-저장한다.mjs --미리 1499426       (저장하지 않고 넣을 HTML만 보여 준다)
 */
import { 기사검사 } from './기사-순한글검사.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { 서식주소, 상태글, 골라넣기글, 승인고르기글, 저장누르기글 } from './중부매일-기자와분류-바꾼다.mjs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';

const 곳 = 'docs/자국/중부매일-전면데스킹-20261208/';
const 기록파일 = 곳 + (process.argv.includes('--제목되돌리기') ? '제목되돌리기-기록.json' : (process.env.JB_SAVE_LOG || '저장기록.json'));
const 분류값 = { 스포츠: { 섹션1: 'S1N10', 섹션2: 'S2N82' }, 문화: { 섹션1: 'S1N4', 섹션2: 'S2N22' } };
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 글만 = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const 이스케이프 = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** 원문 HTML 에서 사진·표 블록을 그대로 꺼낸다 */
export function 블록꺼내기(html) {
  const 블록 = [];
  const 무늬 = /<figure[\s\S]*?<\/figure>|<table[\s\S]*?<\/table>|<div[^>]*class="[^"]*(?:photo|image|video|iframe)[^"]*"[\s\S]*?<\/div>/g;
  let m;
  while ((m = 무늬.exec(html))) 블록.push({ 글: m[0], 자리: m.index });
  const 첫글자리 = html.search(/<p[\s>]/);
  return { 앞: 블록.filter((b) => 첫글자리 < 0 || b.자리 < 첫글자리).map((b) => b.글), 뒤: 블록.filter((b) => 첫글자리 >= 0 && b.자리 > 첫글자리).map((b) => b.글) };
}
/** 원문에서 기자 표기(［중부매일 ○○○ 기자］)를 찾는다 */
export function 기자표기(html) {
  const m = 글만(html).match(/[［\[]\s*중부매일[^］\]]{1,20}[］\]]/);
  return m ? m[0] : null;
}
export function 새본문만들기(원문html, 문단) {
  const { 앞, 뒤 } = 블록꺼내기(원문html);
  const 표기 = 기자표기(원문html);
  const 줄 = 문단.map((t, i) => '<p>' + 이스케이프(i === 0 && 표기 && !t.includes('중부매일') ? 표기 + ' ' + t : t) + '</p>');
  const 몸 = [...앞, 줄[0], ...뒤, ...줄.slice(1)];
  return { html: 몸.join('\n'), 사진수: 앞.length + 뒤.length, 표기 };
}

export const 제목바로 = (t) => String(t || '').replace(/&hellip;/g, '…').replace(/&middot;/g, '·').replace(/&lsquo;/g, '‘').replace(/&rsquo;/g, '’').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&nbsp;/g, ' ');
const 넣는글 = (제목, 부제, 요약, html) => [
  '(() => {',
  '  const 넣기 = (q, 값) => { const e = document.querySelector(q); if (!e) return q + " 칸이 없다"; e.value = 값;',
  '    e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return e.value === 값 ? "" : q + " 안 들어갔다"; };',
  '  const 탈 = [넣기("#title", ' + JSON.stringify(제목) + '), 넣기("#subTitle", ' + JSON.stringify(부제) + '), 넣기("#summary", ' + JSON.stringify(요약) + ')].filter(Boolean);',
  '  try { CKEDITOR.instances.FCKeditor1.setData(' + JSON.stringify(html) + '); } catch (e) { 탈.push("본문 편집기에 못 넣었다"); }',
  '  return 탈.length ? 탈.join(" · ") : "넣었다";',
  '})()',
].join('\n');
const 읽는글 = [
  '(() => {',
  '  const v = (q) => { const e = document.querySelector(q); return e ? String(e.value || "") : null; };',
  '  let 원본 = null; try { 원본 = CKEDITOR.instances.FCKeditor1.getData(); } catch (e) { 원본 = null; }',
  '  return JSON.stringify({ 부제: v("#subTitle"), 요약: v("#summary"), 본문: 원본 });',
  '})()',
].join('\n');

async function 한건(번호, 미리) {
  const 고친파일 = path.join(곳, process.env.JB_FOLDER || '고친것', 번호 + '.json');
  const 원문파일 = path.join(곳, process.env.JB_ORIG_FOLDER || '원문', 번호 + '.json');   /* 2026-12-22 — 이미 한 번 고친 기사를 다시 고칠 때는 지금 CMS 상태를 따로 받아 그것과 견준다 */
  if (!fs.existsSync(고친파일) || !fs.existsSync(원문파일)) return { 된것: false, 말: '🔴 고친 것이나 원문 파일이 없다' };
  const 고친 = JSON.parse(fs.readFileSync(고친파일, 'utf8'));
  const 원문 = JSON.parse(fs.readFileSync(원문파일, 'utf8'));
  /* 갈래가 「그대로」면 분류를 바꾸지 않는다(사장님 2026-12-09 — 초과분 일정에서 뺀 문화 기사는 지금 분류를 둔 채 데스킹만 한다) */
  const 바랄 = 원문.갈래 === '그대로' ? { 섹션1: 원문.상태.섹션1, 섹션2: 원문.상태.섹션2 } : 분류값[원문.갈래];
  if (!바랄) return { 된것: false, 말: '🔴 갈래를 모른다 ' + 원문.갈래 };
  if (!고친.제목 || !Array.isArray(고친.문단) || 고친.문단.length < 3) return { 된것: false, 말: '🔴 고친 원고가 비었다' };
  /* 사장님 2026-12-08 「제목은 가급적 바꾸지마」 — 제목은 원문 것을 그대로 쓴다. 고친 제목은 쓰지 않는다 */
  /* 2026-12-12 — 제목에 글자 그대로 남은 HTML 코드(&hellip; 등)는 바른 글자로 넣는다(공개 화면에 「&amp;hellip;」로 찍혀 있었다) */
  /* 2026-12-27 — 데스킹하면서 새로 넣은 순한글이 있으면 저장하지 않는다. 원문에 이미 있던 표현은 이유로 삼지 않는다 */
  { const 순 = 기사검사([고친.부제, ...고친.문단].join('\n'), [원문.상태?.부제, 원문.본문].join('\n')); if (순.length) return { 된것: false, 말: '🔴 순한글 표현: ' + 순.map((x) => x.말 + ' → ' + x.대신).join(', ') }; }
  const 쓸제목 = 제목바로(원문.상태.제목);
  const 제목만 = process.argv.includes('--제목되돌리기');
  const 새 = 새본문만들기(원문.본문, 고친.문단);
  const 요약 = 글만(새.html).slice(0, 300);
  if (미리) { console.log(쓸제목 + '\n' + 고친.부제 + '\n' + 새.html); return { 된것: true, 말: '미리보기' }; }

  return 새탭에서(서식주소(번호), async (c) => {
    c.듣기('Page.javascriptDialogOpening', () => { c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await 자리잡기(c, { 최대: 45000 }); await 쉰다(3500);
    let 전 = null;
    try { 전 = JSON.parse(String(await 재기(c, 상태글, 25000))); } catch { 전 = null; }
    if (!전 || !전.제목) return { 된것: false, 말: '🔴 기사를 못 읽었다' };
    if (!전.승인) return { 된것: false, 말: '⏸ 승인 기사가 아니라 저장하지 않았다' };
    /* 원문을 받은 뒤 누가 고쳤으면 덮어쓰지 않는다 */
    let 지금 = null;
    try { 지금 = JSON.parse(String(await 재기(c, 읽는글, 25000))); } catch { 지금 = null; }
    if (!지금 || !지금.본문) return { 된것: false, 말: '🔴 본문을 못 읽었다' };
    if (제목만) {
      /* 이미 저장한 기사의 제목만 원문 제목으로 되돌린다. 본문·부제·분류는 건드리지 않는다 */
      if (전.제목 === 쓸제목) return { 된것: true, 말: '제목이 이미 원문과 같다' };
      if (전.제목 !== 고친.제목) return { 된것: false, 말: '🔴 지금 제목이 원문도 고친 제목도 아니다 — 건드리지 않았다' };
      const t = String(await 재기(c, '(() => { const e = document.querySelector("#title"); e.value = ' + JSON.stringify(쓸제목) + '; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return e.value === ' + JSON.stringify(쓸제목) + ' ? "넣었다" : "안 들어갔다"; })()', 25000));
      if (t !== '넣었다') return { 된것: false, 말: '🔴 제목 — ' + t };
    } else {
    /* 2026-12-11 «기호 지움» 바로잡기: 지금 CMS 본문이 «우리가 앞서 저장한 다시 쓴 원고»(기호·빈칸만 다름)일 때만 다시 저장을 허락한다.
       JB_RESAVE_OWN=1 일 때만. 남이 고친 기사는 여전히 덮지 않는다 */
    const 뼈 = (s) => 글만(s).replace(/&[a-z]+;|&#\d+;/g, '').replace(/[^0-9A-Za-z가-힣]/g, '');
    const 우리것 = process.env.JB_RESAVE_OWN === '1' && Array.isArray(고친.문단) && 고친.문단.length
      && 고친.문단.filter((p) => 뼈(지금.본문).includes(뼈(p).slice(0, 40))).length >= Math.ceil(고친.문단.length * 0.8);   /* 정정 한두 문단은 달라도 된다 */
    if (!우리것 && (제목바로(전.제목) !== 제목바로(원문.상태.제목) || 글만(지금.본문) !== 글만(원문.본문))) return { 된것: false, 말: '🔴 원문을 받은 뒤 기사가 바뀌었다 — 덮어쓰지 않았다' };

    const r = String(await 재기(c, 넣는글(쓸제목, 고친.부제 || '', 요약, 새.html), 25000));
    if (r !== '넣었다') return { 된것: false, 말: '🔴 ' + r };
    }
    /* 갈래 「그대로」(보도자료 85% 맞추기 등)는 분류 칸을 아예 건드리지 않는다 — 보도자료에는 2차 섹션이 없다 */
    if (원문.갈래 !== '그대로') {
    await 쉰다(2500);
    const s1 = String(await 재기(c, 골라넣기글('#sectionCode', 바랄.섹션1), 25000));
    if (s1 !== '골랐다') return { 된것: false, 말: '🔴 1차섹션 — ' + s1 };
    await 쉰다(3000);
    const s2 = String(await 재기(c, 골라넣기글('#subSectionCode', 바랄.섹션2), 25000));
    if (s2 !== '골랐다') return { 된것: false, 말: '🔴 2차섹션 — ' + s2 };
    }
    await 쉰다(2500);
    await 재기(c, 승인고르기글, 25000);
    const 저장 = String(await 재기(c, 저장누르기글, 25000));
    if (저장 !== '눌렀다') return { 된것: false, 말: '🔴 저장을 못 눌렀다 — ' + 저장 };
    await 쉰다(9000);
    await 자리잡기(c, { 최대: 30000 });

    let 뒤 = null; let 뒤글 = null;
    try {
      await c.보내기('Page.navigate', { url: 서식주소(번호) });
      await 자리잡기(c, { 최대: 45000 }); await 쉰다(3500);
      뒤 = JSON.parse(String(await 재기(c, 상태글, 25000)));
      뒤글 = JSON.parse(String(await 재기(c, 읽는글, 25000)));
    } catch { 뒤 = null; }
    if (!뒤 || !뒤글 || !뒤글.본문) return { 된것: false, 말: '🔴 되읽기를 못 했다 (저장은 눌렀다)' };
    const 어긋남 = [];
    if (뒤.제목 !== 쓸제목) 어긋남.push('제목이 원문과 다르다');
    if ((뒤글.부제 || '') !== (고친.부제 || '')) 어긋남.push('부제가 다르다');
    const 뒤본문 = 글만(뒤글.본문);
    /* 편집기가 따옴표·가운뎃점을 문자 참조로 바꿔 저장하므로, 글자·숫자만 남겨 견준다 */
    const 뼈 = (t) => String(t).replace(/&[a-z]+;|&#[0-9]+;/g, '').replace(/[^0-9A-Za-z가-힣]/g, '');
    const 뒤뼈 = 뼈(뒤글.본문.replace(/<[^>]+>/g, ''));
    고친.문단.forEach((t, i) => { if (!뒤뼈.includes(뼈(t))) 어긋남.push('본문 ' + (i + 1) + '번째 문단이 다르다'); });
    const 사진뒤 = 블록꺼내기(뒤글.본문); const 사진전 = 블록꺼내기(원문.본문);
    if (사진뒤.앞.length + 사진뒤.뒤.length !== 사진전.앞.length + 사진전.뒤.length) 어긋남.push('🔴 사진 수가 ' + (사진전.앞.length + 사진전.뒤.length) + ' → ' + (사진뒤.앞.length + 사진뒤.뒤.length));
    if (뒤.섹션1 !== 바랄.섹션1 || 뒤.섹션2 !== 바랄.섹션2) 어긋남.push('분류=' + 뒤.섹션1글 + ' > ' + 뒤.섹션2글);
    if (뒤.기자id !== 전.기자id || 뒤.기자명 !== 전.기자명) 어긋남.push('🔴 기자가 바뀌었다');
    if (뒤.노출날 !== 전.노출날 || 뒤.노출시각 !== 전.노출시각) 어긋남.push('🔴 노출시간이 바뀌었다 ' + 전.노출날 + ' ' + 전.노출시각 + ' → ' + 뒤.노출날 + ' ' + 뒤.노출시각);
    if (!뒤.승인) 어긋남.push('🔴 미승인으로 떨어졌다');
    return { 된것: 어긋남.length === 0, 말: 어긋남.length ? '🔴 ' + 어긋남.join(' · ') : '됐다 · ' + 뒤.섹션1글 + ' > ' + 뒤.섹션2글 + ' · 사진 ' + 새.사진수 + ' · ' + 뒤.기자명 };
  });
}

if (process.argv[1] && process.argv[1].endsWith('중부매일-전면데스킹-저장한다.mjs')) {
  const 미리 = process.argv.includes('--미리');
  let 번호들 = process.argv.slice(2).filter((a) => /^[0-9]{6,8}$/.test(a));
  if (process.argv.includes('--전체')) 번호들 = fs.readdirSync(곳 + (process.env.JB_FOLDER || '고친것')).filter((f) => f.endsWith('.json')).map((f) => f.replace('.json', ''));
  let 기록 = [];
  try { 기록 = JSON.parse(fs.readFileSync(기록파일, 'utf8')); } catch { 기록 = []; }
  const 이미 = new Set(기록.filter((x) => x.된것).map((x) => x.번호));
  let 됨 = 0; let 탈 = 0;
  for (const n of 번호들) {
    if (!미리 && 이미.has(n)) continue;
    let r;
    try { r = await 한건(n, 미리); } catch (e) { r = { 된것: false, 말: '🔴 ' + String(e.message).slice(0, 100) }; }
    console.log('■ ' + n + ' — ' + r.말);
    if (미리) continue;
    기록 = 기록.filter((x) => x.번호 !== n);
    기록.push({ 번호: n, 된것: r.된것, 말: r.말, 시각: new Date().toLocaleString('sv-SE') });
    fs.writeFileSync(기록파일, JSON.stringify(기록, null, 1));
    if (r.된것) 됨 += 1; else 탈 += 1;
    await 쉰다(5000);
  }
  if (!미리) console.log('끝 · 저장 ' + 됨 + ' · 탈 ' + 탈);
}
