#!/usr/bin/env node
/**
 * run-jb-sim-months.mjs — 보도자료 유사도 측정을 월 단위로 끝까지 돌린다.
 * 사장님 2026-12-18 「2월~11월 사람들 빼고 나머지 기사와 보도자로 유사도 조사해. 중부 계정과 1번과 나눠서 해」
 *   node scripts/run-jb-sim-months.mjs 11 10 02 03      (월을 차례로. 결과 docs/자국/중부매일-유사도-2026/보도자료-<월>.json)
 * 측정 도구가 접속 막힘으로 멈추면 15분 쉬고 그 월을 이어서 한다. 한 월에서 진전 없이 8번 멈추면 다음 월로 넘어간다.
 * ⛔ 같은 월을 두 곳에서 동시에 돌리지 않는다(잠금 파일로 막는다).
 */
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const 월들 = process.argv.slice(2).filter((x) => /^\d\d$/.test(x));
const 방 = 'docs/자국/중부매일-유사도-2026/';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 남은 = (월) => { const r = spawnSync(process.execPath, ['scripts/중부매일-유사도-확인한다.mjs', '--보도자료', '--월', 월, '--많아야', '0', '--세기만'], { encoding: 'utf8' }); const m = String(r.stdout).match(/이번에 (\d+)/); return m ? Number(m[1]) : -1; };
for (const 월 of 월들) {
  const 잠금 = 방 + '보도자료-' + 월 + '.lock';
  const 살았나 = (p) => { try { process.kill(Number(p), 0); return true; } catch { return false; } };
  if (fs.existsSync(잠금) && 살았나(fs.readFileSync(잠금, 'utf8'))) { console.log(월 + '월 — 다른 곳에서 돌고 있다. 건너뛴다'); continue; }
  let 헛 = 0; let 앞 = -1;
  for (;;) {
    fs.writeFileSync(잠금, String(process.pid));
    const r = spawnSync(process.execPath, ['scripts/중부매일-유사도-확인한다.mjs', '--보도자료', '--월', 월], { stdio: 'inherit' });
    const n = 남은(월);
    console.log('[' + new Date().toLocaleString('sv-SE') + '] ' + 월 + '월 남은 것 ' + n + ' (종료 코드 ' + r.status + ')');
    if (n <= 0) break;
    헛 = n === 앞 ? 헛 + 1 : 0; 앞 = n;
    if (헛 >= 8) { console.log('🔴 ' + 월 + '월 — 진전 없이 8번 멈췄다. 다음 월로 넘어간다'); break; }
    await 쉰다(15 * 60 * 1000);
  }
  try { fs.unlinkSync(잠금); } catch { /* 없으면 그만 */ }
}
console.log('[' + new Date().toLocaleString('sv-SE') + '] 끝 · ' + 월들.join(' '));
