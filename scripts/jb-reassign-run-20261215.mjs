/**
 * jb-reassign-run-20261215.mjs — 보도자료 기자명 재배정(1인당 70건) 3,856건을 CMS 에 적용한다.
 * 사장님 2026-12-15 「다량의 수정 안하면 어짜피 안돼. 그러니 해야지」 · 착수 「기자 공지 나간 뒤」 ⛔ 그 전에는 --dry 만.
 * 바꾸는 것: 바이라인 이름·메일·user_id, 본문 첫머리 ［중부매일 ○○○ 기자］의 이름. 제목·분류·본문 나머지는 그대로.
 * 승인 기사만 바꾼다(승인 그대로). 미승인 기사는 건드리지 않고 기록만 한다.
 * 이어 하기: 기록 파일의 된 번호는 건너뛴다. 연속 5건 실패면 멈춘다(접속 차단 의심).
 *   CDP_ROOT=http://[::1]:9222 node scripts/jb-reassign-run-20261215.mjs [--dry] [--월 3] [--최대 N]
 */
import fs from 'node:fs';
import { 한건바꾸기 } from './중부매일-기자와분류-바꾼다.mjs';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 인자 = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const dry = process.argv.includes('--dry');
const 월만 = 인자('--월') ? Number(인자('--월')) : null;
const 최대 = 인자('--최대') ? Number(인자('--최대')) : Infinity;
const plan = JSON.parse(fs.readFileSync('docs/자국/중부매일-보도자료-기자명-재배정-70건-20261215.json', 'utf8'));
const 계정 = JSON.parse(fs.readFileSync('docs/자국/jb-reassign-reporters-20261215.json', 'utf8')).계정;
const 기록곳 = 'docs/자국/jb-reassign-done-20261215.jsonl';
const 된 = new Set(fs.existsSync(기록곳) ? fs.readFileSync(기록곳, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((x) => x.ok || x.미승인).map((x) => x.번호) : []);

const 할 = [];
for (const g of plan.배정) { if (월만 && g.월 !== 월만) continue; for (const n of g.번호들) if (!된.has(n)) 할.push({ 번호: n, 월: g.월, 준: g.준, 받: g.받 }); }
for (const x of 할) { const a = 계정[x.받]; if (!a || !a.id || !/@jbnews\.com$/.test(a.메일 || '')) { console.log('🔴 받는 기자 계정이 없다: ' + x.받); process.exit(1); } }
console.log((dry ? '[시험] ' : '') + '남은 ' + 할.length + '건 (이미 된 ' + 된.size + '건)');
if (dry) { const 묶 = {}; for (const x of 할) { const k = x.월 + '월 ' + x.준 + '→' + x.받; 묶[k] = (묶[k] || 0) + 1; } for (const [k, v] of Object.entries(묶)) console.log('  ' + k + ' ' + v); process.exitCode = 0; }
else {
  let 연속 = 0; let k = 0;
  for (const x of 할) {
    if (k >= 최대) break; k += 1;
    const a = 계정[x.받];
    let r;
    try { r = await 한건바꾸기(x.번호, { 기자: { id: a.id, 이름: a.이름, 메일: a.메일 }, 본문기자: { 옛: x.준, 새: x.받 }, 승인일때만: true }); }
    catch (e) { r = { 된것: false, 말: '🔴 ' + String(e.message).slice(0, 120) }; }
    const 미승인 = /미승인 기사라/.test(r.말 || '');
    const 줄 = { 번호: x.번호, 월: x.월, 준: x.준, 받: x.받, ok: !!r.된것, 미승인, 말: r.말, 때: new Date().toLocaleString('sv-SE') };
    fs.appendFileSync(기록곳, JSON.stringify(줄) + '\n');
    console.log(k + ' ' + x.번호 + ' ' + x.준 + '→' + x.받 + ' ' + (r.된것 ? '🟢' : 미승인 ? '⏸' : '🔴') + ' ' + r.말);
    연속 = r.된것 || 미승인 ? 0 : 연속 + 1;
    if (연속 >= 5) { console.log('🔴 연속 5건 실패 — 멈춘다'); break; }
    await 쉰다(4000);
  }
}
