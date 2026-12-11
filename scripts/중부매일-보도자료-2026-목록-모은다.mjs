#!/usr/bin/env node
/**
 * 중부매일-보도자료-2026-목록-모은다.mjs — 독자용 지면의 「보도자료」(S1N31) 목록에서 2026년 기사 번호를 모은다. 읽기만 한다.
 *
 * 사장님 2026-12-11 「2026년 승인된 보도자료로 분류된 기사들도 유사도 85% 이하로 맞춰」
 *   독자용 지면 목록에 뜨는 것은 승인되어 나간 기사뿐이다 — 그래서 여기서 모으면 «승인된» 것만 잡힌다.
 *   2026-12-11 실측: 전체 92,624건, 20건씩 537쪽까지가 2026년.
 * ⛔ CMS에 접속하지 않는다. 쪽 사이 2초 쉰다(2026-12-05 목록 몰아 부르기로 접속이 막힌 일).
 *
 *   node scripts/중부매일-보도자료-2026-목록-모은다.mjs
 * 결과: docs/자국/중부매일-보도자료-2026-목록.json  [{번호, 제목, 시각}] (이어 받기 — 받은 쪽은 건너뛴다)
 */
import fs from 'node:fs';

const 곳 = 'docs/자국/중부매일-보도자료-2026-목록.json';
const 쪽기록 = 'docs/자국/중부매일-보도자료-2026-목록.쪽.json';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 모음 = fs.existsSync(곳) ? JSON.parse(fs.readFileSync(곳, 'utf8')) : {};
const 받은쪽 = new Set(fs.existsSync(쪽기록) ? JSON.parse(fs.readFileSync(쪽기록, 'utf8')) : []);

let 지난해만난쪽 = 0;
for (let p = 1; p <= 700; p += 1) {
  if (받은쪽.has(p)) continue;
  let h = '';
  for (let t = 0; t < 3 && !h; t += 1) {
    try {
      const r = await fetch('https://www.jbnews.com/news/articleList.html?page=' + p + '&total=92624&sc_section_code=S1N31&view_type=sm', { headers: { 'user-agent': UA } });
      if (r.ok) h = await r.text(); else await 쉰다(10000);
    } catch { await 쉰다(10000); }
  }
  if (!h) { console.log(p + '쪽 못 받았다 — 멈춘다'); break; }
  /* 목록 한 줄: <h4 class="titles"> 의 제목 링크(idxno) 뒤 byline 에 게재 시각(YYYY.MM.DD HH:MM). 사진 링크(class="thumb")는 제목이 없어 쓰지 않는다 */
  const 줄 = [...h.matchAll(/<h4 class="titles"><a href="[^"]*idxno=(\d+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?(20\d{2}\.\d{2}\.\d{2} \d{2}:\d{2})/g)];
  let 올해 = 0;
  for (const [, 번호, 제목, 시각] of 줄) {
    if (!시각.startsWith('2026')) continue;
    올해 += 1;
    if (!모음[번호]) 모음[번호] = { 번호, 제목: 제목.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(), 시각 };
  }
  받은쪽.add(p);
  if (p % 10 === 0) { fs.writeFileSync(곳, JSON.stringify(모음, null, 1)); fs.writeFileSync(쪽기록, JSON.stringify([...받은쪽])); console.log(p + '쪽 · 모은 것 ' + Object.keys(모음).length); }
  if (올해 === 0 && 줄.length) { 지난해만난쪽 += 1; if (지난해만난쪽 >= 2) break; }
  await 쉰다(2000);
}
fs.writeFileSync(곳, JSON.stringify(모음, null, 1)); fs.writeFileSync(쪽기록, JSON.stringify([...받은쪽]));
console.log('끝 · 2026년 보도자료 ' + Object.keys(모음).length + '건');
