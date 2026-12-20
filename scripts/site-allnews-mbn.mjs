// MBN 「전체」(www.mbn.co.kr/news/date/) 날짜별 목록에서 한 달치를 받는다. 사용: node scripts/site-allnews-mbn.mjs <YYYYMM> [폴더]
import { 인자, get, 적는곳, 돌리다 } from './lib/site-allnews.mjs';
const tag = 'mbn';
const a = 인자(tag);
await 돌리다(tag, a, async (기록) => {
  const w = 적는곳(a.out);
  for (const date of a.날짜들) {
    const d8 = date.replace(/-/g, '');
    let got = 0, prev = '';
    for (let p = 1; p <= 200; p++) {
      const h = await get(`https://www.mbn.co.kr/news/date/?page=${p}&date=${d8}`, { referer: 'https://www.mbn.co.kr/news/date/' });
      if (!h) throw new Error(`응답 없음 ${date} ${p}쪽`);
      const 덩이 = h.split(/<dl\s+class="article_list">/).slice(1);
      const key = 덩이.map((x) => (x.match(/\/news\/[a-z_-]+\/(\d+)/) || [])[1]).join(',');
      if (!덩이.length || key === prev) break;
      prev = key;
      for (const x of 덩이) {
        const m = x.match(/<dt class="tit"><a href="[^"]*\/news\/([a-z_-]+)\/(\d+)[^"]*">([\s\S]*?)<\/a>/);
        if (!m) continue;
        w.적다({ id: m[2], 시각: (x.match(/class="date">([^<]*)/) || [])[1] || '', 제목: m[3], 바이라인: (x.match(/class="name_b">([^<]*)/) || [])[1] || '', 섹션: m[1] });
        got++;
      }
      if (덩이.length < 20) break;
    }
    기록(`${date} 받은 ${got}건 · 누계 ${w.본.size}`);
  }
  return w.본.size;
});
