#!/usr/bin/env node
// jb-ref-clean-20261213.mjs — 사장님 2026-12-13 지시
//  「1. 참조섹션 중 오피니언, 기획/특집인 경우 빼놓고 다 삭제해. 특히, 보도자료인 경우, 박은지 기자의 기사는 보도자료만 주분류로 하고 참조섹션은 모두 삭제
//    2. 문화/스포츠 참조섹션>주 분류로 전환, 다른 분류는 1번에 따름」
// 계획 파일(docs/자국/jb-ref-clean-plan-20261213.json)의 기사마다 한 번 저장한다. 승인 기사만 다룬다.
// 제목·본문·기자·노출시간은 건드리지 않는다. 저장 뒤 다시 열어 확인한다. 기사 사이 5초 쉰다. 세 건 연속 실패하면 멈춘다.
//   종류 keep  : 주 분류 그대로, 참조섹션은 오피니언(S1N7)·기획·특집(S1N29)만 남기고 삭제
//   종류 press : 주 분류를 참조섹션에 있는 보도자료(S1N31)로 바꾸고 참조섹션 전부 삭제
//   종류 main  : 참조섹션에 있는 문화(S1N4)·스포츠(S1N10)를 주 분류로 바꾸고, 참조섹션은 오피니언·기획·특집만 남기고 삭제
//   CDP_ROOT=http://[::1]:9222 node scripts/jb-ref-clean-20261213.mjs [--one 번호] [--dry]
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const lib = await import('./' + fs.readdirSync('scripts').find((f) => f.includes('기자와분류-바꾼다')));
const { 서식주소, 상태글, 골라넣기글, 승인고르기글, 저장누르기글 } = lib;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const planPath = process.env.JB_PLAN || 'docs/자국/jb-ref-clean-plan-20261213.json';
const logPath = 'docs/자국/jb-ref-clean-done-20261213.json';
const args = process.argv.slice(2);
const one = args.includes('--one') ? args[args.indexOf('--one') + 1] : null;
const dry = args.includes('--dry');
const done = fs.existsSync(logPath) ? JSON.parse(fs.readFileSync(logPath, 'utf8')) : [];
const KEEP = new Set(['S1N7', 'S1N29']);
const readRefs = "(() => JSON.stringify([...document.querySelectorAll('#refer-section-list-div .refer-section-div')].map((d) => [...d.querySelectorAll('select')].map((s) => ({ v: s.value, t: ((s.selectedOptions[0] || {}).text || '').trim() })))))()";
// delete every reference row whose 1st-level code is not in keep (keep = [] deletes all rows)
const dropRefs = (keep) => "(() => { const keep = " + JSON.stringify(keep) + "; let n = 0; for (let k = 0; k < 20; k++) { const d = [...document.querySelectorAll('#refer-section-list-div .refer-section-div')].find((x) => { const s = x.querySelector('select'); return !keep.includes(s ? s.value : ''); }); if (!d) break; const b = d.querySelector('.refer-section-del-button'); if (!b) return 'no button'; b.click(); n++; } return String(n); })()";
const names = (refs) => refs.filter((r) => r[0] && r[0].v).map((r) => r.map((c) => c.t).filter(Boolean).join(' > ')).join(' / ');

async function doOne(x) {
  return 새탭에서(서식주소(x.번호), async (c) => {
    c.듣기('Page.javascriptDialogOpening', () => { c.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await 자리잡기(c, { 최대: 45000 }); await wait(3500);
    const before = JSON.parse(String(await 재기(c, 상태글, 25000)));
    const refs = JSON.parse(String(await 재기(c, readRefs, 25000)));
    if (!before.승인) return { ok: false, skip: true, msg: 'not approved - untouched' };
    const real = refs.filter((r) => r[0] && r[0].v);
    let main1 = before.섹션1, main2 = before.섹션2, serial = null, keep = [...KEEP];
    if (x.종류 === 'press') {
      const r = real.find((q) => q[0].v === 'S1N31');
      if (!r) return { ok: false, msg: 'no press reference row: ' + names(refs), before };
      main1 = 'S1N31'; main2 = (r[1] && r[1].v) || ''; serial = (r[2] && r[2].v) || null; keep = [];
    } else if (x.종류 === 'main') {
      const r = real.find((q) => q[0].v === 'S1N4' || q[0].v === 'S1N10');
      if (!r) { if (before.섹션1 === 'S1N4' || before.섹션1 === 'S1N10') { /* already main - fall through to cleaning */ } else return { ok: false, msg: 'no culture/sports reference row: ' + names(refs), before }; }
      else { main1 = r[0].v; main2 = (r[1] && r[1].v) || ''; serial = (r[2] && r[2].v) || null; }
    }
    const willDrop = real.filter((r) => !keep.includes(r[0].v));
    const mainChange = main1 !== before.섹션1 || (main2 || '') !== (before.섹션2 || '');
    const plan = (mainChange ? 'main ' + before.섹션1글 + ' > ' + before.섹션2글 + ' -> ' + main1 + '/' + main2 + ' ; ' : '') + 'drop [' + names(willDrop) + '] keep [' + names(real.filter((r) => keep.includes(r[0].v))) + ']';
    if (!mainChange && !willDrop.length) return { ok: true, msg: 'nothing to do - ' + plan, before, refsBefore: names(refs) };
    if (dry) return { ok: true, dry: true, msg: 'dry - ' + plan, before, refsBefore: names(refs) };
    if (mainChange) {
      if (!main2 && main1 !== 'S1N31') return { ok: false, msg: 'reference row has no 2nd-level code', before };
      let r = String(await 재기(c, 골라넣기글('#sectionCode', main1), 25000)); if (r !== '골랐다') return { ok: false, msg: 'main 1st ' + r, before }; await wait(3000);
      if (main2) { r = String(await 재기(c, 골라넣기글('#subSectionCode', main2), 25000)); if (r !== '골랐다') return { ok: false, msg: 'main 2nd ' + r, before }; await wait(2000); }
      if (serial) { await 재기(c, 골라넣기글('#serialCode', serial), 25000); await wait(1000); }
    }
    const n = String(await 재기(c, dropRefs(keep), 25000)); await wait(1200);
    const left = JSON.parse(String(await 재기(c, readRefs, 25000))).filter((r) => r[0] && r[0].v);
    if (left.some((r) => !keep.includes(r[0].v))) return { ok: false, msg: 'rows not removed on screen (' + n + ' clicks) - not saved', before };
    await 재기(c, 승인고르기글, 25000);
    const s = String(await 재기(c, 저장누르기글, 25000));
    if (s !== '눌렀다') return { ok: false, msg: 'save not pressed ' + s, before };
    await wait(9000);
    await c.보내기('Page.navigate', { url: 서식주소(x.번호) }).catch(() => {}); await wait(4000); await 자리잡기(c, { 최대: 60000 }); await wait(3500);
    const after = JSON.parse(String(await 재기(c, 상태글, 25000)));
    const refsAfter = JSON.parse(String(await 재기(c, readRefs, 25000))).filter((r) => r[0] && r[0].v);
    const bad = [];
    if (after.섹션1 !== main1 || (after.섹션2 || '') !== (main2 || '')) bad.push('main is ' + after.섹션1 + '/' + after.섹션2);
    if (refsAfter.some((r) => !keep.includes(r[0].v))) bad.push('refs left ' + names(refsAfter));
    for (const k of ['기자명', '제목', '노출날']) if (after[k] !== before[k]) bad.push(k + ' changed');
    if (!after.승인) bad.push('fell to unapproved');
    return { ok: !bad.length, msg: bad.length ? bad.join(' ; ') : 'done - ' + plan, before, refsBefore: names(refs), mainAfter: after.섹션1글 + ' > ' + after.섹션2글, refsAfter: names(refsAfter), timeChanged: after.노출시각 !== before.노출시각 ? before.노출시각 + ' -> ' + after.노출시각 : '' };
  });
}

const plan = JSON.parse(fs.readFileSync(planPath, 'utf8')).filter((x) => !one || x.번호 === one).filter((x) => dry || !done.some((y) => y.번호 === x.번호 && y.ok && !y.dry));
console.log('targets ' + plan.length + (dry ? ' (dry)' : ''));
let okN = 0, failRun = 0, failN = 0;
for (const x of plan) {
  let r; try { r = await doOne(x); } catch (e) { r = { ok: false, msg: String(e.message).slice(0, 140) }; }
  console.log((r.ok ? 'OK ' : 'NG ') + x.월 + ' ' + x.번호 + ' ' + x.종류 + ' - ' + r.msg);
  done.push({ 번호: x.번호, 월: x.월, 종류: x.종류, ok: !!r.ok, dry: !!r.dry, skip: !!r.skip, msg: r.msg, main: r.before ? r.before.섹션1글 + ' > ' + r.before.섹션2글 : null, refsBefore: r.refsBefore || null, mainAfter: r.mainAfter || null, refsAfter: r.refsAfter ?? null, when: new Date().toLocaleString('sv-SE') });
  fs.writeFileSync(logPath, JSON.stringify(done, null, 1));
  if (r.ok) { okN += 1; failRun = 0; } else { failN += 1; if (!r.skip) failRun += 1; }
  if (failRun >= 3) { console.log('three failures in a row - stop'); break; }
  await wait(5000);
}
console.log('END ok ' + okN + ' fail ' + failN + ' of ' + plan.length);
