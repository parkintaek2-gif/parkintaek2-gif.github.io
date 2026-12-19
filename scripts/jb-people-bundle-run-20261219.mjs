// jb-people-bundle-run-20261219.mjs — 같은 날 같은 종류의 사람들 기사를 1건으로 묶고, 합쳐진 기사를 미승인으로 돌린다(삭제하지 않는다).
// 사장님 2026-12-19 「결혼·부음·인사 기사>>>카테고리 바꾸고, 같은 날의 인사 등은 기사 1건으로 묶어」
// 묶음 하나씩: 묶는다 → 성공하면 그 묶음의 나머지를 내린다. 실패하면 그 묶음은 건드리지 않고 넘어간다.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const { 묶음 } = JSON.parse(fs.readFileSync('docs/자국/중부매일-사람들묶기-20261219b/묶음.json', 'utf8'));
const 기록 = 'docs/자국/중부매일-사람들묶기-20261219b/실행기록.jsonl';
const 된 = fs.existsSync(기록) ? fs.readFileSync(기록, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
const 됐나 = (일, n) => 된.some((x) => x.일 === 일 && x.번호 === String(n) && x.ok);
const 돌린다 = (인자) => { const r = spawnSync(process.execPath, ['scripts/jb-people-bundle-all-20261219.mjs', 인자], { encoding: 'utf8' }); return String(r.stdout || '') + String(r.stderr || ''); };
const 적는다 = (o) => { fs.appendFileSync(기록, JSON.stringify({ ...o, 때: new Date().toLocaleString('sv-SE') }) + '\n'); console.log(o.일, o.번호, o.ok ? '🟢' : '🔴', o.말); };
for (const [a, bs] of Object.entries(묶음)) {
  if (!됐나('묶음', a)) { const t = 돌린다('--묶는다=' + a); const ok = /🟢 묶었다/.test(t); 적는다({ 일: '묶음', 번호: String(a), ok, 말: t.trim().split('\n').pop().slice(0, 120) }); if (!ok) continue; }
  for (const b of bs) { if (됐나('내림', b)) continue; let t = 돌린다('--내린다=' + b); if (/공개 화면에 아직/.test(t)) { await new Promise((r) => setTimeout(r, 60000)); t = 돌린다('--내린다=' + b); } 적는다({ 일: '내림', 번호: String(b), ok: /🟢 미승인/.test(t), 말: t.trim().split('\n').pop().slice(0, 120) }); }
}
console.log('BUNDLE-DONE');
