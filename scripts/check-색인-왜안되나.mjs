#!/usr/bin/env node
/**
 * check-색인-왜안되나.mjs — 구글에게 «직접» 묻는다. 왜 우리 페이지가 색인이 안 되는가.
 *
 * 🔴 사장님 (2026-09-27, 원문)
 *   「**근데 왜 구글 검색에서 문제가 끊이질 않나? 지금 3개월이 됐다.
 *     제일 중요한 방문자수와 밀접한 업무는 정치하게 처리해**」
 *
 * ── ⛔ 짐작으로 답하지 않는다 ─────────────────────────────────
 *   「사이트맵을 냈다」·「IndexNow 를 쳤다」는 우리가 «한 일»이지 구글이 «한 일»이 아니다.
 *   구글에게 페이지마다 물어야 까닭이 갈린다. Search Console URL 검사 API 가 그 창구다.
 *
 * ── 무엇을 가르나 (구글이 돌려주는 말 그대로) ────────────────
 *   verdict          PASS / NEUTRAL / FAIL
 *   coverageState    「색인이 생성됨」 / 「검색된 페이지 - 현재 색인이 생성되지 않음」 …
 *   robotsTxtState   ALLOWED / DISALLOWED          ← 우리가 막고 있나
 *   indexingState    INDEXING_ALLOWED / BLOCKED_BY_META_TAG …  ← noindex 를 걸었나
 *   pageFetchState   SUCCESSFUL / SOFT_404 / …     ← 가져가다 실패했나
 *   lastCrawlTime    없으면 «한 번도 안 왔다»      ← 발견조차 안 된 것
 *   googleCanonical  우리가 말한 것과 다르면 «묶여서» 색인에서 빠진다
 *
 * ⭐ 이 다섯이 갈리면 처방도 갈린다 —
 *   한 번도 안 왔다        → 발견 문제. 사이트맵·안쪽 링크
 *   왔는데 색인 안 했다     → 품질·중복 문제. 내용과 canonical
 *   robots/noindex 막힘    → 우리 잘못. 그 자리에서 고친다
 *   canonical 이 다르다     → 구글이 다른 페이지와 묶었다. 묶인 상대를 봐야 한다
 *
 * 쓰는 법
 *   node scripts/check-색인-왜안되나.mjs --자가시험
 *   node scripts/check-색인-왜안되나.mjs                 (네 사이트 대표 지면)
 *   node scripts/check-색인-왜안되나.mjs --사이트 klifemap
 */
import fs from 'node:fs';
import path from 'node:path';
import { createSign } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const 낼곳 = path.join(뿌리, 'src/data/index-diagnosis.json');
/* ⛔ 이것만은 «덮어쓰지 않는다» — 날마다 한 줄씩 쌓여야 흐름이 보인다 */
const 추적길 = path.join(뿌리, 'docs/색인추적.tsv');
const 쉼 = (ms) => new Promise((r) => setTimeout(r, ms));

/** 사이트마다 «대표 지면» — 첫 화면과 파는 것 위주로 고른다 */
export const 볼것 = {
  klifemap: {
    siteUrl: 'sc-domain:klifemap.ai',
    주소: [
      'https://klifemap.ai/',
      'https://klifemap.ai/saju.html',
      'https://klifemap.ai/mingli-gunghap.html',
      'https://klifemap.ai/mingli-taekil.html',
      'https://klifemap.ai/astro.html',
      'https://klifemap.ai/tarot.html',
      'https://klifemap.ai/horoscope.html',
      'https://klifemap.ai/contents.html',
      'https://klifemap.ai/mansecalendar.html',
      'https://klifemap.ai/ilzin.html',
      'https://klifemap.ai/daily.html',
    ],
  },
  seoulmarkets: {
    siteUrl: 'sc-domain:seoulmarkets.com',
    /* 🔴🔴 [2026-10-13 04:4x · 5번] **데이터 지면을 한 장도 안 묻고 있었다.**
       ─────────────────────────────────────────────────────────────────
       표본이 첫 화면·equities·about 셋뿐이었다. 셋 다 색인됐으니 ✅ 가 떴다.
       그런데 그 셋은 «우리가 공들인 자리»가 아니다.
       ⭐ 유입 재는 자가 적어 두었다 — 「AI 유입은 데이터 지면이 기사의 **6.6배**다」.
         그러면 색인을 먼저 물어야 하는 것도 데이터 지면이다.
       ⛔ 표본이 좁으면 ✅ 가 «성하다»가 아니라 «안 봤다»가 된다.
         klifemap 은 열한 장을 물어 열 장이 빨간불이었다. 여기는 셋만 물어 ✅ 였다.
       ⇒ 요즘 낸 데이터 지면을 넣는다. **새 지면을 내면 여기에 더한다.** */
    주소: [
      'https://seoulmarkets.com/', 'https://seoulmarkets.com/equities', 'https://seoulmarkets.com/about',
      'https://seoulmarkets.com/data',
      'https://seoulmarkets.com/data/account-name-variants',
      'https://seoulmarkets.com/data/smb-outlook-gap',
      'https://seoulmarkets.com/data/workday-denominator',
      'https://seoulmarkets.com/data/ceo-tenure',
      'https://seoulmarkets.com/data/gold-bar-premium',
      'https://seoulmarkets.com/data/profit-streaks',
    ],
  },
  kcw: {
    siteUrl: 'sc-domain:kculturewire.com',
    /* 🔴🔴 [2026-10-13 05:0x · 5번] **표본이 「첫 화면 + about」 둘뿐이었다.**
       ⛔ 그 둘은 «늘» 색인되는 자리다. 둘만 물으면 ✅ 가 뜨고 아무것도 안 알려 준다.
         서울마켓도 같은 꼴이었고, 데이터 지면을 넣자마자 다섯이 빨간불로 나왔다.
       ⭐ 묻는 자리는 «우리가 공들인 자리»여야 한다. 첫 화면은 어차피 색인된다.
       ⚠ 글 한 편이 아니라 «갈래 지면»을 고른다 — 글은 지워지면 표본이 깨진다. */
    주소: [
      'https://www.kculturewire.com/', 'https://www.kculturewire.com/about',
      'https://www.kculturewire.com/articles',
      'https://www.kculturewire.com/actors',
      'https://www.kculturewire.com/born-on',
      'https://www.kculturewire.com/catalogue-reach',
    ],
  },
  '100y': {
    siteUrl: 'sc-domain:100yearmap.com',
    /* 🔴🔴 [2026-10-13 05:0x · 5번] **표본이 「첫 화면 + about」 둘뿐이었다.**
       ⛔ 그 둘은 «늘» 색인되는 자리다. 둘만 물으면 ✅ 가 뜨고 아무것도 안 알려 준다.
         서울마켓도 같은 꼴이었고, 데이터 지면을 넣자마자 다섯이 빨간불로 나왔다.
       ⭐ 묻는 자리는 «우리가 공들인 자리»여야 한다. 첫 화면은 어차피 색인된다.
       ⚠ 글 한 편이 아니라 «갈래 지면»을 고른다 — 글은 지워지면 표본이 깨진다. */
    주소: [
      'https://100yearmap.com/', 'https://100yearmap.com/about',
      'https://100yearmap.com/age',
      'https://100yearmap.com/after',
      'https://100yearmap.com/college-major',
      'https://100yearmap.com/data',
    ],
  },
};

/** 구글이 돌려준 것을 «한 줄 진단»으로 옮긴다. ⛔ 모르는 것을 좋게 읽지 않는다 */
export function 진단(i) {
  if (!i) return { 빛: '⬜', 말: '못 물었다', 갈래: '못물음' };
  const cov = String(i.coverageState || '');
  if (i.robotsTxtState === 'DISALLOWED') return { 빛: '🔴', 말: 'robots.txt 가 막고 있다', 갈래: '우리가막음' };
  if (i.indexingState && /BLOCKED/.test(i.indexingState)) return { 빛: '🔴', 말: `색인 금지 — ${i.indexingState}`, 갈래: '우리가막음' };
  if (!i.lastCrawlTime) return { 빛: '🔴', 말: '구글이 한 번도 안 왔다', 갈래: '발견안됨' };
  if (i.pageFetchState && i.pageFetchState !== 'SUCCESSFUL') return { 빛: '🔴', 말: `가져가다 실패 — ${i.pageFetchState}`, 갈래: '가져가기실패' };
  if (/Submitted and indexed|색인이 생성됨|Indexed/.test(cov)) return { 빛: '✅', 말: '색인됐다', 갈래: '색인됨' };
  /* 🔴 [2026-10-05 · 5번] 「알지만 아직 안 왔다」를 되살린다.
     Discovered 는 구글이 주소는 알지만 «아직 가져가지 않은» 상태다.
     Crawled-not-indexed(보고도 안 넣었다)와 처방이 완전히 다르다 —
     저쪽은 «그 지면만의 값»을 늘려야 하고, 이쪽은 링크를 더 걸고 기다리는 자리다.
     ⛔ 둘을 한 칸에 담으면 「내용이 얇다」는 틀린 처방이 나온다.
     추적 대장에는 10-04 까지 이 칸이 쌓여 있는데 코드에서만 빠져 있어
     **추적이 하루 넘게 한 줄도 안 쌓이고 있었다.** */
  if (/Discovered/i.test(cov)) return { 빛: '🟡', 말: '주소는 알지만 아직 안 왔다', 갈래: '알지만안옴' };
  if (i.googleCanonical && i.userCanonical && i.googleCanonical !== i.userCanonical) {
    return { 빛: '🔴', 말: '구글이 다른 페이지와 묶었다', 갈래: 'canonical어긋남' };
  }
  return { 빛: '🔴', 말: cov || '색인 안 됐다', 갈래: '왔는데색인안함' };
}

/** 갈래마다 «무엇을 해야 하나» — 진단에서 곧바로 처방이 나오게 */
export const 처방 = {
  우리가막음: 'robots.txt·noindex 를 그 자리에서 푼다. 우리 잘못이다',
  발견안됨: '사이트맵에 들었나 · 안쪽에서 링크가 가나 · 사이트맵을 다시 냈나',
  가져가기실패: '서버가 그때 느렸거나 막았다. 응답 시간과 상태를 본다',
  canonical어긋남: '구글이 묶은 상대를 보고, 내용이 겹치면 갈라 쓴다',
  왔는데색인안함: '구글이 보고도 안 넣었다 — 내용이 얇거나 겹친다. 그 페이지만의 값을 늘린다',
  /* 🔴 [2026-10-05] 위와 처방이 «다르다». 여기는 아직 «안 온» 것이라 고칠 것이 없다 */
  알지만안옴: '구글이 주소는 알지만 아직 안 왔다 — 내용 탓이 아니다. 홈·목록에서 링크를 더 걸고 기다린다',
  색인됨: '',
  못물음: '',
};

function 토큰만들기() {
  try {
    for (const 줄 of fs.readFileSync(path.join(뿌리, '.env'), 'utf8').split(/\r?\n/)) {
      const m = 줄.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/);
      if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
    }
  } catch (e) { /* .env 가 없어도 환경변수로 올 수 있다 */ }
  const 열쇠길 = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!열쇠길 || !fs.existsSync(열쇠길)) throw new Error('GOOGLE_APPLICATION_CREDENTIALS 가 없다');
  const 키 = JSON.parse(fs.readFileSync(열쇠길, 'utf8'));
  const s0 = Math.floor(Date.now() / 1000);
  const h = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const b = Buffer.from(JSON.stringify({
    iss: 키.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: 'https://oauth2.googleapis.com/token', iat: s0, exp: s0 + 3600,
  })).toString('base64url');
  const sig = createSign('RSA-SHA256').update(`${h}.${b}`).sign(키.private_key, 'base64url');
  return fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${h}.${b}.${sig}` }),
  }).then((r) => r.json()).then((j) => j.access_token);
}

/* ─────────────────────────────── 자가시험 ─────────────────────────────── */
export function 자가시험() {
  const 결과 = [];
  const 본다 = (이름, 됐나, 덧말 = '') => 결과.push({ 이름, 됐나: !!됐나, 덧말 });

  본다('네 사이트를 다 본다', Object.keys(볼것).length === 4);
  /* ⚠ [2026-10-04] 「여덟이다」로 수를 박아 뒀더니 지면이 열하나로 늘자 빨간불이 났다.
     지면이 느는 것은 좋은 일이다 — 수를 박지 말고 «있나»와 «겹치지 않나»를 본다. */
  본다('klifemap 대표 지면이 넉넉히 있다', 볼것.klifemap.주소.length >= 8);
  본다('⛔ 대표 지면에 겹치는 주소가 없다',
    new Set(볼것.klifemap.주소).size === 볼것.klifemap.주소.length);
  본다('⛔ 대표 지면에 첫 화면이 들어 있다', 볼것.klifemap.주소.some((u) => /klifemap\.ai\/?$/.test(u)));

  본다('진단 — robots 가 막으면 우리 잘못', 진단({ robotsTxtState: 'DISALLOWED' }).갈래 === '우리가막음');
  본다('진단 — noindex 도 우리 잘못',
    진단({ robotsTxtState: 'ALLOWED', indexingState: 'BLOCKED_BY_META_TAG' }).갈래 === '우리가막음');
  본다('진단 — 크롤 기록이 없으면 «안 왔다»',
    진단({ robotsTxtState: 'ALLOWED', indexingState: 'INDEXING_ALLOWED' }).갈래 === '발견안됨');
  본다('진단 — 색인됐으면 초록',
    진단({ robotsTxtState: 'ALLOWED', indexingState: 'INDEXING_ALLOWED', lastCrawlTime: 'x', pageFetchState: 'SUCCESSFUL', coverageState: 'Submitted and indexed' }).빛 === '✅');
  본다('진단 — canonical 이 어긋나면 그렇게 적는다',
    진단({ robotsTxtState: 'ALLOWED', indexingState: 'INDEXING_ALLOWED', lastCrawlTime: 'x', pageFetchState: 'SUCCESSFUL', coverageState: 'Duplicate', userCanonical: 'a', googleCanonical: 'b' }).갈래 === 'canonical어긋남');
  본다('진단 — 왔는데 안 넣었으면 그렇게 적는다',
    진단({ robotsTxtState: 'ALLOWED', indexingState: 'INDEXING_ALLOWED', lastCrawlTime: 'x', pageFetchState: 'SUCCESSFUL', coverageState: 'Crawled - currently not indexed' }).갈래 === '왔는데색인안함');
  본다('진단 — 못 물으면 «못 물었다»', 진단(null).갈래 === '못물음');
  본다('⛔ 못 물은 것을 초록으로 읽지 않는다', 진단(null).빛 !== '✅');

  /* 🔴 [2026-10-04] 글 표본이 klifemap 꼴(/content/)에만 맞아 세 사이트를 0 장 재고 있었다 */
  본다('🔴 글 주소를 사이트 꼴에 매이지 않고 알아본다',
    글주소인가('https://a.com/person/iu', 'https://a.com')
    && 글주소인가('https://a.com/school/seoul-high', 'https://a.com')
    && 글주소인가('https://a.com/content/x', 'https://a.com'));
  본다('⛔ 첫 화면은 글로 안 센다 — 따로 잰다', !글주소인가('https://a.com/', 'https://a.com'));
  본다('⛔ 자료 파일·사이트맵을 글로 안 센다',
    !글주소인가('https://a.com/sitemap-pages.xml', 'https://a.com')
    && !글주소인가('https://a.com/data.json', 'https://a.com')
    && !글주소인가('https://a.com/og.png', 'https://a.com'));
  본다('⛔ 남의 집 주소를 안 센다', !글주소인가('https://b.com/x', 'https://a.com'));
  본다('⛔ 빈 것·null 에도 안 터진다', !글주소인가('') && !글주소인가(null));
  본다('고르게 뽑는다 — 앞쪽만 쏠리지 않게',
    고르게뽑기(['1', '2', '3', '4', '5', '6'], 3).join(',') === '1,3,5');
  본다('⛔ 모자라면 있는 만큼만', 고르게뽑기(['1', '2'], 5).length === 2);
  본다('⛔ 겹치는 주소를 한 번만 센다', 고르게뽑기(['1', '1', '2'], 5).length === 2);
  본다('갈래마다 처방이 있다',
    ['우리가막음', '발견안됨', '가져가기실패', 'canonical어긋남', '왔는데색인안함'].every((k) => 처방[k]));
  /* 🔴 [2026-10-05] Discovered 와 Crawled-not-indexed 는 처방이 달라 갈라야 한다 */
  본다('🔴 진단 — Discovered 는 «알지만안옴»이다',
    진단({
      robotsTxtState: 'ALLOWED', indexingState: 'INDEXING_ALLOWED', lastCrawlTime: 'x',
      pageFetchState: 'SUCCESSFUL', coverageState: 'Discovered - currently not indexed',
    }).갈래 === '알지만안옴');
  본다('🔴 진단 — Crawled-not-indexed 는 «다른» 갈래다',
    진단({
      robotsTxtState: 'ALLOWED', indexingState: 'INDEXING_ALLOWED', lastCrawlTime: 'x',
      pageFetchState: 'SUCCESSFUL', coverageState: 'Crawled - currently not indexed',
    }).갈래 === '왔는데색인안함');
  본다('⛔ 추적칸이 아홉이다 — 대장 머리와 맞아야 쌓인다', 추적칸.length === 9);

  /* ── 날마다 쌓는 추적 ── */
  const 표본줄 = [
    { 갈래: '색인됨' }, { 갈래: '색인됨' }, { 갈래: '왔는데색인안함' }, { 갈래: '발견안됨' },
  ];
  const 한줄 = 추적줄만들기('2026-10-04', '04:35', 'kcw', 표본줄);
  본다('추적 — 칸 수가 머리와 맞는다', 한줄.split('\t').length === 추적칸.length);
  본다('추적 — 갈래를 제대로 센다', 한줄 === '2026-10-04\t04:35\tkcw\t4\t2\t1\t1\t0\t0');
  본다('추적 — 빈 사이트도 0 으로 적는다',
    추적줄만들기('2026-10-04', '04:35', 'x', []) === '2026-10-04\t04:35\tx\t0\t0\t0\t0\t0\t0');
  본다('⛔ 추적 — 갈래가 없으면 못물음으로 센다',
    추적줄만들기('d', 't', 'x', [{}, {}]).endsWith('\t2\t0\t0\t0\t2\t0'));
  /* 🔴 [2026-10-05] 「알지만안옴」이 제 칸에 들어가나 — 되살린 칸이라 직접 잰다 */
  본다('🔴 추적 — 알지만안옴이 맨 끝 칸에 센다',
    추적줄만들기('d', 't', 'x', [{ 갈래: '알지만안옴' }, { 갈래: '알지만안옴' }, { 갈래: '색인됨' }])
      === 'd\tt\tx\t3\t1\t0\t0\t0\t2');

  /* 쌓기 — 파일을 건드리지 않고 가짜 손으로 시험한다 */
  let 적힌것 = '', 있다 = false;
  const 가짜 = { 읽기: () => 적힌것, 쓰기: (_, s) => { 적힌것 += s; 있다 = true; }, 있나: () => 있다 };
  추적쌓기('x', ['a\tb'], 가짜);
  본다('추적 — 처음엔 머리를 쓴다', 적힌것.startsWith(추적칸.join('\t') + '\n'));
  추적쌓기('x', ['c\td'], 가짜);
  본다('⛔ 추적 — 두 번째엔 머리를 다시 안 쓴다',
    적힌것.split('\n').filter((l) => l === 추적칸.join('\t')).length === 1);
  본다('⛔ 추적 — 같은 날 두 번 재면 두 줄이 쌓인다(덮어쓰지 않는다)',
    적힌것.trim().split('\n').length === 3);
  let 막혔나 = false;
  try { 추적쌓기('x', ['e'], { ...가짜, 읽기: () => '옛칸\t다름\n' }); } catch { 막혔나 = true; }
  본다('🔴 추적 — 칸이 바뀌면 조용히 붙이지 않고 멈춘다', 막혔나);

  return 결과;
}

/**
 * 🔴🔴 [2026-10-01 · 5번] **이 자는 열한 장만 재고 있었다.**
 *
 * 사장님 지시로 케이라이프맵 색인을 파다가 잡았다 —
 * 사이트맵에는 주소가 **2,892개**이고 그중 **2,847개가 `/content/` 글**인데,
 * 위 `볼것` 에는 도구 지면 열한 장만 적혀 있었다.
 * ⇒ 검색 자산의 **98%를 한 번도 안 물어보고** 「색인 1장뿐」이라고 보고해 온 것이다.
 * ⛔ 「자를 먼저 의심한다」가 바로 이 자리다 — 수가 이상하면 자부터 본다.
 *
 * `--글표본 N` 을 주면 사이트맵에서 글 주소를 고르게 N개 뽑아 함께 묻는다.
 * ⚠ URL 검사 API 는 하루 한도가 있다. 전부 묻지 않고 «표본»으로 재는 까닭이다.
 */
/**
 * 🔴🔴 [2026-10-04 02:5x] **이 자가 klifemap 말고는 글을 한 장도 안 재고 있었다.**
 *
 *   까닭 둘 —
 *     ① 글을 `/content/…` 꼴로만 알아봤다. 그것은 klifemap 의 꼴이다.
 *        KCW 는 `/person`·`/title`·`/article`, 백년지도는 `/school`·`/major` 다.
 *        둘은 전부 걸러져 0 장이 됐다.
 *     ② SeoulMarkets 사이트맵은 **색인 꼴**(sitemapindex)이라 `<loc>` 이 하위 사이트맵
 *        주소 11개뿐이었다. 글 주소가 아예 안 들어 있었다.
 *
 *   ⇒ 그래서 세 사이트는 「도구 지면 2~3장」만 재고 ✅ 를 냈다.
 *     **못 재는 것을 ✅ 로 읽은 것**이다 — 위 주석이 경계한 바로 그 자리를 또 밟았다.
 *
 * ⛔ 꼴을 사이트마다 박지 않는다. 「지면 주소처럼 생긴 것」을 고르고
 *   «글이 아닌 것»(자료 파일·사이트맵·첫 화면)만 걸러 낸다.
 */
export const 글아닌꼴 = /\.(xml|json|txt|rss|png|jpe?g|webp|svg|ico|pdf)$|\/(sitemap|feed|rss)[^/]*$/i;

/* ─────────────────────────────────────────────────────────────────────────
 * 🔴🔴 [2026-10-04 04:1x] **한 번 잰 수로는 아무것도 모른다 — 날마다 쌓는다.**
 *
 *   사장님이 「검색 색인, seo, geo효과는 **언제** 나타나기 시작하니?」라고 물으셨다.
 *   밤새 가설 셋을 세우고 셋 다 수가 뒤집었다(docs/색인은-무엇이-가르나-2026-10-04.md) —
 *   겹침도 아니고, 들어오는 링크도 아니고, 문이 없던 것도 아니었다.
 *
 *   남은 설명은 **아직 구글이 안 온 것**이고, 그것은 «시간»으로만 보인다.
 *   ⇒ 그런데 이 자는 JSON 한 장을 덮어쓴다. **어제 수가 사라진다.**
 *     늘었는지 줄었는지 볼 수가 없으니 「언제 나타나나」에 영영 답을 못 한다.
 *
 * ⛔ 날짜별 줄을 «고치지» 않는다. 같은 날 두 번 재면 두 줄이 쌓이는 것이 맞다 —
 *   표본이 바뀌면 수도 바뀌므로, 덮어쓰면 어느 표본의 수인지 알 수 없게 된다.
 * ⚠ 이 수는 **표본**이다. 사이트 전체의 색인률이 아니다. 잰장수를 꼭 같이 적는다.
 */
/* ⚠ 대장(docs/색인추적.tsv) 머리와 «반드시» 같아야 한다 — 다르면 추적쌓기가 멈춘다 */
export const 추적칸 = ['잰날', '잰때', '사이트', '잰장수', '색인됨', '왔는데색인안함', '발견안됨', '못물음', '알지만안옴'];

export function 사이트갈래셈(줄들) {
  const 셈 = {};
  for (const r of 줄들 ?? []) 셈[r?.갈래 ?? '못물음'] = (셈[r?.갈래 ?? '못물음'] || 0) + 1;
  return 셈;
}

/** 사이트 한 곳을 추적 한 줄로. 못 잰 칸은 0 이 아니라 그대로 0 — 잰장수가 분모다. */
export function 추적줄만들기(잰날, 잰때, 이름, 줄들) {
  const 셈 = 사이트갈래셈(줄들);
  return [
    잰날, 잰때, 이름, String((줄들 ?? []).length),
    String(셈['색인됨'] || 0), String(셈['왔는데색인안함'] || 0),
    String(셈['발견안됨'] || 0), String(셈['못물음'] || 0), String(셈['알지만안옴'] || 0),
  ].join('\t');
}

export function 추적쌓기(길, 줄들, { 읽기 = fs.readFileSync, 쓰기 = fs.appendFileSync, 있나 = fs.existsSync } = {}) {
  let 머리 = '';
  if (!있나(길)) 머리 = 추적칸.join('\t') + '\n';
  else {
    /* 칸이 바뀌었는데 그냥 붙이면 조용히 어긋난다 — 그러면 멈추고 알린다 */
    const 첫줄 = String(읽기(길, 'utf8')).split('\n')[0].trim();
    if (첫줄 && 첫줄 !== 추적칸.join('\t')) throw new Error(`추적 TSV 칸이 다르다: ${첫줄}`);
  }
  쓰기(길, 머리 + 줄들.map((s) => s + '\n').join(''), 'utf8');
  return 줄들.length;
}

export function 글주소인가(u, 뿌리) {
  const s = String(u ?? '');
  if (!s || 글아닌꼴.test(s)) return false;
  let 길;
  try { 길 = new URL(s).pathname; } catch { return false; }
  if (길 === '/' || 길 === '') return false;            /* 첫 화면은 따로 잰다 */
  if (뿌리 && !s.startsWith(뿌리)) return false;
  return 길.split('/').filter(Boolean).length >= 1;
}

/** 앞쪽만 쏠리지 않게 고르게 뽑는다 */
export function 고르게뽑기(것들, 몇개) {
  const 들 = [...new Set(것들 || [])];
  if (들.length <= 몇개) return 들;
  const 걸음 = 들.length / 몇개;
  return Array.from({ length: 몇개 }, (_, i) => 들[Math.floor(i * 걸음)]);
}

export async function 글표본뽑기(사이트맵주소, 몇개, { 깊이 = 0 } = {}) {
  const 받기 = (u) => fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' } })
    .then((r) => r.text());
  const xml = await 받기(사이트맵주소);
  const 뿌리 = new URL(사이트맵주소).origin;

  /* 색인 사이트맵이면 하위 것을 따라간다 — 한 켜만(끝없이 돌지 않게) */
  if (/<sitemapindex/i.test(xml) && 깊이 < 1) {
    const 하위 = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
    const 모은것 = [];
    for (const u of 하위.slice(0, 6)) {          /* 하위가 많으면 앞에서 몇 개만 — 한도를 지킨다 */
      try { 모은것.push(...await 글표본뽑기(u, 몇개, { 깊이: 깊이 + 1 })); } catch { /* 한 장 막혀도 잇는다 */ }
    }
    return 고르게뽑기(모은것, 몇개);
  }

  const 글 = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)]
    .map((m) => m[1]).filter((u) => 글주소인가(u, 뿌리));
  return 고르게뽑기(글, 몇개);
}

/* ─────────────────────────────── 본 일 ─────────────────────────────── */
async function 잰다() {
  /* 위에서 import 하면 --자가시험 때 그 파일의 시험이 대신 돈다. 측정할 때만 부른다 */
  const { 멈췄나 } = await import('../src/lib/유닛자리표.mjs');
  const 고른것 = process.argv.includes('--사이트')
    ? { [process.argv[process.argv.indexOf('--사이트') + 1]]: 볼것[process.argv[process.argv.indexOf('--사이트') + 1]] }
    : Object.fromEntries(Object.entries(볼것).filter(([, 것]) => !(것?.주소?.[0] && 멈췄나(new URL(것.주소[0]).hostname))));   /* 접은 사이트는 재지 않는다 */

  /* 글 표본을 섞어 넣는다 — 도구 지면만 재던 눈을 넓힌다 */
  const 글표본자리 = process.argv.indexOf('--글표본');
  if (글표본자리 > 0) {
    const 몇개 = Number(process.argv[글표본자리 + 1]) || 10;
    for (const [이름, 것] of Object.entries(고른것)) {
      if (!것?.siteUrl || !것.주소?.length) continue;
      const 뿌리주소 = new URL(것.주소[0]).origin;
      try {
        const 글들 = await 글표본뽑기(`${뿌리주소}/sitemap.xml`, 몇개);
        if (글들.length) {
          것.주소 = [...것.주소, ...글들];
          console.log(`   ⭐ ${이름} — 사이트맵에서 «글» ${글들.length}개를 표본으로 더했다`);
        }
      } catch (e) { console.log(`   ⬜ ${이름} — 글 표본을 못 뽑았다: ${e.message}`); }
    }
  }

  const 토큰 = await 토큰만들기();
  const 낼것 = { 잰때: new Date().toLocaleString('ko-KR'), 사이트: {} };
  const 갈래셈 = {};

  /* 사이트끼리는 동시에, 한 사이트 안에서는 여섯 건씩 묻는다 (한도는 속성마다 따로다) */
  await Promise.all(Object.entries(고른것).map(async ([이름, { siteUrl, 주소 }]) => {
    if (!siteUrl) return;
    낼것.사이트[이름] = [];   /* 순서를 고정한다 */
    const 찍을것 = [`\n■ ${이름}  (${siteUrl})`];
    const 줄 = new Array(주소.length);
    const 글줄 = new Array(주소.length);
    let 다음 = 0;
    const 일꾼 = async () => { while (다음 < 주소.length) {
      const n = 다음++, u = 주소[n];
      let i = null, 오류 = null;
      try {
        const r = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + 토큰, 'Content-Type': 'application/json' },
          body: JSON.stringify({ inspectionUrl: u, siteUrl }),
        });
        const j = await r.json();
        if (!r.ok) 오류 = `${r.status} ${String(j.error?.message || '').slice(0, 90)}`;
        else i = j.inspectionResult?.indexStatusResult ?? null;
      } catch (e) { 오류 = e.message; }

      const d = 진단(i);
      갈래셈[d.갈래] = (갈래셈[d.갈래] || 0) + 1;
      줄[n] = { 주소: u, ...d, 마지막크롤: i?.lastCrawlTime || null, 덮개: i?.coverageState || null, 오류 };
      글줄[n] = (`   ${d.빛} ${u.replace(/^https?:\/\//, '').padEnd(38)} ${d.말}${오류 ? ` (${오류})` : ''}`);
      await 쉼(1100);
    } };
    await Promise.all(Array.from({ length: 6 }, 일꾼));
    찍을것.push(...글줄);
    낼것.사이트[이름] = 줄;
    console.log(찍을것.join('\n'));
  }));

  /* 🔴 날마다 쌓는다 — 한 번 잰 수로는 「언제 나타나나」에 답할 수 없다 */
  try {
    const d = new Date();                                     /* 이 PC 가 KST 다 — 더하지 않는다 */
    const 잰날 = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const 잰때 = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const 쌓을것 = Object.entries(낼것.사이트).map(([이름, 줄]) => 추적줄만들기(잰날, 잰때, 이름, 줄));
    추적쌓기(추적길, 쌓을것);
    console.log(`\n📈 추적에 ${쌓을것.length}줄 쌓았다 — ${path.relative(뿌리, 추적길)}`);
  } catch (e) { console.log(`\n⬜ 추적을 못 쌓았다: ${e.message}`); }

  console.log('\n■ 갈래별 — 여기서 처방이 갈린다');
  for (const [k, v] of Object.entries(갈래셈).sort((a, b) => b[1] - a[1])) {
    console.log(`   ${String(v).padStart(3)}장  ${k}${처방[k] ? `  → ${처방[k]}` : ''}`);
  }
  낼것.갈래셈 = 갈래셈;
  fs.writeFileSync(낼곳, JSON.stringify(낼것, null, 2), 'utf8');
  console.log(`\n✅ 냈다 — ${path.relative(뿌리, 낼곳)}`);
  return Object.entries(갈래셈).filter(([k]) => k !== '색인됨' && k !== '못물음').reduce((a, [, v]) => a + v, 0);
}

const 이파일이진입점 =
  process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (이파일이진입점) {
  if (process.argv.includes('--자가시험')) {
    const 결과 = 자가시험();
    let 빨강 = 0;
    console.log('■ 색인 진단 자 — 자가시험');
    for (const r of 결과) {
      if (!r.됐나) 빨강++;
      console.log(`  ${r.됐나 ? '✅' : '🔴'} ${r.이름}${r.덧말 ? `  (${r.덧말})` : ''}`);
    }
    console.log(빨강 ? `🔴 빨강 ${빨강}개` : `✅ ${결과.length}가지 다 통과`);
    process.exit(빨강 ? 1 : 0);
  }
  await 잰다();
}
