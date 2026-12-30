#!/usr/bin/env node
// 2026-12-30 19:00 충청 변화지도 작업 직전의 공개 화면을 저장한다(읽기 전용). 되돌릴 때 비교 기준으로 쓴다.
import fs from 'node:fs';
const 방 = 'docs/보고/충청변화지도-작업전-20261230'; fs.mkdirSync(방, { recursive: true });
const PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36', MO = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1';
for (const [이름, u, ua] of [['pc-home', 'https://www.jbnews.com/', PC], ['mobile-home', 'https://m.jbnews.com/', MO], ['pc-category', 'https://www.jbnews.com/news/articleList.html?sc_section_code=S1N32&view_type=sm', PC], ['mobile-category', 'https://m.jbnews.com/news/articleList.html?sc_section_code=S1N32&view_type=sm', MO]]) {
  try { const r = await fetch(u, { headers: { 'user-agent': ua } }); const t = await r.text(); fs.writeFileSync(`${방}/${이름}.html`, t); console.log(new Date().toLocaleString('sv-SE'), 이름, r.status, t.length); } catch (e) { console.log(new Date().toLocaleString('sv-SE'), 이름, e.message); }
  await new Promise((r) => setTimeout(r, 5000));
}
