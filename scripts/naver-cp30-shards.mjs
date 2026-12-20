// 기사가 많은 언론사를 여러 조각으로 나눠 동시에 받는다(목록 ids 파일이 이미 있어야 한다).
// 사용: node scripts/naver-cp30-shards.mjs <YYYYMM> <조각수> <tag:oid> [<tag:oid> ...]
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const [ym, n, ...곳] = process.argv.slice(2); const dir = 'C:/Users/User/naver-cp30/' + ym; const N = Number(n);
await Promise.all(곳.map(async (kv) => { const [t, o] = kv.split(':');
  await Promise.all(Array.from({ length: N }, (_, i) => new Promise((풀) => { const 기록 = fs.openSync(`${dir}/log_${t}.s${i}.txt`, 'w');
    spawn(process.execPath, ['scripts/naver-cp30-collect.mjs', o, t, ym, dir], { stdio: ['ignore', 기록, 기록], env: { ...process.env, SHARD: `${i}/${N}` } }).on('exit', 풀); })));
  const 받은 = new Set(fs.readdirSync(dir).filter((f) => f.startsWith(`rows_${t}_${ym}`)).flatMap((f) => fs.readFileSync(`${dir}/${f}`, 'utf8').split('\n').map((l) => l.split('\t')[0]).filter(Boolean)));
  const 전체 = fs.readFileSync(`${dir}/ids_${t}.txt`, 'utf8').split('\n').filter(Boolean).length;
  fs.appendFileSync(`${dir}/log_${t}.txt`, `\n끝 ${t} ${전체} (조각 ${N}개 · 받은 것 ${받은.size})\n`); console.log('끝', t, 전체, 받은.size); }));
console.log('조각 전부끝', ym);
