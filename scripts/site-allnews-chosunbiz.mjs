// 조선비즈 섹션 목록 화면이 부르는 내부 목록(story-feed)에서 한 달치를 받는다. 「전체기사」 화면이 따로 없어 섹션마다 받아 번호로 합친다.
// 한 섹션에서 거슬러 갈 수 있는 한도는 1만 건이다(그 뒤는 500). 사용: node scripts/site-allnews-chosunbiz.mjs <YYYYMM> [폴더]
import { 인자, get, 적는곳, 돌리다 } from './lib/site-allnews.mjs';
const tag = 'chosunbiz';
const a = 인자(tag);
const 섹션들 = ['/stock', '/real_estate', '/it-science', '/finance', '/industry', '/business-venture', '/bio', '/distribution', '/policy', '/poli_main', '/topics', '/international', '/science-chosun', '/culture', '/opinion', '/about-investing', '/esg', '/car', '/sports', '/entertainment', '/national', '/english', '/special'];
const kst = (iso) => { const d = new Date(new Date(iso).getTime() + 9 * 3600e3); return d.toISOString().slice(0, 19).replace('T', ' '); }; // 목록의 시각은 UTC 라 한국시간으로 옮겨 적는다
const 달시작 = `${a.y}-${String(a.m).padStart(2, '0')}-01 00:00:00`;
const 달끝 = `${a.y}-${String(a.m).padStart(2, '0')}-${String(a.끝날).padStart(2, '0')} 23:59:59`;
let 배포 = '';
async function 받다(sec, offset, size) {
  const q = JSON.stringify({ excludeSections: '', includeContentTypes: 'story', includeSections: sec, offset, size });
  const t = await get(`https://biz.chosun.com/pf/api/v3/content/fetch/story-feed?query=${encodeURIComponent(q)}&_website=chosunbiz${배포 ? `&d=${배포}` : ''}`, { referer: `https://biz.chosun.com${sec}/`, 간격: 500 });
  if (!t || t[0] !== '{') return null;
  return (JSON.parse(t).content_elements || []).map((e) => ({ ...e, 시각: kst(e.display_date) }));
}
await 돌리다(tag, a, async (기록) => {
  const w = 적는곳(a.out);
  const 첫 = await get('https://biz.chosun.com/stock/');
  배포 = (첫?.match(/Fusion\.deployment="?(\d+)/) || [])[1] || '';
  const 한도넘음 = [];
  for (const sec of 섹션들) {
    const 맨앞 = await 받다(sec, 0, 1);
    if (!맨앞?.length) { 기록(`${sec} 기사 없음`); continue; }
    // 달의 끝이 처음 나오는 자리를 이분 탐색으로 찾는다 (한도 1만)
    let lo = 0, hi = 9900;
    const 끝쪽 = await 받다(sec, hi, 1);
    if (끝쪽?.length && 끝쪽[0].시각 > 달끝) { 한도넘음.push(sec); 기록(`${sec} 1만 건 한도 안에 ${a.ym} 이 없음 (9900번째 ${끝쪽[0].시각})`); continue; }
    if (!끝쪽) { // 1만 건이 안 되는 섹션 — 끝을 줄여 가며 찾는다
      while (hi - lo > 100) { const mid = Math.floor((lo + hi) / 200) * 100; const r = await 받다(sec, mid, 1); if (!r || !r.length || r[0].시각 <= 달끝) hi = mid; else lo = mid; }
    } else {
      while (hi - lo > 100) { const mid = Math.floor((lo + hi) / 200) * 100; const r = await 받다(sec, mid, 1); if (!r?.length || r[0].시각 <= 달끝) hi = mid; else lo = mid; }
    }
    let n = 0, 마지막시각 = '';
    for (let off = lo; off < 10000; off += 100) {
      const rows = await 받다(sec, off, Math.min(100, 10000 - off));
      if (!rows || !rows.length) break;
      for (const e of rows) {
        if (e.시각 < 달시작 || e.시각 > 달끝) continue;
        const by = e.credits?.by || [];
        const 바이라인 = by.map((b) => b.additional_properties?.original?.byline || [b.additional_properties?.original?.lastName, b.additional_properties?.original?.firstName].filter(Boolean).join('') || b.name || '').filter(Boolean).join(', ');
        const 메일 = [...new Set(by.map((b) => b.additional_properties?.original?.email || b.social_links?.find((s) => s.site === 'email')?.url).filter(Boolean))];
        const 네이버 = e.label?.send_to_naver?.text || '';
        if (w.적다({ id: e._id, 시각: e.시각, 제목: e.headlines?.basic, 바이라인, 메일, 섹션: `${e.taxonomy?.primary_section?.name || sec}${네이버 ? ` | 네이버전송 ${네이버}` : ''}` })) n++;
      }
      마지막시각 = rows[rows.length - 1].시각;
      if (마지막시각 < 달시작) break;
    }
    if (마지막시각 >= 달시작) { 한도넘음.push(sec); 기록(`${sec} 1만 건 한도에 걸려 ${마지막시각} 까지만 받음`); }
    기록(`${sec} 새로 ${n}건 · 누계 ${w.본.size}`);
  }
  if (한도넘음.length) 기록(`한도에 걸린 섹션: ${한도넘음.join(' ')}`);
  return w.본.size;
});
