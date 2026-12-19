#!/usr/bin/env node
/**
 * check-jb-byline-rule.mjs — 1인당 기사량을 세는 도구가 시작할 때 「중부매일」 바이라인 산정 규칙을 확인하는가.
 * 🔴 사장님 2026-12-19 「바이라인 중부매일은 각각 외부 필진 1명(외부칼럼), 내부 필진 1명(사설, 사람들)으로 산정해야 함」
 *    「반드시 기억해야 함. 1인당 기사량 책정 작업 시작시 확인하는 장치를 만들어.」
 *   node scripts/check-jb-byline-rule.mjs [--selftest]
 */
import fs from 'node:fs';
const 꼭 = ['jb-sheet-daily', 'jb-recount-year', 'jb-recount-area-month', 'jb-reporter-scan', 'jb-account-by-section', 'jb-sheet-year-sync', 'jb-workload-plan-xlsx', '중부매일-네이버-정량-재평가-20261215', '중부매일-섹션별-월별-센다', 'jb-recount-20261213'];
export const 걸리나 = (글) => !/jb-byline-rule/.test(글);
export const 세는도구인가 = (이름, 글) => /^(jb-|중부매일-)/.test(이름) && /1인당|기자별 기사량|기사량을 센|per reporter/.test(글);
if (process.argv.includes('--selftest')) {
  const 본다 = (말, 참) => { console.log((참 ? '✅ ' : '🔴 ') + 말); if (!참) process.exitCode = 1; };
  본다('규칙을 안 부르면 걸린다', 걸리나("import fs from 'node:fs';"));
  본다('규칙을 부르면 안 걸린다', !걸리나("import { 알린다 } from './lib/jb-byline-rule.mjs';"));
  본다('1인당을 세는 새 도구를 알아본다', 세는도구인가('jb-new.mjs', '// 1인당 기사량'));
  본다('상관없는 도구는 지나친다', !세는도구인가('jb-photo.mjs', '// 사진'));
  process.exit();
}
let 빨강 = 0;
const 본것 = new Set();
for (const n of 꼭) { const f = 'scripts/' + n + '.mjs'; 본것.add(n + '.mjs'); if (!fs.existsSync(f)) continue; if (걸리나(fs.readFileSync(f, 'utf8'))) { console.log('🔴 ' + f + ' — 시작할 때 바이라인 산정 규칙을 확인하지 않는다'); 빨강 += 1; } }
for (const n of fs.readdirSync('scripts')) { if (!n.endsWith('.mjs') || 본것.has(n) || n === 'check-jb-byline-rule.mjs') continue; const 글 = fs.readFileSync('scripts/' + n, 'utf8'); if (세는도구인가(n, 글) && 걸리나(글)) { console.log('🔴 scripts/' + n + ' — 1인당 기사량을 세는데 규칙 확인이 없다'); 빨강 += 1; } }
console.log(빨강 ? '🔴 ' + 빨강 + '곳 — scripts/lib/jb-byline-rule.mjs 의 알린다() 를 시작에 넣는다' : '🟢 1인당 기사량 도구가 모두 「중부매일」 바이라인 산정 규칙을 확인한다 (외부 필진 1명 = 외부칼럼 · 내부 필진 1명 = 사설·사람들)');
process.exitCode = 빨강 ? 1 : 0;
