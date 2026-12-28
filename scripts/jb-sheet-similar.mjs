#!/usr/bin/env node
/**
 * jb-sheet-similar.mjs — 구글 시트 「12월~ 기사량」에 기자별 «자체기사 미충족» 건수와 기사번호를 넣는다.
 *
 * 사장님 2026-12-23 —
 *   「매일 01시 1인당 기사량 업데이트할 때, 기사들 유사도가 높아 자체기사가 아닌 것도 기자마다 몇 건인 지 써놔. 기사번호도 기입하고」
 *   「웹출고된 기사만 대상으로 1인당 기사량, 자체기사 미충족 데이터를 입력해」
 *
 * 자료
 *   · 기존 측정분: docs/자국/중부매일-시트-일일/미충족-기존측정.json (2026-12-23 오전 임베딩 측정, 공개 기사번호 기준)
 *   · 뉴스룸 측정분: embed-tool/ncms-기록.json — 웹 출고된 기사의 마지막 판정이 미충족인 것. 공개 기사번호는 제목으로 찾는다.
 *   · 하루 전체 측정분: 일일측정-<날짜>.jsonl (embed-tool/measure-day.mjs, 매일 00:05). 끝난 날은 이 결과만 쓴다 — 사장님 2026-12-24 「01시에 전날 기사 유사도 판정해서 넣어야지」
 * 기준: 유사 문장 0.85 이상 비율 55% 이상(4개 문장 미만 제외). 전날까지 그 달에 나간 기사.
 * 지키는 것: 시트는 「N월 자체기사 미충족」「N월 미충족 기사번호」 두 열만 고친다. 기자 줄은 이름으로 찾는다.
 *
 *   node scripts/jb-sheet-similar.mjs --잰다     정리만 한다(시트에 쓰지 않는다)
 *   node scripts/jb-sheet-similar.mjs --넣는다   시트에 넣고 다시 읽어 확인한다
 */
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 시트손 } from './lib/gs-type.mjs';
import { 알린다 as 바이라인규칙 } from './lib/jb-byline-rule.mjs'; 바이라인규칙();

const 시트id = '18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA';
const 시트gid = '1747466165';
const 시트이름 = '12월~ 기사량';
const 곳간 = 'docs/자국/중부매일-시트-일일';
const 뉴스룸기록 = 'C:/Users/User/Documents/GitHub/embed-tool/ncms-기록.json';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 두자 = (n) => String(n).padStart(2, '0');
const 지금 = new Date();
const 전날 = new Date(지금.getFullYear(), 지금.getMonth(), 지금.getDate() - (process.argv.includes('--오늘까지') ? 0 : 1));
const 달 = 전날.getMonth() + 1; const 달글 = 전날.getFullYear() + '-' + 두자(달);
const 전날글 = 달글 + '-' + 두자(전날.getDate());
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

/* ── 1. 기자별 미충족 기사번호 모으기 ── */
const 모음 = {};   // 기자 → Set(기사번호)
const 넣기 = (기자, 번호) => { const k = String(기자).replace(/\s*(수습)?기자$/, '').trim(); if (!k || !번호) return; (모음[k] ||= new Set()).add(String(번호)); };
const 탈 = [];
const 기존곳 = 곳간 + '/미충족-기존측정.json';
if (fs.existsSync(기존곳)) for (const x of JSON.parse(fs.readFileSync(기존곳, 'utf8'))) if (x.상태 === 200 && x.날짜.startsWith(달글) && x.날짜 <= 전날글) 넣기(x.기자, x.n);

/* 하루 전체 측정이 끝난 날은 홈페이지에 나간 최종 기사를 잰 이 결과가 뉴스룸 측정보다 앞선다 */
const 끝난날 = new Set();
for (const f of fs.readdirSync(곳간)) { const m = f.match(/^일일측정-(\d{4}-\d\d-\d\d)\.jsonl$/); if (!m || !m[1].startsWith(달글) || m[1] > 전날글) continue;
  if (fs.existsSync(곳간 + '/일일측정-' + m[1] + '.끝.json')) 끝난날.add(m[1]); else 탈.push(m[1] + ' 하루 측정이 끝나지 않음(측정된 것만 넣는다)');
  for (const l of fs.readFileSync(곳간 + '/' + f, 'utf8').split('\n')) { if (!l) continue; const x = JSON.parse(l); if (x.판정 === '미충족') 넣기(x.기자, x.n); } }
if (전날글 >= '2026-12-23' && !끝난날.has(전날글)) 탈.push('🔴 전날(' + 전날글 + ') 하루 측정이 끝나지 않았다');
const 번호곳 = 곳간 + '/뉴스룸-공개번호.json';
const 번호표 = fs.existsSync(번호곳) ? JSON.parse(fs.readFileSync(번호곳, 'utf8')) : {};
async function 공개번호(제목) {
  const 깨끗 = 제목.replace(/^\s*(?:(?:<|&lt;)웹출고[O△X](?:>|&gt;)\s*)+/, '').replace(/^\s*[\[(]\s*(?:클\s*\/\s*c|클|c)\s*[\])]\s*/i, '').trim();
  const r = await fetch('https://www.jbnews.com/news/articleList.html?sc_area=T&view_type=sm&sc_word=' + encodeURIComponent(깨끗.slice(0, 30)), { headers: { 'user-agent': UA } });
  if (!r.ok) return { 탈: 'HTTP ' + r.status };
  const h = await r.text();
  const 낱 = (s) => s.replace(/&[a-z#0-9]+;/g, '').replace(/[^0-9A-Za-z가-힣]/g, '');
  for (const m of h.matchAll(/articleView\.html\?idxno=(\d+)"[^>]*>([^<]{4,})</g)) if (낱(m[2]).slice(0, 14) === 낱(깨끗).slice(0, 14)) return { 번호: m[1] };
  return { 탈: '공개 페이지에서 찾지 못함' };
}
if (fs.existsSync(뉴스룸기록)) {
  const 기록 = JSON.parse(fs.readFileSync(뉴스룸기록, 'utf8'));
  const 마지막 = {};   // nid → 가장 나중에 측정한 판
  for (const [열쇠, v] of Object.entries(기록)) { const nid = 열쇠.split(':')[0]; if (!마지막[nid] || (v.잰때 || 0) > (마지막[nid].잰때 || 0)) 마지막[nid] = { ...v, nid }; }
  for (const v of Object.values(마지막)) {
    if (v.판정 !== '미충족' || !v.출고 || !String(v.때 || '').startsWith(달글) || String(v.때).slice(0, 10) > 전날글 || 끝난날.has(String(v.때).slice(0, 10))) continue;
    if (!번호표[v.nid]) { const p = await 공개번호(v.제목); await 쉰다(2500); if (p.번호) 번호표[v.nid] = p.번호; else { 탈.push(v.제목.slice(0, 30) + ' — ' + p.탈); continue; } }
    넣기(v.작성자, 번호표[v.nid]);
  }
  fs.writeFileSync(번호곳, JSON.stringify(번호표, null, 1));
}
/* 2026-12-29: 고친 뒤 게재본을 다시 측정해 기준을 충족한 기사는 미충족에서 뺀다(scripts/jb-remeasure-fixed.mjs) */
const 고친뒤 = fs.existsSync(곳간 + '/고친뒤-측정.json') ? JSON.parse(fs.readFileSync(곳간 + '/고친뒤-측정.json', 'utf8')) : {}; for (const [k, s] of Object.entries(모음)) { for (const n of [...s]) if (고친뒤[n] && (고친뒤[n].비85 < 55 || 고친뒤[n].문장 < 4)) s.delete(n); if (!s.size) delete 모음[k]; }
const 정리 = Object.fromEntries(Object.entries(모음).map(([k, s]) => [k, [...s].sort()]));
console.log(달 + '월 1일~' + 전날글 + ' 자체기사 미충족', JSON.stringify(정리));
if (탈.length) console.log('찾지 못한 것', 탈.join(' / '));
fs.writeFileSync(곳간 + '/미충족-' + 전날글 + '.json', JSON.stringify({ 기준: '유사 문장 0.85 이상 · 55% 이상', 전날: 전날글, 기자별: 정리, 탈 }, null, 1));
if (!process.argv.includes('--넣는다') && !process.argv.includes('--write')) process.exit(0);

/* ── 2. 시트에 넣기 ── */
/* 01시 기사량·예측 갱신이 같은 시트를 고치는 동안에는 기다린다(칸이 엇갈려 읽힌 일이 있다). 두 시간이 지나면 그냥 넣는다 */
if (!process.argv.includes('--바로')) { const 표식 = 'docs/자국/jb-sheet-daily-ok/' + 지금.toLocaleDateString('sv-SE') + '.json'; const 한 = Date.now() + 120 * 60000;
  const 끝났나 = () => { try { const j = JSON.parse(fs.readFileSync(표식, 'utf8')); return j.count && j.forecast; } catch { return false; } };
  while (!끝났나() && Date.now() < 한) await 쉰다(60000); }
const 표 = await 새탭에서('https://docs.google.com/spreadsheets/d/' + 시트id + '/gviz/tq?tqx=out:html&headers=0&sheet=' + encodeURIComponent(시트이름), async (c) => {
  await 자리잡기(c, { 최대: 60000 }); await 쉰다(3000);
  return JSON.parse(String(await 재기(c, `(() => JSON.stringify([...document.querySelectorAll('table tr')].map((tr) => [...tr.children].map((td) => td.textContent.trim()))))()`, 60000)));
});
const N = 표[1] ? 표[1].indexOf('기자명') : -1;
if (N < 0) { console.log('🔴 머리글 줄에서 기자명 칸을 찾지 못했다'); process.exit(1); }
const 이름열 = String.fromCharCode(65 + N);
const 기자줄 = []; for (let r = 2; r < 표.length; r += 1) { if (표[r][N] === '합계' || !표[r][N]) break; 기자줄.push({ 기자: 표[r][N], 줄: r }); }
const 머리1 = 달 + '월 자체기사 미충족'; const 머리2 = 달 + '월 미충족 기사번호';
const 말 = [];
await 새탭에서('https://docs.google.com/spreadsheets/d/' + 시트id + '/edit#gid=' + 시트gid, async (c) => {
  const h = 시트손(c);
  await 자리잡기(c, { 최대: 60000 }); await 쉰다(7000);
  await c.보내기('Page.bringToFront', {}).catch(() => {});
  /* 칸 읽기가 가끔 앞 칸 값을 돌려준다. 두 번 읽어 같은 값이 나올 때까지 다시 읽는다. */
  const 읽는다 = async (칸) => { let 앞 = null; for (let i = 0; i < 4; i += 1) { const v = (await h.go(칸)).bar; if (v === 앞) return v; 앞 = v; await 쉰다(500); } return 앞; };
  const 열이름 = (i) => (i < 26 ? String.fromCharCode(65 + i) : 'A' + String.fromCharCode(65 + i - 26));
  let 열1 = '', 열2 = '', 빈 = '';
  for (let i = N + 1; i < 40; i += 1) {
    const s = await h.go(열이름(i) + '1');
    if (s.tab !== 시트이름) { 말.push('🔴 시트 「' + 시트이름 + '」이 아니다 (' + s.tab + ')'); return; }
    if (s.bar === 머리1) 열1 = 열이름(i); else if (s.bar === 머리2) 열2 = 열이름(i);
    else if (!s.bar) { if (!빈) 빈 = i; if (i > 빈) break; } else 빈 = '';
  }
  if (!열1 || !열2) {
    if (!빈) { 말.push('🔴 빈 열을 찾지 못했다'); return; }
    열1 = 열이름(빈); 열2 = 열이름(빈 + 1);
    await h.typeDown(열1, 1, [머리1], 시트이름); await 쉰다(600); await h.typeDown(열2, 1, [머리2], 시트이름);
    const a = await h.go(열1 + '1'); const b = await h.go(열2 + '1');
    말.push((a.bar === 머리1 && b.bar === 머리2 ? '✔ ' : '🔴 ') + '머리글 ' + 열1 + '1·' + 열2 + '1');
    if (a.bar !== 머리1 || b.bar !== 머리2) return;
  }
  for (const x of 기자줄) {
    const 번호들 = 정리[x.기자] || [];
    const 이름칸 = { bar: await 읽는다(이름열 + x.줄) };
    if (이름칸.bar !== x.기자) { 말.push('🔴 ' + 이름열 + x.줄 + ' 이 ' + x.기자 + ' 기자 줄이 아니다. 넣지 않았다'); continue; }
    const 있던수 = await 읽는다(열1 + x.줄); const 있던번호 = await 읽는다(열2 + x.줄);
    const 새수 = 번호들.length ? String(번호들.length) : ''; const 새번호 = 번호들.join(', ');
    if (!새수 && !있던수 && !있던번호) continue;
    if (있던수 === 새수 && 있던번호 === 새번호) continue;
    await 쉰다(600); await h.typeDown(열1, x.줄, [새수], 시트이름); await 쉰다(600); await h.typeDown(열2, x.줄, [새번호], 시트이름);
    const 뒤수 = await 읽는다(열1 + x.줄); const 뒤번호 = await 읽는다(열2 + x.줄); const 이름뒤 = await 읽는다(이름열 + x.줄);
    말.push((뒤수 === 새수 && 뒤번호 === 새번호 && 이름뒤 === x.기자 ? '✔ ' : '🔴 ') + x.기자 + ' ' + (새수 || '0') + '건 ' + 새번호);
    if (이름뒤 !== x.기자) { 말.push('🔴 이름 칸이 바뀌었다. 여기서 멈춘다'); break; }
  }
  const 없는 = Object.keys(정리).filter((k) => !기자줄.some((x) => x.기자 === k));
  if (없는.length) 말.push('시트에 줄이 없는 기자: ' + 없는.map((k) => k + ' ' + 정리[k].join(', ')).join(' / '));
  await 쉰다(5000);
});
console.log(말.join('\n'));
fs.writeFileSync(곳간 + '/미충족-' + 전날글 + '.json', JSON.stringify({ 기준: '유사 문장 0.85 이상 · 55% 이상', 전날: 전날글, 기자별: 정리, 탈, 넣은말: 말 }, null, 1));
process.exit(말.some((m) => m.startsWith('🔴')) ? 1 : 0);
