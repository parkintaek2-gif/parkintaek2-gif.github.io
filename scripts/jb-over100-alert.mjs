#!/usr/bin/env node
/**
 * jb-over100-alert.mjs — 중부매일 기자별 월 전체 기사가 100건을 넘으면 바로 메일로 알린다.
 * 사장님 2026-12-21 고정 작업지시 2 「100건/월을 초과하는 기자가 발생하면 바로 알리고(메일로도),
 *   지시에 따라서 기사를 미승인, 기자명 변경을 함」
 * 수치는 매일 01:00 시트 갱신(jb-sheet-daily.mjs)이 CMS에서 센 기록을 읽는다. CMS에 접속하지 않고 아무것도 고치지 않는다.
 * ⛔ 미승인·기자명 변경은 사장님 지시가 온 뒤에만 한다. 이 도구는 알리기만 한다.
 *
 *   node --env-file=.env scripts/jb-over100-alert.mjs            넘은 기자가 새로 생기면 메일을 보낸다
 *   node scripts/jb-over100-alert.mjs --안보낸다                  글만 만든다
 * 한 기자·한 월에 한 번만 알린다(건수가 10건 더 늘 때마다 다시 알린다). 표식 docs/자국/중부매일-100건-알림/<연-월>.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(뿌리);
const 한도 = 100;
const 곳간 = 'docs/자국/중부매일-시트-일일';
const 표식방 = 'docs/자국/중부매일-100건-알림';
const 안보낸다 = process.argv.includes('--안보낸다');

const 기록들 = fs.readdirSync(곳간).filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort();
if (!기록들.length) { console.log('🔴 일일 기록이 없다 — 판정하지 못했다'); process.exit(1); }
const 파일 = 기록들[기록들.length - 1];
const 기록 = JSON.parse(fs.readFileSync(path.join(곳간, 파일), 'utf8'));
const 전날 = String(기록.전날 || '');
const 월 = Number(전날.slice(5, 7)); const 연월 = 전날.slice(0, 7);
if (!월) { console.log('🔴 기록에서 월을 읽지 못했다 — ' + 파일); process.exit(1); }
const 머리 = 월 + '월 전체';
const 사람들 = (기록.칸 || []).filter((k) => k.머리 === 머리)
  .map((k) => ({ 기자: k.기자, 건수: Number(k.잰 ?? k.있던) }))
  .filter((x) => Number.isFinite(x.건수));
if (!사람들.length) { console.log('🔴 「' + 머리 + '」 칸이 기록에 없다 — 판정하지 못했다 (' + 파일 + ')'); process.exit(1); }

const 넘은 = 사람들.filter((x) => x.건수 > 한도).sort((a, b) => b.건수 - a.건수);
fs.mkdirSync(표식방, { recursive: true });
const 표식곳 = path.join(표식방, 연월 + '.json');
const 표식 = fs.existsSync(표식곳) ? JSON.parse(fs.readFileSync(표식곳, 'utf8')) : {};
/* 처음 넘었거나, 지난 알림보다 10건 이상 늘었으면 다시 알린다 */
const 알릴 = 넘은.filter((x) => !(x.기자 in 표식) || x.건수 >= 표식[x.기자] + 10);
console.log('[' + new Date().toLocaleString('sv-SE') + '] ' + 연월 + ' · 기준 ' + 한도 + '건 · 넘은 기자 ' + 넘은.length + '명 · 이번에 알릴 기자 ' + 알릴.length + '명 (기록 ' + 파일 + ', ' + 전날 + '까지)');
if (!알릴.length) process.exit(0);

const 가까운 = 사람들.filter((x) => x.건수 > 한도 - 15 && x.건수 <= 한도).sort((a, b) => b.건수 - a.건수);
const 줄 = [
  '중부매일 ' + 월 + '월 기자별 전체 기사 수가 월 ' + 한도 + '건을 넘은 기자가 있습니다. (' + 전날 + '까지, CMS 집계)',
  '',
  '■ ' + 한도 + '건 초과',
  ...넘은.map((x) => '- ' + x.기자 + ' 기자: ' + x.건수 + '건 (초과 ' + (x.건수 - 한도) + '건)' + (알릴.includes(x) ? '' : ' — 앞서 알림')),
  '',
  ...(가까운.length ? ['■ ' + (한도 - 14) + '~' + 한도 + '건', ...가까운.map((x) => '- ' + x.기자 + ' 기자: ' + x.건수 + '건'), ''] : []),
  '초과분 기사의 미승인 처리와 기자명 변경은 지시하시는 대로 진행하겠습니다.',
  '수치는 매일 01시 「12월~ 기사량」 시트 갱신 때 CMS에서 센 값입니다.',
];
const 글곳 = 'docs/메일-5번-jb-over100-' + 전날.replace(/-/g, '') + '.txt';
fs.writeFileSync(글곳, 줄.join('\n') + '\n');
console.log(줄.join('\n'));
if (안보낸다) process.exit(0);

const r = spawnSync(process.execPath, ['--env-file=.env', 'scripts/send-mail.mjs', '--받는곳=parkintaek2@gmail.com',
  '--제목=[중부매일] 월 ' + 한도 + '건 초과 기자 ' + 넘은.length + '명 — ' + 넘은.map((x) => x.기자 + ' ' + x.건수 + '건').join(', '),
  '--글=' + 글곳, '--봤다', '--흐르게', '--보낸다'], { cwd: 뿌리, encoding: 'utf8', timeout: 5 * 60 * 1000 });
const 말 = String(r.stdout || '') + String(r.stderr || '');
const 보냈나 = r.status === 0 && !/🔴/.test(말);
console.log(보냈나 ? '✅ 메일을 보냈다' : '🔴 메일을 보내지 못했다 — ' + 말.split('\n').filter(Boolean).slice(-3).join(' ').slice(0, 300));
if (보냈나) { for (const x of 알릴) 표식[x.기자] = x.건수; fs.writeFileSync(표식곳, JSON.stringify(표식, null, 1)); }
/* 대화창에서도 알리도록 표식을 남긴다 — 세션이 읽고 지운다 */
fs.writeFileSync(path.join(표식방, '알릴것.txt'), 줄.join('\n') + '\n');
process.exit(보냈나 ? 0 : 1);
