// 지디넷코리아 「전체기사」(zdnet.co.kr/news/?lstcode=0000&page=N) 목록에서 한 달치를 받는다. 쪽 번호로 거슬러 간다. 사용: node scripts/site-allnews-zdnet.mjs <YYYYMM> [폴더]
import { 인자, get, 적는곳, 돌리다, 풀다 } from './lib/site-allnews.mjs';
const tag = 'zdnet';
const a = 인자(tag);
const mm = String(a.m).padStart(2, '0');
const 달시작 = `${a.y}-${mm}-01 00:00`, 달끝 = `${a.y}-${mm}-${String(a.끝날).padStart(2, '0')} 23:59`;
const 시각으로 = (s) => { // 「2026.11.09 AM 11:20」→ 「2026-11-09 11:20」
  const m = s.match(/(\d{4})\.(\d{2})\.(\d{2})\s*(AM|PM)\s*(\d{1,2}):(\d{2})/);
  if (!m) return '';
  let h = Number(m[5]) % 12; if (m[4] === 'PM') h += 12;
  return `${m[1]}-${m[2]}-${m[3]} ${String(h).padStart(2, '0')}:${m[6]}`;
};
async function 쪽(p) {
  const h = await get(`https://zdnet.co.kr/news/?lstcode=0000&page=${p}`, { referer: 'https://zdnet.co.kr/news/?lstcode=0000', 간격: 600 });
  if (!h) throw new Error(`응답 없음 ${p}쪽`);
  return [...h.matchAll(/<a href="\/view\/\?no=(\d+)">\s*<h3>([\s\S]*?)<\/h3>[\s\S]*?<p class="byline"><span>([^<]*)<\/span>([\s\S]*?)<\/p>/g)]
    .map((m) => ({ id: m[1], 제목: m[2], 시각: 시각으로(m[3]), 바이라인: 풀다(m[4]) }));
}
await 돌리다(tag, a, async (기록) => {
  const w = 적는곳(a.out);
  let lo = 1, hi = 64;
  for (;;) { const r = await 쪽(hi); if (!r.length || r[0].시각 <= 달끝) break; lo = hi; hi *= 2; if (hi > 200000) throw new Error('끝을 못 찾음'); }
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; const r = await 쪽(mid); if (!r.length || r[0].시각 <= 달끝) hi = mid; else lo = mid; }
  기록(`${a.ym} 시작 쪽 ${lo}`);
  let 옛쪽 = 0;
  for (let p = Math.max(1, lo - 2); 옛쪽 < 5; p++) {
    const r = await 쪽(p);
    if (!r.length) break;
    for (const x of r) if (x.시각 >= 달시작 && x.시각 <= 달끝) w.적다(x);
    옛쪽 = r.every((x) => x.시각 < 달시작) ? 옛쪽 + 1 : 0;
    if (p % 50 === 0) 기록(`${p}쪽 ${r[r.length - 1].시각} · 누계 ${w.본.size}`);
  }
  return w.본.size;
});
