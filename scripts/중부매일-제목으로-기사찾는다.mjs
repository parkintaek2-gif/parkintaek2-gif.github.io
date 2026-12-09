// 중부매일-제목으로-기사찾는다.mjs — 독자용 사이트 검색으로 제목 낱말이 든 기사의 번호·게재일·제목을 찾는다(읽기만). 요청 사이 3초 쉰다.
//   node scripts/중부매일-제목으로-기사찾는다.mjs "아시안게임 이색종목" "한화 이글스 결산" …
import fs from 'node:fs';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 낸것 = {};
for (const 말 of process.argv.slice(2)) {
  const r = await fetch('https://www.jbnews.com/news/articleList.html?sc_area=T&sc_word=' + encodeURIComponent(말) + '&view_type=sm', { headers: { 'user-agent': UA } }).catch((e) => ({ ok: false, status: String(e.message).slice(0, 40) }));
  if (!r.ok) { console.log('== ' + 말 + ' 🔴 ' + r.status); await 쉰다(3000); continue; }
  const s = await r.text();
  const re = /idxno=(\d+)[^>]*>([^<]{6,140})<\/a>[\s\S]{0,1400}?(\d{4}\.\d{2}\.\d{2})/g; let m; const 본 = new Set(); const 줄 = [];
  while ((m = re.exec(s)) && 줄.length < 12) { if (본.has(m[1]) || !m[2].trim()) continue; 본.add(m[1]); if (m[3] < '2025.12.01') continue; 줄.push({ 번호: m[1], 날: m[3], 제목: m[2].trim() }); }
  낸것[말] = 줄;
  console.log('== ' + 말 + ' (' + 줄.length + ')'); for (const x of 줄) console.log('  ' + x.날 + ' ' + x.번호 + ' | ' + x.제목.slice(0, 80));
  await 쉰다(3000);
}
fs.writeFileSync('docs/자국/중부매일-심층보도-제목검색-20261209.json', JSON.stringify(낸것, null, 1));
