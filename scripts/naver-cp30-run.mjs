// 제휴 언론사 30곳의 한 달 기사를 차례로 받는다(동시에 N줄). 끝난 곳은 건너뛴다.
// 사장님 2026-12-19 「2월, 5월, 11월 집계를 추가로 해서 1인당 적정기사량의 예측치의 정확도를 높여」
// 사용: node scripts/naver-cp30-run.mjs <YYYYMM> [동시 수=5]   자료는 C:/Users/User/naver-cp30/<YYYYMM>/
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const ym = process.argv[2]; const 동시 = Number(process.argv[3] || 5); const dir = 'C:/Users/User/naver-cp30/' + ym;
if (!/^2026(0[1-9]|1[0-2])$/.test(ym)) { console.log('월을 YYYYMM 으로 준다'); process.exit(1); }
if (fs.existsSync('C:/Users/User/naver-cp30/HOLD-' + ym) && !process.env.CP30_SET) { console.log('보류 표시가 있어 돌지 않는다 ' + ym); process.exit(0); }
fs.mkdirSync(dir, { recursive: true });
const L = 'chosun:023 joongang:025 donga:020 hankookilbo:469 khan:032 hani:028 segye:022 kmib:005 mk:009 hankyung:015 sedaily:011 heraldbiz:016 asiae:277 mt:008 edaily:018 bizwatch:648 mbc:214 sbs:055 dgmbc:657 jmbc:659 cjb:655 jibs:661 ikbc:660 kado:654 kwnews:087 kyeonggi:666 kookje:658 daejonilbo:656 imaeil:088 busan:082'.split(' ').map((x) => x.split(':'));
/* 사장님 2026-12-19 「해야지」 — 뉴스콘텐츠제휴사 84곳 전체. 먼저 받은 30곳 밖의 54곳(통신·방송·인터넷/IT·매거진·전문지 등) */
const L54 = 'yna:001 newsis:003 news1:421 fnnews:014 chosunbiz:366 ytn:052 munhwa:021 seoul:081 nocut:079 dailian:119 inews24:031 dt:029 etnews:030 kbs:056 mbn:057 jtbc:437 yonhapnewstv:422 channela:449 wowtv:215 sbsbiz:374 tvchosun:448 tf:629 zdnet:092 ddaily:138 ohmynews:047 pressian:002 joseilbo:123 mediatoday:006 sidae:417 bloter:293 koreaherald:044 koreajoongangdaily:640 kormedi:296 healthchosun:346 nongmin:662 womennews:310 dongascience:584 mkeconomy:024 hankyungbiz:050 economist:243 sisajournal:586 sisain:308 weeklychosun:053 weeklydonga:037 weeklykh:033 shindonga:262 joongangsunday:353 h21:036 thescoop:665 ladykh:145 san:094 journalist:127 newstapa:607 ildaro:007'.split(' ').map((x) => x.split(':'));
if (process.env.CP30_SET === 'extra54') { L.length = 0; L.push(...L54); }
const 끝났나 = (t) => fs.existsSync(`${dir}/log_${t}.txt`) && fs.readFileSync(`${dir}/log_${t}.txt`, 'utf8').includes('끝 ' + t);
const 만 = (process.env.CP30_ONLY || '').split(',').filter(Boolean);
const 줄 = (만.length ? 만.map((t) => L.find((x) => x[0] === t)).filter(Boolean) : L).filter(([t]) => !끝났나(t)); const 적는다 = (s) => { fs.appendFileSync(`${dir}/${process.env.CP30_SET === 'extra54' ? 'run54.log' : 'run.log'}`, new Date().toLocaleString('sv-SE') + ' ' + s + '\n'); console.log(s); };
적는다(`시작 ${ym} · 남은 곳 ${줄.length} · 동시 ${동시}`);
const 하나 = () => new Promise((풀) => { const x = 줄.shift(); if (!x) return 풀(); const [t, o] = x; const 기록 = fs.openSync(`${dir}/log_${t}.txt`, 'w'); const p = spawn(process.execPath, ['scripts/naver-cp30-collect.mjs', o, t, ym, dir], { stdio: ['ignore', 기록, 기록] }); p.on('exit', () => { 적는다('끝 ' + t); 하나().then(풀); }); });
await Promise.all(Array.from({ length: 동시 }, 하나));
적는다('전부끝 ' + ym);
