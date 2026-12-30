#!/usr/bin/env node
/**
 * 사장님 2026-12-30 「내가 고쳐서 내보낸 내용 봐. 내가 왜 고쳤는지를 보고 다음부터 반영해」
 * 중부매일 계정의 모든 예약 회차 첫머리에, 제목과 승부처 규칙과 12-30 수정본 두 건을 넣는다.
 *   node scripts/회차에-20261230-스포츠-제목과승부처를-넣는다.mjs [--적는다|--자가시험]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { 조직, 회차 } from './회차에-20261128-샘플과기자명을-넣는다.mjs';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const 자국 = '[사장님 2026-12-30] 스포츠 경기 기사 제목과 승부처 규칙';
export const 끝표 = '<!-- ⬆ 여기까지가 2026-12-30 스포츠 제목 머리절이다 ⬇ -->';
const 읽 = (f) => fs.readFileSync(path.join(뿌리, 'docs', f), 'utf8').trim();

export const 규칙 = 읽('중부매일-스포츠-제목과-승부처-규칙.md').split('\n').slice(2).join('\n') + '\n\n아래 12월 23일 절과 다르면 이 절이 우선한다.';

export const 머리절 = [
  '# 🔴🔴 ' + 자국 + ' — 아래 어떤 글보다 먼저다',
  '',
  규칙,
  '',
  '## 샘플 1 — 여자배구 (사장님 수정 최종본)',
  읽('샘플-중부매일-여자배구-사장님수정-20261230.txt'),
  '',
  '## 샘플 2 — 프로농구 (사장님 수정 최종본)',
  읽('샘플-중부매일-프로농구-사장님수정-20261230.txt'),
  '',
  끝표,
  '',
  '',
].join('\n');

export function 고치기(옛글) {
  if (typeof 옛글 !== 'string' || !옛글) return { 바뀌었나: false, 까닭: '빈 글', 글: 옛글 };
  const 머리 = '# 🔴🔴 ' + 자국;
  let 몸 = 옛글; const i = 몸.indexOf(머리);
  if (i >= 0) { const e = 몸.indexOf(끝표, i); if (e < 0) return { 바뀌었나: false, 까닭: '끝 표시 없음', 글: 옛글 }; 몸 = 몸.slice(0, i) + 몸.slice(e + 끝표.length).replace(/^\n+/, ''); }
  const 새글 = 머리절 + 몸;
  return 새글 === 옛글 ? { 바뀌었나: false, 까닭: '이미 같다', 글: 옛글 } : { 바뀌었나: true, 까닭: i >= 0 ? '교체' : '맨 위에 넣음', 글: 새글 };
}

if (process.argv.includes('--자가시험')) {
  let 탈 = 0; const 본다 = (n, c) => { console.log((c ? '  OK   ' : '  FAIL ') + n); if (!c) 탈 += 1; };
  const a = 고치기('# 옛 머리절\n본문\n');
  본다('맨 위에 들어간다', a.바뀌었나 && a.글.startsWith('# 🔴🔴 ' + 자국));
  본다('옛 글이 남는다', a.글.endsWith('# 옛 머리절\n본문\n'));
  본다('두 번 돌려도 하나', !고치기(a.글).바뀌었나 && a.글.split(자국).length === 2);
  본다('샘플 두 건', 머리절.includes('1초의 마술') && 머리절.includes('점입가경'));
  본다('과의·와의 없음', !/[가-힣](과|와)의 /.test(머리절));
  console.log(탈 ? 'FAILED' : 'all passed', 머리절.length + '자'); process.exit(탈 ? 1 : 0);
}

const { 탭실행 } = await import('file:///C:/Users/User/Documents/GitHub/embed-tool/tab-eval.mjs');
const 적는다 = process.argv.includes('--적는다'); const 앞 = 'https://claude.ai/new'; let 탈 = 0;
const 읽기 = async (t) => JSON.parse(await 탭실행(앞, `const r = await fetch('https://claude.ai/api/organizations/${조직}/cowork/scheduled_tasks/${t}', { headers: { accept: 'application/json' } }); return JSON.stringify({ 상태: r.status, 글: await r.text() });`));
for (const [시, trig] of 회차) {
  const 받은 = await 읽기(trig);
  if (받은.상태 !== 200) { console.log('FAIL ' + 시 + ' 읽기 ' + 받은.상태); 탈 += 1; continue; }
  const 옛글 = JSON.parse(받은.글).trigger?.derived_state?.prompt;
  const r = 고치기(옛글);
  if (!r.바뀌었나) { console.log('SAME ' + 시 + ' ' + r.까닭); continue; }
  if (!적는다) { console.log('PLAN ' + 시 + ' ' + 옛글.length + ' -> ' + r.글.length + ' ' + r.까닭); continue; }
  const 답 = JSON.parse(await 탭실행(앞, `const r = await fetch('https://claude.ai/api/organizations/${조직}/cowork/scheduled_tasks/${trig}', { method: 'PATCH', headers: { accept: 'application/json', 'content-type': 'application/json' }, body: JSON.stringify({ prompt: ${JSON.stringify(r.글)} }) }); return JSON.stringify({ 상태: r.status, 글: (await r.text()).slice(0, 200) });`));
  if (답.상태 !== 200) { console.log('FAIL ' + 시 + ' 쓰기 ' + 답.상태 + ' ' + 답.글); 탈 += 1; continue; }
  const 다시 = JSON.parse((await 읽기(trig)).글).trigger?.derived_state?.prompt || '';
  const 됐나 = 다시.startsWith('# 🔴🔴 ' + 자국); console.log((됐나 ? 'OK   ' : 'FAIL ') + 시 + ' ' + 옛글.length + ' -> ' + 다시.length); if (!됐나) 탈 += 1;
  await new Promise((x) => setTimeout(x, 1500));
}
process.exit(탈 ? 1 : 0);
