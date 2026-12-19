/**
 * jb-reassign-run-20261215.mjs — 중부매일 전체 기사 기자명 재배정(1인당 80건) 2,967건을 CMS 에 적용한다.
 * 사장님 2026-12-16 「금요일 06시부터 기자명 변경 시작해」 → 2026-12-18 06:00 예약 작업 «JB-Reassign-80» 이 부른다.
 * 바꾸는 것: 바이라인 이름·메일·user_id, 본문 첫머리 ［중부매일 ○○○ 기자］의 이름. 제목·분류·본문 나머지는 그대로.
 * 승인 기사만 바꾼다. 미승인 기사와 그 사이 기자명이 달라진 기사는 건드리지 않고 기록만 한다.
 * 사진: 그 기사 사진만 내려받아 AI 제작 표시(메타데이터)를 확인하고 축소판을 남긴다. 눈으로 볼 때는 축소판을 모아 본다.
 * 이어 하기: 된 번호는 건너뛴다. 한 건은 두 번까지만 시도한다. 연속 5건 실패면 멈추고 다음 예약 때 이어 한다.
 * 안전 정지: 노출시간이 바뀌거나 미승인으로 바뀌거나 본문 길이가 달라지면 즉시 멈추고 정지 파일을 만든다(사람이 지울 때까지 다시 돌지 않는다).
 *   CDP_ROOT=http://[::1]:9222 node scripts/jb-reassign-run-20261215.mjs [--dry] [--월 3] [--최대 N]
 *   node scripts/jb-reassign-run-20261215.mjs --자가시험
 */
import fs from 'node:fs';
import sharp from 'sharp';
import { 한건바꾸기 } from './중부매일-기자와분류-바꾼다.mjs';
import { 알린다 as 바이라인규칙알린다 } from './lib/jb-byline-rule.mjs';
if (!process.argv.includes('--자가시험') && !process.argv.includes('--selftest')) 바이라인규칙알린다();   /* 사장님 2026-12-19 — 1인당 기사량 작업은 시작할 때 이 규칙을 확인한다 */
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 인자 = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const dry = process.argv.includes('--dry');
const 월만 = 인자('--월') ? Number(인자('--월')) : null;
const 최대 = 인자('--최대') ? Number(인자('--최대')) : Infinity;
const 시작시각 = new Date(2026, 11, 18, 6, 0, 0);
const 기록곳 = 'docs/자국/jb-reassign-done-20261215.jsonl';
const 정지파일 = 'docs/자국/jb-reassign-STOP.txt';
const 사진폴더 = 'docs/자국/jb-reassign-photos';

export const 위험한가 = (말) => /노출시간이 바뀌었다|미승인으로 떨어졌다|본문 길이가/.test(String(말 || ''));
/** 사진 파일에 남은 AI 제작 표시를 찾는다 */
export const AI표시 = (buf) => { const t = Buffer.from(buf).toString('latin1');
  const m = t.match(/trainedAlgorithmicMedia|compositeWithTrainedAlgorithmicMedia|Made with Google AI|c2pa|Midjourney|DALL[·\-. ]?E|Stable Diffusion|Adobe Firefly|ChatGPT|OpenAI/i); return m ? m[0] : ''; };
/** 화면이 응답하지 않아 생긴 실패 — 기사 탓이 아니다. 2026-12-18: 같은 크롬에서 클로드 대화창을 조작하는 작업이 돌 때 CMS 저장 화면이 멈췄다.
 *  이런 실패는 네 번을 한 번으로 세고, 잠시 쉬었다 이어 한다 */
export const 잠깐인가 = (말) => /되읽기를 못 했다|본문을 못 읽었다|기사를 못 읽었다|안에 안 왔다/.test(String(말 || ''));
/** 기록을 읽어 건너뛸 번호를 정한다 — 된 것·손대지 않기로 한 것·두 번 실패한 것 */
export function 건너뛸것(줄들) { const s = new Set(); const 실패 = {};
  for (const x of 줄들) { if (x.ok || x.미승인 || x.기자다름) s.add(x.번호); else { 실패[x.번호] = (실패[x.번호] || 0) + (잠깐인가(x.말) ? 1 / 4 : 1); if (실패[x.번호] >= 2) s.add(x.번호); } }
  return s; }

if (process.argv.includes('--자가시험')) {
  const t = [
    ['노출시간 변경은 위험', 위험한가('🔴 🔴 노출시간이 바뀌었다 a → b')], ['본문 못 읽음은 위험이 아님', !위험한가('🔴 본문을 못 읽었다')],
    ['AI 표시를 찾는다', AI표시(Buffer.from('xx trainedAlgorithmicMedia')) !== ''], ['보통 사진은 빈 값', AI표시(Buffer.from('JFIF Canon EOS')) === ''],
    ['한 번 실패는 다시 한다', !건너뛸것([{ 번호: '1' }]).has('1')], ['두 번 실패는 건너뛴다', 건너뛸것([{ 번호: '1' }, { 번호: '1' }]).has('1')], ['화면 응답 없음은 두 번이어도 다시 한다', !건너뛸것([{ 번호: '1', 말: '🔴 되읽기를 못 했다 (저장은 눌렀다)' }, { 번호: '1', 말: '🔴 되읽기를 못 했다 (저장은 눌렀다)' }]).has('1')], ['된 것은 건너뛴다', 건너뛸것([{ 번호: '1', ok: true }]).has('1')],
  ];
  for (const [n, v] of t) console.log((v ? '✅ ' : '🔴 ') + n); process.exit(t.every(([, v]) => v) ? 0 : 1);
}

const plan = JSON.parse(fs.readFileSync('docs/자국/중부매일-전체기사-기자명-재배정-80건-20261216.json', 'utf8'));
const 계정 = JSON.parse(fs.readFileSync('docs/자국/jb-reassign-reporters-20261215.json', 'utf8')).계정;
const 옛기록 = fs.existsSync(기록곳) ? fs.readFileSync(기록곳, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
const 뺄 = 건너뛸것(옛기록);
const 할 = [];
for (const g of plan.배정) { if (월만 && g.월 !== 월만) continue; for (const n of g.번호들) if (!뺄.has(n)) 할.push({ 번호: n, 월: g.월, 준: g.준, 받: g.받 }); }
for (const x of 할) { const a = 계정[x.받]; if (!a || !a.id || !/@jbnews\.com$/.test(a.메일 || '')) { console.log('🔴 받는 기자 계정이 없다: ' + x.받); process.exit(1); } }
console.log(new Date().toLocaleString('sv-SE') + ' ' + (dry ? '[시험] ' : '') + '남은 ' + 할.length + '건 (건너뛸 것 ' + 뺄.size + '건)');

async function 사진본다(번호, 길들) {
  const 낸 = [];
  for (const 길 of 길들.slice(0, 5)) {
    try {
      const r = await fetch('https://www.jbnews.com' + 길, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) { 낸.push({ 길, 못봄: r.status }); continue; }
      const b = Buffer.from(await r.arrayBuffer());
      fs.mkdirSync(사진폴더, { recursive: true }); const 작은 = await sharp(b).resize({ width: 360, withoutEnlargement: true }).jpeg({ quality: 70 }).toBuffer(); fs.writeFileSync(사진폴더 + '/' + 길.split('/').pop().replace(/\.\w+$/, '.jpg'), 작은);
      낸.push({ 길, AI: AI표시(b) });
    } catch (e) { 낸.push({ 길, 못봄: String(e.message).slice(0, 60) }); }
    await 쉰다(700);
  }
  return 낸;
}

if (dry) { const 묶 = {}; for (const x of 할) 묶[x.월 + '월'] = (묶[x.월 + '월'] || 0) + 1; console.log(묶); }
else if (new Date() < 시작시각) { console.log('🔴 시작 시각(2026-12-18 06:00) 전이다 — 돌리지 않는다'); process.exitCode = 1; }
else if (fs.existsSync(정지파일)) { console.log('🔴 정지 파일이 있다: ' + fs.readFileSync(정지파일, 'utf8')); process.exitCode = 1; }
else {
  /* 한 번에 하나만 돈다 — 손으로 돌린 것과 예약 작업이 겹치지 않게 */
  const 잠금 = 'docs/자국/jb-reassign-LOCK.txt';
  try { const t = fs.statSync(잠금).mtimeMs; if (Date.now() - t < 10 * 60 * 1000) { console.log('⏸ 다른 실행이 돌고 있다 — 끝낸다'); process.exit(0); } } catch { /* 없음 */ }
  fs.writeFileSync(잠금, String(process.pid)); const 잠금갱신 = setInterval(() => { try { fs.writeFileSync(잠금, String(process.pid)); } catch { /* */ } }, 60000);
  let 연속 = 0; let k = 0;
  for (const x of 할) {
    if (k >= 최대 || fs.existsSync(정지파일)) break; k += 1;
    const a = 계정[x.받];
    let r;
    try { r = await 한건바꾸기(x.번호, { 기자: { id: a.id, 이름: a.이름, 메일: a.메일 }, 본문기자: { 옛: x.준, 새: x.받 }, 승인일때만: true, 지금기자: x.준 }); }
    catch (e) { r = { 된것: false, 말: '🔴 ' + String(e.message).slice(0, 120) }; }
    const 미승인 = /미승인 기사라/.test(r.말 || '');
    /* 저장은 됐는데 되읽기만 실패한 기사는 다시 열었을 때 이미 새 기자명이다 — 된 것으로 적는다 */
    const 이미 = !!r.기자다름 && String(r.전?.기자명 || '').includes(x.받);
    const 줄 = { 번호: x.번호, 월: x.월, 준: x.준, 받: x.받, ok: !!r.된것 || 이미, 미승인, 기자다름: !!r.기자다름 && !이미, 말: r.말, 때: new Date().toLocaleString('sv-SE') };
    /* 사장님 2026-12-17 「사진 확인>>>하지말자」 — 사진을 받아 보지 않는다. --사진 을 붙였을 때만 본다 */
    if (process.argv.includes('--사진') && r.된것 && r.사진?.length) 줄.사진 = await 사진본다(x.번호, r.사진);
    fs.appendFileSync(기록곳, JSON.stringify(줄) + '\n');
    console.log(k + '/' + 할.length + ' ' + x.번호 + ' ' + x.준 + '→' + x.받 + ' ' + (줄.ok ? '🟢' : 미승인 || 줄.기자다름 ? '⏸' : '🔴') + ' ' + r.말);
    if (위험한가(r.말)) { fs.writeFileSync(정지파일, x.번호 + ' ' + r.말 + '\n'); console.log('🔴 안전 정지'); process.exitCode = 1; break; }
    연속 = 줄.ok || 미승인 || 줄.기자다름 ? 0 : 연속 + 1;
    if (!줄.ok && 잠깐인가(r.말)) { if (연속 >= 20) { console.log('🔴 화면 응답 없음이 20번 이어졌다 — 멈춘다. 다음 예약 때 이어 한다'); process.exitCode = 1; break; } await 쉰다(90000); continue; }
    if (연속 >= 5) { console.log('🔴 연속 5건 실패 — 멈춘다. 다음 예약 때 이어 한다'); process.exitCode = 1; break; }
    await 쉰다(4000);
  }
  clearInterval(잠금갱신); try { fs.unlinkSync(잠금); } catch { /* */ }
}
