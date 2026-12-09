// 참조섹션 정리를 끝까지 돌린다. CMS 가 잠깐 끊겨(503) 정리가 멈추면 5분 쉬고 접속을 확인한 뒤 이어서 한다.
// 접속 문제로 생긴 실패(「결과 줄이 없다」)는 다시 시도하도록 실패 목록에서 뺀다. 그 밖의 실패는 남겨 둔다.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 진행곳 = path.join(뿌리, 'docs/자국/중부매일-참조섹션-지울대상-8~11월-진행.json');
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
for (let 회 = 1; 회 <= 12; 회 += 1) {
  const j = JSON.parse(fs.readFileSync(진행곳, 'utf8'));
  for (const [n, v] of Object.entries(j.탈)) if (v === '결과 줄이 없다' || v.includes('→ null')) delete j.탈[n];
  fs.writeFileSync(진행곳, JSON.stringify(j, null, 1));
  const r = spawnSync(process.execPath, [path.join(뿌리, 'scripts', 'run-jb-refer-clean.mjs')], { cwd: 뿌리, encoding: 'utf8', timeout: 6 * 3600 * 1000 });
  process.stdout.write(String(r.stdout || '') + String(r.stderr || ''));
  if (r.status === 0) { console.log('[이어돌리기] 끝까지 돌았다(' + 회 + '회차)'); break; }
  console.log('[이어돌리기] ' + 회 + '회차가 멈췄다 — 5분 쉬고 접속을 확인한다');
  for (let k = 0; k < 12; k += 1) {
    await 쉰다(5 * 60 * 1000);
    const c = spawnSync(process.execPath, [path.join(뿌리, 'scripts', '중부매일-CMS-접속-본다.mjs')], { cwd: 뿌리, encoding: 'utf8', timeout: 120000 });
    if (String(c.stdout || '').includes('상태 200')) break;
    console.log('[이어돌리기] CMS 가 아직 열리지 않는다');
  }
}
