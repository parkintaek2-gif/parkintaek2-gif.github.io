// 중부매일-섹션별-기사목록-받는다.mjs — CMS 기사검색에서 1차 섹션·월별 기사 목록(번호·대표 섹션 이름·기자)을 받아 저장한다(읽기 전용).
// 사장님 2026-12-08: 네이버 5개 영역 기사 비율 집계용. 섹션 검색의 「전체 N건」은 한 기사가 여러 섹션에 걸리면 겹쳐 세어져
// (11월 섹션 합 2,849 > 전체 2,378) 기사마다 목록에 찍힌 대표 섹션 이름으로 다시 센다.
// 쓰는 법: CDP_ROOT='http://[::1]:9222' node scripts/중부매일-섹션별-기사목록-받는다.mjs [연도=2026] [끝월=11]
// 이미 받은 (섹션, 월)은 건너뛴다. 요청 사이 3.5초 쉰다.
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';

const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 연 = process.argv[2] || '2026';
const 끝월 = Number(process.argv[3] || 11);
const 섹션들 = (process.argv[4] || 'S1N31').split(',');
const 끝날 = (m) => new Date(Number(연), m, 0).getDate();
const 방 = 'docs/자국/중부매일-섹션별-기사목록-제목-' + 연;
fs.mkdirSync(방, { recursive: true });

await 새탭에서('https://cms.jbnews.com/news/articleList.html?sc_area=A&sc_sdate=' + 연 + '-11-01&sc_edate=' + 연 + '-11-02', async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await 쉰다(3000);
  const 한쪽 = async (섹, m, p) => {
    const mm = String(m).padStart(2, '0');
    const u = './articleList.html?sc_section_code=' + 섹 + '&sc_sub_section_code=&sc_serial_code=&sc_area=A&sc_level=&sc_article_type=&sc_view_level=&sc_sdate=' + 연 + '-' + mm + '-01&sc_edate=' + 연 + '-' + mm + '-' + 끝날(m) + '&sc_serial_number=&sc_word=&sc_word2=&sc_andor=OR&sc_order_by=E&view_type=sm&page=' + p;
    const 글 = '(async () => { const r = await fetch(' + JSON.stringify(u) + ', { credentials: "include" }); if (!r.ok) return JSON.stringify({ 탈: "HTTP " + r.status }); const d = new DOMParser().parseFromString(await r.text(), "text/html"); const t = d.body.textContent; const m = t.match(/전체[^0-9]{0,3}([0-9,]+)[^0-9]{0,2}건/); const 것 = []; for (const li of [...d.querySelectorAll("ul.type2 > li")]) { const a = li.querySelector("a[href*=idxno]"); if (!a) continue; const by = li.querySelector(".byline"); const 쪼갠 = by ? [...by.querySelectorAll("em,span,li")].map((e) => e.textContent.trim()).filter(Boolean) : []; const h = li.querySelector("h4,h3,.titles"); 것.push([(a.getAttribute("href").split("idxno=")[1] || "").split("&")[0], 쪼갠[0] || (by ? by.textContent.trim().slice(0, 30) : ""), 쪼갠[1] || "", h ? h.textContent.trim() : "", 쪼갠[2] || ""]); } return JSON.stringify({ 전체: m ? Number(m[1].split(",").join("")) : null, 것 }); })()';
    return JSON.parse(String(await 재기(c, 글, 40000)));
  };
  for (let m = 1; m <= 끝월; m += 1) {
    for (const 섹 of 섹션들) {
      const 곳 = 방 + '/' + 섹 + '-' + String(m).padStart(2, '0') + '.json';
      if (fs.existsSync(곳)) continue;
      const 모은 = []; let 전체 = null; let 탈 = '';
      for (let p = 1; p <= 80; p += 1) {
        const r = await 한쪽(섹, m, p);
        await 쉰다(3500);
        if (r.탈) { 탈 = r.탈; break; }
        if (전체 === null) 전체 = r.전체;
        모은.push(...r.것);
        if (!r.것.length || (전체 !== null && 모은.length >= 전체)) break;
      }
      if (탈 || (전체 !== null && 모은.length !== 전체)) { console.log('탈 ' + 섹 + ' ' + m + '월 · 전체 ' + 전체 + ' · 받은 줄 ' + 모은.length + ' ' + 탈); if (탈) continue; }
      fs.writeFileSync(곳, JSON.stringify({ 전체, 것: 모은 }));
    }
    console.log(m + '월 끝');
  }
});
