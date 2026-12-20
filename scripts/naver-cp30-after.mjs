// 사장님 2026-12-19 「9월, 2월만 조사해」 — 9월 84곳이 끝나는 대로 2월 나머지 54곳을 이어 받는다.
// 통신 3사는 목록부터 받아 두고, 9월 통신사 조각이 끝나면 2월도 조각으로 바꾼다.
import fs from 'node:fs';
import { spawn, execSync } from 'node:child_process';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 적는다 = (s) => fs.appendFileSync('logs/naver-after.log', new Date().toLocaleString('ko-KR') + ' ' + s + '\n');
const 든다 = (f, s) => { try { return fs.readFileSync(f, 'utf8').includes(s); } catch { return false; } };
const 돌린다 = (args, env, log) => { const o = fs.openSync(log, 'a'); return spawn(process.execPath, args, { stdio: ['ignore', o, o], env: { ...process.env, ...env } }); };
const 통신 = ['yna:001', 'newsis:003', 'news1:421'];
const 나머지 = process.argv[2];
const 목록받기 = 돌린다(['scripts/naver-cp30-run.mjs', '202602', '3'], { CP30_SET: 'extra54', CP30_ONLY: 'yna,newsis,news1' }, 'logs/naver-after-wire-list.log');
적는다('2월 통신 3사 목록 받기 시작');
const 갈래1 = (async () => {
  while (!든다('logs/naver-slow-h.log', '조각 전부끝 202609')) await 쉰다(60000);
  while (!['yna', 'newsis', 'news1'].every((t) => 든다(`C:/Users/User/naver-cp30/202602/log_${t}.txt`, 'art '))) await 쉰다(30000);
  try { execSync(`taskkill /T /F /PID ${목록받기.pid}`); } catch {}
  await 쉰다(5000);
  적는다('9월 통신사 끝 → 2월 통신사 조각 시작');
  await new Promise((r) => 돌린다(['scripts/naver-cp30-shards.mjs', '202602', '2', ...통신], {}, 'logs/naver-after-wire.log').on('exit', r));
  적는다('2월 통신사 끝');
})();
const 갈래2 = (async () => {
  while (!든다('logs/naver-slow-i.log', '전부끝 202609')) await 쉰다(60000);
  적는다('9월 46곳 끝 → 2월 51곳 시작');
  await new Promise((r) => 돌린다(['scripts/naver-cp30-run.mjs', '202602', '6'], { CP30_SET: 'extra54', CP30_ONLY: 나머지 }, 'logs/naver-after-51.log').on('exit', r));
  적는다('2월 51곳 끝');
})();
await Promise.all([갈래1, 갈래2]); 적는다('전부 끝');
