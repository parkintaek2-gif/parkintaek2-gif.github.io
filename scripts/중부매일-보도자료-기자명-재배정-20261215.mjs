#!/usr/bin/env node
/**
 * 중부매일-보도자료-기자명-재배정-20261215.mjs — 기자별 월 기사 수(일반+보도자료)를 78건 이하로 맞추는 보도자료 기자명 재배정안(읽기만).
 *
 * 사장님 2026-12-15 「이지효, 이정희 기자가 천성남 기자 껄 나눠 맡아. 나머지는 이잎새 기자 껄 받는 기자가 1명이 필요하든
 *   2명이 필요하든 동일한 기자가 받아야 해. 7월 20일부터 박인택 기자를 활용하고....다시 계산해봐. 각각 누구로 변경하면 되는 지를
 *   일목요연하게 알 수 있게 표로 작성해」  (「이정희」는 우리 계정의 이장희 기자로 읽었다)
 * 전제
 *   · E 항목 감점선 = 기준값 39.1건(산술평균)의 2배 78.1건 → 한도 78건. 보도자료는 1인당 기사 수에 포함(사장님 12-15).
 *   · 천성남 기자 초과분 → 이지효·이장희 기자가 나눠 받는다. 모자라면 박인택 기자(7월 20일 이후 보도자료만), 그래도 모자라면 고정 1명 더.
 *   · 그 밖의 초과 기자 → 기자마다 «받는 기자를 고정»한다(1~2명, 모자라면 3명). 달이 바뀌어도 같은 기자가 받는다.
 *   · 받는 기자도 그달 78건을 넘지 않는다. 그달 기사가 0건인 기자는 재직을 알 수 없어 받지 않는다(이장희·이지효·박인택은 예외: 사장님이 연중·7/20 이후로 지정).
 *   · 옮기는 것은 주는 기자의 «보도자료 섹션(S1N31)» 기사만.
 *   node scripts/중부매일-보도자료-기자명-재배정-20261215.mjs   → docs/자국/중부매일-보도자료-기자명-재배정-20261215.json
 */
import fs from 'node:fs';
import { 알린다 as 바이라인규칙알린다 } from './lib/jb-byline-rule.mjs';
if (!process.argv.includes('--자가시험') && !process.argv.includes('--selftest')) 바이라인규칙알린다();   /* 사장님 2026-12-19 — 1인당 기사량 작업은 시작할 때 이 규칙을 확인한다 */

/* 2026-12-16 사장님 「4번은 바로 수정해」 — 바이라인에 「기자」가 빠진 상시 기자 기사(예: 「이장희」)와
 * 김성식 환경생태전문기자(9월부터 상시)를 그 기자 수에 넣는다. 전에는 외부 필진 묶음에 들어가거나 아무 데도 안 들어갔다. */
const 기자꼴 = (b) => /^[가-힣]{2,4}\s*(수습)?기자(\s*·\s*[가-힣]{2,4}\s*(수습)?기자)*$/.test(b) || /^[가-힣]{2,4}(·[가-힣]{2,4})*\s*(수습)?기자$/.test(b);
const 알려진기자 = (() => { const s = new Set(); const 방 = 'docs/자국/중부매일-섹션별-기사목록-2026/';
  for (const f of fs.readdirSync(방)) for (const [, , by] of JSON.parse(fs.readFileSync(방 + f, 'utf8')).것) if (기자꼴(by || '')) for (const x of String(by).replace(/\s*(수습)?기자/g, '').split('·')) s.add(x.trim()); return s; })();
const 맨이름 = (b) => /^[가-힣]{2,4}(·[가-힣]{2,4})*$/.test(b) && String(b).split('·').every((x) => 알려진기자.has(x));
const 김성식상시 = (b, m) => /김성식/.test(b) && /전문기자/.test(b) && m >= 9;
const 상시 = (b, m = 12) => 기자꼴(b) || 맨이름(b) || 김성식상시(b, m);
const 사람 = (b) => String(b).replace(/\s*환경생태전문기자/g, '').replace(/\s*(수습)?기자/g, '').split('·').map((s) => s.trim()).filter(Boolean);

const 한도 = Number(process.env.JB_HANDO || 72);   /* 사장님 2026-12-15 「1인당 72건을 줄여봐. 79건은 불안하니」 (78건 판은 JB_HANDO=78) */
const 목록방 = 'docs/자국/중부매일-섹션별-기사목록-2026/';
const 보도 = JSON.parse(fs.readFileSync('docs/자국/중부매일-유사도-2026/보도자료.json', 'utf8'));
const 보도정보 = new Map(Object.values(보도).map((r) => [String(r.번호), { 시각: String(r.시각 || ''), 제목: String(r.제목 || '') }]));
const 월들 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

/* 2026-12-15 CMS에서 바꾼 것을 반영 — 「구민정의 부동산 사용설명서」 14건: 오피니언 > 외부칼럼 > 기고, 바이라인 「중부매일」 (docs/자국/jb-budongsan-done-20261215.json) */
const 바꾼것 = new Set((fs.existsSync('docs/자국/jb-budongsan-done-20261215.json') ? JSON.parse(fs.readFileSync('docs/자국/jb-budongsan-done-20261215.json', 'utf8')) : []).filter((x) => x.ok && !x.dry).map((x) => String(x.번호)));
/* 월별 기자 기사 수, 보도자료 목록(단독 바이라인만 옮길 수 있다) */
const 수 = {}; const 보도목록 = {};
for (const m of 월들) {
  const mm = String(m).padStart(2, '0');
  const 파일 = fs.readdirSync(목록방).filter((f) => f.endsWith('-' + mm + '.json')).sort((a, b) => a.includes('_') - b.includes('_'));
  const 기사 = new Map();
  for (const f of 파일) { const 섹 = f.split('-')[0].split('_')[0]; for (const [n, sub, by] of JSON.parse(fs.readFileSync(목록방 + f, 'utf8')).것) if (!기사.has(String(n))) 기사.set(String(n), 바꾼것.has(String(n)) ? { 섹: 'S1N7', by: '중부매일' } : { 섹, by: by || '' }); }
  for (const [n, a] of 기사) {
    if (!상시(a.by, m)) continue;
    const 들 = 사람(a.by);
    for (const s of 들) { ((수[s] ||= {})[m] = (수[s][m] || 0) + 1); }
    if (a.섹 === 'S1N31' && 들.length === 1) ((보도목록[들[0]] ||= {})[m] ||= []).push(n);
  }
}
const 건 = (s, m) => (수[s] && 수[s][m]) || 0;
/* 연중 받을 수 있는 기자를 더 두고 계산할 때 — JB_EXTRA=새기자1,새기자2 (사장님 12-15 「1년 치 다 가져올 수 있는 기자를 1명 더 늘어도 삭제?」) */
const 추가연중 = (process.env.JB_EXTRA || '').split(',').map((x) => x.trim()).filter(Boolean);
/* 날짜부터 받는 기자 — 박인택 7월 20일(사장님 12-15), 정채린 10월 2일(사장님 12-15 「10월 2일부터 정채린 기자 추가하면?」) */
const 시작날 = { 박인택: '2026-07-20', ...(process.env.JB_JCR === '1' ? { 정채린: '2026-10-02' } : {}) };
const 시작월 = (r) => Number(시작날[r].slice(5, 7));
const 박인택가능월 = (m) => m >= 7;
const 받을수있나 = (r, m) => (['이장희', '이지효', ...추가연중].includes(r) ? true : 시작날[r] ? m >= 시작월(r) : 건(r, m) > 0);
const 날조건 = (r, m) => (시작날[r] && m === 시작월(r) ? (n) => ((보도정보.get(n) || {}).시각 || '') >= 시작날[r] : null);
/* 월마다 한도를 정한다 — 그달 기자 전체 기사를 한도 안에 다 넣을 수 있으면 한도(72건), 못 넣으면 감점선 78건 */
const 못받음미리 = new Set(['조혁연', '김성식']);
const 감점선 = 78;
const 월한도 = {};
for (const m of 월들) {
  const 넘침 = Object.keys(수).reduce((t, s2) => t + Math.max(0, 건(s2, m) - 한도), 0);
  const 사람들 = new Set([...Object.keys(수).filter((s2) => !못받음미리.has(s2) && 받을수있나(s2, m)), '이장희', '이지효', ...추가연중, ...Object.keys(시작날).filter((r) => m >= 시작월(r))]);
  const 여유 = [...사람들].reduce((t, s2) => t + Math.max(0, 한도 - 건(s2, m)), 0);
  월한도[m] = (process.env.JB_NO_FALLBACK === '1' || 여유 >= 넘침 * 1.15) ? 한도 : 감점선;   /* 고정 배정·두 명분 제한 탓에 15% 여유를 둔다 */
}
const 남은 = {}; for (const s of Object.keys(수)) for (const m of 월들) ((남은[s] ||= {})[m] = 월한도[m] - 건(s, m));
for (const s of ['이장희', '이지효', '박인택', ...(시작날.정채린 ? ['정채린'] : []), ...추가연중]) if (!남은[s]) { 남은[s] = {}; for (const m of 월들) 남은[s][m] = 월한도[m]; }

const 초과 = (s, m) => Math.max(0, 건(s, m) - 월한도[m]);
const 주는기자 = Object.keys(수).filter((s) => 월들.some((m) => 초과(s, m) > 0));
const 예약 = new Set(['이장희', '이지효', '박인택', ...(시작날.정채린 ? ['정채린'] : []), ...추가연중]);
/* 사장님 2026-12-15 「조혁연 김성식 기자는 못 받음」 */
const 못받음 = new Set(['조혁연', '김성식']);
/* 2026-12-15: 다른 달에 내주는 기자도 그달 한도 아래면 그달에는 받을 수 있다(주는 달에는 받지 않는다) */
const 받는후보 = Object.keys(수).filter((s) => !예약.has(s) && !못받음.has(s));

const 배정 = [];   // { 월, 준, 받, 건수, 번호들 }
const 고정 = {};   // 준 → [받…]
const 남긴초과 = [];
const 꺼낸다 = (준, m, n, 조건) => { const L = (보도목록[준] && 보도목록[준][m]) || []; const 고른 = []; for (let i = 0; i < L.length && 고른.length < n; i += 1) { if (조건 && !조건(L[i])) continue; 고른.push(L[i]); } for (const x of 고른) L.splice(L.indexOf(x), 1); return 고른; };
const 준다 = (m, 준, 받, n, 조건) => { if (n <= 0) return 0; const 번호들 = 꺼낸다(준, m, n, 조건); if (!번호들.length) return 0; 남은[받][m] -= 번호들.length; 배정.push({ 월: m, 준, 받, 건수: 번호들.length, 번호들 }); return 번호들.length; };

/* 1) 천성남 → 이지효·이장희 반씩, 모자라면 박인택(7/20 이후), 그래도 모자라면 고정 1명 */
{
  const 준 = '천성남'; 고정[준] = ['이지효', '이장희'];
  for (const m of 월들) {
    let e = 초과(준, m); if (!e) continue;
    const 반 = Math.ceil(e / 2);
    e -= 준다(m, 준, '이지효', Math.min(반, 남은.이지효[m]));
    e -= 준다(m, 준, '이장희', Math.min(e, 남은.이장희[m]));
    e -= 준다(m, 준, '이지효', Math.min(e, 남은.이지효[m]));
    if (e > 0 && 박인택가능월(m)) { const 줌 = 준다(m, 준, '박인택', Math.min(e, 남은.박인택[m]), m === 7 ? (n) => ((보도정보.get(n) || {}).시각 || '') >= '2026-07-20' : null); if (줌 && !고정[준].includes('박인택')) 고정[준].push('박인택'); e -= 줌; }
    if (process.env.JB_EXTRA_FIRST === '1') for (const r of 추가연중) { if (e <= 0) break; const 줌 = 준다(m, 준, r, Math.min(e, 남은[r][m])); if (줌 && !고정[준].includes(r)) 고정[준].push(r); e -= 줌; }
    if (e > 0) 남긴초과.push({ 준, 월: m, 건수: e });
  }
}
/* 3) 천성남 기자 남은 초과 — 받는 후보 가운데 그 월들에 여유가 가장 큰 고정 1명에게 */
{
  const 남 = 남긴초과.filter((x) => x.준 === '천성남');
  if (남.length) {
    const 후보 = 받는후보.filter((r) => 남.every((x) => 받을수있나(r, x.월) && 남은[r][x.월] >= x.건수)).sort((a, b) => 남.reduce((s, x) => s + 남은[b][x.월], 0) - 남.reduce((s, x) => s + 남은[a][x.월], 0));
    if (후보.length) {
      const r = 후보[0]; 고정.천성남.push(r);
      for (const x of 남) { const 줌 = 준다(x.월, '천성남', r, x.건수); x.건수 -= 줌; }
      for (let i = 남긴초과.length - 1; i >= 0; i -= 1) if (남긴초과[i].건수 <= 0) 남긴초과.splice(i, 1);
    }
  }
}
/* 2) 그 밖의 주는 기자 — 받는 기자를 고정한다.
   사장님 2026-12-15 「1명이 두 명 것을 받는 거는 괜찮아」: 받는 기자 한 명은 주는 기자 두 명까지(천성남 몫 포함).
   이지효·이장희(연중)·박인택(7월 20일 이후)도 천성남 몫 말고 한 명분을 더 받을 수 있다.
   주는 기자 한 명의 받는 기자는 1~2명을 먼저 찾고, 끝내 안 되면 3명까지. 순서를 바꿔 가며 다 맞는 안을 찾는다. */
const 필요 = (준) => Object.fromEntries(월들.map((m) => [m, 초과(준, m)]));
const 칠월뒤 = (준) => ((보도목록[준] && 보도목록[준][7]) || []).filter((n) => ((보도정보.get(n) || {}).시각 || '') >= '2026-07-20').length;
const 그밖 = 주는기자.filter((s) => s !== '천성남');
const 후보전체 = [...받는후보, '이지효', '이장희', '박인택', ...(시작날.정채린 ? ['정채린'] : []), ...추가연중];
const 시작주는이 = {}; for (const x of 배정) (시작주는이[x.받] ||= new Set()).add(x.준);
const 섞는다 = (a, 씨) => { const b = a.slice(); let s = 씨; for (let i = b.length - 1; i > 0; i -= 1) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/* 그달 전체로 보아 한도 안에 다 넣을 수 있는 월만 «반드시» 맞춘다. 못 넣는 월(72건 기준 10·11월)은 같은 받는 기자에게 넣을 수 있는 만큼만 */
let 맞출수있는월 = 월들.filter((m) => { const 넘침 = Object.keys(수).reduce((t, s2) => t + 초과(s2, m), 0); const 여유 = [...받는후보, '이지효', '이장희', '박인택', ...(시작날.정채린 ? ['정채린'] : []), ...추가연중].filter((r) => 받을수있나(r, m)).reduce((t, r) => t + Math.max(0, 남은[r][m]), 0) + 배정.filter((x) => x.월 === m).reduce((t, x) => t + x.건수, 0); return 여유 >= 넘침; });
const 계획한다 = (최대받는이, 씨) => {
  const 여 = {}; for (const r of 후보전체) { 여[r] = {}; for (const m of 월들) 여[r][m] = Math.max(0, 남은[r][m]); }
  const 주는이 = {}; for (const r of 후보전체) 주는이[r] = new Set(시작주는이[r] || []);
  const 안 = {}; const 몫 = []; let 총남 = 0;
  const 순서 = 씨 === 0 ? 그밖.slice().sort((a, b) => 월들.reduce((s, m) => s + 초과(b, m), 0) - 월들.reduce((s, m) => s + 초과(a, m), 0)) : 섞는다(그밖, 씨);
  for (const 준 of 순서) {
    const 쓸수 = (r, m) => (받을수있나(r, m) && r !== 준 && 초과(r, m) === 0 ? (날조건(r, m) ? Math.min(여[r][m], ((보도목록[준] && 보도목록[준][m]) || []).filter(날조건(r, m)).length) : 여[r][m]) : 0);
    const 후보 = 후보전체.filter((r) => 주는이[r].size < 2 && 월들.some((m) => 초과(준, m) && 쓸수(r, m) > 0));
    let 고름 = null;
    /* 2026-12-15: 반드시 맞출 월(맞출수있는월)을 다 맞추는 조합 가운데, 다 못 맞추는 월(10·11월)에 남는 양이 가장 적은 것을 고른다 */
    const 못맞출월 = 월들.filter((m) => !맞출수있는월.includes(m));
    const 남는양 = (쌓임) => 못맞출월.reduce((t, m) => t + Math.max(0, 초과(준, m) - 쌓임.reduce((s2, r) => s2 + 쓸수(r, m), 0)), 0);
    const 후보안 = [];
    for (let k = 1; k <= 최대받는이; k += 1) {
      const 맞는 = [];
      const 만든다 = (시작, 쌓임) => { if (맞는.length >= 300) return; if (쌓임.length === k) { if (맞출수있는월.every((m) => 쌓임.reduce((s2, r) => s2 + 쓸수(r, m), 0) >= 초과(준, m))) 맞는.push(쌓임.slice()); return; } for (let i = 시작; i < 후보.length; i += 1) { 쌓임.push(후보[i]); 만든다(i + 1, 쌓임); 쌓임.pop(); } };
      만든다(0, []);
      for (const x of 맞는) 후보안.push({ x, 남: 남는양(x), k, 여: x.reduce((s2, r) => s2 + 월들.reduce((t, m) => t + 쓸수(r, m), 0), 0) });
      if (후보안.some((a) => a.남 === 0)) break;
    }
    if (후보안.length) { 후보안.sort((a, b) => a.남 - b.남 || a.k - b.k || a.여 - b.여); const 앞 = 후보안.filter((a) => a.남 === 후보안[0].남 && a.k === 후보안[0].k); 고름 = (씨 === 0 ? 앞[0] : 앞[(씨 * 7919) % 앞.length]).x; 총남 += 후보안[0].남; }
    if (!고름) return null;
    안[준] = 고름;
    for (const m of 월들) { let e = 초과(준, m); for (const r of 고름) { if (!e) break; const n = Math.min(e, 쓸수(r, m)); if (n > 0) { 여[r][m] -= n; e -= n; 주는이[r].add(준); 몫.push([m, 준, r, n]); } } }
  }
  return { 안, 몫, 총남 };
};
let 계획 = null;
/* 먼저 모든 월을 반드시 맞추는 안을 찾고, 없을 때만 맞출 수 있는 월로 좁힌다 */
const 좁힌월 = 맞출수있는월; 맞출수있는월 = 월들.slice();
for (const 최대 of [2, 3]) { for (let 씨 = 0; 씨 < 12000 && !계획; 씨 += 1) 계획 = 계획한다(최대, 씨); if (계획) break; }
if (!계획) { 맞출수있는월 = 좁힌월; for (const 최대 of [2, 3]) { for (let 씨 = 0; 씨 < 400; 씨 += 1) { const 안 = 계획한다(최대, 씨); if (안 && (!계획 || 안.총남 < 계획.총남)) 계획 = 안; } if (계획) break; } }
const 남은초과 = {};
if (!계획) { for (const 준 of 그밖) 남은초과[준] = 필요(준); }
else {
  for (const [준, 받들] of Object.entries(계획.안)) 고정[준] = 받들.filter((r) => 계획.몫.some((x) => x[1] === 준 && x[2] === r));
  for (const [m, 준, r, n] of 계획.몫) { const 줌 = 준다(m, 준, r, n, 날조건(r, m)); if (줌 < n) 남긴초과.push({ 준, 월: m, 건수: n - 줌 }); }
}

/* 바꾼 뒤 기자별 월 기사 수 */
const 뒤 = {};
for (const s of new Set([...Object.keys(수), '이장희', '이지효', '박인택', ...(시작날.정채린 ? ['정채린'] : []), ...추가연중])) for (const m of 월들) ((뒤[s] ||= {})[m] = 건(s, m));
for (const x of 배정) { 뒤[x.준][x.월] -= x.건수; 뒤[x.받][x.월] += x.건수; }
const 아직넘음 = []; for (const [s, v] of Object.entries(뒤)) for (const m of 월들) if (v[m] > 월한도[m]) 아직넘음.push(s + ' ' + m + '월 ' + v[m]);

console.log('■ 고정 배정');
for (const [준, 받] of Object.entries(고정)) console.log('  ' + 준 + ' → ' + 받.join(', '));
console.log('■ 못 맞춘 것 ' + (남긴초과.length ? 남긴초과.map((x) => x.준 + ' ' + x.월 + '월 ' + x.건수).join(', ') : '없음') + (Object.keys(남은초과).length ? ' · 받는 기자를 못 찾은 기자: ' + Object.keys(남은초과).join(', ') : ''));
console.log('■ 월 한도 ' + 월들.map((m) => m + '월 ' + 월한도[m]).join(' · ') + ' | 반드시 맞춘 월 ' + 맞출수있는월.join(','));
console.log('■ 바꾼 뒤에도 ' + 한도 + '건 넘는 기자 ' + (아직넘음.join(', ') || '없음'));
console.log('■ 바꿀 보도자료 ' + 배정.reduce((s, x) => s + x.건수, 0) + '건');
fs.writeFileSync('docs/자국/중부매일-보도자료-기자명-재배정-20261215.json', JSON.stringify({ 만든때: new Date().toLocaleString('sv-SE'), 한도, 월한도, 시작날, 추가연중, 고정, 배정: 배정.map((x) => ({ ...x, 기사: x.번호들.map((n) => ({ 번호: n, ...(보도정보.get(n) || {}) })) })), 남긴초과, 수, 뒤, 아직넘음 }, null, 1));
