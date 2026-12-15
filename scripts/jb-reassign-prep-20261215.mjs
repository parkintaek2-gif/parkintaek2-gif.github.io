/**
 * jb-reassign-prep-20261215.mjs — 보도자료 기자명 재배정(70건) 실행 전 준비. CMS 는 «읽기만» 한다.
 * 사장님 2026-12-15 「다량의 수정 안하면 어짜피 안돼. 그러니 해야지」 · 착수는 「기자 공지 나간 뒤」.
 *  ① 계획의 기사마다 지금 바이라인(섹션별 목록 기록)이 «준 기자»와 같은지 대조한다
 *  ② 받는 기자마다 그 기자의 기사 하나를 열어 user_id·메일을 읽는다 → docs/자국/jb-reassign-reporters-20261215.json
 *   node scripts/jb-reassign-prep-20261215.mjs [--no-cms]
 */
import fs from 'node:fs';
import { 서식주소, 상태글 } from './중부매일-기자와분류-바꾼다.mjs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const plan = JSON.parse(fs.readFileSync('docs/자국/중부매일-보도자료-기자명-재배정-70건-20261215.json', 'utf8'));
const d = 'docs/자국/중부매일-섹션별-기사목록-2026/';
const by = new Map();
for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.json'))) for (const [n, , b] of JSON.parse(fs.readFileSync(d + f, 'utf8')).것) if (!by.has(String(n))) by.set(String(n), String(b || ''));
const 이름 = (b) => b.replace(/\s*(수습)?기자\s*$/, '').trim();

let 총 = 0; const 어긋 = []; const 없음 = []; const 받 = new Set(); const 중복 = new Map();
for (const g of plan.배정) {
  받.add(g.받);
  for (const n of g.번호들) {
    총 += 1; 중복.set(n, (중복.get(n) || 0) + 1);
    if (!by.has(n)) { 없음.push(n); continue; }
    if (이름(by.get(n)) !== g.준) 어긋.push([n, g.월, g.준, by.get(n)]);
  }
}
const 두번 = [...중복].filter(([, k]) => k > 1);
console.log('계획 ' + 총 + '건 · 목록에 없음 ' + 없음.length + ' · 준 기자와 다름 ' + 어긋.length + ' · 두 번 나온 번호 ' + 두번.length + ' · 받는 기자 ' + 받.size + '명');
for (const x of 어긋.slice(0, 15)) console.log('  다름', x.join(' | '));

const 계정 = {};
if (!process.argv.includes('--no-cms')) {
  for (const 사람 of [...받].sort()) {
    const 후보 = [...by].filter(([, b]) => b.trim() === 사람 + ' 기자').map(([n]) => n).sort().reverse();
    if (!후보.length) { 계정[사람] = { 말: '🔴 그 기자 이름의 기사가 목록에 없다' }; console.log('■ ' + 사람 + ' — 기사 없음'); continue; }
    const n = 후보[0];
    try {
      const s = await 새탭에서(서식주소(n), async (c) => { await 자리잡기(c, { 최대: 45000 }); await 쉰다(3000); return JSON.parse(String(await 재기(c, 상태글, 25000))); });
      계정[사람] = { id: s.기자id, 이름: s.기자명, 메일: s.기자메일, 본기사: n };
      console.log('■ ' + 사람 + ' — ' + s.기자명 + ' · ' + s.기자id + ' · ' + (s.기자메일 ? '메일 있음' : '🔴 메일 없음') + ' (' + n + ')');
    } catch (e) { 계정[사람] = { 말: '🔴 ' + String(e.message).slice(0, 80) }; console.log('■ ' + 사람 + ' — 🔴 못 읽음'); }
    await 쉰다(4000);
  }
}
fs.writeFileSync('docs/자국/jb-reassign-reporters-20261215.json', JSON.stringify({ 만든때: new Date().toLocaleString('sv-SE'), 총, 없음, 어긋, 두번, 계정 }, null, 1));
