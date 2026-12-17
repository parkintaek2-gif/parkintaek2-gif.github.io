// LIPS 답장 감시가 실제로 메일함을 읽고 있나 — 마지막으로 성공한 시각이 30분을 넘으면 빨간불.
// 사장님께 고장 알림을 보내지 않기로 했으므로(2026-12-17) 여기서 5번이 본다.
//   node scripts/check-LIPS-감시가-살아있나.mjs [--자가시험]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const 판정 = (기록, 지금) => {
  const 때 = Date.parse(String(기록?.마지막 || '').replace(' ', 'T'));
  if (!때) return { 됨: false, 글: '성공한 기록이 없다' };
  const 분 = Math.round((지금 - 때) / 60000);
  return { 됨: 분 <= 30, 글: '마지막 확인 ' + 분 + '분 전 · 연속 실패 ' + (기록.연속실패 || 0) + '회' };
};
if (process.argv.includes('--자가시험')) {
  const 지금 = Date.parse('2026-12-17T10:00:00');
  const 성 = [판정({ 마지막: '2026-12-17 09:55:00' }, 지금).됨, !판정({ 마지막: '2026-12-17 09:00:00' }, 지금).됨, !판정({}, 지금).됨];
  console.log(성.every(Boolean) ? 'all passed' : '🔴 자가시험 실패 ' + 성); process.exit(성.every(Boolean) ? 0 : 1);
}
const 곳 = path.join(뿌리, 'docs/자국/LIPS-답장-감시.json');
const 답 = 판정(fs.existsSync(곳) ? JSON.parse(fs.readFileSync(곳, 'utf8')) : {}, Date.now());
console.log((답.됨 ? '✅ ' : '🔴 ') + 'LIPS 답장 감시 — ' + 답.글 + (답.됨 ? '' : ' · docs/lips-reply-watch.log 를 보고 업무용 크롬의 admin 계정을 고른다'));
process.exit(답.됨 ? 0 : 1);
