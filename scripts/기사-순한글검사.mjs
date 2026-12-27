#!/usr/bin/env node
// 새로 데스킹하거나 등록하는 중부매일 기사에 순한글 금지 표현이 있는지 검사한다. 이미 출고된 기사는 대상이 아니다(사장님 2026-12-27 「이미 출고된 중부매일 보도는 냅둬」).
// 사장님 2026-12-27 「중부매일 기사 데스킹 때도 마찬가지야」. 큰따옴표 안의 직접 인용은 고칠 수 없으므로 제외하고, 신문 기사 0.3% 이상이 쓰는 표현은 막지 않는다.
// 사용 방법: node scripts/기사-순한글검사.mjs <원고 파일>
import fs from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url'; import path from 'node:path'; import { 재기 } from './순한글-금지어.mjs';
const 빈 = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data/금지어-신문빈도.json'), 'utf8'));
export function 기사검사(글, 원문 = '') {
  const 인용뺀 = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/&ldquo;|&rdquo;/g, '"').replace(/“[^”]*”|"[^"\n]*"/g, ' ');
  const 전 = new Set(재기(인용뺀(원문), { 샵은주석이아니다: true }).map((x) => x.말));
  return 재기(인용뺀(글), { 샵은주석이아니다: true }).filter((x) => (빈.셈[x.말] || 0) / 빈.기사수 < 0.003 && !전.has(x.말) && !(/^갈(렸|린|리)/.test(x.말) && /(승부|승패)[^.]{0,12}갈/.test(인용뺀(글)))).map((x) => ({ 말: x.말, 대신: x.대신, 보기: String(x.보기 || '').replace(/\s+/g, ' ').slice(0, 70) }));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const r = 기사검사(fs.readFileSync(process.argv[2], 'utf8')); for (const x of r) console.log(`🔴 ${x.말} → ${x.대신}  (${x.보기})`); console.log(r.length ? '순한글 표현 ' + r.length + '종. 고친 뒤 등록한다.' : '통과'); process.exit(r.length ? 1 : 0); }
