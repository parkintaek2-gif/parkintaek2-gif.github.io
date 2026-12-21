// run-jb-sheet-daily.mjs — PC 예약 작업 「SeoulMarkets-jb-sheet-daily」(매일 01:00)와 보충 작업(03:30·06:30)이 부른다.
// 사장님 2026-11-28 「매일 오전 1시에 전날 기자별 전체 기사건수, 보도자료 건수 데이터를 업데이트해」
// 사장님 2026-12-08 「내가 지시해 특정 시간에 예약을 거는 건 반드시 PC 예약 작업을 하는 등 실행되도록 조치해」
// 사장님 2026-12-13 「구글스프레드 시트 매일 1시에 업데이트하고 있나? 빠짐없이 하게 pc에 예약을 걸어」
//   12-11 은 두 번 다 node 가 끝나면서 죽어(종료 3221226505) 실패로 끝났고, 12-12 는 기록이 없고, 12-13 은 예측 열이 실패했다.
//   고친 것: ① 성공은 종료 코드가 아니라 출력의 확인 문장으로 판정한다 ② 기사량 4번·예측 열 3번까지 다시 건다
//            ③ 그날 성공하면 표식 파일을 남기고, 보충 작업(03:30·06:30)은 표식이 없을 때만 다시 돈다 ④ 끝내 실패하면 메일로 알린다
// cmd 파일에는 한글 인자를 적을 수 없어 이 파일이 한글 인자를 붙여 부른다.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(뿌리);
const today = new Date().toLocaleDateString('sv-SE');
const markDir = 'docs/자국/jb-sheet-daily-ok/'; fs.mkdirSync(markDir, { recursive: true });
const mark = markDir + today + '.json';
const now = () => '[' + new Date().toLocaleString('ko-KR') + '] ';
const prev = fs.existsSync(mark) ? JSON.parse(fs.readFileSync(mark, 'utf8')) : {};
if (prev.count && prev.forecast) { console.log(now() + '오늘 몫은 이미 끝났다 — 다시 돌지 않는다'); process.exit(0); }
const env = { ...process.env, CDP_ROOT: 'http://[::1]:9222', CLAUDE_SEAT: '5' };
const run = (file, mins) => { const r = spawnSync(process.execPath, [path.join(뿌리, 'scripts', file), '--넣는다'], { cwd: 뿌리, env, encoding: 'utf8', timeout: mins * 60 * 1000, maxBuffer: 1 << 27 }); return { status: r.status, out: String(r.stdout || ''), err: String(r.stderr || '') }; };
const sleep = (m) => spawnSync(process.execPath, ['-e', 'setTimeout(()=>{},' + m * 60000 + ')']);
const save = (o) => fs.writeFileSync(mark, JSON.stringify({ ...prev, ...o, when: new Date().toLocaleString('sv-SE') }));

let count = !!prev.count;
for (let i = 1; i <= 4 && !count; i += 1) {
  const r = run('jb-sheet-daily.mjs', 40);
  /* 확인 문장이 찍혔고 어긋났다는 줄이 없으면 성공이다 — node 가 끝나면서 죽어도(3221226505) 넣은 값은 이미 확인된 것이다 */
  /* 2026-12-14: 바뀔 칸이 없는 날도 성공이다 — 실패로 세어 예측 열로 넘어가지 못했고 실패 알림이 나갔다 */
  count = (/다시 읽어 확인했다/.test(r.out) || /바뀔 칸이 없어 시트에 쓰지 않았다/.test(r.out)) && !/🔴/.test(r.out);
  console.log(now() + '기사량 ' + i + '번째 · 종료 ' + r.status + ' · ' + (count ? '성공' : '실패') + '\n' + r.out.split('\n').slice(-12).join('\n') + r.err.split('\n').slice(-3).join('\n'));
  if (count) { prev.count = true; save({ count: true }); } else if (i < 4) sleep(10);
}
let forecast = !!prev.forecast;
for (let i = 1; i <= 3 && count && !forecast; i += 1) {
  const r = run('jb-sheet-forecast.mjs', 30);
  forecast = !/🔴/.test(r.out) && r.out.length > 0 && (r.status === 0 || /✅ 끝/.test(r.out));
  console.log(now() + '예측 열 ' + i + '번째 · 종료 ' + r.status + ' · ' + (forecast ? '성공' : '실패') + '\n' + r.out.split('\n').filter((l) => !/^[✔=]/.test(l)).slice(-10).join('\n'));
  if (forecast) save({ count: true, forecast: true }); else if (i < 3) sleep(5);
}
/* 2026-12-13: 예측 열 도구가 값을 이름 칸에 넣는 일이 있었다(A10·A20·A35). 끝날 때마다 기자명 열을 기록과 대조해 다르면 되돌린다 */
{ const r = spawnSync(process.execPath, [path.join(뿌리, 'scripts', 'jb-sheet-names-check.mjs'), '--fix'], { cwd: 뿌리, env, encoding: 'utf8', timeout: 20 * 60 * 1000 }); console.log(now() + '기자명 열 대조 · ' + String(r.stdout || '').split(String.fromCharCode(10)).filter((l) => /DIFF|fixed|checked/.test(l)).join(' | ').slice(0, 300)); }
if (!(count && forecast) && new Date().getHours() >= 6) {
  /* 마지막 보충(06:30)까지 실패했으면 메일로 알린다 */
  const f = 'docs/메일-5번-jb-sheet-fail-' + today.replace(/-/g, '') + '.txt';
  fs.writeFileSync(f, ['기자별 기사량 구글 시트의 오늘(' + today + ') 갱신이 끝나지 않았습니다.', '', '- 기사량(전체·보도자료): ' + (count ? '갱신했습니다' : '갱신하지 못했습니다'), '- 예측 세 열: ' + (forecast ? '갱신했습니다' : '갱신하지 못했습니다'), '', '01시, 03시 30분, 06시 30분 세 차례 시도했습니다. 원인을 확인해 다시 넣겠습니다.'].join('\n'), 'utf8');
  const r = spawnSync(process.execPath, ['scripts/send-mail.mjs', '--받는곳=parkintaek2@gmail.com', '--제목=[5번] 기자별 기사량 시트 갱신 실패 (' + today + ')', '--글=' + f, '--봤다', '--흐르게', '--보낸다'], { cwd: 뿌리, env, encoding: 'utf8' });
  console.log(now() + '실패 알림 메일 · ' + String(r.stdout || '').split('\n').filter((l) => /기록했다|🔴/.test(l)).join(' ').slice(0, 160));
}
/* 사장님 2026-12-21 고정 작업지시 2 — 월 100건을 넘은 기자가 생기면 바로 메일로 알린다. 기사량 갱신이 성공한 날만 판정한다 */
if (count) { const r = spawnSync(process.execPath, ['--env-file=.env', path.join(뿌리, 'scripts', 'jb-over100-alert.mjs')], { cwd: 뿌리, env, encoding: 'utf8', timeout: 10 * 60 * 1000 }); console.log(now() + '월 100건 초과 확인 · 종료 ' + r.status + '\n' + String(r.stdout || '').split('\n').slice(0, 3).join('\n') + String(r.stderr || '').slice(-200)); }
process.exit(count && forecast ? 0 : 1);
