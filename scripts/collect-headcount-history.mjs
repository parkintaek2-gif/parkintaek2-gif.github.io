#!/usr/bin/env node
/**
 * collect-headcount-history.mjs — **시가총액 상위 상장사의 직원 수를 «연도별»로 받는다.**
 *
 * ── 왜 만드나 (2026-12-20 · 사장님 지시 「AI 대담 영상 응용 보고서」 6-2·6-3) ──
 *   「미국 기업은 생산성이 오르면 해고하고 한국은 못 한다」「인당 시가총액」 같은 말이
 *   출처 없이 돈다. 우리는 그 말을 **실측 숫자**로 받는다 — 회사가 직접 신고한 직원 수를
 *   연도별로 놓고, 최신 시가총액을 그 인원으로 나눈 값을 «자본집약도»로 낸다.
 *
 * ── 이미 있는 것과 무엇이 다른가 ──────────────────────────────────
 *   collect-tenure.mjs  → 전 상장사 × **한 해**(2025). 접수번호를 안 남긴다.
 *   이 파일             → 상위 N개사 × **2015~최근 해**. 해마다 접수번호·결산일·받은 날을 남긴다.
 *   행 고르기(합계 행 · 부문 합산)는 collect-tenure.mjs 의 `합치기` 를 그대로 쓴다 — 규칙을 둘로 만들지 않는다.
 *
 * ── ⛔ 지키는 것 ─────────────────────────────────────────────────
 *   ⛔ 시가총액 ÷ 인원을 「생산성」이라 부르지 않는다. 자본집약도(capital intensity)다.
 *   ⛔ 못 받은 해에 0 을 넣지 않는다. 까닭과 함께 null 로 둔다.
 *   ⛔ 옛 해의 시가총액은 우리 자료에 없다 — 옛 해 비율을 지어내지 않는다(최신 한 점만 낸다).
 *   ⛔ 키를 로그에 찍지 않는다. `.env` 를 직접 읽지 않는다 — `node --env-file=.env` 로만 받는다.
 *   ⚠ 「직원 등의 현황」은 **신고 법인 한 곳**의 인원이다. 종속회사·해외법인은 안 들어간다.
 *     지주회사는 그래서 인원이 아주 작다. 화면이 이 말을 반드시 적는다.
 *
 * 쓰는 법
 *   node --env-file=.env scripts/collect-headcount-history.mjs              이어받기 + 자료 파일 짓기
 *   node --env-file=.env scripts/collect-headcount-history.mjs --top 30 --from 2015 --to 2025
 *   node --env-file=.env scripts/collect-headcount-history.mjs --refetch-missing   「자료 없음」이던 칸만 다시
 *   node scripts/collect-headcount-history.mjs --build-only                 받은 것으로 자료 파일만 다시 짓기
 *   node scripts/collect-headcount-history.mjs --자가시험
 *   node scripts/collect-headcount-history.mjs --검산                        지어진 자료 파일을 다시 센다
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { 상장사목록, 합치기, 합계행인가, 수 } from './collect-tenure.mjs';
import { 주소표만들기 } from '../src/lib/company-slug.mjs';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const XML = path.join(뿌리, 'archive/raw/dart-corpcode/CORPCODE.xml');
const 시세방 = path.join(뿌리, 'archive/raw/stocks');
const 받은방 = path.join(뿌리, 'archive/raw/dart-headcount-history');
const 받은파일 = path.join(받은방, 'empSttus-annual.ndjson');
const 재무길 = path.join(뿌리, 'src/data/korea-financials-tape.json');
export const 산출길 = path.join(뿌리, 'src/data/korea-headcount-history.json');
const 간격ms = 350;

/** ⚠ 시각은 KST. 이 PC 가 이미 KST 다 */
export function 오늘() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const 날줄 = (s) => (s && /^\d{8}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}` : null);

/**
 * DART 가 준 줄들 → 한 해 한 회사의 인원.
 * 행 고르기는 `합치기` 와 «같은 규칙»(합계 행이 있으면 그것만, 없으면 전부 더한다).
 * ⛔ 못 읽으면 null. 0 으로 만들지 않는다.
 */
export function 한해(줄들) {
  const 목록 = Array.isArray(줄들) ? 줄들 : [];
  const v = 합치기(목록);
  const 합계 = 목록.filter(합계행인가);
  const 쓸것 = 합계.length ? 합계 : 목록;
  const 더하기 = (칸) => {
    const 값들 = 쓸것.map((x) => 수(x?.[칸])).filter((x) => x != null);
    return 값들.length ? 값들.reduce((a, b) => a + b, 0) : null;
  };
  const 접수 = [...new Set(목록.map((x) => String(x?.rcept_no ?? '')).filter(Boolean))];
  const 결산 = [...new Set(목록.map((x) => String(x?.stlm_dt ?? '')).filter(Boolean))];
  return {
    employees: v.인원 ?? null,
    male: v.남 ?? null,
    female: v.여 ?? null,
    regular: 더하기('rgllbr_co'),
    fixedTerm: 더하기('cnttk_co'),
    rowBasis: 합계.length ? 'company total rows as filed' : 'sum of segment rows as filed',
    rceptNo: 접수.length === 1 ? 접수[0] : (접수[0] ?? null),
    periodEnd: 결산.length ? 결산[0] : null,
  };
}

/** 자본집약도 = 시가총액 ÷ 인원. ⛔ 어느 한쪽이 없거나 0 이하면 null */
export function 자본집약도(시총, 인원) {
  if (!(시총 > 0) || !(인원 > 0)) return null;
  return Math.round(시총 / 인원);
}

/** 최신 시세 파일에서 시가총액 큰 순서. 종목코드가 회사목록에 없는 줄(우선주 등)은 따로 적는다 */
export function 상위고르기(시세줄들, 회사표, N) {
  const 큰순 = 시세줄들.filter((s) => s && s.시가총액 > 0)
    .sort((a, b) => b.시가총액 - a.시가총액);
  const 뽑힘 = []; const 건너뜀 = [];
  for (const s of 큰순) {
    if (뽑힘.length >= N) break;
    const 코드 = String(s.코드).padStart(6, '0');
    const c = 회사표.get(코드);
    if (!c) { 건너뜀.push({ ticker: 코드, reason: 'share class without its own filer record' }); continue; }
    뽑힘.push({ ticker: 코드, corp: c.corp, nameEn: c.영문 || null, market: s.시장 ?? null,
      marketCapKrw: s.시가총액, listedShares: s.상장주식수 ?? null, closeKrw: s.종가 ?? null });
  }
  return { 뽑힘, 건너뜀 };
}

function 받은것읽기() {
  const 표 = new Map();
  if (!existsSync(받은파일)) return 표;
  for (const l of readFileSync(받은파일, 'utf8').split('\n')) {
    if (!l.trim()) continue;
    try { const r = JSON.parse(l); 표.set(`${r.corp}|${r.year}`, r); } catch { /* 깨진 줄은 넘긴다 */ }
  }
  return 표;
}

async function 받기(뽑힘, 해들, 다시받기) {
  const 키 = process.env.DART_API_KEY ?? '';
  if (!키) { console.error('✕ DART_API_KEY 가 없다. node --env-file=.env 로 부른다.'); process.exit(1); }
  mkdirSync(받은방, { recursive: true });
  const 표 = 받은것읽기();
  let 부름 = 0, 성공 = 0, 없음 = 0, 실패 = 0;
  바깥:
  for (const c of 뽑힘) {
    for (const 해 of 해들) {
      const 열쇠 = `${c.corp}|${해}`;
      const 옛 = 표.get(열쇠);
      if (옛 && !(다시받기 && 옛.status !== '000')) continue;
      const u = `https://opendart.fss.or.kr/api/empSttus.json?crtfc_key=${키}&corp_code=${c.corp}&bsns_year=${해}&reprt_code=11011`;
      부름++;
      try {
        const r = await fetch(u, { signal: AbortSignal.timeout(20000) });
        /* ⚠ 막히면 그 자리에서 멈춘다. 계속 두드리지 않는다 */
        if (r.status === 403 || r.status === 429) { console.error(`\n✕ DART 가 HTTP ${r.status} 를 냈다. 여기서 멈춘다.`); break 바깥; }
        const j = await r.json();
        if (j.status === '020') { console.error('\n✕ DART 일일 한도 초과. 여기서 멈춘다.'); break 바깥; }
        if (j.status !== '000' && j.status !== '013') { 실패++; console.warn(`  ? ${c.ticker} ${해} — status ${j.status}`); }
        else {
          const 줄 = { corp: c.corp, ticker: c.ticker, year: 해, status: j.status, pulledOn: 오늘(),
            list: j.status === '000' ? j.list : [] };
          appendFileSync(받은파일, JSON.stringify(줄) + '\n');
          표.set(열쇠, 줄);
          if (j.status === '000') 성공++; else 없음++;
        }
      } catch (e) { 실패++; console.warn(`  ? ${c.ticker} ${해} — ${String(e?.name ?? e)}`); }
      await new Promise((x) => setTimeout(x, 간격ms));
    }
  }
  console.log(`받기 — 부름 ${부름} · 성공 ${성공} · 자료 없음 ${없음} · 실패 ${실패}`);
  return 표;
}

/** 받은 것 + 시세 → 화면이 읽는 자료 파일 */
export function 짓기(뽑힘, 건너뜀, 해들, 표, 시세일, 주소표) {
  const 회사들 = 뽑힘.map((c, i) => {
    const years = 해들.map((해) => {
      const r = 표.get(`${c.corp}|${해}`);
      if (!r) return { year: 해, employees: null, reason: 'not requested yet' };
      if (r.status !== '000') return { year: 해, employees: null, reason: 'no annual-report employee table on file at DART for this year', pulledOn: r.pulledOn };
      const v = 한해(r.list);
      if (v.employees == null) return { year: 해, employees: null, reason: 'filed table could not be read as a number', rceptNo: v.rceptNo, pulledOn: r.pulledOn };
      return { year: 해, ...v, pulledOn: r.pulledOn };
    });
    const 잰해 = years.filter((y) => y.employees != null);
    const 최신 = 잰해.length ? 잰해[잰해.length - 1] : null;
    return {
      rank: i + 1, ticker: c.ticker, corpCode: c.corp, nameEn: c.nameEn, market: c.market,
      slug: 주소표?.get(c.ticker) ?? null,
      marketCapKrw: c.marketCapKrw, listedShares: c.listedShares, closeKrw: c.closeKrw, priceDate: 시세일,
      latestYear: 최신?.year ?? null,
      marketCapPerEmployeeKrw: 최신 ? 자본집약도(c.marketCapKrw, 최신.employees) : null,
      years,
    };
  });
  const 잰칸 = 회사들.reduce((a, c) => a + c.years.filter((y) => y.employees != null).length, 0);
  const 받은날 = [...new Set(회사들.flatMap((c) => c.years.map((y) => y.pulledOn).filter(Boolean)))].sort();
  return {
    _meta: {
      product: 'Korea headcount history and capital intensity',
      builtOn: 오늘(),
      source: 'DART Open API (Financial Supervisory Service) — empSttus, annual report (reprt_code 11011)',
      priceSource: 'KRX daily close via data.go.kr — market capitalisation of the listed common share line',
      priceDate: 시세일,
      pulledOnFirst: 받은날[0] ?? null,
      pulledOnLast: 받은날[받은날.length - 1] ?? null,
      yearFrom: 해들[0], yearTo: 해들[해들.length - 1],
      companies: 회사들.length,
      cells: 회사들.length * 해들.length,
      cellsMeasured: 잰칸,
      cellsNotMeasured: 회사들.length * 해들.length - 잰칸,
      skippedShareLines: 건너뜀,
    },
    rows: 회사들,
  };
}

/** 지어진 파일을 다시 센다 — 남+여=합계, 비율 재계산, 접수번호 꼴, 0 채움이 없는지 */
export function 검산(자료) {
  const 흠 = [];
  for (const c of 자료.rows) {
    for (const y of c.years) {
      if (y.employees === 0) 흠.push(`${c.ticker} ${y.year}: 인원 0 — 못 잰 것을 0 으로 채웠을 수 있다`);
      if (y.employees == null) { if (!y.reason) 흠.push(`${c.ticker} ${y.year}: 못 잰 칸에 까닭이 없다`); continue; }
      if (y.male != null && y.female != null && y.male + y.female !== y.employees) 흠.push(`${c.ticker} ${y.year}: 남+여 ≠ 합계`);
      if (!/^\d{14}$/.test(String(y.rceptNo ?? ''))) 흠.push(`${c.ticker} ${y.year}: 접수번호가 14자리가 아니다`);
      if (!y.pulledOn) 흠.push(`${c.ticker} ${y.year}: 받은 날이 없다`);
    }
    const 최신 = [...c.years].reverse().find((y) => y.employees != null);
    const 다시 = 최신 ? 자본집약도(c.marketCapKrw, 최신.employees) : null;
    if (다시 !== c.marketCapPerEmployeeKrw) 흠.push(`${c.ticker}: 자본집약도 재계산이 어긋난다`);
  }
  return 흠;
}

function 자가시험() {
  const 잰다 = [];
  const 봄 = (이름, 본, 바란) => {
    const 같다 = JSON.stringify(본) === JSON.stringify(바란);
    잰다.push(같다);
    console.log(`${같다 ? '✅' : '❌'} ${이름}${같다 ? '' : `  본 것 ${JSON.stringify(본)} / 바란 것 ${JSON.stringify(바란)}`}`);
  };
  const 줄 = (성, 부문, 정, 기, 합) => ({ rcept_no: '20260310002820', sexdstn: 성, fo_bbm: 부문, rgllbr_co: 정, cnttk_co: 기, sm: 합, stlm_dt: '2025-12-31' });
  const 삼성 = [
    줄('남', 'DX', '37,787', '332', '38,119'), 줄('여', 'DX', '12,588', '110', '12,698'),
    줄('남', 'DS', '56,013', '141', '56,154'), 줄('여', 'DS', '21,883', '27', '21,910'),
    줄('남', '성별합계', '93,800', '473', '94,273'), 줄('여', '성별합계', '34,471', '137', '34,608'),
  ];
  const v = 한해(삼성);
  봄('합계 행이 있으면 합계만 쓴다(부문과 겹쳐 더하지 않는다)', v.employees, 128881);
  봄('남 + 여 = 합계', v.male + v.female, v.employees);
  봄('정규·기간제도 합계 행에서만', [v.regular, v.fixedTerm], [128271, 610]);
  봄('접수번호와 결산일을 남긴다', [v.rceptNo, v.periodEnd], ['20260310002820', '2025-12-31']);
  봄('합계 행이 없으면 부문을 전부 더한다', 한해(삼성.slice(0, 4)).employees, 128881);
  봄('⛔ 빈 응답은 0 이 아니라 null', 한해([]).employees, null);
  봄('⛔ 「-」 만 온 줄도 null', 한해([줄('남', '', '-', '-', '-'), 줄('여', '', '-', '-', '-')]).employees, null);
  봄('자본집약도 = 시가총액 ÷ 인원', 자본집약도(1000, 4), 250);
  봄('⛔ 인원이 없으면 비율도 없다', 자본집약도(1000, null), null);
  봄('⛔ 시가총액이 없으면 비율도 없다', 자본집약도(null, 4), null);
  const 회사표 = new Map([['000001', { corp: 'A', 영문: 'A CO' }], ['000003', { corp: 'C', 영문: 'C CO' }]]);
  const 고름 = 상위고르기([{ 코드: '000003', 시가총액: 5 }, { 코드: '000002', 시가총액: 9 }, { 코드: '000001', 시가총액: 7 }, { 코드: '000004', 시가총액: 0 }], 회사표, 2);
  봄('시가총액 큰 순서로 고른다', 고름.뽑힘.map((x) => x.ticker), ['000001', '000003']);
  봄('신고 법인이 없는 주식 줄은 건너뛰고 적는다', 고름.건너뜀.map((x) => x.ticker), ['000002']);
  const 표 = new Map([['A|2024', { status: '000', pulledOn: '2026-12-20', list: 삼성 }], ['A|2023', { status: '013', pulledOn: '2026-12-20', list: [] }]]);
  const 지음 = 짓기([{ ticker: '000001', corp: 'A', nameEn: 'A CO', market: 'KOSPI', marketCapKrw: 128881000 }], [], ['2023', '2024'], 표, '2026-12-17', new Map([['000001', 'a']]));
  봄('못 받은 해는 null + 까닭', [지음.rows[0].years[0].employees, !!지음.rows[0].years[0].reason], [null, true]);
  봄('최신 해 인원으로 나눈다', 지음.rows[0].marketCapPerEmployeeKrw, 1000);
  봄('잰 칸·못 잰 칸을 센다', [지음._meta.cellsMeasured, 지음._meta.cellsNotMeasured], [1, 1]);
  봄('검산이 성한 자료를 통과시킨다', 검산(지음), []);
  const 깨짐 = JSON.parse(JSON.stringify(지음)); 깨짐.rows[0].years[0].employees = 0; 깨짐.rows[0].marketCapPerEmployeeKrw = 7;
  봄('⛔ 검산이 0 채움과 틀린 비율을 잡는다', [검산(깨짐).some((h) => h.includes('인원 0')), 검산(깨짐).some((h) => h.includes('재계산'))], [true, true]);
  const 틀림 = 잰다.filter((x) => !x).length;
  console.log(틀림 ? `\n❌ ${틀림}개 어긋났다` : `\n✅ ${잰다.length}개 다 맞다`);
  process.exit(틀림 ? 1 : 0);
}

async function main() {
  const 인자 = (이름, 기본) => { const i = process.argv.indexOf(이름); return i > -1 ? process.argv[i + 1] : 기본; };
  if (process.argv.includes('--자가시험')) return 자가시험();
  if (process.argv.includes('--검산')) {
    const 흠 = 검산(JSON.parse(readFileSync(산출길, 'utf8')));
    for (const h of 흠) console.log(`❌ ${h}`);
    console.log(흠.length ? `\n❌ ${흠.length}건` : '✅ 검산 — 어긋난 것이 없다');
    process.exit(흠.length ? 1 : 0);
  }
  const N = Number(인자('--top', '30'));
  const 부터 = Number(인자('--from', '2015')); const 까지 = Number(인자('--to', '2025'));
  const 해들 = []; for (let y = 부터; y <= 까지; y++) 해들.push(String(y));

  if (!existsSync(XML)) { console.error(`✕ ${XML} 이 없다.`); process.exit(1); }
  const 시세파일 = readdirSync(시세방).filter((f) => /^\d{8}\.ndjson$/.test(f)).sort().pop();
  if (!시세파일) { console.error('✕ 시세 파일이 없다.'); process.exit(1); }
  const 시세줄들 = readFileSync(path.join(시세방, 시세파일), 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
  const 회사표 = new Map(상장사목록(readFileSync(XML, 'utf8')).map((c) => [c.종목, c]));
  const { 뽑힘, 건너뜀 } = 상위고르기(시세줄들, 회사표, N);
  console.log(`시세 ${시세파일.slice(0, 8)} · 상위 ${뽑힘.length}개사 · 건너뛴 주식 줄 ${건너뜀.length} · ${해들[0]}~${해들[해들.length - 1]}`);

  const 표 = process.argv.includes('--build-only') ? 받은것읽기() : await 받기(뽑힘, 해들, process.argv.includes('--refetch-missing'));

  /* 회사 페이지 주소 — /company/[slug] 가 쓰는 것과 같은 표로 만든다 */
  const 머리 = new Map();
  for (const r of JSON.parse(readFileSync(재무길, 'utf8')).rows) if (!머리.has(r.code)) 머리.set(r.code, r);
  const 주소표 = 주소표만들기([...머리.values()]);

  const 자료 = 짓기(뽑힘, 건너뜀, 해들, 표, 날줄(시세파일.slice(0, 8)), 주소표);
  const 흠 = 검산(자료);
  for (const h of 흠) console.log(`❌ ${h}`);
  if (흠.length) { console.error(`✕ 검산에서 ${흠.length}건이 걸렸다. 자료 파일을 쓰지 않는다.`); process.exit(1); }

  /* 눈으로 볼 것 — 한 해 사이에 두 배·절반이 된 칸. 틀렸다는 뜻이 아니라 «열어 볼 자리»다 */
  for (const c of 자료.rows) {
    const 잰 = c.years.filter((y) => y.employees != null);
    for (let i = 1; i < 잰.length; i++) {
      const 비 = 잰[i].employees / 잰[i - 1].employees;
      if (비 >= 1.8 || 비 <= 0.55) console.log(`  ⚠ 열어 볼 자리 — ${c.ticker} ${c.nameEn}: ${잰[i - 1].year} ${잰[i - 1].employees} → ${잰[i].year} ${잰[i].employees}`);
    }
  }
  writeFileSync(산출길, JSON.stringify(자료, null, 1) + '\n');
  console.log(`✅ ${path.relative(뿌리, 산출길)} — ${자료._meta.companies}개사 · 잰 칸 ${자료._meta.cellsMeasured} · 못 잰 칸 ${자료._meta.cellsNotMeasured}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
