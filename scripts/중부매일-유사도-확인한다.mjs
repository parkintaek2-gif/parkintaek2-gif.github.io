#!/usr/bin/env node
/**
 * 중부매일-유사도-확인한다.mjs — 기사마다 «먼저 나간 다른 매체 기사»(선행 보도)를 찾아 문장 간 유사도를 잰다. 읽기만 한다.
 *
 * 사장님 2026-12-09 「내일부터 1~12월치 기사 중 유사도 80% 이상 여부 다 확인하자」 「21일까지」 「지금 당장 시작해도 됨」
 *   「유사도가 80% 미만인 기사는 수정하지 마」 · 데스킹_v.8 지침: 「기사별 기준: 유사도 80% 미만 = 자체기사」
 * 네이버 규정: 선행 보도와 문장 간 유사도 90% 이상인 문장의 비중이 전체 문장의 60% 이상이면 「유사도 높은 기사」.
 *
 * 하는 일(기사 한 건)
 *   1. 독자용 지면(www.jbnews.com)에서 제목·게재 시각·본문을 읽는다.
 *   2. 네이버 뉴스 검색으로 게재일 앞 3일~게재일의 같은 내용 기사를 찾는다(다른 매체, 많아야 4건).
 *   3. 찾은 기사의 본문을 읽어 우리 기사와 문장 단위로 견준다(글자 2개 조각 겹침, 다이스 계수).
 *   4. 가장 비슷한 기사 기준으로 적는다: 기사 유사도(우리 문장별 최고 유사도의 평균), 80%·90% 이상 문장 비중, 상대 매체·시각.
 * ⛔ CMS에 접속하지 않는다. 아무것도 고치지 않는다. 요청 사이 쉰다(우리 지면 2초, 네이버 3초).
 *
 *   node scripts/중부매일-유사도-확인한다.mjs --월 01 [--많아야 20]     그 월의 5개 영역 기사(보도자료로 갈 것 제외)
 *   node scripts/중부매일-유사도-확인한다.mjs 1499222 1498811           번호를 준 것만
 * 결과: docs/자국/중부매일-유사도-2026/<월>.json (번호별 한 줄, 이미 잰 것은 건너뛴다)
 */
import fs from 'node:fs';
import { 재기, 문장들, 문장유사도 } from './중부매일-전면데스킹-네이버유사도-잰다.mjs';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 인자 = process.argv.slice(2);
const 값 = (이름) => { const i = 인자.indexOf(이름); return i >= 0 ? 인자[i + 1] : null; };
const 월 = 값('--월'); const 보도자료모드 = 인자.includes('--보도자료'); const 많아야 = Number(값('--많아야') || 0);
const 방 = 'docs/자국/중부매일-유사도-2026/';
fs.mkdirSync(방, { recursive: true });

let 크롬받음 = 0;
const 크롬으로받는다 = async (주소) => {
  try {
    process.env.CDP_ROOT ||= 'http://[::1]:9222'; process.env.CLAUDE_SEAT ||= '5';   /* 로그인 크롬은 [::1] 에서만 듣는다(2026-12-02) */
    const { 새탭에서, 자리잡기, 재기 } = await import('./lib/cdp.mjs');
    let 글 = '';
    await 새탭에서(주소, async (c) => {
      await 자리잡기(c, { 최대: 30000 }); await new Promise((s) => setTimeout(s, 2500));
      글 = String(await 재기(c, 'document.documentElement.outerHTML', 20000) || '');
    });
    if (글.length < 2000 || /비정상적인 (접근|검색)/.test(글)) return { 탈: '막힘' };
    return { 글 };
  } catch (e) { return { 탈: String(e.message).slice(0, 40) }; }
};
const 받는다 = async (주소, 글자셋) => {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), 20000);
  try {
    const r = await fetch(주소, { headers: { 'user-agent': UA, 'accept-language': 'ko-KR,ko;q=0.9' }, signal: c.signal, redirect: 'follow' });
    /* 2026-12-12 사장님 「크롬을 각각 열어도 403?」 — 네이버 검색이 node 요청을 403 으로 막으면 업무용 크롬 새 탭으로 한 번 더 받는다 */
    if ((r.status === 403 || process.env.JB_NAVER_CHROME === '1') && /search\.naver\.com/.test(주소)) {
      const 크롬 = await 크롬으로받는다(주소);
      if (크롬.글) { 크롬받음 += 1; return 크롬; }
      return { 탈: 'HTTP ' + r.status + ' · 크롬 ' + 크롬.탈 };
    }
    if (!r.ok) return { 탈: 'HTTP ' + r.status };
    const 통 = Buffer.from(await r.arrayBuffer());
    let 글 = 통.toString('utf8');
    if (글자셋 !== 'utf8' && /charset=["']?euc-kr/i.test(글.slice(0, 3000))) 글 = new TextDecoder('euc-kr').decode(통);
    return { 글 };
  } catch (e) { return { 탈: String(e.message).slice(0, 60) }; } finally { clearTimeout(t); }
};
const 풀기 = (h) => String(h).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<figure[\s\S]*?<\/figure>|<figcaption[\s\S]*?<\/figcaption>|<em class="img_desc"[\s\S]*?<\/em>/g, ' ').replace(/<br\s*\/?>|<\/p>|<\/div>/g, '\n').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lsquo;/g, '‘').replace(/&rsquo;/g, '’').replace(/&ldquo;/g, '“').replace(/&rdquo;/g, '”').replace(/&middot;/g, '·').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&(nbsp|amp|middot|lsquo|rsquo|ldquo|rdquo|hellip|quot|apos|lt|gt|ndash|mdash|#39|#x27);/g, (m, k) => ({ nbsp: ' ', amp: '&', middot: '·', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', quot: '"', apos: "'", lt: '<', gt: '>', ndash: '–', mdash: '—', '#39': "'", '#x27': "'" })[k]).replace(/&[a-z]+;/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
const 메타 = (h, 이름) => { const m = h.match(new RegExp('<meta[^>]+property="' + 이름 + '"[^>]+content="([^"]*)"')); return m ? m[1] : ''; };

/** ndsoft 꼴 지면(중부매일 포함) — 제목·시각·본문 */
function ndsoft읽기(h) {
  const i = h.indexOf('id="article-view-content-div"'); if (i < 0) return null;
  let 몸 = h.slice(i); const j = 몸.search(/<!--\s*\/\/본문|class="article-copy|id="article-copy|<div class="view-editors|<section class="tag-group|<div class="writer/);
  몸 = 몸.slice(몸.indexOf('>') + 1, j > 0 ? j : 60000);
  /* 바이라인·분류 — 지면에 실제로 찍힌 것(사장님 2026-12-09 「공통 바이라인 … 같이 확인해」「따로 리스트를 만들어서 보고하고」) */
  const 바 = 메타(h, 'og:article:author') || 메타(h, 'dable:author');
  const 분 = 메타(h, 'article:section');
  return { 제목: 메타(h, 'og:title').replace(/\s*[-–|]\s*[^-–|]*$/, (m) => (m.length < 20 ? '' : m)), 시각: 메타(h, 'article:published_time'), 본문: 풀기(몸), 바이라인: 바.trim(), 분류: 분.trim() };
}
/** 네이버 뉴스 지면 */
function 네이버읽기(h) {
  const m = h.match(/id="(?:dic_area|newsct_article|articeBody|newsEndContents)"[^>]*>([\s\S]*?)<\/(?:article|div)>\s*(?:<!--|<div class="(?:byline|reporter|copyright))/) || h.match(/id="dic_area"[^>]*>([\s\S]{200,40000}?)<div class="byline/);
  const 몸 = m ? m[1] : ''; if (!몸) return null;
  const t = h.match(/data-date-time="([^"]+)"/);
  const 매체 = (h.match(/<meta[^>]+property="og:article:author"[^>]+content="([^"|]*)/) || h.match(/class="media_end_head_top_logo[^>]*>\s*<img[^>]+(?:alt|title)="([^"]+)"/) || [])[1] || '';
  return { 제목: 메타(h, 'og:title'), 시각: t ? t[1].replace(' ', 'T') + '+09:00' : '', 본문: 풀기(몸), 매체: 매체.trim() };
}
/**
 * 🔴 판정 기준 — 사장님 2026-12-11 원문
 *   「자체기사란 유사도 높은 기사가 아닌 기사를 말함. '유사도 높은 기사'란 '네이버'에 전송된 기사 중 해당 기사보다
 *    앞서 전송된 다른 기사와 문장 유사도 비교 기술을 사용하여 문장 단위로 비교한 결과, 문장 간 유사도가 구십(80)% 이상인
 *    문장의 비중이 기사 전체 문장의 육십(50)% 이상인 기사를 의미함. >>>>>>>>>>>>이걸 적용해」
 *   ⇒ 선행 보도와 견줘 80% 이상 문장 비중(비중80)이 50% 이상이면 「유사도 높은 기사」, 아니면 「자체기사」.
 *   ⛔ 평균 유사도 80% 로 판정하지 않는다(12-09~12-11 판정은 그 기준이었다).
 *   ⭐ 보도자료로 분류된 기사는 따로 — 85% 이상 문장 비중(비중85)이 50% 이상이면 고쳐서 50% 미만으로 맞춘다
 *     (사장님 같은 날 「보도자료는 유사도 85%이하로 하는 건 유효함」「문장간 유사도 85 이상인 문장의 비중이 전체 문장의 50%이상」「보도자료의 경우야」).
 *  🔴 2026-12-16 사장님 「85% 이상 문장이 55% 이상으로 바꾸자」 — 자체기사·보도자료 모두 비중85 >= 55 이면 유사도 높은 기사.
 *     (네이버 공식 페이지: 임베딩 코사인 0.9 · 60% 초과 · 4문장 미만 제외 — docs/자료/네이버-자체생산기사-판단기준-공식페이지-20261216.txt)
 */
export function 판정한다(선행, 으뜸) {
  if (!선행) return 으뜸 ? '선행 보도 없음(비슷한 기사는 우리보다 늦다)' : '선행 보도 없음';
  return 선행.비중85 >= 55 ? '유사도 높은 기사' : '자체기사';
}
const 날짜글 = (d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');

/* 기자 개인 이름이 든 바이라인인가 — 「홍길동 기자」「홍길동 수습기자」「홍길동·김철수 기자」「홍길동 환경생태전문기자」「홍길동」 */
const 사람인가 = (n) => /^[가-힣]{2,4}( ?(수습|인턴|객원|시민))? ?기자$/.test(n) || /^[가-힣]{2,4}([·,] ?[가-힣]{2,4})+( ?수습)? ?기자$/.test(n) || /^[가-힣]{2,4} [가-힣]+전문기자$/.test(n) || /^[가-힣]{2,4} 기자[·,] ?[가-힣]{2,4} 기자$/.test(n) || /^[가-힣]{2,4}$/.test(n);
/* 평가 분류 — 사장님 2026-12-09 「카테고리 매핑 엑셀 파일에서 네이버의 정치 경제 사회 문화 스포츠에 들어가는 중부매일 카테고리로 판단해야 함」 */
const 평가기준 = JSON.parse(fs.readFileSync('docs/자국/중부매일-평가분류-기준-20261206.json', 'utf8'));
const 평가영역 = (분류이름) => { const g = 평가기준.이름[String(분류이름 || '').trim()]; return g ? (g.평가영역 || '') : ''; };
async function 한건(번호) {
  const a = await 받는다('https://www.jbnews.com/news/articleView.html?idxno=' + 번호);
  if (a.탈) return { 번호, 탈: '우리 지면 ' + a.탈 };
  const 우리 = ndsoft읽기(a.글);
  if (!우리 || !우리.본문) return { 번호, 탈: '우리 지면에서 본문을 못 읽었다' };
  const 우리문장 = 문장들(우리.본문);
  if (우리문장.length < 2) return { 번호, 제목: 우리.제목, 시각: 우리.시각, 문장수: 우리문장.length, 판정: '문장이 적어 재지 않음', 선행보도수: 0 };
  const 낸때 = new Date(우리.시각 || Date.now());
  const 앞 = new Date(낸때.getTime() - 3 * 86400000);
  const 검색말 = 우리.제목.replace(/\[[^\]]*\]|［[^］]*］/g, ' ').replace(/[“”"‘’'…·,()]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 7).join(' ');
  await 쉰다(3000);
  const s = await 받는다('https://search.naver.com/search.naver?where=news&query=' + encodeURIComponent(검색말) + '&sort=0&nso=' + encodeURIComponent('so:r,p:from' + 날짜글(앞) + 'to' + 날짜글(낸때)));
  if (s.탈) return { 번호, 제목: 우리.제목, 시각: 우리.시각, 탈: '네이버 검색 ' + s.탈 };
  if (/captcha|비정상적인 검색|자동입력 방지/.test(s.글.slice(0, 20000))) return { 번호, 제목: 우리.제목, 탈: '네이버 검색이 막혔다' };
  const 링크찾기 = (글) => [
    [...new Set(글.match(/https:\/\/n\.news\.naver\.com\/mnews\/article\/\d+\/\d+/g) || [])],
    [...new Set((글.match(/href="(https?:\/\/[^"]*articleView\.html\?idxno=\d+)"/g) || []).map((x) => x.slice(6, -1)))].filter((u) => !/jbnews\.com/.test(u)),
  ];
  let [네이버링크, 밖링크] = 링크찾기(s.글);
  /* 제목 일곱 낱말로 아무것도 안 나오면 앞의 네 낱말로 한 번 더 찾는다 — 「선행 보도 없음」을 잘못 적지 않으려는 것 */
  let 다시찾음 = false;
  if (!네이버링크.length && !밖링크.length && 검색말.split(' ').length > 4) {
    await 쉰다(3000);
    const s2 = await 받는다('https://search.naver.com/search.naver?where=news&query=' + encodeURIComponent(검색말.split(' ').slice(0, 4).join(' ')) + '&sort=0&nso=' + encodeURIComponent('so:r,p:from' + 날짜글(앞) + 'to' + 날짜글(낸때)));
    if (!s2.탈) { [네이버링크, 밖링크] = 링크찾기(s2.글); 다시찾음 = true; }
  }
  const 후보 = [...네이버링크.slice(0, 3), ...밖링크.slice(0, 3)].slice(0, 4);
  let 으뜸 = null; let 읽은 = 0; let 중부 = 0; const 먼저들 = [];   /* 2026-12-12 사장님 「비교 대상 기사=모든 선행기사?」 — 읽은 선행 기사를 모두 남긴다 */
  for (const u of 후보) {
    await 쉰다(1500);
    const b = await 받는다(u); if (b.탈) continue;
    const 남 = /n\.news\.naver\.com/.test(u) ? 네이버읽기(b.글) : ndsoft읽기(b.글);
    if (!남 || !남.본문 || 문장들(남.본문).length < 2) continue;
    if (/중부매일/.test(남.매체 || '') || /중부매일/.test((b.글.match(/<meta[^>]+property="og:site_name"[^>]+content="([^"]*)"/) || [])[1] || '')) { 중부 += 1; continue; }
    읽은 += 1;
    const 남때 = 남.시각 ? new Date(남.시각) : null;
    const 먼저 = 남때 ? 남때.getTime() <= 낸때.getTime() : null;
    const 남문장 = 문장들(남.본문);
    const 점 = 우리문장.map((x) => Math.max(0, ...남문장.map((o) => 문장유사도(x, o))));
    const 평균 = Math.round((점.reduce((p, q) => p + q, 0) / 점.length) * 100);
    const r = 재기(우리.본문, 남.본문);
    const 이것 = { 주소: u, 매체: 남.매체 || (u.match(/\/\/(?:www\.)?([^/]+)/) || [])[1], 시각: 남.시각 || '', 먼저, 유사도: 평균, 비중80: r.비중80, 비중85: r.비중85, 비중88: r.비중88, 비중90: r.비중90, 본문: 남.본문 };
    /* 선행 보도(먼저 나간 것)를 앞세우고, 그 안에서 «80% 이상 문장 비중»이 높은 것을 고른다(같으면 평균 유사도).
       사장님 2026-12-11 판정 기준이 문장 비중이므로 고르는 잣대도 같아야 한다 */
    const 잣대 = 보도자료모드 ? '비중85' : '비중80';   /* 보도자료는 85% 기준으로 가장 걸리는 선행 보도를 고른다 */
    const 더큼 = !!으뜸 && (이것[잣대] > 으뜸[잣대] || (이것[잣대] === 으뜸[잣대] && 이것.유사도 > 으뜸.유사도));
    const 낫다 = !으뜸 || (이것.먼저 !== false && 으뜸.먼저 === false) || ((이것.먼저 !== false) === (으뜸.먼저 !== false) && 더큼);
    if (낫다) 으뜸 = 이것;
    if (이것.먼저 !== false) 먼저들.push({ 매체: 이것.매체, 시각: 이것.시각, 주소: 이것.주소, 비중80: 이것.비중80, 비중85: 이것.비중85, 비중88: 이것.비중88, 본문: 이것.본문 });
  }
  const 선행 = 으뜸 && 으뜸.먼저 !== false ? 으뜸 : null;
  return {
    번호, 제목: 우리.제목, 시각: 우리.시각, 바이라인: 우리.바이라인, 분류: 우리.분류, 공통바이라인: !사람인가(우리.바이라인), 평가영역: 평가영역(우리.분류), 문장수: 우리문장.length, 검색말, 다시찾음, 찾은기사: 후보.length, 읽은기사: 읽은, 우리기사걸림: 중부,
    선행보도수: 선행 ? 1 : 0, 유사도: 선행 ? 선행.유사도 : 0, 비중80: 선행 ? 선행.비중80 : 0, 비중85: 선행 ? 선행.비중85 : 0, 비중88: 선행 ? 선행.비중88 : 0, 최대88: Math.max(0, ...먼저들.map((y) => y.비중88 || 0)), 비중90: 선행 ? 선행.비중90 : 0,
    상대: 선행 ? 선행.매체 + ' ' + 선행.시각.slice(0, 16) : '', 상대주소: 선행 ? 선행.주소 : '',
    나중기사: 으뜸 && 으뜸.먼저 === false ? { 매체: 으뜸.매체, 시각: 으뜸.시각.slice(0, 16), 유사도: 으뜸.유사도 } : null,
    판정: 판정한다(선행, 으뜸),
    /* 고칠 보도자료는 선행 보도 본문을 남긴다 — 고친 원고를 같은 글과 다시 견주려는 것 */
    선행본문: 선행 && 선행.비중85 >= 55 ? 선행.본문 : undefined,
    선행본문들: 선행 && 선행.비중85 >= 55 ? 먼저들 : undefined,
    선행수: 먼저들.length,
    /* 선행 기사 «전부» 가운데 가장 많이 겹친 값 — 사장님 2026-12-12 「비교 대상 기사=모든 선행기사?」 */
    최대80: Math.max(0, ...먼저들.map((y) => y.비중80)), 최대85: Math.max(0, ...먼저들.map((y) => y.비중85)),
    보도자료판정: 선행 ? (선행.비중85 >= 55 ? '고칠 것(85% 이상 문장 ' + 선행.비중85 + '%)' : '기준 안') : '선행 보도 없음',
    네이버기준: 선행 && 선행.비중90 >= 60 ? '유사도 높은 기사(90% 이상 문장 ' + 선행.비중90 + '%)' : '',
  };
}

/* ── 대상 ── */
let 번호들 = 인자.filter((x) => /^\d{6,8}$/.test(x)); let 곳 = 방 + (process.env.JB_OUT || '낱건.json');
/* --새로: 준 번호를 이미 잰 것이어도 다시 잰다 — 저장한 원고(CMS 지금 본문)를 모든 선행 기사와 다시 대조할 때 (사장님 2026-12-12) */
const 새로 = 인자.includes('--새로');
if (인자.includes('--번호파일')) 번호들 = String(fs.readFileSync(값('--번호파일'), 'utf8')).match(/\d{6,8}/g) || [];
if (월) {
  const 묶음 = (s) => { const t = String(s).split('·').join('').split(' ').join(''); if (/보도자료/.test(t)) return '보도자료'; if (/인사|결혼|알림|부고|사설|칼럼|운세/.test(t)) return '밖'; return '안'; };
  const D = 'docs/자국/중부매일-섹션별-기사목록-2026/'; const 영 = {};
  for (const f of fs.readdirSync(D)) { if (!f.endsWith('-' + 월 + '.json')) continue; const j = JSON.parse(fs.readFileSync(D + f, 'utf8')); const b = Array.isArray(j) ? j : Object.values(j).find(Array.isArray); for (const r of b) if (!영[r[0]]) 영[r[0]] = 묶음(r[1]); }
  const 갈 = new Set(JSON.parse(fs.readFileSync('docs/자국/중부매일-분류변경-대상-20261204.json', 'utf8')).filter((x) => x.분류 === '보도자료' && /^2026-12-(1|2)/.test(x.날)).map((x) => String(x.번호)));
  try { for (const x of JSON.parse(fs.readFileSync('docs/자국/중부매일-2월-보도자료-대상-20261209.json', 'utf8')).filter((x) => /^2026-12-/.test(x.날))) 갈.add(String(x.번호)); } catch { /* 없으면 넘어간다 */ }
  번호들 = Object.entries(영).filter(([k, v]) => v === '안' && !갈.has(k)).map(([k]) => k).sort();   /* 사장님 2026-12-12 「인사·부고·칼럼 같은 분류는 … 측정 하지마」 */
  곳 = 방 + 월 + '.json';
}
/* 보도자료 — 사장님 2026-12-11 「2026년 승인된 보도자료로 분류된 기사들도 유사도 85% 이하로 맞춰」
   대상: 독자용 지면 보도자료 목록에서 모은 2026년 기사(승인된 것) + 재분류로 보도자료가 된 기사.
   --월 MM 을 같이 주면 그 월 것만 */
if (보도자료모드) {
  const 모음 = JSON.parse(fs.readFileSync('docs/자국/중부매일-보도자료-2026-목록.json', 'utf8'));
  const 날짜 = {}; for (const x of Object.values(모음)) 날짜[x.번호] = x.시각.slice(5, 7);
  for (const f of ['docs/자국/중부매일-분류변경-대상-20261204.json', 'docs/자국/중부매일-2월-보도자료-대상-20261209.json']) {
    try { for (const x of JSON.parse(fs.readFileSync(f, 'utf8'))) if (x.분류 === '보도자료' && !/^보류|^제외/.test(String(x.날 || '')) && !날짜[x.번호]) 날짜[x.번호] = String(x.월 || x.날짜 || '').replace(/^2026-/, '').slice(0, 2); } catch { /* 없으면 넘어간다 */ }
  }
  번호들 = Object.keys(날짜).filter((n) => !월 || 날짜[n] === 월).sort();
  /* 2026-12-18 — 월을 주면 월별 파일에 적는다. 여러 곳이 같은 파일에 동시에 적다가 보도자료.json 끝이 잘린 적이 있다 */
  곳 = 방 + (월 ? '보도자료-' + 월 + '.json' : '보도자료.json');
}
/* --준것만: --월 과 번호를 함께 주면 그 월 목록 가운데 준 번호만 잰다(매월 1일 정기 검사의 88% 기준 다시 측정). 이 표시가 없으면 앞과 같이 그 월 전체가 대상이다 */
if (인자.includes('--준것만')) { const 준 = new Set(인자.filter((x) => /^\d{6,8}$/.test(x))); 번호들 = 번호들.filter((n) => 준.has(String(n))); }
let 적힌 = fs.existsSync(곳) ? JSON.parse(fs.readFileSync(곳, 'utf8')) : {};
if (보도자료모드 && 월 && !fs.existsSync(곳)) { try { const 큰 = JSON.parse(fs.readFileSync(방 + '보도자료.json', 'utf8')); for (const n of 번호들) if (큰[n]) 적힌[n] = 큰[n]; } catch { /* 큰 파일을 못 읽으면 빈 채로 시작한다 */ } }
/* --다시: 옛 기준(평균 유사도)으로 선행 보도를 고른 것을 새 기준으로 다시 잰다 — 선행 보도가 있었고 비중85 가 없는 것만 */
const 다시 = 인자.includes('--다시');
/* --본문채우기: 유사도 높은 자체기사를 다시 재며 선행 보도 본문을 남긴다(다시 쓰기의 비교 대상) — 사장님 2026-12-12 */
const 본문채우기 = 인자.includes('--본문채우기');
let 할 = 번호들.filter((n) => 새로 || !적힌[n] || 적힌[n].탈 || (다시 && 적힌[n].선행보도수 && 적힌[n].비중85 === undefined) || (보도자료모드 && /^고칠/.test(적힌[n].보도자료판정 || '') && !적힌[n].선행본문) || (본문채우기 && 적힌[n].판정 === '유사도 높은 기사' && !적힌[n].선행본문));
if (많아야 > 0) 할 = 할.slice(0, 많아야);
console.log('[' + new Date().toLocaleString('ko-KR') + '] 대상 ' + 번호들.length + ' · 이미 잰 것 ' + (번호들.length - 번호들.filter((n) => !적힌[n] || 적힌[n].탈).length) + ' · 이번에 ' + 할.length);
if (인자.includes('--세기만')) process.exit(0);
let 연속탈 = 0; let 센 = 0;
for (const n of 할) {
  let r; try { r = await 한건(n); } catch (e) { r = { 번호: n, 탈: String(e.message).slice(0, 80) }; }
  적힌[n] = { ...r, 잰때: new Date().toLocaleString('sv-SE').slice(0, 16) };
  센 += 1;
  if (센 % 5 === 0 || r.탈) fs.writeFileSync(곳, JSON.stringify(적힌, null, 1));
  console.log(n + ' ' + (r.탈 ? '🔴 ' + r.탈 : (r.판정 === '유사도 높은 기사' ? '🟥 ' : '⬜ ') + r.판정 + (r.선행보도수 ? (보도자료모드 ? ' · 85%문장 ' + r.비중85 + '% → ' + r.보도자료판정 : '') + ' · 80%문장 ' + r.비중80 + '% · 평균 ' + r.유사도 + '% · ' + r.상대 : '') + ' | ' + String(r.제목 || '').slice(0, 34)));
  연속탈 = r.탈 ? 연속탈 + 1 : 0;
  if (연속탈 >= 5) { console.log('🔴 다섯 건 연속으로 재지 못했다 — 멈춘다(접속이 막혔는지 확인할 것)'); break; }
  await 쉰다(2000);
}
fs.writeFileSync(곳, JSON.stringify(적힌, null, 1));
const 모두 = Object.values(적힌).filter((x) => !x.탈);
console.log('끝 · 잰 것 ' + 모두.length + ' · 유사도 높은 기사 ' + 모두.filter((x) => x.판정 === '유사도 높은 기사').length + ' · 자체기사 ' + 모두.filter((x) => x.판정 === '자체기사').length + ' · 선행 보도 없음 ' + 모두.filter((x) => /선행 보도 없음/.test(x.판정)).length + ' · 못 잰 것 ' + Object.values(적힌).filter((x) => x.탈).length);
