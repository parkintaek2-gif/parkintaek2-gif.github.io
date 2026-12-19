// jb-reassign-dec-천성남-20261219.mjs — 천성남 기자의 12월 보도자료 12건을 이지효 기자로 바꾼다.
// 사장님 2026-12-19 「88건 기준으로 해서 12건을 이지효 기자로 기자명 바꿔」 (천성남 기자 12월 100건 → 88건)
// 기자명과 본문 첫머리 표기만 바꾼다. 미승인 기사는 건드리지 않는다. 최근 기사부터 12건.
import fs from 'node:fs';
import { 한건바꾸기 } from './중부매일-기자와분류-바꾼다.mjs';
const 몇 = 12; const 기록 = 'docs/자국/jb-reassign-dec-천성남-20261219.jsonl';
const a = JSON.parse(fs.readFileSync('docs/자국/jb-reassign-reporters-20261215.json', 'utf8')).계정['이지효'];
const 목록 = JSON.parse(fs.readFileSync('docs/자국/jb-천성남-12월-보도자료-20261219.json', 'utf8')).것.filter((x) => /［중부매일 천성남 기자］/.test(x.줄));
const 된 = fs.existsSync(기록) ? fs.readFileSync(기록, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
let n = 된.filter((x) => x.ok).length; const 본 = new Set(된.map((x) => x.번호));
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
for (const x of 목록) {
  if (n >= 몇) break; if (본.has(x.번호)) continue;
  let r; try { r = await 한건바꾸기(x.번호, { 기자: { id: a.id, 이름: a.이름, 메일: a.메일 }, 본문기자: { 옛: '천성남', 새: '이지효' }, 승인일때만: true, 지금기자: '천성남' }); } catch (e) { r = { 된것: false, 말: '🔴 ' + String(e.message).slice(0, 80) }; }
  const 줄 = { 번호: x.번호, 제목: x.제목, ok: !!r.된것, 말: r.말, 때: new Date().toLocaleString('sv-SE') };
  fs.appendFileSync(기록, JSON.stringify(줄) + '\n'); if (줄.ok) n += 1;
  console.log(n + '/' + 몇 + ' ' + x.번호 + ' ' + (줄.ok ? '🟢' : '🔴') + ' ' + r.말 + ' | ' + x.제목.slice(0, 30));
  if (/노출시간이 바뀌었다|미승인으로 떨어졌다/.test(String(r.말))) { console.log('🔴 안전 정지'); process.exitCode = 1; break; }
  await 쉰다(4000);
}
console.log('끝 · 바꾼 것 ' + n + '건');
