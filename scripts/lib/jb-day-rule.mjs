/**
 * jb-day-rule.mjs — 중부매일 기사 날짜 규칙(docs/중부매일-기사-날짜규칙.json)을 읽는다.
 * 사장님 2026-12-18 「내일은 밤에 로또 기사만 써. 일요일은 기사 쓰지 말고」
 *   node scripts/lib/jb-day-rule.mjs weather|collect   → 종료 코드 0 = 해도 된다, 3 = 오늘은 하지 않는다 (cmd 에서 쓴다)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const 날글 = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export function 오늘규칙(지금 = new Date(), 표 = null) {
  if (!표) { try { 표 = JSON.parse(fs.readFileSync(path.join(뿌리, 'docs', '중부매일-기사-날짜규칙.json'), 'utf8')); } catch { 표 = {}; } }
  return 표[날글(지금)] || null;
}
/** 이 제목의 기사를 오늘 써도 되나 */
export function 써도되나(제목, 지금 = new Date(), 표 = null) {
  const r = 오늘규칙(지금, 표); if (!r) return true;
  return (r.허용 || []).some((k) => String(제목 || '').includes(k));
}
/** 갈래(weather·collect) 작업을 지금 돌려도 되나 */
export function 돌려도되나(갈래, 지금 = new Date(), 표 = null) {
  const r = 오늘규칙(지금, 표); if (!r) return true;
  if (!(r.허용 || []).length) return false;
  if (갈래 === 'weather') return (r.허용 || []).includes('날씨');
  if (갈래 === 'collect') return 지금.getHours() >= (r.시작시 || 0);
  return true;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const a = process.argv[2];
  if (a === '--selftest') {
    const 표 = { '2026-12-19': { 허용: ['로또'], 시작시: 20 }, '2026-12-20': { 허용: [] } };
    const t = [
      ['규칙 없는 날은 다 된다', 써도되나('GS칼텍스 승리', new Date(2026, 11, 18, 10), 표) && 돌려도되나('weather', new Date(2026, 11, 18, 8), 표)],
      ['토요일 로또는 쓴다', 써도되나('제1203회 로또 1등 12명', new Date(2026, 11, 19, 21), 표)],
      ['토요일 배구는 쓰지 않는다', !써도되나('GS칼텍스 승리', new Date(2026, 11, 19, 21), 표)],
      ['토요일 날씨는 돌리지 않는다', !돌려도되나('weather', new Date(2026, 11, 19, 8), 표)],
      ['토요일 낮에는 거두지 않는다', !돌려도되나('collect', new Date(2026, 11, 19, 14), 표)],
      ['토요일 밤에는 거둔다', 돌려도되나('collect', new Date(2026, 11, 19, 21), 표)],
      ['일요일은 아무것도 하지 않는다', !써도되나('로또', new Date(2026, 11, 20, 21), 표) && !돌려도되나('collect', new Date(2026, 11, 20, 21), 표) && !돌려도되나('weather', new Date(2026, 11, 20, 8), 표)],
      ['월요일은 평소대로', 써도되나('GS칼텍스 승리', new Date(2026, 11, 21, 9), 표) && 돌려도되나('collect', new Date(2026, 11, 21, 9), 표)],
    ];
    for (const [n, v] of t) console.log((v ? 'OK  ' : 'BAD ') + n); process.exit(t.every(([, v]) => v) ? 0 : 1);
  }
  const ok = 돌려도되나(a); console.log(new Date().toLocaleString('sv-SE') + ' day-rule ' + a + ' ' + (ok ? 'run' : 'skip')); process.exit(ok ? 0 : 3);
}
