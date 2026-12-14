#!/usr/bin/env node
/**
 * jb-sheet-forecast.mjs — 구글 시트 「12월~ 기사량」의 「보도자료 예측치」「일반기사 예측」「보도자료 월 최대량」 열을 채우고,
 *   기준을 넘는 예측 칸을 빨간색 글자로 표시한다.
 *
 * 사장님 2026-12-09 —
 *   「구글시트 내 12월~기사량 시트에 보도자료 예측치, 일반기사 예측 항목 추가했으니 여기도 채워넣어」
 *   「보도자료 월 최대량 … 그것보다 예측치가 초과하면 빨간색을 표시해...1인당 적정기사수도 70건 초과 예상되면 빨간색으로 표시해」
 *   「너한테 직접 알려줄게...네가 표를 수정하는 게 좋겠다」
 *   「1. 전체 집계 제외: 정채린, 정우재, 곽승원(12월 17일 퇴사이므로 집계는 그 전까지), 김영이(다음주 퇴사 예정, 집계 제외)
 *     2. 보도자료 집계 제외: 김성식 이장희 박인택 이지효 이희득 조혁연
 *     3. 월 120건: 김미나, 박상철, 박은지, 배시혜, 신동빈, 양정아, 정우택, 조재권
 *     4. 월 210건: 김정기, 김종원, 나경화, 서경석, 서성원, 서인석, 송문용, 신서희, 윤영한, 이병인, 이보환, 이잎새, 정구철, 천성남, 황인제」
 *
 * 계산: 그 월 1일부터 전날까지의 누계 × 집계 날수 ÷ 지난 날수(반올림). 집계 날수는 그 월의 날수(곽승원 기자는 12월 16일까지).
 *   사장님 명의(박인택 기자) 줄의 일반기사 예측은 쓰는 기사 계획으로 센다(「이걸 넣어」 — 2026년 12월 73건).
 * ⛔ 머리글이 「보도자료 예측치」「일반기사 예측」「보도자료 월 최대량」인 열에만 쓴다. 넣기 직전에 그 줄의 기자명을 다시 본다.
 *
 *   node scripts/jb-sheet-forecast.mjs --잰다      계산만 한다
 *   node scripts/jb-sheet-forecast.mjs --넣는다    시트에 넣고 다시 읽어 확인한 뒤 색을 맞춘다
 */
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { 새탭에서, 자리잡기 } from './lib/cdp.mjs';
import { 시트손 } from './lib/gs-type.mjs';

const 시트id = '18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA';
const 시트gid = '1747466165';
const 시트이름 = '12월~ 기사량';
const 적정일반 = 70;
const 전체제외 = ['정채린', '정우재', '김영이', '이신규'];   /* 이신규 — 사장님 2026-12-09 「이신규-전체 집계 제외」 */
const 집계끝날 = { 곽승원: '2026-12-16' };          /* 12월 17일 퇴사 — 그 전날까지 집계 */
const 보도제외 = ['김성식', '이장희', '박인택', '이지효', '이희득', '조혁연'];
const 최대 = {};
for (const n of ['김미나', '박상철', '박은지', '배시혜', '신동빈', '양정아', '정우택', '조재권']) 최대[n] = 120;
for (const n of ['김정기', '김종원', '나경화', '서경석', '서성원', '서인석', '송문용', '신서희', '윤영한', '이병인', '이보환', '이잎새', '정구철', '천성남', '황인제']) 최대[n] = 210;

const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 열이름 = (i) => (i < 26 ? String.fromCharCode(65 + i) : 'A' + String.fromCharCode(65 + i - 26));
const 넣는다 = process.argv.includes('--넣는다');
if (!넣는다 && !process.argv.includes('--잰다')) { console.log('--잰다 또는 --넣는다 를 준다'); process.exit(1); }

const 지금 = new Date();
const 전날 = new Date(지금.getFullYear(), 지금.getMonth(), 지금.getDate() - 1);
const 해 = 전날.getFullYear();
const 월 = 전날.getMonth() + 1;
const 지난날수 = 전날.getDate();
const 월날수 = new Date(해, 월, 0).getDate();
const 최대머리 = '보도자료 월 최대량';

const 말 = []; let 탈 = 0; const 빨강 = []; const 검정 = [];
await 새탭에서('https://docs.google.com/spreadsheets/d/' + 시트id + '/edit#gid=' + 시트gid, async (c) => {
  const h = 시트손(c);
  await 자리잡기(c, { 최대: 60000 }); await 쉰다(7000);
  await c.보내기('Page.bringToFront', {}).catch(() => {});
  /* 칸 읽기 — 가끔 앞 칸의 값이 읽힌다. 주소가 맞고 두 번 읽은 값이 같을 때만 믿는다 */
  const 읽는다 = async (칸) => {
    let 앞 = null;
    for (let k = 0; k < 6; k += 1) {
      const s = await h.go(칸);
      if (s.box === 칸 && s.tab === 시트이름) { if (앞 !== null && 앞 === s.bar) return s.bar; 앞 = s.bar; } else 앞 = null;
      await 쉰다(350);
    }
    return null;
  };
  /* 머리글에서 열을 찾는다. 「보도자료 월 최대량」 열이 없으면 머리글 끝의 첫 빈 칸에 만든다 */
  const 열 = {}; let 첫빈 = null;
  for (let i = 0; i < 30; i += 1) {
    const s = await 읽는다(열이름(i) + '1');
    if (s === null) { 말.push('🔴 머리글 ' + 열이름(i) + '1 을 읽지 못했다'); 탈 += 1; return; }
    if (!s && i > 3) { 첫빈 = 열이름(i); break; }
    if (s === '기자명') 열.이름 = 열이름(i);
    if (s === 월 + '월 전체') 열.전체 = 열이름(i);
    if (s === 월 + '월 보도자료') 열.보도 = 열이름(i);
    if (s === '보도자료 예측치') 열.보도예측 = 열이름(i);
    if (s === '일반기사 예측') 열.일반예측 = 열이름(i);
    if (s === 최대머리) 열.최대 = 열이름(i);
  }
  for (const k of ['이름', '전체', '보도', '보도예측', '일반예측']) if (!열[k]) { 말.push('🔴 머리글에서 ' + k + ' 열을 못 찾았다'); 탈 += 1; }
  if (탈) return;
  if (!열.최대) {
    if (!첫빈) { 말.push('🔴 「' + 최대머리 + '」 열을 만들 빈 머리글 칸을 못 찾았다'); 탈 += 1; return; }
    열.최대 = 첫빈;
    if (넣는다) {
      await h.typeDown(첫빈, 1, [최대머리], 시트이름);
      const 뒤 = await 읽는다(첫빈 + '1');
      말.push((뒤 === 최대머리 ? '✔ ' : '🔴 ') + 첫빈 + '1 머리글 「' + 최대머리 + '」');
      if (뒤 !== 최대머리) { 탈 += 1; return; }
    } else 말.push('· ' + 첫빈 + '1 머리글 「' + 최대머리 + '」를 만든다');
  }
  console.log('열 ' + JSON.stringify(열) + ' · ' + 월 + '월 ' + 지난날수 + '일까지 누계 → ' + 월날수 + '일 기준');

  const 넣기 = async (칸, 값, 줄, 이름, 머리) => {
    const 지금값 = await 읽는다(칸);
    if (지금값 === String(값)) { 말.push('= ' + 칸 + ' ' + 이름 + ' ' + 머리 + ' ' + (값 === '' ? '(빈칸)' : 값) + ' 그대로'); return; }
    if (!넣는다) { 말.push('· ' + 칸 + ' ' + 이름 + ' ' + 머리 + ' ' + (지금값 || '(빈칸)') + ' → ' + (값 === '' ? '(빈칸)' : 값)); return; }
    if ((await 읽는다(열.이름 + 줄)) !== 이름) { 말.push('🔴 ' + 칸 + ' — 줄이 바뀌었다. 넣지 않았다'); 탈 += 1; return; }
    await 쉰다(400);
    let 뒤 = ''; let 이름뒤 = '';
    for (let 번 = 1; 번 <= 3; 번 += 1) {
      await h.go(칸); await 쉰다(700);
      if (값 === '') { await h.key('Delete', 'Delete', 46); await 쉰다(400); }
      else await h.typeDown(칸.replace(/[0-9]+$/, ''), 줄, [값], 시트이름);
      await 쉰다(800);
      이름뒤 = await 읽는다(열.이름 + 줄); await 쉰다(300); 뒤 = await 읽는다(칸);
      if (이름뒤 === 이름 && 뒤 === String(값)) break;
      if (이름뒤 !== 이름) { await h.typeDown(열.이름, 줄, [이름], 시트이름); await 쉰다(1200); 이름뒤 = await 읽는다(열.이름 + 줄); 말.push('⚠ ' + 열.이름 + 줄 + ' 이름 칸에 값이 들어가 되돌렸다 — ' + 번 + '번째'); }
      await 쉰다(1500);
    }
    if (이름뒤 !== 이름) { 말.push('🔴 ' + 열.이름 + 줄 + ' 이름 칸이 바뀌었다(' + 이름뒤 + ') — 되돌리지 못했다. 멈춘다'); 탈 += 100; return; }
    const 맞다 = 뒤 === String(값);
    if (!맞다) 탈 += 1;
    말.push((맞다 ? '✔ ' : '🔴 ') + 칸 + ' ' + 이름 + ' ' + 머리 + ' ' + (지금값 || '(빈칸)') + ' → ' + (값 === '' ? '(빈칸)' : 값) + (맞다 ? '' : ' · 지금 ' + 뒤));
  };

  for (let 줄 = 2; 줄 < 60; 줄 += 1) {
    if (탈 >= 100) return;
    const 이름 = await 읽는다(열.이름 + 줄);
    if (이름 === null) { 말.push('🔴 ' + 줄 + '줄 기자명을 읽지 못했다 — 멈춘다'); 탈 += 1; return; }
    if (!이름 || 이름 === '합계') break;
    const 전체글 = await 읽는다(열.전체 + 줄); const 보도글 = await 읽는다(열.보도 + 줄);
    if (전체글 === null || 보도글 === null) { 말.push('🔴 ' + 줄 + ' ' + 이름 + ' — 값을 읽지 못했다. 넣지 않았다'); 탈 += 1; continue; }
    const 전체 = /^\d+$/.test(전체글) ? Number(전체글) : null; const 보도 = /^\d+$/.test(보도글) ? Number(보도글) : 0;

    /* 집계 날수 — 곽승원 기자는 퇴사 전날까지 */
    let 집계날수 = 월날수;
    if (집계끝날[이름]) { const e = new Date(집계끝날[이름] + 'T00:00:00'); if (e.getFullYear() === 해 && e.getMonth() + 1 === 월) 집계날수 = e.getDate(); }
    const 나눌날 = Math.min(지난날수, 집계날수);
    const 예측 = (n) => Math.round((n * 집계날수) / 나눌날);

    let 최대글; let 보도예측; let 일반예측;
    if (전체제외.includes(이름)) { 최대글 = '집계 제외'; 보도예측 = ''; 일반예측 = ''; }
    else {
      최대글 = 보도제외.includes(이름) ? '보도자료 제외' : (최대[이름] !== undefined ? 최대[이름] : '');
      if (집계끝날[이름]) 최대글 = (최대글 === '' ? '' : 최대글 + ' · ') + Number(집계끝날[이름].slice(5, 7)) + '월 ' + Number(집계끝날[이름].slice(8)) + '일까지 집계';
      if (전체 === null) { 보도예측 = ''; 일반예측 = ''; }
      else {
        보도예측 = 보도제외.includes(이름) ? '' : 예측(보도);
        일반예측 = 예측(전체 - 보도);
        if (이름 === '박인택') {
          /* 오늘의 운세 하루 2건 + 로또 토요일마다 1건 + 이미 나간 날씨 기사(2026년 12월 7건, 12월 9일부터 쓰지 않는다) */
          let 토요일 = 0;
          for (let d = 1; d <= 월날수; d += 1) if (new Date(해, 월 - 1, d).getDay() === 6) 토요일 += 1;
          일반예측 = 월날수 * 2 + 토요일 + ((해 === 2026 && 월 === 12) ? 7 : 0);
        }
      }
    }
    await 넣기(열.최대 + 줄, 최대글, 줄, 이름, 최대머리);
    await 넣기(열.보도예측 + 줄, 보도예측, 줄, 이름, '보도자료 예측치');
    await 넣기(열.일반예측 + 줄, 일반예측, 줄, 이름, '일반기사 예측');
    /* 색 — 보도자료 예측치가 월 최대량을 넘거나 일반기사 예측이 70건을 넘으면 빨간색, 아니면 검은색 */
    if (보도예측 !== '') (최대[이름] !== undefined && 보도예측 > 최대[이름] ? 빨강 : 검정).push(열.보도예측 + 줄);
    if (일반예측 !== '') (일반예측 > 적정일반 ? 빨강 : 검정).push(열.일반예측 + 줄);
    if (최대[이름] !== undefined && 보도예측 !== '' && 보도예측 > 최대[이름]) 말.push('🟥 ' + 이름 + ' 보도자료 예측치 ' + 보도예측 + ' > 최대 ' + 최대[이름]);
    if (일반예측 !== '' && 일반예측 > 적정일반) 말.push('🟥 ' + 이름 + ' 일반기사 예측 ' + 일반예측 + ' > ' + 적정일반);
  }
  await 쉰다(5000);
});
console.log(말.join('\n'));
console.log('빨간색 ' + 빨강.join(' ') + ' | 검은색 ' + 검정.length + '칸');
if (넣는다 && !탈 && (빨강.length || 검정.length)) {
  const 인자 = ['scripts/jb-sheet-color.mjs'];
  if (빨강.length) 인자.push('--red', ...빨강);
  if (검정.length) 인자.push('--black', ...검정);
  const 색 = spawnSync(process.execPath, 인자, { encoding: 'utf8', timeout: 30 * 60 * 1000, env: { ...process.env, JB_ONLY_LIST: '1' } });
  const 색말 = String(색.stdout || '').split('\n').filter((l) => /STOP|NO /.test(l));
  console.log('색 맞추기 종료 ' + 색.status + (색말.length ? '\n' + 색말.join('\n') : ''));
  if (색.status !== 0) 탈 += 1;
}
fs.mkdirSync('docs/자국/중부매일-시트-일일', { recursive: true });
fs.writeFileSync('docs/자국/중부매일-시트-일일/예측-' + 지금.toLocaleDateString('sv-SE') + '.json', JSON.stringify({ 월, 지난날수, 월날수, 넣는다, 빨강, 말 }, null, 1));
console.log(탈 ? '🔴 어긋난 것 ' + 탈 : '✅ 끝');
process.exit(탈 ? 1 : 0);
