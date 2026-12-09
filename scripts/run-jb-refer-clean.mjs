// run-jb-refer-clean.mjs — 8~11월 보도자료 기사에 남은 참조섹션을 묶음으로 지운다.
// 사장님 2026-12-08 「8~11월은 이미 5% 넘었으니 보도자료 재분류하지마」 「중복 정리>>>>보도자료만 남겨야지」
// 대상: docs/자국/중부매일-참조섹션-지울대상-8~11월-20261208.json (대표 분류가 보도자료인데 다른 분류에도 걸린 기사)
// 한 번에 10건씩 중부매일-참조섹션-지운다.mjs 를 부르고, 끝난 번호는 진행 파일에 적어 다시 돌려도 건너뛴다.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 대상 = JSON.parse(fs.readFileSync(path.join(뿌리, process.env.JB_REFER_TARGET || 'docs/자국/중부매일-참조섹션-지울대상-8~11월-20261208.json'), 'utf8')).map((x) => String(x.번호));
const 진행곳 = path.join(뿌리, process.env.JB_REFER_PROGRESS || 'docs/자국/중부매일-참조섹션-지울대상-8~11월-진행.json');
const 진행 = fs.existsSync(진행곳) ? JSON.parse(fs.readFileSync(진행곳, 'utf8')) : { 됨: [], 탈: {} };
const 남은 = 대상.filter((n) => !진행.됨.includes(n) && !진행.탈[n]);
console.log('[' + new Date().toLocaleString('ko-KR') + '] 대상 ' + 대상.length + ' · 끝난 것 ' + 진행.됨.length + ' · 탈 ' + Object.keys(진행.탈).length + ' · 남은 것 ' + 남은.length);
let 연속탈 = 0;
for (let i = 0; i < 남은.length; i += 10) {
  const 묶음 = 남은.slice(i, i + 10);
  const r = spawnSync(process.execPath, [path.join(뿌리, 'scripts', '중부매일-참조섹션-지운다.mjs'), ...묶음], { cwd: 뿌리, env: { ...process.env, CDP_ROOT: 'http://[::1]:9222', CLAUDE_SEAT: '5' }, encoding: 'utf8', timeout: 15 * 60 * 1000 });
  const 글 = String(r.stdout || '') + String(r.stderr || '');
  let 이번됨 = 0;
  for (const n of 묶음) {
    const 줄 = 글.split('\n').find((l) => l.includes(n)) || '';
    if (/^✅/.test(줄.trim())) { 진행.됨.push(n); 이번됨 += 1; } else { 진행.탈[n] = 줄.trim().slice(0, 200) || '결과 줄이 없다'; }
  }
  fs.writeFileSync(진행곳, JSON.stringify(진행, null, 1));
  console.log('[' + new Date().toLocaleTimeString('ko-KR') + '] ' + (i + 묶음.length) + '/' + 남은.length + ' · 이번 묶음 됨 ' + 이번됨 + '/' + 묶음.length);
  연속탈 = 이번됨 === 0 ? 연속탈 + 1 : 0;
  if (연속탈 >= 2) { console.log('🔴 두 묶음 연속으로 하나도 안 됐다 — 멈춘다(접속 상태를 확인할 것)'); process.exit(1); }
}
console.log('끝 · 됨 ' + 진행.됨.length + ' · 탈 ' + Object.keys(진행.탈).length);
