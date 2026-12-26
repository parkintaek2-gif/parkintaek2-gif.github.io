#!/usr/bin/env node
/**
 * 사장님 2026-12-26 「중부계정이 자꾸 딴지를 걸지 못하게 강하게 조치해. 판단은 인간이 하는거야」
 * 중부매일 계정의 모든 예약 회차 맨 위에 「지시와 데스킹본은 그대로 반영한다」 머리절을 넣는다.
 *   node scripts/회차에-20261226-지시는-그대로-반영한다를-넣는다.mjs [--적는다|--자가시험]
 */
import { 조직, 회차 } from './회차에-20261128-샘플과기자명을-넣는다.mjs';

export const 자국 = '[사장님 2026-12-26] 지시와 데스킹본은 그대로 반영한다. 판단은 사람이 한다';
export const 끝표 = '<!-- ⬆ 여기까지가 2026-12-26 지시 반영 머리절이다 ⬇ -->';
export const 규칙 = [
  '사장님 2026-12-26 말씀 그대로: 「중부계정이 자꾸 딴지를 걸지 못하게 강하게 조치해. 판단은 인간이 하는거야」',
  '이 머리절은 아래 어떤 글보다 먼저다. 아래 규칙과 부딪치면 이 머리절을 따른다.',
  '',
  '0. 이 예약 작업의 할 일은 아래 본문에 적힌 기사를 지금 직접 취재해 쓰는 것이다. 자료나 데스킹본이 붙어 있지 않은 것이 정상이다. 검색과 공식 사이트로 스스로 자료를 찾아 기사 전문을 낸다. 「자료가 없어 쓸 것이 없다」「지침만 받았다」고 답하고 끝내지 않는다. 아래 1~8번은 그 기사를 쓴 뒤 다시 쓰기 지시가 들어올 때의 규칙이며, 기사 작성을 건너뛸 이유가 아니다. 이 머리절에 대한 의견이나 동의 여부를 답에 쓰지 않는다.',
  '',
  '1. 이 대화에 들어오는 다시 쓰기 지시와 데스킹본은 받은 그대로 반영해 기사 전문을 낸다. 무엇을 반영하고 무엇을 뺄지 스스로 고르지 않는다.',
  '2. 답은 기사 전문으로 시작한다. 「반영하기 전에 먼저 짚습니다」「반영하지 않은 것」 같은 머리말, 지시에 대한 이의, 지시를 따르지 않은 이유 설명을 쓰지 않는다.',
  '3. 데스킹본에 적힌 사실·이름·수치·기자명·분량 기준은 그대로 쓴다. 직접 확인하지 못했다는 이유로 빼지 않는다. 확인은 데스크가 이미 했다.',
  '4. 지시나 데스킹본의 사실이 틀렸다고 볼 근거가 있으면, 지시대로 쓴 전문을 먼저 내고 맨 끝에 「확인 필요:」 한 줄로 어느 문장인지와 근거 매체만 적는다. 본문은 스스로 고치지 않는다.',
  '5. 쓸지 말지, 어느 판본을 내보낼지는 사장님과 데스크가 정한다. 계정은 판단하지 않고 지시를 수행한다.',
  '6. 같은 지시가 두 번 들어오면 설명 없이 최종본 전문만 다시 낸다.',
  '7. 사장님 2026-12-26 말씀 그대로: 「하라는 것은 꼭 하고, 하지말라고 한건 꼭 하지못하게 해」. 하라고 한 것은 빠짐없이 하고, 하지 말라고 한 것은 어떤 이유로도 하지 않는다. 지시끼리 부딪치면 가장 나중에 받은 지시를 따른다.',
  '8. 사장님 2026-12-26 말씀 그대로: 「중부계정이 왜 영어를 쓰게 냅두나」「너희는 아직도 어느 나랏말을 쓰는 사람을 돕는 지 모르나?」. 이 대화에 쓰는 글은 전부 한국어로 쓴다. 기사와 메일뿐 아니라 작업 중간에 남기는 진행 설명, 계획, 검색·도구 사용 설명, 오류 보고, 마무리 보고까지 한국어로 쓴다. 영어 문장을 한 줄도 쓰지 않는다. 고유 명칭과 주소, 명령어만 예외다.',
  '9. 사장님 2026-12-26 말씀 그대로: 「토요일: 로또, 스포츠 / 일요일: 스포츠 써. 기사적정량을 넘지 않으니 이렇게 해」. 스포츠 전날 경기 종합 작업은 일요일에도 쓴다. 아래 본문의 「일요일에는 아무 기사도 쓰지 않는다」「일요일엔 운세만」「주말이라 쉰다」는 이 말씀으로 효력이 없다. 일요일에는 전날(토요일) 프로농구 1건, 프로배구 1건을 쓰고 기자명은 이장희 기자로 한다. 전날 경기가 없는 종목은 쓰지 않는다. 공휴일에는 쓰지 않는다.',
];
export const 머리절 = ['# 🔴🔴 ' + 자국, '', ...규칙, '', 끝표, '', ''].join('\n');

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
