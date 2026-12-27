#!/usr/bin/env node
// 공개될 화면(빌드된 HTML)에서 방문자가 읽는 문장만 꺼내 순한글 금지 표현을 센다. 배포 과정이 이 검사를 부르며, 기준보다 늘면 종료 코드 1로 배포를 막는다.
// 사장님 2026-12-27 「모든 건 순한글X. 현대 한국어로」「강제 장치를 만들라고도 수십번, 백번은 말했다」.
// 사용 방법: node scripts/check-화면-순한글.mjs <HTML 폴더> <사이트 이름> [--기준갱신] [--자세히]
// 기준은 docs/자국/화면-순한글-기준-<사이트>.json. 줄어들면 기준도 자동으로 낮아지므로 다시 늘릴 수 없다.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { 재기 } from './순한글-금지어.mjs';
const [폴더, 사이트] = process.argv.slice(2); const 뿌리 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const 자세히 = process.argv.includes('--자세히');
if (!폴더 || !사이트) { console.error('사용 방법: node scripts/check-화면-순한글.mjs <HTML 폴더> <사이트 이름>'); process.exit(2); }
export function 화면글(h) {
  const 머리 = [...h.matchAll(/<title[^>]*>([^<]*)|(?:name="description"|property="og:(?:title|description)")[^>]*content="([^"]*)/g)].map((m) => m[1] || m[2]).join('\n');
  const 몸 = h.replace(/<!--[\s\S]*?-->|<(script|style|noscript|template)\b[\s\S]*?<\/\1>/g, ' ').replace(/<\/?(?:p|h[1-6]|li|div|td|th|tr|summary|section|br|ul|table|dt|dd|button|a)\b[^>]*>/g, '\n').replace(/<[^>]+>/g, '');
  return (머리 + '\n' + 몸).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/[ \t\r]+/g, ' ');
}
const 파일들 = []; const 훑다 = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) 훑다(p); else if (/\.html$/.test(e.name) && !/\.(en|zh|ja|es)\.html$|^checkout\.html$/.test(e.name)) 파일들.push(p); } }; 훑다(폴더);
// 케이라이프맵: 십이지지 「축」, 「쓰는 자리」, 한자 풀이의 「~이라는 뜻이다」는 오인이므로 제외한다. 결제 페이지는 코드 주석이 잡히므로 제외한다.
const 제외 = 사이트 === '케이라이프맵' ? new Set(['축', '쓰는 자', '뜻이다', '네 말', '자가시험']) : new Set();
const 셈 = {}, 보기 = {}, 본 = new Map();
// 케이라이프맵 콘텐츠 글은 HTML 파일이 아니라 저장된 글로 만들어지므로, 화면에 낼 때와 같은 변환을 거친 뒤 함께 검사한다.
const 글묶음 = [];
if (사이트 === '케이라이프맵') { const { createRequire } = await import('node:module'); const 부른다 = createRequire(path.resolve(폴더, '../content/render.js')); const { 현대한국어 } = 부른다('./현대한국어.js'); for (const p of 부른다('./generated-posts.json')) if ((p.lang || 'ko') === 'ko') 글묶음.push([p.slug, ['title', 'summary', 'content'].map((k) => 현대한국어(p[k], p.slug)).join('\n').split('\n').filter((l) => !/^>.*[一-鿿]{4}/.test(l)).join('\n')]); }
for (const [f, 글] of [...파일들.map((x) => [x, null]), ...글묶음]) for (let 줄 of (글 ?? 화면글(fs.readFileSync(f, 'utf8'))).split('\n')) {
  줄 = 줄.trim(); if (줄.length < 2 || !/[가-힣]/.test(줄)) continue; const 뼈 = 줄.replace(/\d[\d,.]*/g, '0');
  let r = 본.get(뼈); if (!r) { r = 재기(줄, { 샵은주석이아니다: true }).map((x) => x.말).filter((w) => !제외.has(w)); 본.set(뼈, r); }
  for (const w of r) { 셈[w] = (셈[w] || 0) + 1; const b = (보기[w] ||= new Map()); const k = 뼈.slice(0, 120); const v = b.get(k) || { 수: 0, f: 글 === null ? path.relative(폴더, f) : 'content/' + f }; v.수 += 1; b.set(k, v); }
}
// 자동 변환이 만든 조사 오류. 기준과 관계없이 1건이라도 있으면 중단한다(2026-12-27 「7명 이상이가 남자」가 공개된 일이 있었다).
const 조사오류 = [...본.keys()].filter((k) => /[헷엇](?:달라|구분|나뉘)|이유(?:은|을|과|으로)(?=[ ,.])|이유이 |(?:유형|명칭)(?:로|는|를|가)(?=[ ,.])|이상이가|이상가 |을를|은는|이가 이|하서일|하고는지|값을은|(?<![가-힣])0세에 (?:한|두|아홉|일곱)/.test(k));
if (조사오류.length) { console.log('🔴 배포 중단: 조사 오류 ' + 조사오류.length + '종'); for (const k of 조사오류.slice(0, 12)) console.log('   ' + k.slice(0, 150)); process.exit(1); }
const 합 = Object.values(셈).reduce((a, b) => a + b, 0); const 기준파일 = path.join(뿌리, 'docs/자국/화면-순한글-기준-' + 사이트 + '.json');
console.log(`화면 순한글 검사 · ${사이트} · ${파일들.length}페이지 · 표현 ${Object.keys(셈).length}종 ${합}회`);
if (자세히) for (const [w, n] of Object.entries(셈).sort((a, b) => b[1] - a[1])) { console.log(`■ ${w} ${n}회 · 문장 ${보기[w].size}종`); for (const [k, v] of [...보기[w]].sort((a, b) => b[1].수 - a[1].수).slice(0, 6)) console.log(`    ${v.수} ${k}  (${v.f})`); }
const 앞 = fs.existsSync(기준파일) && !process.argv.includes('--기준갱신') ? JSON.parse(fs.readFileSync(기준파일, 'utf8')) : null;
if (앞) {
  const 는것 = Object.entries(셈).filter(([w, n]) => { const 전 = 앞.표현[w] || 0; return n > 전 * (파일들.length > 앞.페이지 ? 파일들.length / 앞.페이지 : 1) + 0.5; });
  if (는것.length) { console.log('🔴 배포 중단: 순한글 표현이 늘었다. 현대 한국어로 고친 뒤 다시 배포한다.'); for (const [w, n] of 는것) { console.log(`   ${w}: ${앞.표현[w] || 0}회 → ${n}회`); for (const [k, v] of [...보기[w]].slice(0, 3)) console.log(`      ${k}  (${v.f})`); } process.exit(1); }
}
fs.writeFileSync(기준파일, JSON.stringify({ 날짜: new Date().toLocaleString('sv-SE'), 페이지: 파일들.length, 합, 표현: 셈 }, null, 1)); console.log('통과. 기준을 ' + 합 + '회로 저장했다.');
