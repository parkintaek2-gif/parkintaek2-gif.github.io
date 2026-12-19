// 중부매일-섹션별-월별-센다.mjs — CMS 기사검색으로 1차 섹션별·월별 「전체 N건」을 센다(읽기 전용).
// 사장님 2026-12-08: 네이버 CP 심사 기준(정치·경제·사회·문화·스포츠 영역별 기사량이 5개 영역 합의 5% 이상)에 맞는지 보려고 만든다.
// 쓰는 법: CDP_ROOT='http://[::1]:9222' node scripts/중부매일-섹션별-월별-센다.mjs [연도=2026] [끝월=11]
// 이미 센 칸은 건너뛴다(중간에 끊겨도 이어서 센다). 요청 사이 1.5초 쉰다.
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 알린다 as 바이라인규칙알린다 } from './lib/jb-byline-rule.mjs';
if (!process.argv.includes('--자가시험') && !process.argv.includes('--selftest')) 바이라인규칙알린다();   /* 사장님 2026-12-19 — 1인당 기사량 작업은 시작할 때 이 규칙을 확인한다 */

const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 연 = process.argv[2] || '2026';
const 끝월 = Number(process.argv[3] || 11);
const 일차 = ['', 'S1N1', 'S1N2', 'S1N3', 'S1N4', 'S1N10', 'S1N32', 'S1N9', 'S1N27', 'S1N29', 'S1N7', 'S1N30', 'S1N31', 'S1N11', 'S1N15', 'S1N33'];
const 이차 = ['S2N199'];
const 끝날 = (m) => new Date(Number(연), m, 0).getDate();
const 낼곳 = 'docs/자국/중부매일-섹션별-월별-' + 연 + '.json';
const 낸 = fs.existsSync(낼곳) ? JSON.parse(fs.readFileSync(낼곳, 'utf8')) : {};

await 새탭에서('https://cms.jbnews.com/news/articleList.html?sc_area=A&sc_sdate=' + 연 + '-11-01&sc_edate=' + 연 + '-11-02', async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await 쉰다(3000);
  const 센다 = async (섹, 이, m) => {
    const mm = String(m).padStart(2, '0');
    const u = './articleList.html?sc_section_code=' + 섹 + '&sc_sub_section_code=' + 이 + '&sc_serial_code=&sc_area=A&sc_level=&sc_article_type=&sc_view_level=&sc_sdate=' + 연 + '-' + mm + '-01&sc_edate=' + 연 + '-' + mm + '-' + 끝날(m) + '&sc_serial_number=&sc_word=&sc_word2=&sc_andor=OR&sc_order_by=E&view_type=sm';
    const 글 = '(async () => { const r = await fetch(' + JSON.stringify(u) + ', { credentials: "include" }); if (!r.ok) return "HTTP " + r.status; const t = new DOMParser().parseFromString(await r.text(), "text/html").body.textContent; const m = t.match(/전체[^0-9]{0,3}([0-9,]+)[^0-9]{0,2}건/); return m ? m[1].split(",").join("") : "없음"; })()';
    const r = String(await 재기(c, 글, 40000));
    return /^[0-9]+$/.test(r) ? Number(r) : r;
  };
  for (let m = 1; m <= 끝월; m += 1) {
    const mm = String(m).padStart(2, '0');
    for (const [섹, 이] of [...일차.map((s) => [s, '']), ...이차.map((s) => ['', s])]) {
      const k = (이 || 섹 || '전체') + '|' + mm;
      if (typeof 낸[k] === 'number') continue;
      낸[k] = await 센다(섹, 이, m);
      fs.writeFileSync(낼곳, JSON.stringify(낸, null, 1));
      if (typeof 낸[k] !== 'number') console.log('탈 ' + k + ' ' + 낸[k]);
      await 쉰다(1500);
    }
    console.log(mm + '월 끝 · 전체 ' + 낸['전체|' + mm]);
  }
});
