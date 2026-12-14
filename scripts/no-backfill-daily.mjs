#!/usr/bin/env node
/**
 * no-backfill-daily.mjs — 다시 받을 수 없는 자료 세 가지를 날마다 받는다(무역 개정 · 인도 신용등급 · ADX 이사회).
 *
 * 🔴 [2026-12-14 · 5번] 이 셋은 예약 작업이 없어 사람이 돌린 날에만 쌓였다.
 *    11-29 ~ 12-13 의 열엿새 치는 영영 없다(출처가 제자리에서 고쳐 쓰거나 그날 치만 낸다).
 *    두 시간 점검 ③-9 는 «오늘 몫이 없다»고 날마다 알렸지만, 받는 일은 아무도 하지 않았다.
 * ⇒ PC 예약 작업 SeoulMarkets-NoBackfillDaily 가 scripts/run-no-backfill-daily.cmd 로 이 파일을 부른다.
 *
 * ⚠ .cmd 에는 한글을 적지 못한다(콘솔 코드페이지로 읽혀 깨진다). 한글 인자는 여기서 넘긴다.
 * ⚠ 하나가 실패해도 나머지는 받는다. 종료 코드는 실패한 수다.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const jobs = [
  ['collect-trade-revisions.mjs', []],
  ['collect-india-nse-credit-rating.mjs', ['--적는다']],
  ['collect-uae-adx-people.mjs', []],
];
let failed = 0;
for (const [file, args] of jobs) {
  const t0 = Date.now();
  const r = spawnSync(process.execPath, [path.join(here, file), ...args], { cwd: path.join(here, '..'), encoding: 'utf8', timeout: 40 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 });
  const tail = String(r.stdout || '').trim().split('\n').slice(-3).join('\n');
  const ok = r.status === 0;
  if (!ok) failed += 1;
  console.log(`${new Date().toLocaleString('sv-SE')} ${ok ? 'OK  ' : 'FAIL'} ${file} (${Math.round((Date.now() - t0) / 1000)}s)\n${tail}${ok ? '' : '\n' + String(r.stderr || r.error || '').slice(-400)}`);
}
process.exit(failed);
