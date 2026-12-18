#!/usr/bin/env node
/**
 * jb-sim-report-when-done.mjs — 2~11월 유사도 측정이 끝나면 고칠 건수를 메일로 보고한다.
 * 사장님 2026-12-18 「유사도 측정 끝나면 몇 개를 수정해야 하는 지이메일로 보고해」
 *   node --env-file=.env scripts/jb-sim-report-when-done.mjs            (끝날 때까지 기다렸다가 보낸다)
 *   node scripts/jb-sim-report-when-done.mjs --지금 --안보낸다          (지금 수치로 글만 만든다)
 */
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const 방 = 'docs/자국/중부매일-유사도-2026/';
const 월들 = ['02', '03', '04', '05', '06', '07', '08', '09', '10', '11'];
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 끝났나 = () => ['logs/jb-sim-11.log', 'logs/jb-sim-04.log'].every((f) => fs.existsSync(f) && /\] 끝 · /.test(fs.readFileSync(f, 'utf8').slice(-400)));
const 읽는다 = (f) => { try { return Object.values(JSON.parse(fs.readFileSync(f, 'utf8'))); } catch { return []; } };
const 넘나 = (x) => Number(x.비중85) >= 55 && Number(x.문장수) >= 4;
const 뺀다 = (x) => /사람들|오피니언|운세/.test(String(x.분류 || '') + String(x.평가영역 || ''));
const 남은 = (월, 보도) => { const a = ['scripts/중부매일-유사도-확인한다.mjs']; if (보도) a.push('--보도자료'); a.push('--월', 월, '--세기만'); const m = String(spawnSync(process.execPath, a, { encoding: 'utf8' }).stdout).match(/이번에 (\d+)/); return m ? Number(m[1]) : -1; };

if (!process.argv.includes('--지금')) {
  while (!끝났나()) await 쉰다(5 * 60 * 1000);
  for (const 월 of 월들) spawnSync(process.execPath, ['scripts/중부매일-유사도-확인한다.mjs', '--월', 월], { stdio: 'inherit' });
}
const 줄 = []; let 합보 = 0, 합자 = 0, 합보n = 0, 합자n = 0, 못 = 0;
for (const 월 of 월들) {
  const 보 = 읽는다(방 + '보도자료-' + 월 + '.json'); const 자 = 읽는다(방 + 월 + '.json').filter((x) => !뺀다(x));
  const b = 보.filter(넘나).length, j = 자.filter(넘나).length; const r = Math.max(0, 남은(월, true)) + Math.max(0, 남은(월, false));
  합보 += b; 합자 += j; 합보n += 보.length; 합자n += 자.length; 못 += r;
  줄.push(Number(월) + '월 | 보도자료 ' + 보.length + '건 중 ' + b + '건 | 자체기사 ' + 자.length + '건 중 ' + j + '건 | 합 ' + (b + j) + '건' + (r ? ' | 측정하지 못한 것 ' + r + '건' : ''));
}
const 글 = [
  '사장님, 2~11월 기사 유사도 측정 결과입니다. 사람들(인사·부고)·오피니언·운세는 제외했습니다.',
  '',
  '고쳐 써야 하는 기사는 모두 ' + (합보 + 합자) + '건입니다. (보도자료 ' + 합보 + '건 · 자체기사 ' + 합자 + '건)',
  '기준은 프로젝트 지침대로 유사도 85% 이상 문장이 전체 문장의 55% 이상인 기사입니다. 4문장 미만 기사는 지침에 따라 판정에서 제외했습니다.',
  '',
  '월별',
  ...줄,
  '',
  '측정한 기사: 보도자료 ' + 합보n + '건 · 자체기사 ' + 합자n + '건' + (못 ? ' · 측정하지 못한 것 ' + 못 + '건(다시 측정합니다)' : ''),
  '네이버에서 먼저 나온 보도를 찾지 못한 기사는 비교 대상이 없어 기준 안으로 분류했습니다.',
  '',
  '고쳐 쓰기 분담: 5번 2·3·6·8·10·11월 · 1번 7·9월 · 중부 계정 4·5월',
].join('\n');
fs.writeFileSync('docs/자국/jb-sim-보고.txt', 글);
console.log(글);
if (process.argv.includes('--안보낸다')) process.exit(0);
const r = spawnSync(process.execPath, ['--env-file=.env', 'scripts/send-mail.mjs', '--받는곳=parkintaek2@gmail.com', '--제목=[중부매일] 2~11월 유사도 측정 결과 — 고쳐 쓸 기사 ' + (합보 + 합자) + '건', '--글=docs/자국/jb-sim-보고.txt', '--흐르게', '--봤다', '--보낸다'], { stdio: 'inherit' });
console.log('메일 종료 코드 ' + r.status);
