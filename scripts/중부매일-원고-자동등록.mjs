#!/usr/bin/env node
/**
 * 중부매일-원고-자동등록.mjs — 계정 원고가 도착하면 «알아서» 미승인 등록하고, 사장님께 등록 알림 메일만 보낸다.
 *
 * 🔴 사장님 2026-12-18 「언젠까지 내가 기사 올리라고 말하나? 메일오면 알림받고, 알아서 기사 올리고,
 *    그러고 나한테 미승인으로 올렸다고 메일만 보고하는 방법을 찾아서 시행해」
 *
 * 흐름
 *   ① 원고 도착 감시(watch-jbnews-원고도착.mjs, 5분마다)가 docs/고정업무-마커/중부매일-새원고.log 에 NEW 줄을 적는다
 *   ② 이 도구가 같은 회차 끝에 돌아 처리 안 한 NEW 줄을 고른다(오늘 도착분만, 입력안함 목록 제외)
 *   ③ 한 건마다 헤드리스 Claude 를 띄워 docs/중부매일-계정원고-자동등록-절차.md 대로 사실 확인·사진·관련기사·미승인 등록을 시킨다
 *   ④ 결과 파일이 「등록」이면 이 도구가 CMS 를 다시 읽어 미승인·기자명을 확인한 뒤 사장님께 짧은 메일을 보낸다
 *      「사진대기」면 30분 뒤 다시 부른다(오늘 23시까지). 「올리지않음」「실패」는 메일을 보내지 않는다(2026-12-06 지시)
 *
 * ⛔ 한 번에 한 건만 돈다(잠금 파일). 램이 병목이다.
 * ⛔ 승인·웹출판은 하지 않는다. 사장님께 실패 메일을 보내지 않는다.
 *
 *   node scripts/중부매일-원고-자동등록.mjs            처리
 *   node scripts/중부매일-원고-자동등록.mjs --본다     무엇을 처리할지만 보여 준다
 *   node scripts/중부매일-원고-자동등록.mjs --자가시험
 */
import fs from 'node:fs';
import { 써도되나 } from './lib/jb-day-rule.mjs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 마커 = path.join(뿌리, 'docs', '고정업무-마커');
const 새원고로그 = path.join(마커, '중부매일-새원고.log');
const 상태파일 = path.join(마커, '중부매일-자동등록-상태.json');
const 결과폴더 = path.join(마커, '중부매일-자동등록-결과');
const 잠금 = path.join(마커, '중부매일-자동등록.lock');
const 기록 = path.join(마커, '중부매일-자동등록.log');
const 입력안함 = path.join(뿌리, 'docs', '중부매일-원고-입력안함.txt');
const 다시부를틈 = 30 * 60 * 1000;
const 한건한도 = 45 * 60 * 1000;

const 적는다 = (말) => { const 줄 = new Date().toLocaleString('sv-SE') + ' ' + 말; console.log(줄); fs.appendFileSync(기록, 줄 + '\n', 'utf8'); };
const 오늘글 = (d = new Date()) => d.toLocaleDateString('sv-SE');

/** NEW 줄 → { 열쇠, 제목, 도착날 } 「NEW 2026. 12. 18. 오전 8:40:14 | 제목 | 도착 2026년 12월 18일 (금) 오전 8:38」 */
export function 줄읽기(줄) {
  const m = /^NEW (.+?) \| (.+) \| 도착 (.+)$/.exec(String(줄 || '').trim());
  if (!m) return null;
  const d = /(\d{4})년 (\d{1,2})월 (\d{1,2})일/.exec(m[3]);
  const 도착날 = d ? `${d[1]}-${d[2].padStart(2, '0')}-${d[3].padStart(2, '0')}` : null;
  const 제목 = m[2].trim();
  const 열쇠 = (도착날 || 'x') + '-' + 제목.replace(/[^0-9A-Za-z가-힣]+/g, '').slice(0, 40);
  return { 열쇠, 제목, 도착날, 줄: m[0] };
}

/** 처리할 것: 오늘 도착 · 입력안함 아님 · 끝나지 않음 · 사진대기면 30분 지남 */
export function 고른다(줄들, 상태, 안함글, 지금 = new Date()) {
  const 오늘 = 오늘글(지금);
  const 본 = new Set();
  const 모음 = [];
  for (const 줄 of 줄들) {
    const x = 줄읽기(줄);
    if (!x || 본.has(x.열쇠)) continue;
    본.add(x.열쇠);
    if (x.도착날 !== 오늘) continue;
    if (!써도되나(x.제목, 지금)) continue;   /* 날짜 규칙 — docs/중부매일-기사-날짜규칙.json */
    if (String(안함글 || '').split('\n').some((l) => l.split('#')[0].trim() && x.제목.includes(l.split('#')[0].trim()))) continue;
    const s = (상태 || {})[x.열쇠];
    if (s && ['등록', '올리지않음', '실패'].includes(s.상태)) continue;
    if (s && s.상태 === '사진대기' && 지금 - new Date(s.때) < 다시부를틈) continue;
    if (s && (s.횟수 || 0) >= 20) continue;
    모음.push(x);
  }
  return 모음;
}

if (process.argv.includes('--자가시험')) {
  const 줄 = 'NEW 2026. 12. 18. 오전 8:40:14 | GS칼텍스 실바 21점, SOOP 3-0 완파 선두 탈환 | 도착 2026년 12월 18일 (금) 오전 8:38';
  const x = 줄읽기(줄);
  const 지금 = new Date(2026, 11, 18, 9, 0);
  const 검 = [
    ['줄을 읽는다', x && x.제목 === 'GS칼텍스 실바 21점, SOOP 3-0 완파 선두 탈환' && x.도착날 === '2026-12-18'],
    ['오늘 것은 고른다', 고른다([줄], {}, '', 지금).length === 1],
    ['⛔ 어제 도착분은 안 고른다', 고른다([줄.replace('18일 (금)', '17일 (목)')], {}, '', 지금).length === 0],
    ['⛔ 입력안함 목록은 안 고른다', 고른다([줄], {}, 'GS칼텍스 실바 21점 # 사장님 지시', 지금).length === 0],
    ['⛔ 등록한 것은 다시 안 고른다', 고른다([줄], { [x.열쇠]: { 상태: '등록' } }, '', 지금).length === 0],
    ['사진대기는 30분 뒤 다시 고른다', 고른다([줄], { [x.열쇠]: { 상태: '사진대기', 때: new Date(2026, 11, 18, 8, 20) } }, '', 지금).length === 1],
    ['⛔ 사진대기 30분 안이면 안 고른다', 고른다([줄], { [x.열쇠]: { 상태: '사진대기', 때: new Date(2026, 11, 18, 8, 45) } }, '', 지금).length === 0],
    ['⛔ 같은 줄 두 번은 한 번만', 고른다([줄, 줄], {}, '', 지금).length === 1],
  ];
  for (const [이름, 됐나] of 검) console.log((됐나 ? '✅ ' : '🔴 ') + 이름);
  process.exit(검.every((v) => v[1]) ? 0 : 1);
}

fs.mkdirSync(결과폴더, { recursive: true });
let 상태 = {};
try { 상태 = JSON.parse(fs.readFileSync(상태파일, 'utf8')); } catch { 상태 = {}; }
const 줄들 = fs.existsSync(새원고로그) ? fs.readFileSync(새원고로그, 'utf8').split('\n') : [];
const 안함글 = fs.existsSync(입력안함) ? fs.readFileSync(입력안함, 'utf8') : '';
const 할것 = 고른다(줄들, 상태, 안함글);
if (process.argv.includes('--본다')) { console.log(할것.map((x) => x.열쇠 + ' · ' + x.제목).join('\n') || '처리할 원고 없음'); process.exit(0); }
if (!할것.length) process.exit(0);
const 지금시 = new Date().getHours();
if (지금시 >= 23 || 지금시 < 6) process.exit(0);

/* 잠금 — 한 건씩. 50분 넘은 잠금은 죽은 것으로 본다 */
if (fs.existsSync(잠금) && Date.now() - fs.statSync(잠금).mtimeMs < 50 * 60 * 1000) process.exit(0);
fs.writeFileSync(잠금, String(process.pid));
try {
  const x = 할것[0];
  const 결과길 = path.join(결과폴더, x.열쇠 + '.json');
  try { fs.unlinkSync(결과길); } catch { /* 없으면 그만 */ }
  const 이전 = 상태[x.열쇠] || {};
  적는다(`▶ ${x.제목} (${(이전.횟수 || 0) + 1}번째)`);
  const 지시 = [
    `중부매일 계정 원고 한 건을 미승인으로 CMS 에 올린다. 원고 제목: 「${x.제목}」 (도착 ${x.도착날}).`,
    `먼저 docs/중부매일-계정원고-자동등록-절차.md 를 읽고 그대로 따른다. 저장소는 ${뿌리} 이다.`,
    `결과 파일은 docs/고정업무-마커/중부매일-자동등록-결과/${x.열쇠}.json 에 반드시 쓴다.`,
    이전.상태 === '사진대기' ? `앞선 시도에서 사진을 못 찾았다(${이전.까닭 || ''}). 사진부터 다시 찾고, 이미 쓴 등록 파일이 있으면 이어서 쓴다. 이미 기사번호를 잡았으면 새로 잡지 않는다.` : '',
    '사장님께 메일을 보내지 않는다. 묻지 않는다. 끝나면 결과 파일 경로 한 줄만 출력한다.',
  ].filter(Boolean).join('\n');
  /* ⚠ [2026-12-18] 지시문을 인자로 넘기면 cmd 를 거치며 한글 여러 줄이 깨져 엉뚱한 일을 했다 — 표준 입력으로 넘긴다 */
  const r = spawnSync('claude -p --permission-mode acceptEdits --allowedTools "Bash,Read,Write,Edit,Glob,Grep"', [], {
    input: 지시, cwd: 뿌리, encoding: 'utf8', timeout: 한건한도, shell: true, windowsHide: true,
    env: { ...process.env, CLAUDE_SEAT: '5', KLD_ONE_SHOT: '1', CDP_ROOT: process.env.CDP_ROOT || 'http://127.0.0.1:9222' },
  });
  fs.appendFileSync(기록, String(r.stdout || '').slice(-1500) + '\n', 'utf8');
  let 결과 = null;
  try { 결과 = JSON.parse(fs.readFileSync(결과길, 'utf8')); } catch { 결과 = null; }
  const 상태말 = 결과 && 결과.상태 ? 결과.상태 : '실패';
  상태[x.열쇠] = { 상태: (상태말 === '실패' || 상태말 === '데스킹실패') && (이전.횟수 || 0) < 2 ? '사진대기' : 상태말, 때: new Date().toISOString(), 횟수: (이전.횟수 || 0) + 1, 번호: 결과 && 결과.번호, 까닭: 결과 && 결과.까닭 };
  적는다(`■ ${x.제목} → ${상태말}${결과 && 결과.번호 ? ' ' + 결과.번호 : ''}${결과 && 결과.까닭 ? ' · ' + 결과.까닭 : ''}`);

  if (상태말 === '등록' && /^[0-9]{6,9}$/.test(String(결과.번호))) {
    /* 메일 전에 CMS 를 «내가» 다시 읽는다 — 결과 파일만 믿지 않는다 */
    const 읽음 = spawnSync(process.execPath, [path.join(뿌리, 'scripts', '중부매일-기사-읽는다.mjs'), String(결과.번호)], { cwd: 뿌리, encoding: 'utf8', timeout: 120000, windowsHide: true });
    let 본 = null;
    try { 본 = JSON.parse(String(읽음.stdout).trim().split('\n').pop()); } catch { 본 = null; }
    /* 2026-12-29: 수정 화면이 «E»로 읽혀 등록됐는데도 알림이 나가지 않았다(1519040). 공개 화면이 「검토중」이면 미승인으로 본다 */
    if (본 && 본.승인 !== 'C') { try { const 공개 = await (await fetch('https://www.jbnews.com/news/articleView.html?idxno=' + 결과.번호, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } })).text(); if (공개.length < 600 && 공개.includes('검토중')) { 본.승인 = 'C'; 적는다('공개 화면이 검토중이라 미승인으로 확인했다'); } } catch { /* 아래 판정으로 간다 */ } }
    if (!본 || 본.승인 !== 'C' || !본.기자) { 적는다('🔴 다시 읽기에서 미승인·기자명을 확인하지 못했다 — 메일을 보내지 않는다 ' + JSON.stringify(본)); 상태[x.열쇠].상태 = '실패'; }
    else {
      const 글길 = path.join(마커, '중부매일-자동등록-메일.txt');
      fs.writeFileSync(글길, [
        '사장님, 중부매일 계정 원고를 CMS에 미승인으로 올렸습니다.',
        '',
        `제목: ${본.제목}`,
        `기자: ${본.기자}`,
        `사진: 본문 ${본.사진}장`,
        `관련기사: ${본.관련}건`,
        ...(Array.isArray(결과.손본것) && 결과.손본것.length ? ['', '공식 기록과 대조해 고친 것:', ...결과.손본것.slice(0, 6).map((s) => '- ' + s)] : []),
      ].join('\n'), 'utf8');
      const 메일 = spawnSync(process.execPath, ['--env-file=.env', path.join(뿌리, 'scripts', 'send-mail.mjs'), '--받는곳=parkintaek2@gmail.com',
        `--제목=[중부매일 미승인 등록] ${본.제목}`, '--글=' + 글길, '--흐르게', '--봤다', '--보낸다'], { cwd: 뿌리, encoding: 'utf8', timeout: 180000, windowsHide: true });
      적는다('✉ ' + (/보냈다/.test(메일.stdout || '') ? '등록 알림을 보냈다' : '🔴 메일을 못 보냈다 ' + String(메일.stdout || 메일.stderr).slice(-300)));
    }
  }
} finally {
  fs.writeFileSync(상태파일, JSON.stringify(상태, null, 1), 'utf8');
  try { fs.unlinkSync(잠금); } catch { /* 그만 */ }
}
