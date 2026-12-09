/**
 * run-jb-pej-2300.mjs — 박은지 기자 7~11월 기사 재분류 상황을 CMS에서 세어 사장님께 메일로 보고한다. 세기만 한다. 아무것도 바꾸지 않는다.
 * 사장님 2026-12-08 「박은지 기자 건 23시50분까지 보도자료 재분류 지시 취소 / 일단 23시에 재분류 상황 체크해」
 * PC 예약 작업 SeoulMarkets-jb-pej-2300 이 23:00 에 한 번 부른다.
 *   JB_NO_SEND=1 node --env-file=.env scripts/run-jb-pej-2300.mjs   (메일을 보내지 않는다)
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.CDP_ROOT = process.env.CDP_ROOT || 'http://[::1]:9222';
const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 월들 = ['07', '08', '09', '10', '11'];
const 앞값 = { '07': 37, '08': 16, '09': 13, '10': 0, '11': 0 }; // 22시 확인 때의 초과 건수
let 오류 = '';
try { execFileSync(process.execPath, [path.join(뿌리, 'scripts', '중부매일-분류변경-검수목록.mjs'), '박은지', ...월들.map((m) => '2026-' + m)], { cwd: 뿌리, env: process.env, encoding: 'utf8', timeout: 15 * 60 * 1000 }); }
catch (e) { 오류 = String(e.message).slice(0, 160); }
const 줄 = [];
const 때 = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
줄.push('사장님, 박은지 기자 기사 재분류 상황을 ' + 때 + '에 CMS에서 확인한 결과입니다. 세기만 했고 기사는 한 건도 바꾸지 않았습니다.');
줄.push('');
let 남음 = 0; let 달라짐 = 0;
if (오류) 줄.push('CMS에서 목록을 받지 못했습니다. 원인: ' + 오류);
else {
  줄.push('1. 월별 현황');
  for (const m of 월들) {
    const 곳 = path.join(뿌리, 'docs/자국/중부매일-분류변경-검수-20261207/박은지-2026-' + m + '.json');
    const j = JSON.parse(fs.readFileSync(곳, 'utf8'));
    const a = Array.isArray(j) ? j : Object.values(j).find(Array.isArray);
    const 신선 = Date.now() - fs.statSync(곳).mtimeMs < 20 * 60 * 1000;
    const 보 = a.filter((x) => x.섹션 === '보도자료').length;
    const 초 = Math.max(0, a.length - 보 - 70);
    남음 += 초; if (초 !== 앞값[m]) 달라짐 += 1;
    줄.push('- ' + Number(m) + '월: 전체 ' + a.length + '건, 보도자료 ' + 보 + '건, 일반 ' + (a.length - 보) + '건, 70건 초과 ' + (초 > 0 ? 초 + '건' : '없습니다') + ' (22시에는 ' + (앞값[m] > 0 ? 앞값[m] + '건' : '없음') + ')' + (신선 ? '' : ' ※ 이 월은 새로 받지 못해 앞서 받은 값입니다'));
  }
  줄.push('');
  줄.push('2. 판단');
  줄.push(남음 === 0 ? '- 다섯 월 모두 70건 이하입니다. 재분류가 끝났습니다.' : '- 아직 70건을 넘는 기사가 모두 ' + 남음 + '건 남아 있습니다.' + (달라짐 ? ' 22시 이후 바뀐 월이 ' + 달라짐 + '곳 있습니다.' : ' 22시 이후 바뀐 것은 없습니다.'));
  줄.push('- 23시 50분까지 제가 보도자료로 재분류하라는 지시는 취소하신 대로 하지 않았습니다.');
}
const 글곳 = path.join(뿌리, 'docs/자국/중부매일-박은지-23시확인-20261208.txt');
fs.writeFileSync(글곳, 줄.join('\n') + '\n');
console.log(줄.join('\n'));
if (process.env.JB_NO_SEND) process.exit(0);
const { 메일보내기 } = await import('../src/lib/gmail-send.mjs');
const r = await 메일보내기({ 받는곳: 'parkintaek2@gmail.com', 제목: '박은지 기자 재분류 상황 23시 확인 — ' + (오류 ? '확인하지 못했습니다' : 남음 === 0 ? '모두 70건 이하' : '초과 ' + 남음 + '건 남음'), 글: fs.readFileSync(글곳, 'utf8'), 보내는곳: 'admin@klifedesign.net', 이름: 'KLifeDesign', 대신할주소: 'admin@klifedesign.net' });
console.log(r.ok ? '✅ 보냈다 ' + r.id : '🔴 메일 실패 ' + r.왜);
fs.appendFileSync(path.join(뿌리, 'docs/보낸메일.tsv'), [new Date().toLocaleString('sv-SE').slice(0, 16), 'admin@klifedesign.net', 'parkintaek2@gmail.com', '박은지 기자 재분류 상황 23시 확인', r.id || '실패'].join(String.fromCharCode(9)) + String.fromCharCode(10));
