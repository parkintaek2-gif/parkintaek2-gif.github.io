// run-jb-feb-press.mjs — 2월 기사 396건을 3일(12월 9·10·11일)에 나눠 보도자료로 재분류한다. 참조섹션도 함께 지운다.
// 사장님 2026-12-09 「2월 전체기사를 400건으로 줄이고…」 「419건+21건으로 맞추자」 「실시해. 사흘에 나눠서 해」
// 대상: docs/자국/중부매일-2월-보도자료-대상-20261209.json (날 칸이 그날 몫). 기록: docs/자국/중부매일-분류변경-기록-2월-<날>.json
// PC 예약 작업 SeoulMarkets-jb-feb-press-1210, -1211 이 14:07 에 부른다. 지난 날 몫 중 안 된 것도 다시 한다.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const d = new Date();
const 오늘 = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const 날들 = ['2026-12-09', '2026-12-10', '2026-12-11'].filter((x) => x <= 오늘);
const env = { ...process.env, CDP_ROOT: process.env.CDP_ROOT || 'http://[::1]:9222', CLAUDE_SEAT: '5', JB_TARGET: 'docs/자국/중부매일-2월-보도자료-대상-20261209.json', JB_LOGTAG: '2월' };
const 기록 = path.join(뿌리, 'docs/jb-feb-press.log');
const 적기 = (s) => { fs.appendFileSync(기록, '[' + new Date().toLocaleString('ko-KR') + '] ' + s + '\n'); console.log(s); };
if (오늘 > '2026-12-13') { 적기('기간 밖 — 하지 않는다'); process.exit(0); }
for (const 날 of 날들) {
  const r = spawnSync(process.execPath, [path.join(뿌리, 'scripts', '중부매일-분류변경-한다.mjs'), '--날', 날], { cwd: 뿌리, env, encoding: 'utf8', timeout: 4 * 60 * 60 * 1000 });
  const 줄 = String(r.stdout || '').split('\n');
  적기(날 + ' 종료 ' + r.status + ' · ' + (줄.filter((l) => /바꾼 것 \d+건/.test(l)).slice(-1)[0] || '끝줄 없음'));
  for (const l of 줄.filter((l) => /^■ \d+ — /.test(l) && !/🟢/.test(l))) 적기('  ' + l.slice(0, 200));
}
const 누 = spawnSync(process.execPath, [path.join(뿌리, 'scripts', '중부매일-분류변경-한다.mjs'), '--누계'], { cwd: 뿌리, env, encoding: 'utf8', timeout: 60000 });
적기(String(누.stdout || '').trim().split('\n').slice(-4).join(' / '));
