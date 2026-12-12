#!/usr/bin/env node
/**
 * 중부매일-제목-HTML코드-검사.mjs — 최근 기사 제목에 HTML 문자열(&hellip; 등)이 글자 그대로 들어갔는지 매일 보고, 있으면 바른 글자로 고친다.
 * 사장님 2026-12-12 「당연히 수정해야지. 애초에 이런 일이 없게 해야지. 네이버에서 문제 삼지 않게 잘 조절해서 고쳐」
 *   2026년 기사 375건의 제목에 「…」 대신 &hellip; 8글자가 저장돼 공유·검색 제목에 그대로 찍혔다.
 *   node scripts/중부매일-제목-HTML코드-검사.mjs [--날 2]        최근 N일(기본 2일) 기사를 본다 · 찾은 것을 고친다
 *   node scripts/중부매일-제목-HTML코드-검사.mjs --보기만          고치지 않고 목록만
 *   node scripts/중부매일-제목-HTML코드-검사.mjs --부터 2026-01-02 --보기만   그 하루만
 * 고칠 때는 scripts/중부매일-제목-고친다.mjs 를 한 건씩 부르고 건 사이 2분 쉰다(한꺼번에 바꾸지 않는다). 승인 상태는 그대로.
 * 기록: docs/자국/중부매일-제목-HTML코드-검사.tsv
 */
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';

const 인자 = process.argv.slice(2);
const 날수 = Number((인자[인자.indexOf('--날') + 1]) || 2) || 2;
const 보기만 = 인자.includes('--보기만');
const 기록 = 'docs/자국/중부매일-제목-HTML코드-검사.tsv';
const 코드 = { '&hellip;': '…', '&middot;': '·', '&lsquo;': '‘', '&rsquo;': '’', '&ldquo;': '“', '&rdquo;': '”', '&nbsp;': ' ' };
const 날글 = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const 부터 = 인자.includes('--부터') ? 인자[인자.indexOf('--부터') + 1] : '';
const 끝 = 부터 ? new Date(부터 + 'T12:00:00') : new Date(); const 처음 = 부터 ? new Date(부터 + 'T12:00:00') : new Date(Date.now() - (날수 - 1) * 86400000);
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));

const 찾은 = [];
await 새탭에서('https://cms.jbnews.com/news/articleList.html', async (c) => {
  await 자리잡기(c, { 최대: 40000 }); await 쉰다(3000);
  for (let p = 1; p <= 40; p += 1) {
    const u = './articleList.html?sc_section_code=&sc_sub_section_code=&sc_serial_code=&sc_area=A&sc_level=&sc_article_type=&sc_view_level=&sc_sdate=' + 날글(처음) + '&sc_edate=' + 날글(끝) + '&sc_serial_number=&sc_word=&sc_word2=&sc_andor=OR&sc_order_by=E&view_type=sm&page=' + p;
    /* DOMParser 는 &hellip; 를 「…」로 풀어 버려 깨진 제목과 바른 제목이 같아 보인다 — 받은 HTML 원본에서 제목 링크 글자를 그대로 읽는다 */
    const 글 = '(async () => { const r = await fetch(' + JSON.stringify(u) + ', { credentials: "include" }); return r.ok ? await r.text() : ""; })()';
    const h = String(await 재기(c, 글, 30000));
    const 줄 = []; const re = /idxno=(\d+)"[^>]*>([^<]+)<\/a>\s*<\/h4>/g;   /* 제목 칸(h4)만 — 요약 줄은 본문이라 뺀다 */ let m;
    while ((m = re.exec(h))) if (m[2].trim()) 줄.push([m[1], m[2].trim()]);
    if (!줄.length) break;
    for (const [n, t] of 줄) if (/&(hellip|middot|lsquo|rsquo|ldquo|rdquo|nbsp);/.test(t)) 찾은.push([n, t]);
    await 쉰다(1500);
  }
});
console.log('■ ' + 날글(처음) + '~' + 날글(끝) + ' · HTML 문자열이 든 제목 ' + 찾은.length + '건');
for (const [n, t] of 찾은) {
  console.log('  ' + n + ' ' + t);
  if (보기만) continue;
  let 결과 = '';
  for (const [틀, 바] of Object.entries(코드)) {
    if (!t.includes(틀)) continue;
    try { 결과 = String(execFileSync(process.execPath, ['scripts/중부매일-제목-고친다.mjs', n, 틀, 바], { encoding: 'utf8', env: process.env })).trim().split('\n').pop(); } catch (e) { 결과 = '🔴 ' + String(e.message).slice(0, 60); }
  }
  fs.appendFileSync(기록, new Date().toLocaleString('sv-SE') + '\t' + n + '\t' + t + '\t' + 결과 + '\n', 'utf8');
  console.log('    → ' + 결과);
  await 쉰다(120000);
}
