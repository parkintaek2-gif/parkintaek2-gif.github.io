#!/usr/bin/env node
/**
 * save-history.mjs — **여섯 유닛의 대화기록을 사본으로 뜬다.** (윈도 예약작업이 부른다)
 *
 * ── 왜 이 파일이 생겼나 (2026-09-01 21:1x · 5번) ────────────────────────────
 * 사장님 — 「**세션이 닫히지 않기 위해 조치를 취하고, 중간 중간에 히스토리를 저장해**」
 *
 * 그날 1번을 새 계정으로 옮기는 동안 대화기록 425MB가 사라질 위험이 실제로 있었다.
 * 미리 사본을 떠 두었기 때문에 살았다. 사장님은 그 일을 보고 「미리 해 두라」로
 * 규칙을 만드신 것이다.
 *
 * ⚠ 창이 죽으면 잃는 것은 파일이 아니라 **맥락**이다. 새 창은 문서를 읽어 따라잡을
 *   수 있지만, 「왜 그렇게 정했는지」는 대화에만 있고 문서에는 없다.
 *
 * ── ⛔ 이 자가 지키는 것 ────────────────────────────────────────────────────
 * ⛔ **사장님 화면에 아무것도 안 띄운다.** 창도 소리도 없다.
 *    (2026-09-01 사장님 — 「깨우는 애 좀 팝업안되 게 해라..정신 사납다」)
 * ⛔ 사본은 설정 뿌리 «밖»에 둔다 — 뿌리째 날아가는 사고에서 같이 죽지 않게.
 * ⛔ 바뀐 파일만 옮긴다(크기·시각이 같으면 건너뛴다). 매번 통째로 복사하면 느려지고,
 *    느리면 예약이 겹쳐 쌓인다.
 * ⛔ 못 뜬 것을 조용히 넘기지 않는다 — 몇 개를 못 떴는지 세어 적는다.
 * ⛔ 사본을 무한히 쌓지 않는다. 날짜별로 두고 «이레»가 지난 것은 지운다.
 *
 * 쓰는 법
 *   node tools/save-history.mjs                한 번 뜬다
 *   node tools/save-history.mjs --예약등록      윈도 예약작업으로 건다(매시 :10)
 *   node tools/save-history.mjs --예약해제
 *   node tools/save-history.mjs --자가시험
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const 이칸 = path.dirname(fileURLToPath(import.meta.url));
const 뿌리 = path.resolve(이칸, '..');
const 집 = os.homedir();

/**
 * 🔴 [2026-09-16 · 사장님 지시] **사본을 «원드라이브에만» 둔다.**
 *
 * > 「C:\\Users\\User\\대화기록-사본 >>>15GB인데 **원드라이브에만 저장하고,
 * >  PC에서는 볼 수 있는 자리만 있게 해**」
 *
 * ── 왜 이렇게 바뀌었나 ──────────────────────────────────────────────
 * 그때까지 이 자는 «두 곳»에 떴다 —
 *   ① C:\\Users\\User\\대화기록-사본   (매시 · 로컬)
 *   ② …\\OneDrive\\우리업무\\대화기록-사본        (하루 한 번 · 이레치)
 * 그런데 ①이 **16.16GB / 1,080개**까지 불어 있었다. 재 보니 ②와 «거의 같은 것»이었다.
 * ⇒ 같은 디스크에 16GB 를 쌓아 두는 것은 사본이 아니라 그냥 «두 배 쓰는 것»이다.
 *   디스크가 죽으면 원본과 함께 죽는다(이 파일 아래 절에 그 까닭이 이미 적혀 있었다).
 *
 * ── 이제 어떻게 도나 ────────────────────────────────────────────────
 * ```
 * 매시   원드라이브 폴더로 «바로» 뜬다. 로컬 사본칸을 따로 두지 않는다
 * PC     원드라이브 파일 온디맨드가 «자리만» 남긴다(구름 표시). 디스크를 안 먹는다
 * 이레   지난 것은 그대로 이레 뒤 지운다
 * ```
 * ⚠ 파일 온디맨드가 켜져 있어야 한다 — 실측으로 켜져 있음을 확인했다
 *   (SavedPlaceholdersEnabledState = true).
 * ⛔ 로컬 경로를 되살리지 않는다. 되살리면 16GB 가 다시 쌓인다.
 */
const 사본칸 = path.join(
  process.env.OneDrive || process.env.OneDriveConsumer || path.join(집, 'OneDrive'),
  '우리업무', '대화기록-사본',
);
/** 옛 로컬 자리 — 남아 있으면 «비었을 때만» 치운다. ⛔ 안에 것이 있으면 안 지운다 */
const 옛로컬칸 = path.join(집, '대화기록-사본');
const 작업이름 = 'KLifeDesign-대화기록-사본';
const 남길날수 = 7;

/** 유닛 번호 → 설정 뿌리. ⚠ 좌석 검사(check-seat-split.mjs)와 «같은 값»이어야 한다. */
const 유닛뿌리 = {
  1: '.claude-u1', 2: '.claude-u2', 3: '.claude-u3',
  4: '.claude-u4', 5: '.claude-u5', 6: '.claude-u6',
};

const 오늘 = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const 이제 = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).slice(0, 16);

/** 2026-12-29: 날짜 폴더가 바뀔 때마다 끝난 대화 기록(4.7GB)까지 새로 복사해 PC 디스크가 0.8GB 만 남았다.
 *  이전 날짜 폴더에 크기와 시각이 같은 사본이 있으면 복사하지 않고 오늘 폴더로 옮긴다. 가장 최근 사본 하나는 항상 남는다. */
function 이전사본에서옮긴다(a, 사본, 이전들) {
  for (const 이전 of 이전들) {
    try {
      const c = fs.statSync(이전); if (c.size !== a.size || Math.abs(c.mtimeMs - a.mtimeMs) >= 1000) continue;
      fs.mkdirSync(path.dirname(사본), { recursive: true }); fs.renameSync(이전, 사본); return true;
    } catch { /* 없으면 다음 날짜를 본다 */ }
  }
  return false;
}

/** 바뀐 것만 옮긴다 — 크기와 시각이 같으면 건너뛴다 */
function 옮긴다(원본, 사본, 이전들 = []) {
  try {
    const a = fs.statSync(원본);
    let b = null;
    try { b = fs.statSync(사본); } catch { /* 없으면 새로 뜬다 */ }
    if (b && b.size === a.size && Math.abs(b.mtimeMs - a.mtimeMs) < 1000) return '같다';
    if (!b && 이전사본에서옮긴다(a, 사본, 이전들)) return '같다';
    fs.mkdirSync(path.dirname(사본), { recursive: true });
    fs.copyFileSync(원본, 사본);
    fs.utimesSync(사본, a.atime, a.mtime);
    return '떴다';
  } catch (e) {
    return `못 떴다(${e.code || e.message})`;
  }
}

export function 한번뜬다() {
  const 날 = 오늘();
  const 이전날 = fs.existsSync(사본칸) ? fs.readdirSync(사본칸).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x) && x < 날).sort().reverse() : [];
  const 결과 = [];
  for (const [번호, 뿌리이름] of Object.entries(유닛뿌리)) {
    const pr = path.join(집, 뿌리이름, 'projects');
    if (!fs.existsSync(pr)) { 결과.push({ 번호, 상태: '자리 없음', 떴다: 0, 같다: 0, 못떴다: 0 }); continue; }
    let 떴다 = 0, 같다 = 0, 못떴다 = 0;
    const 걷는다 = (칸, 아래) => {
      let 목록 = [];
      try { 목록 = fs.readdirSync(칸, { withFileTypes: true }); } catch { 못떴다++; return; }
      for (const e of 목록) {
        const 원 = path.join(칸, e.name);
        if (e.isDirectory()) { 걷는다(원, path.join(아래, e.name)); continue; }
        if (!e.name.endsWith('.jsonl')) continue;
        const r = 옮긴다(원, path.join(사본칸, 날, `u${번호}`, 아래, e.name), 이전날.map((d) => path.join(사본칸, d, `u${번호}`, 아래, e.name)));
        if (r === '떴다') 떴다++; else if (r === '같다') 같다++; else 못떴다++;
      }
    };
    걷는다(pr, '.');
    결과.push({ 번호, 상태: '됐다', 떴다, 같다, 못떴다 });
  }
  return { 날, 결과 };
}

/** 이레 지난 사본은 지운다 — 무한히 쌓으면 디스크가 찬다 */
export function 낡은것치운다(오늘날 = 오늘(), 남길 = 남길날수) {
  if (!fs.existsSync(사본칸)) return [];
  const 자른날 = new Date(new Date(`${오늘날}T00:00:00+09:00`).getTime() - 남길 * 86400000);
  const 지운것 = [];
  for (const 이름 of fs.readdirSync(사본칸)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(이름)) continue;
    if (new Date(`${이름}T00:00:00+09:00`) >= 자른날) continue;
    try { fs.rmSync(path.join(사본칸, 이름), { recursive: true, force: true }); 지운것.push(이름); }
    catch { /* 못 지우면 다음 번에 다시 해 본다 */ }
  }
  return 지운것;
}

function 낸다() {
  const { 날, 결과 } = 한번뜬다();
  const 지운것 = 낡은것치운다(날);
  let 떴다합 = 0, 못떴다합 = 0;
  for (const r of 결과) {
    떴다합 += r.떴다; 못떴다합 += r.못떴다;
    console.log(`  ${r.번호}번  ${r.상태.padEnd(8)} 새로 뜬 것 ${String(r.떴다).padStart(3)} · 그대로 ${String(r.같다).padStart(4)} · 못 뜬 것 ${r.못떴다}`);
  }
  console.log('');
  console.log(`■ ${이제()} — 새로 뜬 것 ${떴다합}개 · 못 뜬 것 ${못떴다합}개 · 사본 자리 ${사본칸}`);
  if (지운것.length) console.log(`  이레 지난 사본 ${지운것.length}일치 지웠다 — ${지운것.join(' ')}`);
  try {
    fs.appendFileSync(path.join(뿌리, 'docs', '대화기록-사본.log'),
      `${이제()}  새로 ${떴다합} · 못 뜬 것 ${못떴다합}${지운것.length ? ` · 지운 날 ${지운것.length}` : ''} · 디스크 여유 ${(fs.statfsSync('C:/').bavail * fs.statfsSync('C:/').bsize / 1073741824).toFixed(1)}GB\n`, 'utf8');
  } catch { /* 로그를 못 남기는 것으로 사본을 멈추지 않는다 */ }

  /* ☁ 하루 한 번, 01시가 지난 뒤 그날 처음 도는 판에 원드라이브로도 뜬다 */
  let 마지막날 = null;
  try { 마지막날 = fs.readFileSync(도장길, 'utf8').trim(); } catch { /* 처음이면 없다 */ }
  const 차례 = 원드라이브차례인가(new Date(), 마지막날);
  if (차례.뜬다) {
    const r = 원드라이브에뜬다(차례.날);
    못떴다합 += r.못떴다;
    /* ⛔ 못 뜬 것이 있으면 «도장을 찍지 않는다» — 다음 판에 다시 해 본다.
       찍어 버리면 실패한 날을 성공으로 덮고 하루를 통째로 잃는다 */
    if (!r.못떴다) {
      try { fs.mkdirSync(사본칸, { recursive: true }); fs.writeFileSync(도장길, 차례.날, 'utf8'); } catch { /* 다음 판에 다시 */ }
    } else {
      console.log('  ⚠ 못 뜬 것이 있어 도장을 안 찍었다 — 다음 판에 다시 해 본다');
    }
  } else {
    console.log(`  ☁ 원드라이브 — 이번 판은 안 뜬다 (${차례.까닭})`);
  }

  /* ⛔ 못 뜬 것이 있으면 조용히 0 으로 끝내지 않는다 */
  return 못떴다합 ? 1 : 0;
}

/**
 * 🔴 [2026-09-05 · 5번] **원드라이브에도 하루 한 번 뜬다.**
 *
 * 사장님: 「원드라이브에 매일 1시 백업을 걸어두겠습니다 … **너도해**」
 *        「**그냥 옮겨**」 · 「**1주일 지나면 지우는 식으로 해**」
 *
 * ── 왜 필요한가 ────────────────────────────────────────────
 * 지금 사본은 `C:\Users\User\대화기록-사본` — **같은 디스크**다.
 * 디스크가 죽으면 원본과 사본이 «함께» 죽는다. 그것은 사본이 아니다.
 * 오늘 1번이 나흘치 대화를 잃었고, 그것은 되찾지 못했다.
 *
 * ── 잰 것 (2026-09-05) ────────────────────────────────────
 * ```
 *   하루치 1.7GB · 이레치 약 12GB   (u1 오늘치만 417MB)
 * ```
 * ⚠ 사장님께 이 수를 말씀드렸고 「그냥 옮겨」라고 정하셨다. **수를 숨기고 하지 않았다.**
 *
 * ── 어떻게 ────────────────────────────────────────────────
 * ⭐ 새 예약을 만들지 않는다. 이 자가 이미 매시 도니 여기에 얹는다.
 *   ⛔ 다만 «매시» 12GB 를 훑지 않는다 — 하루 한 번, 01시가 지난 뒤 그날 처음 도는 판에만 한다.
 *     도장 파일로 「오늘 했나」를 기록한다. 세션 메모리에 두면 세션이 바뀔 때 사라진다.
 * ⛔ 원드라이브를 못 찾으면 «조용히 건너뛰지 않는다» — 못 떴다고 적는다.
 */
const 원드라이브집 = process.env.OneDrive || process.env.OneDriveConsumer
  || path.join(집, 'OneDrive');
const 원드라이브칸 = path.join(원드라이브집, '우리업무', '대화기록-사본');
const 도장길 = path.join(사본칸, '.원드라이브-마지막날');

/** 오늘 원드라이브에 뜰 차례인가 — 01시가 지났고, 오늘 아직 안 떴으면 */
export function 원드라이브차례인가(지금, 마지막날, 이른시각 = 1) {
  const 날 = 지금.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  const 시 = Number(지금.toLocaleString('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', hour12: false }));
  if (시 < 이른시각) return { 뜬다: false, 까닭: `아직 ${이른시각}시 전이다`, 날 };
  if (마지막날 === 날) return { 뜬다: false, 까닭: '오늘 이미 떴다', 날 };
  return { 뜬다: true, 까닭: '오늘 아직 안 떴다', 날 };
}

/** 원드라이브 쪽에서 이레 지난 날 폴더를 지운다 — 사장님: 「1주일 지나면 지우는 식으로」 */
export function 원드라이브낡은것치운다(오늘날, 남길 = 남길날수) {
  if (!fs.existsSync(원드라이브칸)) return [];
  const 자른날 = new Date(new Date(`${오늘날}T00:00:00+09:00`).getTime() - 남길 * 86400000);
  const 지운것 = [];
  for (const 이름 of fs.readdirSync(원드라이브칸)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(이름)) continue;
    if (new Date(`${이름}T00:00:00+09:00`) >= 자른날) continue;
    try { fs.rmSync(path.join(원드라이브칸, 이름), { recursive: true, force: true }); 지운것.push(이름); }
    catch { /* 못 지우면 다음 판에 다시 해 본다 */ }
  }
  return 지운것;
}

/**
 * 🔴 [2026-09-16] **이 자리는 이제 «옮기지» 않는다. 낡은 것을 치우기만 한다.**
 *
 * 사본칸이 곧 원드라이브칸이 되었으므로(위 지시), 여기서 또 복사하면
 * 원드라이브 → 원드라이브로 제자리 복사를 하게 된다. 뜻이 없고, 파일 온디맨드가
 * 잠들여 둔 것을 «다시 내려받게» 만들어 디스크를 도로 채운다.
 * ⛔ 그래서 복사를 걷어냈다. 되살리지 않는다.
 * ✅ 남긴 것은 이레 지난 것 치우기 하나다 — 사장님: 「1주일 지나면 지우는 식으로 해」
 */
/**
 * 🔴 PC 에는 «볼 수 있는 자리»만 남긴다 — 사장님 지시 원문 그대로.
 *
 * 원드라이브 파일 온디맨드의 «여유 공간 확보»와 같은 일을 자로 한다.
 *   attrib +U  구름 전용으로 (U = unpinned)
 *   attrib -P  「항상 이 기기에 유지」를 끈다 (P = pinned)
 *
 * ⚠ **아직 올라가지 않은 파일은 안 비워진다.** 원드라이브가 올린 뒤에야 자리만 남는다.
 *   그래서 이 자를 «매시» 부른다 — 오늘 못 비운 것은 다음 판에 비워진다.
 *   ⛔ 「한 번 걸었으니 됐다」로 끝내지 않는다. 처음 걸었을 때 1,080개 중 700개만 비워졌다.
 * ⛔ 실패해도 사본 뜨는 일을 멈추지 않는다. 자리를 비우는 것은 «덤»이고 사본이 «본»이다.
 */
function 자리만남긴다() {
  if (!fs.existsSync(사본칸)) return;
  const r = spawnSync('attrib', ['+U', '-P', path.join(사본칸, '*'), '/s', '/d'],
    { encoding: 'utf8', timeout: 120000, windowsHide: true });
  if (r.error) { console.log(`     ⬜ 자리 비우기를 못 했다 — ${r.error.message}`); return; }
  /* ⛔ 파일마다 attrib 를 부르지 않는다 — 1,080번이면 몇 분이 간다.
     한 번에 훑어 «줄»을 센다. 줄 앞머리에 U 가 있으면 자리만 남은 것이다. */
  const 본다 = spawnSync('attrib', [path.join(사본칸, '*'), '/s'],
    { encoding: 'utf8', timeout: 180000, windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
  const 줄들 = String(본다.stdout || '').split(/\r?\n/).filter((l) => /\.jsonl\s*$/i.test(l));
  const 구름 = 줄들.filter((l) => /^[A-Z ]*U[A-Z ]*\s+[A-Z]:/.test(l)).length;
  const 남은것 = 줄들.length;
  console.log(`     ☁ 자리만 남김 — 파일 ${남은것}개 중 구름전용 ${구름}개`
    + (구름 < 남은것 ? ` (나머지 ${남은것 - 구름}개는 아직 올라가는 중 — 다음 판에 비워진다)` : ''));
}

function 원드라이브에뜬다(날) {
  if (!fs.existsSync(원드라이브집)) {
    console.log(`  ⛔ 원드라이브를 못 찾았다: ${원드라이브집} — **못 떴다**(건너뛴 것이 아니다)`);
    return { 떴다: 0, 못떴다: 1 };
  }
  const 지운것 = 원드라이브낡은것치운다(날);
  console.log(`  ☁ 원드라이브가 «곧 사본칸»이다 — 따로 옮기지 않는다`
    + `${지운것.length ? ` · 이레 지난 ${지운것.length}일치 지웠다` : ' · 치울 것 없다'}`);
  console.log(`     자리 ${path.join(원드라이브칸, 날)}`);

  /* 옛 로컬 자리가 «비어 있으면» 치운다. ⛔ 안에 것이 있으면 손대지 않는다 */
  try {
    if (fs.existsSync(옛로컬칸) && fs.readdirSync(옛로컬칸).filter((x) => !x.startsWith('.')).length === 0) {
      fs.rmSync(옛로컬칸, { recursive: true, force: true });
      console.log(`     🧹 빈 옛 자리를 치웠다 — ${옛로컬칸}`);
    }
  } catch { /* 못 치우면 다음 판에 다시 해 본다 */ }

  자리만남긴다();
  return { 떴다: 0, 못떴다: 0 };
}

function 예약등록() {
  const 명령 = `powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -Command "Set-Location '${뿌리}'; node tools/save-history.mjs *>> '${path.join(뿌리, 'docs', '대화기록-사본.log')}'"`;
  const r = spawnSync('schtasks', ['/create', '/tn', 작업이름, '/tr', 명령, '/sc', 'hourly', '/mo', '1', '/st', '00:10', '/f'], { encoding: 'utf8' });
  console.log((r.stdout || '') + (r.stderr || ''));
  if (r.status !== 0) {
    console.error(`🔴 예약을 못 걸었다(종료 ${r.status}). ⛔ 「걸었다」고 적지 않는다`);
    return 1;
  }
  console.log('✅ 매시 :10 에 사본을 뜬다. 창은 안 뜬다');
  return 0;
}

function 예약해제() {
  const r = spawnSync('schtasks', ['/delete', '/tn', 작업이름, '/f'], { encoding: 'utf8' });
  console.log((r.stdout || '') + (r.stderr || ''));
  return r.status === 0 ? 0 : 1;
}

function 자가시험() {
  let 통과 = 0, 실패 = 0;
  const 본다 = (참, 말) => { if (참) 통과++; else { 실패++; console.log('   🔴', 말); } };

  /* ① 유닛뿌리가 좌석 검사와 같은가 — 두 군데 적으면 반드시 갈라진다 */
  본다(Object.keys(유닛뿌리).length === 6, '유닛이 여섯이 아니다');
  본다(유닛뿌리[1] === '.claude-u1', '1번 뿌리가 .claude-u1 이 아니다(2026-09-01 이전 값)');
  본다(!Object.values(유닛뿌리).includes('.claude'), '기본 뿌리(=사장님 자리)가 목록에 들어 있다');

  /* ② 옮긴다() — 같으면 안 옮기고, 없으면 옮긴다 */
  const 시험칸 = path.join(os.tmpdir(), 'save-history-시험-' + Date.now());
  fs.mkdirSync(시험칸, { recursive: true });
  const 원 = path.join(시험칸, 'a.jsonl'), 사 = path.join(시험칸, '사본', 'a.jsonl');
  fs.writeFileSync(원, '{"x":1}\n');
  본다(옮긴다(원, 사) === '떴다', '처음인데 안 뜬다');
  본다(옮긴다(원, 사) === '같다', '안 바뀐 것을 또 뜬다');
  fs.writeFileSync(원, '{"x":1}\n{"y":2}\n');
  본다(옮긴다(원, 사) === '떴다', '바뀐 것을 안 뜬다');
  본다(fs.readFileSync(사, 'utf8').includes('"y"'), '사본 내용이 원본과 다르다');
  본다(String(옮긴다(path.join(시험칸, '없다.jsonl'), 사)).startsWith('못 떴다'), '없는 원본을 「떴다」고 한다');
  const 다음날 = path.join(시험칸, '사본2', 'a.jsonl');
  본다(옮긴다(원, 다음날, [사]) === '같다' && fs.existsSync(다음날) && !fs.existsSync(사), '바뀌지 않은 파일을 다음 날 또 복사한다');
  fs.writeFileSync(원, '{"z":3}\n{"y":2}\n{"w":1}\n');
  본다(옮긴다(원, path.join(시험칸, '사본3', 'a.jsonl'), [다음날]) === '떴다' && fs.existsSync(다음날), '바뀐 파일인데 이전 사본을 가져간다');

  /* ③ 낡은것치운다() — 이레 안쪽은 남기고 밖은 지운다 */
  const 옛사본칸 = 사본칸;
  const 날들 = ['2026-08-20', '2026-08-31', '2026-09-01'];
  for (const d of 날들) fs.mkdirSync(path.join(옛사본칸, d), { recursive: true });
  const 지운것 = 낡은것치운다('2026-09-01', 7);
  본다(지운것.includes('2026-08-20'), '이레 넘은 사본을 안 지운다');
  본다(!지운것.includes('2026-08-31'), '이레 안쪽 사본을 지운다');
  본다(!지운것.includes('2026-09-01'), '오늘 사본을 지운다');
  /* ④ ☁ 원드라이브 — 하루 한 번, 01시 뒤에만. 시각 계산을 밖에서 넣어 시험한다 */
  const 새벽0시반 = new Date('2026-09-05T00:30:00+09:00');
  const 새벽1시반 = new Date('2026-09-05T01:30:00+09:00');
  const 낮 = new Date('2026-09-05T14:00:00+09:00');
  본다(원드라이브차례인가(새벽0시반, null).뜬다 === false, '01시 전인데 뜬다고 한다');
  본다(원드라이브차례인가(새벽1시반, null).뜬다 === true, '01시 뒤 첫 판인데 안 뜬다고 한다');
  본다(원드라이브차례인가(낮, null).뜬다 === true, '낮에 처음 도는 판인데 안 뜬다고 한다');
  본다(원드라이브차례인가(낮, '2026-09-05').뜬다 === false, '오늘 이미 떴는데 또 뜬다고 한다');
  본다(원드라이브차례인가(낮, '2026-09-04').뜬다 === true, '어제 도장인데 오늘 안 뜬다고 한다');
  본다(원드라이브차례인가(낮, null).날 === '2026-09-05', '날을 잘못 읽는다');
  /* 🔴 사장님: 「1주일 지나면 지우는 식으로 해」 — 원드라이브 쪽도 같은 이레다 */
  본다(남길날수 === 7, '남길 날수가 이레가 아니다(사장님이 정하신 값)');
  본다(!원드라이브칸.startsWith(집 + path.sep + '대화기록'), '원드라이브 자리가 «같은 디스크»를 가리킨다 — 사본이 아니다');

  fs.rmSync(시험칸, { recursive: true, force: true });

  console.log(`\n══ 자가시험 통과 ${통과} · 실패 ${실패} ══ ${실패 ? '🔴' : '✅'}`);
  return 실패;
}

const 인자 = process.argv.slice(2);
if (인자.includes('--자가시험') || 인자.includes('--selftest')) process.exit(자가시험() ? 1 : 0);
else if (인자.includes('--예약등록')) process.exit(예약등록());
else if (인자.includes('--예약해제')) process.exit(예약해제());
else process.exit(낸다());
