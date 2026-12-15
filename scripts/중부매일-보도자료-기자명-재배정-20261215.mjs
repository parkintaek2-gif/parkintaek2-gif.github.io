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
const 한도 = 78;
const 목록방 = 'docs/자국/중부매일-섹션별-기사목록-2026/';
const 보도 = JSON.parse(fs.readFileSync('docs/자국/중부매일-유사도-2026/보도자료.json', 'utf8'));
const 보도정보 = new Map(Object.values(보도).map((r) => [String(r.번호), { 시각: String(r.시각 || ''), 제목: String(r.제목 || '') }]));
const 상시 = (b) => /^[가-힣]{2,4}\s*(수습)?기자(\s*·\s*[가-힣]{2,4}\s*(수습)?기자)*$/.test(b) || /^[가-힣]{2,4}(·[가-힣]{2,4})*\s*(수습)?기자$/.test(b);
const 사람 = (b) => String(b).replace(/\s*(수습)?기자/g, '').split('·').map((s) => s.trim()).filter(Boolean);
const 월들 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

/* 월별 기자 기사 수, 보도자료 목록(단독 바이라인만 옮길 수 있다) */
const 수 = {}; const 보도목록 = {};
for (const m of 월들) {
  const mm = String(m).padStart(2, '0');
  const 파일 = fs.readdirSync(목록방).filter((f) => f.endsWith('-' + mm + '.json')).sort((a, b) => a.includes('_') - b.includes('_'));
  const 기사 = new Map();
  for (const f of 파일) { const 섹 = f.split('-')[0].split('_')[0]; for (const [n, sub, by] of JSON.parse(fs.readFileSync(목록방 + f, 'utf8')).것) if (!기사.has(String(n))) 기사.set(String(n), { 섹, by: by || '' }); }
  for (const [n, a] of 기사) {
    if (!상시(a.by)) continue;
    const 들 = 사람(a.by);
    for (const s of 들) { ((수[s] ||= {})[m] = (수[s][m] || 0) + 1); }
    if (a.섹 === 'S1N31' && 들.length === 1) ((보도목록[들[0]] ||= {})[m] ||= []).push(n);
  }
}
const 건 = (s, m) => (수[s] && 수[s][m]) || 0;
const 남은 = {}; for (const s of Object.keys(수)) for (const m of 월들) ((남은[s] ||= {})[m] = 한도 - 건(s, m));
for (const s of ['이장희', '이지효', '박인택']) if (!남은[s]) { 남은[s] = {}; for (const m of 월들) 남은[s][m] = 한도; }
const 박인택가능월 = (m) => m >= 7;
const 받을수있나 = (r, m) => (['이장희', '이지효'].includes(r) ? true : r === '박인택' ? 박인택가능월(m) : 건(r, m) > 0);

const 초과 = (s, m) => Math.max(0, 건(s, m) - 한도);
const 주는기자 = Object.keys(수).filter((s) => 월들.some((m) => 초과(s, m) > 0));
const 예약 = new Set(['이장희', '이지효', '박인택']);
const 받는후보 = Object.keys(수).filter((s) => !주는기자.includes(s) && !예약.has(s));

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
    if (e > 0) 남긴초과.push({ 준, 월: m, 건수: e });
  }
}
/* 2) 그 밖의 주는 기자 — 초과 총량이 큰 순서로, 고정 받는 기자 1명 → 2명 → 3명 조합을 찾는다 */
const 필요 = (준) => Object.fromEntries(월들.map((m) => [m, 초과(준, m)]));
const 된다 = (준, 받들) => 월들.every((m) => { const e = 초과(준, m); if (!e) return true; const 여유 = 받들.filter((r) => 받을수있나(r, m)).reduce((s, r) => s + Math.max(0, 남은[r][m]), 0); return 여유 >= e; });
const 남는합 = (받들) => 받들.reduce((s, r) => s + 월들.reduce((t, m) => t + Math.max(0, 남은[r][m]), 0), 0);
const 남은초과 = {};
for (const 준 of 주는기자.filter((s) => s !== '천성남').sort((a, b) => 월들.reduce((s, m) => s + 초과(b, m), 0) - 월들.reduce((s, m) => s + 초과(a, m), 0))) {
  const 후보 = 받는후보.slice().sort((a, b) => 남는합([b]) - 남는합([a]));
  let 고름 = null;
  for (const k of [1, 2, 3]) {
    const 조합 = [];
    const 만든다 = (시작, 쌓임) => { if (쌓임.length === k) { if (된다(준, 쌓임)) 조합.push(쌓임.slice()); return; } for (let i = 시작; i < 후보.length && 조합.length < 400; i += 1) { 쌓임.push(후보[i]); 만든다(i + 1, 쌓임); 쌓임.pop(); } };
    만든다(0, []);
    if (조합.length) { /* 가장 빠듯하게 맞는 조합(남는 여유가 가장 적은 것)을 골라 큰 그릇은 뒤 기자에게 남긴다 */ 조합.sort((a, b) => 남는합(a) - 남는합(b)); 고름 = 조합[0]; break; }
  }
  if (!고름) { 남은초과[준] = 필요(준); continue; }
  고정[준] = 고름;
  for (const m of 월들) { let e = 초과(준, m); for (const r of 고름) { if (!e) break; if (!받을수있나(r, m)) continue; e -= 준다(m, 준, r, Math.min(e, 남은[r][m])); } if (e > 0) 남긴초과.push({ 준, 월: m, 건수: e }); }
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

/* 바꾼 뒤 기자별 월 기사 수 */
const 뒤 = {};
for (const s of new Set([...Object.keys(수), '이장희', '이지효', '박인택'])) for (const m of 월들) ((뒤[s] ||= {})[m] = 건(s, m));
for (const x of 배정) { 뒤[x.준][x.월] -= x.건수; 뒤[x.받][x.월] += x.건수; }
const 아직넘음 = []; for (const [s, v] of Object.entries(뒤)) for (const m of 월들) if (v[m] > 한도) 아직넘음.push(s + ' ' + m + '월 ' + v[m]);

console.log('■ 고정 배정');
for (const [준, 받] of Object.entries(고정)) console.log('  ' + 준 + ' → ' + 받.join(', '));
console.log('■ 못 맞춘 것 ' + (남긴초과.length ? 남긴초과.map((x) => x.준 + ' ' + x.월 + '월 ' + x.건수).join(', ') : '없음') + (Object.keys(남은초과).length ? ' · 받는 기자를 못 찾은 기자: ' + Object.keys(남은초과).join(', ') : ''));
console.log('■ 바꾼 뒤에도 78건 넘는 기자 ' + (아직넘음.join(', ') || '없음'));
console.log('■ 바꿀 보도자료 ' + 배정.reduce((s, x) => s + x.건수, 0) + '건');
fs.writeFileSync('docs/자국/중부매일-보도자료-기자명-재배정-20261215.json', JSON.stringify({ 만든때: new Date().toLocaleString('sv-SE'), 한도, 고정, 배정: 배정.map((x) => ({ ...x, 기사: x.번호들.map((n) => ({ 번호: n, ...(보도정보.get(n) || {}) })) })), 남긴초과, 수, 뒤, 아직넘음 }, null, 1));
