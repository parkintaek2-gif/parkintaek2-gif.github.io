// 중부매일-관리자메뉴-찾는다.mjs — CMS 관리자 화면의 메뉴 링크를 읽어 낱말로 거른다(읽기만).
//   node scripts/중부매일-관리자메뉴-찾는다.mjs [시작주소] [거를 정규식]
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 시작 = process.argv[2] || 'https://cms.jbnews.com/news/articleList.html';
const 거름 = new RegExp(process.argv[3] || '고충|회사|매체|소개|안내|페이지|환경|설정|complaint|com', 'i');
await 새탭에서(시작, async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await new Promise((r) => setTimeout(r, 3000));
  const 글 = "(() => JSON.stringify({ 주소: location.href, 제목: document.title, 링크: [...document.querySelectorAll('a[href]')].map((a) => [a.textContent.trim().replace(/\\s+/g, ' ').slice(0, 30), a.getAttribute('href')]).filter((x) => x[0] && x[1] && !/^#|javascript:void/.test(x[1])), 틀: [...document.querySelectorAll('iframe,frame')].map((f) => f.src), 본문: document.body.innerText.replace(/\\s+/g, ' ').slice(0, 1500) }))()";
  const r = JSON.parse(String(await 재기(c, 글, 30000)));
  console.log('주소 ' + r.주소 + ' · ' + r.제목 + ' · 링크 ' + r.링크.length + ' · 틀 ' + r.틀.join(' '));
  const 본 = new Set();
  for (const [t, h] of r.링크) { const k = t + '|' + h; if (본.has(k)) continue; 본.add(k); if (거름.test(t) || 거름.test(h)) console.log(t + '\t' + h); }
  if (process.argv.includes('--본문')) console.log(r.본문);
});
