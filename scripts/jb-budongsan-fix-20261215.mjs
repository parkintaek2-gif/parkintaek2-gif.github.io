#!/usr/bin/env node
// jb-budongsan-fix-20261215.mjs — 사장님 2026-12-15 「2026년에 출고한 구민정의 부동산 사용설명서를 외부칼럼의 기고로 재분류해. 다른 참조섹션은 모두 다 지우고.」「기자바이라인에 박상철 기자로 돼있는데 지워」
// 계획 파일(docs/자국/jb-budongsan-plan-20261215.json)의 기사마다: 주 분류 오피니언(S1N7) > 외부칼럼(S2N149) > 기고(연재 코드 JB_SERIAL), 참조섹션 전부 삭제, 바이라인 이름·메일을 회사 바이라인 「중부매일」로(빈칸은 CMS가 받지 않음, user_id 는 건드리지 않음).
// 승인 상태·제목·본문·노출시간은 건드리지 않는다. 저장 뒤 다시 열어 확인한다. 기사 사이 5초. 세 건 연속 실패하면 멈춘다.
//   JB_SERIAL=<기고 코드> CDP_ROOT=http://[::1]:9222 node scripts/jb-budongsan-fix-20261215.mjs [--one 번호] [--dry]
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const lib = await import('./' + fs.readdirSync('scripts').find((f) => f.includes('기자와분류-바꾼다')));
const { 서식주소, 상태글, 골라넣기글, 저장누르기글 } = lib;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SERIAL = process.env.JB_SERIAL;
if (!SERIAL) { console.log('JB_SERIAL 없음'); process.exit(1); }
const args = process.argv.slice(2);
const one = args.includes('--one') ? args[args.indexOf('--one') + 1] : null;
const dry = args.includes('--dry');
const logPath = 'docs/자국/jb-budongsan-done-20261215.json';
const done = fs.existsSync(logPath) ? JSON.parse(fs.readFileSync(logPath, 'utf8')) : [];
const readRefs = "(() => JSON.stringify([...document.querySelectorAll('#refer-section-list-div .refer-section-div')].map((d) => [...d.querySelectorAll('select')].map((s) => ({ v: s.value, t: ((s.selectedOptions[0] || {}).text || '').trim() }))).filter((r) => r[0] && r[0].v)))()";
const dropAll = "(() => { let n = 0; for (let k = 0; k < 20; k++) { const d = [...document.querySelectorAll('#refer-section-list-div .refer-section-div')].find((x) => { const s = x.querySelector('select'); return s && s.value; }); if (!d) break; const b = d.querySelector('.refer-section-del-button'); if (!b) return 'no button'; b.click(); n++; } return String(n); })()";
/* CMS가 기자명 빈칸을 받지 않는다(「이름(기자명)을 입력해주세요」). 외부칼럼 730건이 쓰는 회사 바이라인 「중부매일」로 맞춘다 — 이름·메일은 외부칼럼 기사 1517266 에서 읽어 그대로 쓴다. user_id 는 건드리지 않는다. */
const 본 = JSON.parse(String(await 새탭에서(서식주소('1517266'), async (c) => { await 자리잡기(c, { 최대: 45000 }); await wait(3000); return String(await 재기(c, 상태글, 25000)); })));
if (본.기자명 !== '중부매일' || !본.기자메일) { console.log('본보기 바이라인을 못 읽었다'); process.exit(1); }
const clearByline = "(() => { const out = []; for (const [q, v] of " + JSON.stringify([['#user_name', 본.기자명], ['#user_email', 본.기자메일]]) + ") { const e = document.querySelector(q); if (!e) { out.push('no ' + q); continue; } e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); if (e.value !== v) out.push('kept ' + q); } return out.join(',') || 'cleared'; })()";
const names = (refs) => refs.map((r) => r.map((c) => c.t).filter(Boolean).join(' > ')).join(' / ');

async function doOne(번호) {
  return 새탭에서(서식주소(번호), async (c) => {
    c.듣기('Page.javascriptDialogOpening', (e) => { console.log('   dialog: ' + String(e.message || '').slice(0, 120)); c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await 자리잡기(c, { 최대: 45000 }); await wait(3500);
    const before = JSON.parse(String(await 재기(c, 상태글, 25000)));
    const refs = JSON.parse(String(await 재기(c, readRefs, 25000)));
    const plan = before.섹션1글 + ' > ' + before.섹션2글 + (before.연재글 ? ' > ' + before.연재글 : '') + ' / refs [' + names(refs) + '] / byline ' + before.기자명;
    if (dry) return { ok: true, dry: true, msg: 'dry - ' + plan, before };
    let r = String(await 재기(c, 골라넣기글('#sectionCode', 'S1N7'), 25000)); if (r !== '골랐다') return { ok: false, msg: 'sec1 ' + r, before }; await wait(3000);
    r = String(await 재기(c, 골라넣기글('#subSectionCode', 'S2N149'), 25000)); if (r !== '골랐다') return { ok: false, msg: 'sec2 ' + r, before }; await wait(2500);
    r = String(await 재기(c, 골라넣기글('#serialCode', SERIAL), 25000)); if (r !== '골랐다') return { ok: false, msg: 'serial ' + r, before }; await wait(1000);
    const n = String(await 재기(c, dropAll, 25000)); await wait(1200);
    if (JSON.parse(String(await 재기(c, readRefs, 25000))).length) return { ok: false, msg: 'refs not removed (' + n + ') - not saved', before };
    const cb = String(await 재기(c, clearByline, 25000)); if (cb !== 'cleared') return { ok: false, msg: 'byline ' + cb + ' - not saved', before };
    const s = String(await 재기(c, 저장누르기글, 25000)); if (s !== '눌렀다') return { ok: false, msg: 'save ' + s, before };
    await wait(9000);
    await c.보내기('Page.navigate', { url: 서식주소(번호) }).catch(() => {}); await wait(4000); await 자리잡기(c, { 최대: 60000 }); await wait(3500);
    const after = JSON.parse(String(await 재기(c, 상태글, 25000)));
    const refsAfter = JSON.parse(String(await 재기(c, readRefs, 25000)));
    const bad = [];
    if (after.섹션1 !== 'S1N7' || after.섹션2 !== 'S2N149' || after.연재 !== SERIAL) bad.push('main is ' + after.섹션1글 + '>' + after.섹션2글 + '>' + after.연재글);
    if (refsAfter.length) bad.push('refs left ' + names(refsAfter));
    if (after.기자명 !== '중부매일') bad.push('byline is ' + after.기자명);
    for (const k of ['제목', '노출날', '노출시각', '승인']) if (after[k] !== before[k]) bad.push(k + ' changed ' + before[k] + ' -> ' + after[k]);
    return { ok: !bad.length, msg: bad.length ? bad.join(' ; ') : 'done - was ' + plan, before, after: after.섹션1글 + ' > ' + after.섹션2글 + ' > ' + after.연재글 };
  });
}

const plan = JSON.parse(fs.readFileSync('docs/자국/jb-budongsan-plan-20261215.json', 'utf8')).기사.map((x) => x.번호).filter((x) => !one || x === one).filter((x) => dry || !done.some((y) => y.번호 === x && y.ok && !y.dry));
console.log('targets ' + plan.length + (dry ? ' (dry)' : ''));
let okN = 0, failRun = 0, failN = 0;
for (const 번호 of plan) {
  let r; try { r = await doOne(번호); } catch (e) { r = { ok: false, msg: String(e.message).slice(0, 140) }; }
  console.log((r.ok ? 'OK ' : 'NG ') + 번호 + ' - ' + r.msg);
  done.push({ 번호, ok: !!r.ok, dry: !!r.dry, msg: r.msg, after: r.after || null, when: new Date().toLocaleString('sv-SE') });
  fs.writeFileSync(logPath, JSON.stringify(done, null, 1));
  if (r.ok) { okN += 1; failRun = 0; } else { failN += 1; failRun += 1; }
  if (failRun >= 3) { console.log('three failures in a row - stop'); break; }
  await wait(5000);
}
console.log('END ok ' + okN + ' fail ' + failN + ' of ' + plan.length);
