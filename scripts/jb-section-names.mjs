// jb-section-names.mjs — CMS 기사 검색을 2차 섹션 코드로 걸어, 목록 첫 기사들의 번호·섹션 표시·제목을 읽는다(읽기 전용).
// usage: CDP_ROOT='http://[::1]:9222' node scripts/jb-section-names.mjs S2N197
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const want = process.argv.slice(2);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서('https://cms.jbnews.com/news/articleList.html?sc_area=A&sc_sdate=2026-11-01&sc_edate=2026-11-02', async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await wait(3000);
  for (const k of want) {
    const u = './articleList.html?sc_section_code=&sc_sub_section_code=' + k + '&sc_serial_code=&sc_area=A&sc_sdate=2026-01-01&sc_edate=2026-12-13&page=1';
    const js = '(async () => { const r = await fetch(' + JSON.stringify(u) + ', { credentials: "include" }); if (!r.ok) return "HTTP " + r.status; const d = new DOMParser().parseFromString(await r.text(), "text/html"); const as = [...d.querySelectorAll("a[href*=idxno]")]; const seen = {}; const out = []; for (const a of as) { const m = a.href.match(/idxno=([0-9]+)/); if (!m || seen[m[1]]) continue; seen[m[1]] = 1; let box = a; for (let i = 0; i < 5 && box.parentElement; i += 1) { box = box.parentElement; if (box.textContent.length > 150) break; } out.push(m[1] + " | " + box.textContent.split(/\\s+/).join(" ").slice(0, 60) + " …… " + box.textContent.split(/\\s+/).join(" ").slice(-170)); if (out.length >= 6) break; } return out.join("\\n"); })()';
    console.log(k + '\n' + String(await 재기(c, js, 40000)));
    await wait(1500);
  }
});
