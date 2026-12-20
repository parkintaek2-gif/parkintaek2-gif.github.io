// 문화일보 「최신기사」(www.munhwa.com/latestnews) 화면이 부르는 날짜별 목록에서 한 달치를 받는다. 사용: node scripts/site-allnews-munhwa.mjs <YYYYMM> [폴더]
import { 인자, get, 적는곳, 돌리다 } from './lib/site-allnews.mjs';
const tag = 'munhwa';
const a = 인자(tag);
await 돌리다(tag, a, async (기록) => {
  const w = 적는곳(a.out);
  for (const date of a.날짜들) {
    let total = null, got = 0;
    for (let p = 1; p <= 60; p++) {
      const t = await get(`https://dps.munhwa.com/msp_api/today.list?page=${p}&count=50&usePaging=Y&totalCount=Y&classCodes=&date=${date}`, { referer: 'https://www.munhwa.com/latestnews' });
      if (!t) throw new Error(`응답 없음 ${date} ${p}쪽`);
      const j = JSON.parse(t);
      total = j._TOTAL?._DATA ?? total;
      const rows = j._DATA || [];
      for (const r of rows) w.적다({ id: r.ART_ID, 시각: r.SERVICE_DAYTIME, 제목: r.TITLE, 바이라인: r.BYLINE || r.WRITERS || '' });
      got += rows.length;
      if (!rows.length || got >= total) break;
    }
    기록(`${date} 사이트 ${total}건 · 받은 ${got}건 · 누계 ${w.본.size}`);
  }
  return w.본.size;
});
