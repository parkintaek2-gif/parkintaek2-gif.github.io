#!/usr/bin/env node
/**
 * 중부매일-보도자료85-기호빠짐-찾는다.mjs — 원문 HTML 기호(&middot; &amp; 등)가 빈칸으로 지워진 채 다시 쓴 원고에 옮겨진 곳을 찾는다.
 * 결함 이름: «기호 지움» (2026-12-11 · 대상-만든다 가 &[a-z]+; 를 빈칸으로 바꿨다 — 「HVAC&R」→「HVAC R」, 「AI·IoT」→「AI IoT」)
 *   node scripts/중부매일-보도자료85-기호빠짐-찾는다.mjs            찾기만
 *   node scripts/중부매일-보도자료85-기호빠짐-찾는다.mjs --고친다     원고 JSON 의 부제·문단에서 바로잡는다
 */
import fs from 'node:fs';
const 곳 = 'docs/자국/중부매일-전면데스킹-20261208/';
const 풀기 = (h) => String(h || '').replace(/&middot;/g, '·').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ');
const 고친다 = process.argv.includes('--고친다');
let 건 = 0, 곳수 = 0;
for (const f of fs.readdirSync(곳 + '보도자료85').filter((x) => x.endsWith('.json'))) {
  const n = f.replace('.json', '');
  if (!fs.existsSync(곳 + '원문/' + f)) continue;
  const 원 = JSON.parse(fs.readFileSync(곳 + '원문/' + f, 'utf8'));
  const 원글 = 풀기((원.본문 || '') + ' ' + (원.부제 || '') + ' ' + (원.제목 || ''));
  const 짝 = new Set();
  for (const m of 원글.matchAll(/([0-9A-Za-z가-힣]+)([·&])([0-9A-Za-z가-힣]+)/g)) 짝.add(m[1] + '\u0000' + m[2] + '\u0000' + m[3]);
  const 고친것 = JSON.parse(fs.readFileSync(곳 + '보도자료85/' + f, 'utf8'));
  if (고친것.버림) continue;
  let 글 = JSON.stringify({ 부제: 고친것.부제, 문단: 고친것.문단 });
  const 찾음 = [];
  for (const k of 짝) {
    const [a, 기호, b] = k.split('\u0000');
    /* a·b 는 숫자·영문·한글뿐이라 정규식 특수문자가 없다 */
    const 빈칸꼴 = new RegExp('(^|[^0-9A-Za-z가-힣])' + a + ' ' + b + '(?=[^0-9A-Za-z]|$)', 'g');
    if (빈칸꼴.test(글)) { 찾음.push(a + ' ' + b + ' → ' + a + 기호 + b); if (고친다) 글 = 글.replace(빈칸꼴, (m, 앞) => 앞 + a + 기호 + b); }
  }
  if (찾음.length) {
    건 += 1; 곳수 += 찾음.length;
    console.log(n + ' · ' + 찾음.join(' / '));
    if (고친다) { const o = JSON.parse(글); 고친것.부제 = o.부제; 고친것.문단 = o.문단; fs.writeFileSync(곳 + '보도자료85/' + f, JSON.stringify(고친것, null, 2)); }
  }
}
console.log('끝 · 기호 빠진 원고 ' + 건 + '건 · ' + 곳수 + '곳' + (고친다 ? ' — 고쳤다' : ''));
