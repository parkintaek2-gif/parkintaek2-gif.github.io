// run-jb-sheet-daily.mjs — PC 예약 작업 「SeoulMarkets-jb-sheet-daily」(매일 01:00)가 부른다.
// 사장님 2026-11-28 「매일 오전 1시에 전날 기자별 전체 기사건수, 보도자료 건수 데이터를 업데이트해」
// 사장님 2026-12-08 「내가 지시해 특정 시간에 예약을 거는 건 반드시 PC 예약 작업을 하는 등 실행되도록 조치해」
// cmd 파일에는 한글 인자를 적을 수 없어 이 파일이 한글 인자를 붙여 부른다. 실패하면 15분 뒤 한 번 더 건다.
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 한번 = () => spawnSync(process.execPath, [path.join(뿌리, 'scripts', 'jb-sheet-daily.mjs'), '--넣는다'], { cwd: 뿌리, env: { ...process.env, CDP_ROOT: 'http://[::1]:9222', CLAUDE_SEAT: '5' }, encoding: 'utf8', timeout: 40 * 60 * 1000 });
for (let i = 1; i <= 2; i += 1) {
  const r = 한번();
  console.log('[' + new Date().toLocaleString('ko-KR') + '] ' + i + '번째 · 종료 ' + r.status + '\n' + String(r.stdout || '').split('\n').slice(-12).join('\n') + String(r.stderr || '').split('\n').slice(-4).join('\n'));
  if (r.status === 0) {
    /* 사장님 2026-12-09 — 「보도자료 예측치, 일반기사 예측 항목 추가했으니 여기도 채워넣어」: 기사량을 넣은 뒤 예측 두 열도 다시 계산해 넣는다 */
    const p = spawnSync(process.execPath, [path.join(뿌리, 'scripts', 'jb-sheet-forecast.mjs'), '--넣는다'], { cwd: 뿌리, env: { ...process.env, CDP_ROOT: 'http://[::1]:9222', CLAUDE_SEAT: '5' }, encoding: 'utf8', timeout: 30 * 60 * 1000 });
    console.log('[' + new Date().toLocaleString('ko-KR') + '] 예측 열 · 종료 ' + p.status + '\n' + String(p.stdout || '').split('\n').filter((l) => !/^✔/.test(l)).slice(-10).join('\n'));
    process.exit(p.status === 0 ? 0 : 1);
  }
  if (i === 1) await new Promise((끝) => setTimeout(끝, 15 * 60 * 1000));
}
process.exit(1);
