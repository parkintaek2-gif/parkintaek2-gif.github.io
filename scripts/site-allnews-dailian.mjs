// 데일리안 「전체기사」(www.dailian.co.kr/newsList?page=N) 목록에서 한 달치를 받는다. 쪽 번호로 거슬러 간다. 사용: node scripts/site-allnews-dailian.mjs <YYYYMM> [폴더]
import { 인자, get, 적는곳, 돌리다 } from './lib/site-allnews.mjs';
const tag = 'dailian';
const a = 인자(tag);
const 달시작 = `${a.y}.${String(a.m).padStart(2, '0')}.01 00:00`;
const 달끝 = `${a.y}.${String(a.m).padStart(2, '0')}.${String(a.끝날).padStart(2, '0')} 23:59`;
const 지금 = (() => { const d = new Date(); const z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}.${z(d.getMonth() + 1)}.${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`; })();
async function 쪽(p) {
  const h = await get(`https://www.dailian.co.kr/newsList?page=${p}`, { referer: 'https://www.dailian.co.kr/newsList' });
  if (!h) throw new Error(`응답 없음 ${p}쪽`);
  const rows = [];
  for (const x of h.split('class="wide1Box"').slice(1)) {
    const m = x.match(/class="listTitle2[^"]*">\s*<a href="\/news\/view\/(\d+)\/?">([\s\S]*?)<\/a>/);
    if (!m) continue;
    const 꼬리 = (x.match(/listSubtitle flex vCenter">([\s\S]*?)<\/div>\s*<\/div>/) || [])[1] || '';
    const 칸 = [...꼬리.matchAll(/<span>([^<]*)<\/span>/g)].map((s) => s[1].trim());
    const 시각 = /^\d{4}\.\d{2}\.\d{2} \d{2}:\d{2}$/.test(칸[0] || '') ? 칸[0] : 지금; // 「2시간 전」 같은 상대 시각은 오늘로 본다
    rows.push({ id: m[1], 시각, 제목: m[2], 바이라인: 칸[1] || '' });
  }
  return rows;
}
await 돌리다(tag, a, async (기록) => {
  const w = 적는곳(a.out);
  // 달의 마지막 날이 처음 나오는 쪽을 이분 탐색으로 찾는다
  let lo = 1, hi = 64;
  for (;;) { const r = await 쪽(hi); if (!r.length || r[0].시각 <= 달끝) break; lo = hi; hi *= 2; if (hi > 400000) throw new Error('끝을 못 찾음'); }
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; const r = await 쪽(mid); if (!r.length || r[0].시각 <= 달끝) hi = mid; else lo = mid; }
  기록(`${a.ym} 시작 쪽 ${lo}`);
  let 옛쪽 = 0, n = 0;
  for (let p = Math.max(1, lo - 2); 옛쪽 < 5; p++) {
    const r = await 쪽(p);
    if (!r.length) break;
    let 안 = 0;
    for (const x of r) if (x.시각 >= 달시작 && x.시각 <= 달끝) { 안++; if (w.적다({ ...x, 시각: x.시각.replace(/\./g, '-') })) n++; }
    옛쪽 = r.every((x) => x.시각 < 달시작) ? 옛쪽 + 1 : 0;
    if (p % 50 === 0) 기록(`${p}쪽 ${r[r.length - 1].시각} · 누계 ${w.본.size}`);
  }
  return w.본.size;
});
