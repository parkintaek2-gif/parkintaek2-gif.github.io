// 2026-12-20 디스크가 가득 차 01:16 에 멈춘 수집을 이어 받는다. 9월 남은 곳 → 2월 54곳.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const 적는다 = (s) => fs.appendFileSync('logs/naver-resume.log', new Date().toLocaleString('ko-KR') + ' ' + s + '\n');
const 돌린다 = (args, env, log) => new Promise((r) => { const o = fs.openSync(log, 'a'); spawn(process.execPath, args, { stdio: ['ignore', o, o], env: { ...process.env, ...env } }).on('exit', r); });
const 통신 = ['yna:001', 'newsis:003', 'news1:421'];
const [구월, 이월] = process.argv.slice(2);
적는다('9월 이어받기 시작');
await Promise.all([
  돌린다(['scripts/naver-cp30-shards.mjs', '202609', '2', ...통신], {}, 'logs/naver-resume-wire09.log'),
  돌린다(['scripts/naver-cp30-run.mjs', '202609', '6'], { CP30_SET: 'extra54', CP30_ONLY: 구월 }, 'logs/naver-resume-09.log'),
]);
적는다('9월 끝 → 2월 시작');
await Promise.all([
  돌린다(['scripts/naver-cp30-shards.mjs', '202602', '2', ...통신], {}, 'logs/naver-resume-wire02.log'),
  돌린다(['scripts/naver-cp30-run.mjs', '202602', '6'], { CP30_SET: 'extra54', CP30_ONLY: 이월 }, 'logs/naver-resume-02.log'),
]);
적는다('전부 끝');
