// jb-section-names.mjs — CMS 기사 검색을 2차 섹션 코드로 걸어, 그 코드에 든 기사 수와 목록 첫 부분 글을 읽는다(읽기 전용).
// usage: CDP_ROOT='http://[::1]:9222' node scripts/jb-section-names.mjs S2N197 S2N198
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const want = process.argv.slice(2);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서('https://cms.jbnews.com/news/articleList.html?sc_area=A&sc_sdate=2026-11-01&sc_edate=2026-11-02', async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await wait(3000);
  for (const k of want) {
    const u = './articleList.html?sc_section_code=&sc_sub_section_code=' + k + '&sc_serial_code=&sc_area=A&sc_sdate=2026-01-01&sc_edate=2026-12-13&page=1';
    const js = '(async () => { const r = await fetch(' + JSON.stringify(u) + ', { credentials: "include" }); if (!r.ok) return "HTTP " + r.status; const d = new DOMParser().parseFromString(await r.text(), "text/html"); const t = d.body.textContent.split(/\\s+/).join(" "); const i = t.indexOf("전체"); return t.slice(i, i + 1100); })()';
    const r = String(await 재기(c, js, 40000));
    console.log(k + ' :: ' + r);
    await wait(1500);
  }
});
