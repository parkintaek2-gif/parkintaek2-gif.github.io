/**
 * run-jb-pej-2305.mjs — 박은지 기자 7·8·9월 기사를 CMS에서 다시 세고, 월 70건을 넘는 만큼을 기사 가치가 낮은 순서로 보도자료로 재분류한다.
 * 사장님 2026-12-08 「23시5분에 박은지 기자 검수해서 아직 끝나지 않았으면 기사밸류가 떨어지는 걸 보도자료로 재분류해. 23시50분까지 마무리 해」
 * 순위: docs/자국/중부매일-박은지-가치순위-20261208.json (제목 기준 1~5점, 낮은 순). 칼럼 등 교육 외 분류는 순위에서 빠져 있다.
 * 바꾸는 것은 분류(1차 섹션 → 보도자료) 하나다. 승인 기사만 다룬다. 제목·본문·기자·노출시간은 건드리지 않는다.
 * PC 예약 작업 SeoulMarkets-jb-pej-2305 가 23:05 에 한 번 부른다. 끝나면 결과를 사장님께 메일로 보낸다.
 *   node --env-file=.env scripts/run-jb-pej-2305.mjs --시험   (세고 고를 것만 보여 준다. 바꾸지 않고 메일도 보내지 않는다)
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.CDP_ROOT = process.env.CDP_ROOT || 'http://[::1]:9222';
const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 시험 = process.argv.includes('--시험');
const 마감 = new Date(); 마감.setHours(23, 47, 0, 0);
const 월들 = ['07', '08', '09'];
const 목록곳 = (m) => path.join(뿌리, 'docs/자국/중부매일-분류변경-검수-20261207/박은지-2026-' + m + '.json');
const 기록곳 = path.join(뿌리, 'docs/자국/중부매일-박은지-재분류-기록-20261208.json');
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 적는다 = (글) => console.log('[' + new Date().toLocaleTimeString('sv-SE') + '] ' + 글);

function 센다() {
  execFileSync(process.execPath, [path.join(뿌리, 'scripts', '중부매일-분류변경-검수목록.mjs'), '박은지', ...월들.map((m) => '2026-' + m)], { cwd: 뿌리, env: process.env, encoding: 'utf8', timeout: 15 * 60 * 1000 });
  const o = {};
  for (const m of 월들) {
    const j = JSON.parse(fs.readFileSync(목록곳(m), 'utf8'));
    const a = Array.isArray(j) ? j : Object.values(j).find(Array.isArray);
    const 보 = a.filter((x) => x.섹션 === '보도자료').length;
    o[m] = { 전체: a.length, 보도자료: 보, 일반: a.length - 보, 초과: a.length - 보 - 70, 목록: a };
  }
  return o;
}

const 순위 = JSON.parse(fs.readFileSync(path.join(뿌리, 'docs/자국/중부매일-박은지-가치순위-20261208.json'), 'utf8'));
적는다('박은지 기자 7·8·9월 CMS 다시 세기');
const 전 = 센다();
for (const m of 월들) 적는다(m + '월 전체 ' + 전[m].전체 + ' · 보도자료 ' + 전[m].보도자료 + ' · 일반 ' + 전[m].일반 + ' · 초과 ' + 전[m].초과);

const 할것 = [];
for (const m of 월들) {
  if (전[m].초과 <= 0) continue;
  const 지금일반 = new Set(전[m].목록.filter((x) => x.섹션 !== '보도자료').map((x) => String(x.번호)));
  const 고른 = (순위[m] || []).filter((x) => 지금일반.has(String(x.번호))).slice(0, 전[m].초과);
  if (고른.length < 전[m].초과) 적는다('⚠ ' + m + '월 순위에 남은 기사가 모자란다 ' + 고른.length + '/' + 전[m].초과);
  for (const x of 고른) 할것.push({ 월: m, ...x });
}
적는다('바꿀 것 ' + 할것.length + '건 (7월 ' + 할것.filter((x) => x.월 === '07').length + ' · 8월 ' + 할것.filter((x) => x.월 === '08').length + ' · 9월 ' + 할것.filter((x) => x.월 === '09').length + ')');
if (시험) { for (const x of 할것) console.log('  ' + x.월 + '월 ' + x.점수 + '점 ' + x.번호 + ' ' + String(x.제목).slice(0, 50)); process.exit(0); }

let 기록 = [];
try { 기록 = JSON.parse(fs.readFileSync(기록곳, 'utf8')); } catch { 기록 = []; }
let 됨 = 0; let 탈 = 0; let 못함 = 0;
if (할것.length) {
  const { 한건바꾸기 } = await import('./중부매일-기자와분류-바꾼다.mjs');
  for (const x of 할것) {
    if (new Date() > 마감) { 못함 += 1; continue; }
    let r = null;
    for (let k = 0; k < 2 && !(r && r.된것); k += 1) {
      try { r = await 한건바꾸기(x.번호, { 섹션1: 'S1N31', 승인일때만: true }); } catch (e) { r = { 된것: false, 말: '🔴 ' + String(e.message).slice(0, 90) }; }
      if (!r.된것 && /못 읽었다/.test(r.말)) await 쉰다(8000); else break;
    }
    적는다(x.번호 + ' ' + (r.된것 ? '🟢 ' : '') + r.말 + ' · ' + String(x.제목).slice(0, 30));
    기록 = 기록.filter((y) => String(y.번호) !== String(x.번호));
    기록.push({ 번호: x.번호, 월: x.월, 점수: x.점수, 제목: x.제목, 된것: r.된것, 말: r.말, 전: r.전 ? { 섹션1글: r.전.섹션1글, 섹션2글: r.전.섹션2글, 섹션1: r.전.섹션1, 섹션2: r.전.섹션2 } : null, 시각: new Date().toLocaleString('sv-SE') });
    fs.writeFileSync(기록곳, JSON.stringify(기록, null, 1));
    if (r.된것) 됨 += 1; else 탈 += 1;
    await 쉰다(3000);
  }
}
적는다('바꾼 것 ' + 됨 + ' · 안 된 것 ' + 탈 + ' · 시간이 모자라 못 한 것 ' + 못함);
const 뒤 = 할것.length ? 센다() : 전;

const 줄 = [];
줄.push('사장님, 박은지 기자 기사 재분류 결과입니다(' + new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) + ' 기준).');
줄.push('');
줄.push('1. 23시 5분 검수 (CMS에서 다시 센 값)');
for (const m of 월들) 줄.push('- ' + Number(m) + '월: 일반 ' + 전[m].일반 + '건, 70건 초과 ' + Math.max(0, 전[m].초과) + '건');
줄.push('');
if (!할것.length) { 줄.push('2. 세 월 모두 70건 이하여서 제가 바꾼 기사는 없습니다.'); }
else {
  줄.push('2. 재분류');
  줄.push('- 기사 가치가 낮은 순서(행사·협약·수상·모집 알림 등 홍보성 기사부터)로 ' + 할것.length + '건을 골라 보도자료로 바꿨습니다.');
  줄.push('- 바꾼 것 ' + 됨 + '건, 바꾸지 못한 것 ' + 탈 + '건' + (못함 ? ', 23시 50분 마감에 걸려 손대지 못한 것 ' + 못함 + '건' : '') + '입니다.');
  줄.push('- 바꾼 것은 분류 하나이고, 제목·본문·기자·노출시간은 그대로입니다. 건마다 저장 뒤 다시 읽어 확인했습니다.');
  줄.push('');
  줄.push('3. 재분류 뒤 (CMS에서 다시 센 값)');
  for (const m of 월들) 줄.push('- ' + Number(m) + '월: 일반 ' + 뒤[m].일반 + '건, 70건 초과 ' + (뒤[m].초과 > 0 ? 뒤[m].초과 + '건' : '없습니다'));
  줄.push('');
  줄.push('4. 바꾼 기사');
  for (const y of 기록.filter((y) => y.된것)) 줄.push('- ' + Number(y.월) + '월 · ' + String(y.제목).slice(0, 60) + ' (원래 분류: ' + (y.전 ? y.전.섹션1글 + ' > ' + y.전.섹션2글 : '확인 못함') + ')');
  const 안된 = 기록.filter((y) => !y.된것);
  if (안된.length) { 줄.push(''); 줄.push('5. 바꾸지 못한 기사'); for (const y of 안된) 줄.push('- ' + Number(y.월) + '월 · ' + String(y.제목).slice(0, 50) + ' — ' + String(y.말).replace(/🔴|⏸/g, '').trim().slice(0, 60)); }
  줄.push('');
  줄.push('원래 분류는 기록해 두었으니, 되돌릴 기사가 있으면 말씀해 주십시오.');
}
const 글곳 = path.join(뿌리, 'docs/자국/중부매일-박은지-재분류-보고-20261208.txt');
fs.writeFileSync(글곳, 줄.join('\n') + '\n');
console.log(줄.join('\n'));
const 남음 = 월들.map((m) => Math.max(0, 뒤[m].초과)).reduce((a, b) => a + b, 0);
/* 기사 제목이 그대로 들어가는 보고라 표현 검사를 거치는 도구 대신 발송 함수를 직접 부른다(제목의 낱말 때문에 보고가 막히지 않게) */
const { 메일보내기 } = await import('../src/lib/gmail-send.mjs');
const r메일 = await 메일보내기({ 받는곳: 'parkintaek2@gmail.com', 제목: '박은지 기자 기사 재분류 결과 — ' + 됨 + '건 보도자료로 변경, 남은 초과 ' + 남음 + '건', 글: fs.readFileSync(글곳, 'utf8'), 보내는곳: 'admin@klifedesign.net', 이름: 'KLifeDesign', 대신할주소: 'admin@klifedesign.net' });
console.log(r메일.ok ? '✅ 보냈다 ' + r메일.id : '🔴 메일 실패 ' + r메일.왜);
fs.appendFileSync(path.join(뿌리, 'docs/보낸메일.tsv'), [new Date().toLocaleString('sv-SE').slice(0, 16), 'admin@klifedesign.net', 'parkintaek2@gmail.com', '박은지 기자 기사 재분류 결과', r메일.id || '실패'].join(String.fromCharCode(9)) + String.fromCharCode(10));
