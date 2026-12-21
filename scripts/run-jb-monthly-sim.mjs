#!/usr/bin/env node
/**
 * run-jb-monthly-sim.mjs — 매월 1일, 직전 월 중부매일 전체 기사의 유사도를 검사한다.
 * 사장님 2026-12-21 고정 작업지시 1 「매월 1일에 직전 월의 전체 기사에 대해 유사도 검사를 실시해 자체기사로 만들것」
 * PC 예약 작업 「KLD-JB-Monthly-Sim」(매월 1일 00:40)이 부른다.
 *
 * 하는 일
 *   1) 직전 월의 섹션별 기사 목록과 보도자료 목록을 새로 받는다(독자용 페이지, 읽기만)
 *   2) 일반 기사·보도자료의 유사도를 측정한다(읽기만). 접속이 막히면 15분 쉬고 이어서 한다
 *   3) 기준(88% 이상 문장 비중 58% 이상, 4문장 이상)을 넘은 기사 수를 메일로 보고하고,
 *      사장님 2026-12-21 「매월 1일 자체기사 판정기준 : 네이버 공식 기준(90%·60%)보다 약간 깐깐하게 해. 88%·58%로 해.
 *      매월 1일에 작업하는 경우에만 적용. 나머지는 지침대로 85-55%로 해」 — 이 파일에서만 88·58 을 쓴다.
 *      고쳐 쓸 대상 목록을 docs/자국/중부매일-월별-자체기사화/<연-월>.json 에 남긴다
 * ⛔ 이 파일은 CMS에 접속하지 않고 기사를 고치지 않는다. 고쳐 쓰기(데스킹 지침 적용 → CMS 저장)는
 *    대상 목록이 생기면 5번 세션(또는 중부 계정)이 진행한다.
 * ⚠ 측정 도구와 목록 폴더가 2026년 경로로 고정돼 있다. 2027년 1월분(2027-02-01 실행) 전에 연도 인자를 넣어야 한다.
 *
 *   node scripts/run-jb-monthly-sim.mjs            직전 월
 *   node scripts/run-jb-monthly-sim.mjs 2026 12    월을 지정
 *   node scripts/run-jb-monthly-sim.mjs --세기만    측정하지 않고 지금 결과로 집계만 (메일 없음)
 */
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const root = 'C:/Users/User/Documents/GitHub/dataeconomics';
process.chdir(root);
const node = process.execPath;
const env = { ...process.env, CDP_ROOT: 'http://[::1]:9222', CLAUDE_SEAT: '5' };
const 세기만 = process.argv.includes('--세기만');
const 수 = process.argv.slice(2).filter((x) => /^\d+$/.test(x));
const 지금 = new Date();
const 앞달 = new Date(지금.getFullYear(), 지금.getMonth() - 1, 1);
const 연 = 수[0] ? Number(수[0]) : 앞달.getFullYear();
const 월 = String(수[1] ? Number(수[1]) : 앞달.getMonth() + 1).padStart(2, '0');
const 연월 = 연 + '-' + 월;
const log = (s) => { const t = '[' + new Date().toLocaleString('sv-SE') + '] ' + s; console.log(t); fs.appendFileSync('docs/jb-monthly-sim.log', t + '\n'); };
const 쉰다 = (분) => spawnSync(node, ['-e', 'setTimeout(()=>{},' + 분 * 60000 + ')']);
const 메일 = (제목, 줄들) => {
  const f = 'docs/메일-5번-jb-monthly-sim-' + 연월.replace('-', '') + '.txt';
  fs.writeFileSync(f, 줄들.join('\n') + '\n');
  const r = spawnSync(node, ['--env-file=.env', 'scripts/send-mail.mjs', '--받는곳=parkintaek2@gmail.com', '--제목=' + 제목, '--글=' + f, '--봤다', '--흐르게', '--보낸다'], { encoding: 'utf8', timeout: 5 * 60 * 1000 });
  log('메일 · 종료 ' + r.status + ' · ' + String(r.stdout || '').split('\n').filter((l) => /기록했다|🔴/.test(l)).join(' ').slice(0, 200));
};

log('시작 · 대상 ' + 연월 + (세기만 ? ' (집계만)' : ''));
if (연 !== 2026) {
  log('🔴 측정 도구가 2026년 경로로 고정돼 있어 ' + 연월 + ' 은 검사하지 못했다');
  if (!세기만) 메일('[중부매일] ' + 연월 + ' 월별 유사도 검사를 시작하지 못했습니다', [연월 + ' 기사의 월별 유사도 검사를 시작하지 못했습니다.', '', '측정 도구와 기사 목록 폴더가 2026년 경로로 고정돼 있습니다. 5번이 연도 인자를 넣은 뒤 다시 실행합니다.']);
  process.exit(1);
}

const D = 'docs/자국/중부매일-섹션별-기사목록-2026/';
const 방 = 'docs/자국/중부매일-유사도-2026/';
if (!세기만) {
  /* 1) 목록 — 옛 목록은 옆에 두고 새로 받는다. 덜 받았으면 옛 목록으로 채운다 */
  const old = fs.readdirSync(D).filter((f) => f.endsWith('-' + 월 + '.json'));
  const keep = 'docs/자국/jb-monthly-list-prev/'; fs.mkdirSync(keep, { recursive: true });
  for (const f of old) fs.renameSync(D + f, keep + f);
  const r = spawnSync(node, ['scripts/중부매일-섹션별-기사목록-받는다.mjs', String(연), 월], { env: { ...env, JB_SECTIONS: 'S1N1,S1N2,S1N3,S1N4,S1N10,S1N32,S1N9,S1N27,S1N29,S1N11' }, encoding: 'utf8', timeout: 4 * 3600 * 1000, maxBuffer: 1 << 28 });
  const got = fs.readdirSync(D).filter((f) => f.endsWith('-' + 월 + '.json'));
  for (const f of old) if (!got.includes(f)) fs.copyFileSync(keep + f, D + f);
  log('섹션 목록 · 받은 것 ' + got.length + '개 (앞서 ' + old.length + '개) · 종료 ' + r.status);
  const b = spawnSync(node, ['scripts/중부매일-보도자료-2026-목록-모은다.mjs'], { env, encoding: 'utf8', timeout: 4 * 3600 * 1000, maxBuffer: 1 << 28 });
  log('보도자료 목록 · 종료 ' + b.status + ' · ' + (String(b.stdout || '').trim().split('\n').pop() || '').slice(0, 160));

  /* 2) 측정 — 일반 기사는 여러 바퀴, 보도자료는 월별 도구(막히면 스스로 쉰다) */
  for (let k = 1; k <= 12; k += 1) {
    const m = spawnSync(node, ['scripts/중부매일-유사도-확인한다.mjs', '--월', 월, '--본문채우기'], { env, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 6 * 3600 * 1000 });
    const out = String(m.stdout || '') + String(m.stderr || '');
    log('일반 기사 ' + k + '바퀴 · 종료 ' + m.status + ' · ' + (out.trim().split('\n').pop() || '출력 없음').slice(0, 200));
    if (!/다섯 건 연속|403|429/.test(out.slice(-3000))) break;
    쉰다(15);
  }
  const p = spawnSync(node, ['scripts/run-jb-sim-months.mjs', 월], { env, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 48 * 3600 * 1000 });
  log('보도자료 측정 · 종료 ' + p.status + ' · ' + (String(p.stdout || '').trim().split('\n').pop() || '').slice(0, 200));
}

/* 3) 집계 */
const 읽는다 = (f) => { try { return Object.entries(JSON.parse(fs.readFileSync(f, 'utf8'))).map(([번호, x]) => ({ 번호, ...x })); } catch { return []; } };
/* 판정은 88%·58% — 이 정기 검사에서만. 비중88 은 2026-12-21 부터 측정 기록에 남는다 */
const 값88 = (x) => Math.max(Number(x.비중88 ?? -1), Number(x.최대88 ?? -1));
const 넘나 = (x) => 값88(x) >= 58 && Number(x.문장수) >= 4;
/* 비중88 이 없는 옛 측정분 가운데 넘을 수 있는 것(비중85 가 58 이상)은 다시 잰다 — 88% 문장은 85% 문장에 포함되므로 그 밖은 넘을 수 없다 */
const 다시잴 = (x) => x.비중88 === undefined && Math.max(Number(x.비중85 || 0), Number(x.최대85 || 0)) >= 58 && Number(x.문장수) >= 4;
const 뺀다 = (x) => /사람들|오피니언|운세/.test(String(x.분류 || '') + String(x.평가영역 || ''));
let 자 = 읽는다(방 + 월 + '.json').filter((x) => !뺀다(x));
let 보 = 읽는다(방 + '보도자료-' + 월 + '.json');
if (!세기만) {
  const 묶 = (번호들, 보도) => { for (let i = 0; i < 번호들.length; i += 40) { const a = ['scripts/중부매일-유사도-확인한다.mjs']; if (보도) a.push('--보도자료'); a.push('--월', 월, '--새로', '--준것만', ...번호들.slice(i, i + 40)); const r = spawnSync(node, a, { env, encoding: 'utf8', maxBuffer: 1 << 28, timeout: 6 * 3600 * 1000 }); log('88% 기준 다시 측정 ' + (보도 ? '보도자료' : '일반') + ' ' + 번호들.slice(i, i + 40).length + '건 · 종료 ' + r.status); } };
  const a = 자.filter(다시잴).map((x) => x.번호); const b = 보.filter(다시잴).map((x) => x.번호);
  if (a.length) 묶(a, false); if (b.length) 묶(b, true);
  자 = 읽는다(방 + 월 + '.json').filter((x) => !뺀다(x)); 보 = 읽는다(방 + '보도자료-' + 월 + '.json');
}
const 판정못함 = [...자, ...보].filter(다시잴).length;
const 자넘 = 자.filter(넘나); const 보넘 = 보.filter(넘나);
const 못잰 = [...자, ...보].filter((x) => x.탈 || x.문장수 == null).length;
const 대상방 = 'docs/자국/중부매일-월별-자체기사화/'; fs.mkdirSync(대상방, { recursive: true });
const 대상 = [...자넘.map((x) => ({ 갈래: '일반', ...x })), ...보넘.map((x) => ({ 갈래: '보도자료', ...x }))]
  .map((x) => ({ 갈래: x.갈래, 번호: x.번호, 제목: x.제목, 기자: x.기자 || x.바이라인, 비중88: 값88(x), 비중85: x.비중85, 문장수: x.문장수 }));
fs.writeFileSync(대상방 + 연월 + '.json', JSON.stringify({ 연월, 만든때: new Date().toLocaleString('sv-SE'), 측정: { 일반: 자.length, 보도자료: 보.length, 못잰 }, 대상 }, null, 1));
const 줄 = [
  '중부매일 ' + 연 + '년 ' + Number(월) + '월 기사의 유사도 검사 결과입니다.',
  '',
  '- 일반 기사: 측정 ' + 자.length + '건, 기준을 넘은 기사 ' + 자넘.length + '건',
  '- 보도자료: 측정 ' + 보.length + '건, 기준을 넘은 기사 ' + 보넘.length + '건',
  '- 측정하지 못한 기사: ' + 못잰 + '건' + (판정못함 ? ', 88% 기준으로 다시 측정하지 못한 기사: ' + 판정못함 + '건' : ''),
  '',
  '기준은 선행 보도와 88% 이상 비슷한 문장의 비중이 58% 이상인 기사입니다(매월 1일 정기 검사 기준. 4문장 미만, 사람들·오피니언·운세 제외).',
  '기준을 넘은 ' + 대상.length + '건은 데스킹 지침에 따라 자체기사로 고쳐 쓰기를 진행하고, 끝나면 다시 보고드리겠습니다.',
];
log(줄.join(' / '));
if (!세기만) {
  메일('[중부매일] ' + Number(월) + '월 유사도 검사 결과 — 고쳐 쓸 기사 ' + 대상.length + '건', 줄);
  fs.writeFileSync(대상방 + '할일.txt', 연월 + ' 자체기사화 대상 ' + 대상.length + '건 — ' + 대상방 + 연월 + '.json\n');
}
log('끝 · ' + 연월);
