// 9월 이어받기(6줄)가 끝나면 디스크가 찼을 때 시작도 못 한 16곳을 같은 6줄로 받는다 — 동시 12줄을 넘기지 않으려는 순서다.
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
while (!fs.readFileSync('logs/naver-resume-09.log', 'utf8').includes('전부끝 202609')) await 쉰다(30000);
const o = fs.openSync('logs/naver-resume-09b.log', 'a');
await new Promise((r) => spawn(process.execPath, ['scripts/naver-cp30-run.mjs', '202609', '6'], { stdio: ['ignore', o, o], env: { ...process.env, CP30_SET: 'extra54', CP30_ONLY: process.argv[2] } }).on('exit', r));
