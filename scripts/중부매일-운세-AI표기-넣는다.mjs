#!/usr/bin/env node
/**
 * 중부매일-운세-AI표기-넣는다.mjs
 *   — 「오늘의 운세」 기사 본문 끝(「도움말: KLifeMap.AI」 다음)에 「※ AI 활용 기사 · 기자 확인」 한 문단을 넣는다.
 *
 * 🔴 [2026-12-14 · 사장님] 「운세 기사에만 AI 표기해」 · 표기 문구 「※ AI 활용 기사 · 기자 확인」
 *    윤리강령 제10항(제작 정보 표기)은 2026년 12월 14일부터 시행한다 ⇒ 노출 날짜가 2026-12-14 이후인 운세 기사에만 넣는다.
 *    앞으로 만드는 원고는 klifemap/astro/cms원고-띠별.js · cms원고.js 가 넣는다. 이 도구는 «이미 등록·예약해 둔 것»을 맞춘다.
 *
 *   --본다     목록(docs/자국/중부매일-도움말링크-뺀다-목록.json)의 기사를 열어 대상만 추려 보여 준다(바꾸지 않는다)
 *   --넣는다   대상 기사에 문단을 넣고 저장한 뒤 다시 읽어 확인한다
 *   목록은  node scripts/중부매일-도움말링크-뺀다.mjs --목록  으로 새로 받는다.
 *
 * ⛔ 승인 상태·예약 시각·제목·분류·그림은 건드리지 않는다. 미승인 기사는 건드리지 않는다.
 * ⛔ 운세 기사가 아니면 건드리지 않는다(제목에 「오늘의 운세」와 「띠별 운세」 또는 「별자리 운세」).
 */
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';

export const 표기 = '※ AI 활용 기사 · 기자 확인';
const 시행일 = '2026-12-14';
const 목록파일 = 'docs/자국/중부매일-도움말링크-뺀다-목록.json';
const 기록파일 = 'docs/자국/중부매일-운세-AI표기-기록.tsv';
const 서식주소 = (n) => 'https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n;
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));

/** 본문 끝의 「도움말:」 문단 바로 뒤에 같은 모양의 문단으로 표기를 넣는다. 이미 있으면 그대로 돌려준다. */
/* 편집기는 가운뎃점을 &middot; 로 바꿔 저장한다 — 그대로 비교하면 «있는데 없다»로 읽어 두 번 넣게 된다(2026-12-14 에 거짓 경고가 났다) */
export const 표기있나 = (본문) => String(본문).replace(/&middot;/g, '·').replace(/&nbsp;/g, ' ').includes(표기);
export function 표기넣기(본문) {
  if (표기있나(본문)) return { 글: 본문, 넣었나: false, 까닭: '이미 있다' };
  const ps = [...본문.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/gi)].filter((m) => /도움말\s*:/.test(m[0].replace(/<[^>]+>/g, '')));
  if (!ps.length) return { 글: 본문, 넣었나: false, 까닭: '도움말 문단이 없다' };
  const 끝 = ps[ps.length - 1];
  const 모양 = (끝[0].match(/^<p\b([^>]*)>/i) || [])[1] || '';
  const 자리 = 끝.index + 끝[0].length;
  return { 글: 본문.slice(0, 자리) + '\n<p' + 모양 + '>' + 표기 + '</p>' + 본문.slice(자리), 넣었나: true, 까닭: '' };
}

if (process.argv.includes('--자체검사')) {
  const a = '<p style="font-size:17px">본문</p>\n<p style="font-size:15px">도움말: KLifeMap.AI</p>';
  const r = 표기넣기(a);
  const ok = r.넣었나 && r.글.endsWith('<p style="font-size:15px">' + 표기 + '</p>') && !표기넣기(r.글).넣었나 && !표기넣기('<p>도움말 없음</p>').넣었나 && !표기넣기('<p>도움말: K</p><p>※ AI 활용 기사 &middot; 기자 확인</p>').넣었나
    && (r.글.match(/<p\b/g) || []).length === 3;
  console.log(ok ? '✅ 자체검사 통과' : '🔴 자체검사 실패');
  process.exit(ok ? 0 : 1);
}

const 읽는글 = `(function(){
  var d = document; var v = function(s){ var e = d.querySelector(s); return e ? (e.value || "") : ""; };
  var 작은 = d.querySelector("#subSectionCode, select[name=subSectionCode]");
  var 승인 = "모름"; var a = d.querySelector("#recog-e"), c = d.querySelector("#recog-c");
  if (a && a.checked) 승인 = "승인"; else if (c && c.checked) 승인 = "미승인";
  var 본문 = "", 어디 = "";
  try { if (window.CKEDITOR) { for (var k in CKEDITOR.instances) { 본문 = CKEDITOR.instances[k].getData(); 어디 = "ck:" + k; break; } } } catch (e) {}
  var 날 = v("input[name=embargo_date]") || v("input[name=articleDate]"); var 시 = v("input[name=embargo_time]") || v("input[name=articleTime]");
  return JSON.stringify({ 제목: v("input[name=title], #title"), 분류: 작은 ? 작은.value : "", 승인: 승인, 예약: (날 + " " + 시).trim(), 날: 날, 어디: 어디, 본문: 본문 });
})()`;
const 넣는글 = (새, 어디) => `(function(){
  var 새글 = ${JSON.stringify(새)}; var 어디 = ${JSON.stringify(어디)};
  if (어디.indexOf("ck:") !== 0) return "편집기를 못 찾았다";
  var ed = CKEDITOR.instances[어디.slice(3)]; ed.setData(새글); ed.updateElement && ed.updateElement(); return "넣었다";
})()`;
const 저장글 = `(function(){
  var b = document.querySelectorAll("button, a, input[type=button], input[type=submit]");
  for (var i = 0; i < b.length; i++) { var g = ((b[i].innerText || b[i].value || "") + "").trim(); if (g === "저장") { b[i].click(); return "눌렀다"; } }
  return "저장 단추를 못 찾았다";
})()`;
async function 읽기(n) {
  let 것 = null;
  await 새탭에서(서식주소(n), async (붙음) => {
    await 자리잡기(붙음, { 최대: 45000 }); await 쉰다(6000);
    try { 것 = JSON.parse(String(await 재기(붙음, 읽는글, 30000))); } catch { 것 = null; }
  });
  return 것;
}

const 넣는다 = process.argv.includes('--넣는다');
/* 🔴 [2026-12-14 · 사장님] 「우리가 작성했거나 작성할 예정인 운세 기사에 AI 활용 문구 다 넣어」 — --전부 는 시행일 앞 날짜분도 넣는다 */
const 전부 = process.argv.includes('--전부');
if (!넣는다 && !process.argv.includes('--본다')) { console.log('--본다 또는 --넣는다 를 준다'); process.exit(1); }
const 목록 = JSON.parse(fs.readFileSync(목록파일, 'utf8')).filter((x) => /오늘의 운세/.test(x.제목) && /(띠별|별자리) 운세/.test(x.제목));
/* 번호가 큰 것(나중에 만든 것)부터 본다. 시행일 앞 날짜가 잇달아 여섯 건 나오면 멈춘다 — 옛 기사 수십 건을 열지 않는다 */
목록.sort((a, b) => Number(b.번호) - Number(a.번호));
let 넣음 = 0, 있음 = 0, 건너뜀 = 0, 탈 = 0, 앞날잇달아 = 0;
for (const x of 목록) {
  if (앞날잇달아 >= 6) break;
  const 앞 = await 읽기(x.번호);
  let 결과;
  if (!앞) { 결과 = '🔴 못 읽었다'; 탈 += 1; }
  else if (!/오늘의 운세/.test(앞.제목)) { 결과 = '건너뜀 · 운세 기사가 아니다'; 건너뜀 += 1; }
  else if (!전부 && (!앞.날 || 앞.날 < 시행일)) { 결과 = '건너뜀 · 시행일 앞(' + (앞.날 || '날짜 없음') + ')'; 건너뜀 += 1; 앞날잇달아 += 1; }
  else if (앞.승인 !== '승인') { 결과 = '건너뜀 · ' + 앞.승인; 건너뜀 += 1; 앞날잇달아 = 0; }
  else {
    앞날잇달아 = 0;
    const 고침 = 표기넣기(앞.본문);
    if (!고침.넣었나) { 결과 = 고침.까닭 === '이미 있다' ? '이미 있다' : '🔴 ' + 고침.까닭; if (고침.까닭 === '이미 있다') 있음 += 1; else 탈 += 1; }
    else if (!넣는다) { 결과 = '넣을 것 · ' + 앞.예약; }
    else {
      let 들어감 = '', 눌림 = '';
      await 새탭에서(서식주소(x.번호), async (붙음) => {
        await 자리잡기(붙음, { 최대: 45000 }); await 쉰다(6000);
        들어감 = String(await 재기(붙음, 넣는글(고침.글, 앞.어디), 40000));
        if (들어감 !== '넣었다') return;
        await 쉰다(1500);
        눌림 = String(await 재기(붙음, 저장글, 25000));
        if (눌림 === '눌렀다') await 쉰다(12000);
      });
      const 뒤 = (들어감 === '넣었다' && 눌림 === '눌렀다') ? await 읽기(x.번호) : null;
      if (!뒤) { 결과 = '🔴 저장 못 함 · ' + 들어감 + ' · ' + 눌림; 탈 += 1; }
      else {
        const 흠 = [];
        if (뒤.승인 !== 앞.승인) 흠.push('승인 바뀜');
        if (뒤.예약 !== 앞.예약) 흠.push('예약 바뀜 ' + 앞.예약 + '→' + 뒤.예약);
        if (뒤.제목 !== 앞.제목) 흠.push('제목 바뀜');
        if (뒤.분류 !== 앞.분류) 흠.push('분류 바뀜');
        if (!표기있나(뒤.본문)) 흠.push('표기가 안 들어갔다');
        if ((뒤.본문.match(/<img\b/gi) || []).length !== (앞.본문.match(/<img\b/gi) || []).length) 흠.push('그림 수가 달라졌다');
        결과 = 흠.length ? '🔴 ' + 흠.join(' · ') : '넣었다 · ' + 뒤.예약;
        if (흠.length) 탈 += 1; else 넣음 += 1;
      }
    }
  }
  console.log('■ ' + x.번호 + ' ' + x.제목 + ' — ' + 결과);
  if (넣는다) fs.appendFileSync(기록파일, [new Date().toLocaleString('sv-SE'), x.번호, x.제목, 결과].join('\t') + '\n');
  await 쉰다(3000);
}
console.log('끝 · 넣었다 ' + 넣음 + ' · 이미 있다 ' + 있음 + ' · 건너뜀 ' + 건너뜀 + ' · 🔴 ' + 탈);
