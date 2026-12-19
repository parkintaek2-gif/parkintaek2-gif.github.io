// 제휴 언론사 30곳의 한 달 기사를 차례로 받는다(동시에 N줄). 끝난 곳은 건너뛴다.
// 사장님 2026-12-19 「2월, 5월, 11월 집계를 추가로 해서 1인당 적정기사량의 예측치의 정확도를 높여」
// 사용: node scripts/naver-cp30-run.mjs <YYYYMM> [동시 수=5]   자료는 C:/Users/User/naver-cp30/<YYYYMM>/
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const ym = process.argv[2]; const 동시 = Number(process.argv[3] || 5); const dir = 'C:/Users/User/naver-cp30/' + ym;
if (!/^2026(0[1-9]|1[0-2])$/.test(ym)) { console.log('월을 YYYYMM 으로 준다'); process.exit(1); }
fs.mkdirSync(dir, { recursive: true });
const L = 'chosun:023 joongang:025 donga:020 hankookilbo:469 khan:032 hani:028 segye:022 kmib:005 mk:009 hankyung:015 sedaily:011 heraldbiz:016 asiae:277 mt:008 edaily:018 bizwatch:648 mbc:214 sbs:055 dgmbc:657 jmbc:659 cjb:655 jibs:661 ikbc:660 kado:654 kwnews:087 kyeonggi:666 kookje:658 daejonilbo:656 imaeil:088 busan:082'.split(' ').map((x) => x.split(':'));
const 끝났나 = (t) => fs.existsSync(`${dir}/log_${t}.txt`) && fs.readFileSync(`${dir}/log_${t}.txt`, 'utf8').includes('끝 ' + t);
const 만 = (process.env.CP30_ONLY || '').split(',').filter(Boolean);
const 줄 = (만.length ? 만.map((t) => L.find((x) => x[0] === t)).filter(Boolean) : L).filter(([t]) => !끝났나(t)); const 적는다 = (s) => { fs.appendFileSync(`${dir}/run.log`, new Date().toLocaleString('sv-SE') + ' ' + s + '\n'); console.log(s); };
적는다(`시작 ${ym} · 남은 곳 ${줄.length} · 동시 ${동시}`);
const 하나 = () => new Promise((풀) => { const x = 줄.shift(); if (!x) return 풀(); const [t, o] = x; const 기록 = fs.openSync(`${dir}/log_${t}.txt`, 'w'); const p = spawn(process.execPath, ['scripts/naver-cp30-collect.mjs', o, t, ym, dir], { stdio: ['ignore', 기록, 기록] }); p.on('exit', () => { 적는다('끝 ' + t); 하나().then(풀); }); });
await Promise.all(Array.from({ length: 동시 }, 하나));
적는다('전부끝 ' + ym);
