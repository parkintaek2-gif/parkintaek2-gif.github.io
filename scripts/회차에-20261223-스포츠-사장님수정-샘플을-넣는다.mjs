#!/usr/bin/env node
/**
 * 사장님 2026-12-23 「이 기사를 제발 샘플로 해서 이상한 내용이 더이상 안들어가게 해」
 * 중부매일 계정의 모든 예약 회차 맨 위에, 사장님이 12-23 직접 고치신 여자배구·프로농구 기사 두 건과
 * 고치시며 빼신 내용의 유형을 넣는다.
 *   node scripts/회차에-20261223-스포츠-사장님수정-샘플을-넣는다.mjs [--적는다|--자가시험]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { 조직, 회차 } from './회차에-20261128-샘플과기자명을-넣는다.mjs';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const 자국 = '[사장님 2026-12-23] 스포츠 경기 기사 샘플 두 건, 넣지 않는 내용';
export const 끝표 = '<!-- ⬆ 여기까지가 2026-12-23 스포츠 샘플 머리절이다 ⬇ -->';
const 읽 = (f) => fs.readFileSync(path.join(뿌리, 'docs', f), 'utf8').trim();

export const 규칙 = [
  '사장님 2026-12-23 말씀 그대로: 「이 기사를 제발 샘플로 해서 이상한 내용이 더이상 안들어가게 해」',
  '아래 두 기사는 사장님이 계정 원고를 직접 고쳐 내보내신 최종본이다. 스포츠 경기 기사는 이 두 건의 문단 구성과 문장을 기준으로 쓴다. 앞선 샘플(1517388)과 다르면 이 절이 우선한다.',
  '',
  '## 넣지 않는 내용 (사장님이 두 원고에서 빼신 것)',
  '1. 직접 계산해 만든 숫자를 넣지 않는다. 연맹 공식 기록표에 그대로 있는 숫자만 쓴다.',
  '   - 양 팀 총득점 합계(「총득점은 79점, 73점」)',
  '   - 구간별 득점 대비(「삼성이 24점을 올리는 동안 현대모비스는 9점」「같은 시간 상대는 51점」)',
  '   - 차이를 다시 비교한 풀이(「블로킹과 서브로 8점을 더 얻었고 이는 총득점 차 6점보다 컸다」)',
  '   - 세트당·쿼터당 환산 득점(「세트당 득점을 8점에서 8.7점으로」), 쿼터별 최다·최소 득점 풀이',
  '   - 여러 선수의 득점 비중 계산(「두 선수의 득점은 팀 전체의 57.3%」)을 문단마다 붙이는 것',
  '   - 과거 시점 승점을 거꾸로 계산한 순위 풀이(「6일 경기 직후에는 승점 23으로 2점 앞섰다. 이후 4경기에서 승점 9」)',
  '2. 날짜를 계산한 표현을 쓰지 않는다. 「16일 전과 반대였다」가 아니라 「6일 김천 경기에서 … 내줬던 것과는 정반대 결과였다」.',
  '3. 지난 맞대결 비교는 한 문장으로 끝낸다. 지난 경기의 개인 득점과 이번 경기 득점을 다시 비교하지 않는다.',
  '4. 외국인 선수는 등록명만 쓴다. 「레티치아 모마 바소코(등록명 모마)」가 아니라 「모마」.',
  '5. 세트·쿼터 경과는 승부처만 쓴다. 한 세트에 한 문장, 세 세트를 한 문단으로 묶는다. 서브가 네트를 맞은 장면 같은 세부 경과를 늘어놓지 않는다.',
  '6. 순위 문단은 경기 뒤 승패, 승점, 순위, 승점 차만 쓴다.',
  '7. 「A는 몇 개를 놓쳤고 B가 놓친 것은 몇 개였다」처럼 숫자만 나란히 놓지 않는다. 「자유투가 승부를 갈랐다」처럼 뜻을 먼저 쓰고 기록을 붙인다.',
  '8. 제목은 선수 기록을 나열하지 않고 결과와 의미를 쓴다. 부제는 대회 꼬리표([V리그-여자부], [KBL 프로농구])로 시작한다.',
  '9. 원고 분량은 제한하지 않는다(사장님 2026-12-23 「원고량은 상관없어 많아도 돼」). 길어도 되지만 위 1~8의 내용은 넣지 않는다.',
].join('\n');

export const 머리절 = [
  '# 🔴🔴 ' + 자국 + ' — 아래 어떤 글보다 먼저다',
  '',
  규칙,
  '',
  '## 샘플 1 — 여자배구 (사장님 수정 최종본)',
  읽('샘플-중부매일-여자배구-사장님수정-20261223.txt'),
  '',
  '## 샘플 2 — 프로농구 (사장님 수정 최종본)',
  읽('샘플-중부매일-프로농구-사장님수정-20261223.txt'),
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
  본다('샘플 두 건', 머리절.includes('맞대결 6연패 탈출') && 머리절.includes('공동 선두로'));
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
