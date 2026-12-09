// run-jb-excess-prep.mjs — PC 예약 작업이 부른다(매일 08:25·20:25, 12월 22일까지 / 박은지 기자 집계는 인자 pej).
// 중부매일 월 70건 초과분 아침·저녁 보고에 쓸 숫자를 CMS에서 다시 세어 파일로 남긴다. 보고 메일은 보내지 않는다(사장님 「보내」 뒤에만).
// 사장님 2026-12-08 「특정 시간에 예약을 거는 건 반드시 PC 예약 작업을 하는 등 실행되도록 조치해」
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 날글 = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const 지금 = new Date(); const 어제 = new Date(지금.getTime() - 86400000);
if (날글(지금) > '2026-12-23') { console.log('기한(12월 22일)이 지났다 — 하지 않는다'); process.exit(0); }
const 부른다 = (파일, 인자) => { const r = spawnSync(process.execPath, [path.join(뿌리, 'scripts', 파일), ...인자], { cwd: 뿌리, env: { ...process.env, CDP_ROOT: 'http://[::1]:9222', CLAUDE_SEAT: '5' }, encoding: 'utf8', timeout: 30 * 60 * 1000 }); return '$ ' + 파일 + ' ' + 인자.join(' ') + ' → 종료 ' + r.status + '\n' + String(r.stdout || '').split('\n').slice(-40).join('\n') + String(r.stderr || '').split('\n').slice(-4).join('\n'); };
const 줄 = ['[' + 지금.toLocaleString('ko-KR') + '] 초과분 보고 준비 (' + (process.argv[2] || '보고') + ')'];
if (process.argv[2] === 'pej') {
  줄.push(부른다('중부매일-분류변경-검수목록.mjs', ['박은지', '2026-07', '2026-08', '2026-09', '2026-11']));
  const 방 = path.join(뿌리, 'docs', '자국', '중부매일-분류변경-검수-20261207');
  for (const m of ['07', '08', '09', '10', '11']) { try { const L = JSON.parse(fs.readFileSync(path.join(방, '박은지-2026-' + m + '.json'), 'utf8')); const 보 = L.filter((x) => x.섹션 === '보도자료').length; 줄.push('박은지 ' + m + '월 · 전체 ' + L.length + ' · 보도자료 ' + 보 + ' · 일반 ' + (L.length - 보) + ' · 초과 ' + Math.max(0, L.length - 보 - 70)); } catch (e) { 줄.push('박은지 ' + m + '월 · 읽지 못함 ' + e.message); } }
} else {
  const 시 = 지금.getHours();
  줄.push(부른다('중부매일-분류변경-한다.mjs', ['--날', 시 < 12 ? 날글(어제) : 날글(지금), '--확인']));
  줄.push(부른다('중부매일-분류변경-한다.mjs', ['--누계']));
}
const 곳 = path.join(뿌리, 'docs', '자국', '중부매일-초과분-보고준비-' + 날글(지금) + '-' + String(지금.getHours()).padStart(2, '0') + '시' + (process.argv[2] === 'pej' ? '-박은지' : '') + '.txt');
fs.writeFileSync(곳, 줄.join('\n\n')); console.log(줄.join('\n\n')); console.log('남긴 곳 ' + 곳);
