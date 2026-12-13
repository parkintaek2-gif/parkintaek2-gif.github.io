// jb-article-sections.mjs — CMS 기사 수정 화면을 열어(저장하지 않음) 그 기사에 걸린 섹션 코드와 이름을 읽는다(읽기 전용).
// usage: CDP_ROOT='http://[::1]:9222' node scripts/jb-article-sections.mjs 1518111 S2N197
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const [no, code] = process.argv.slice(2);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서('https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + no, async (c) => {
  await 자리잡기(c, { 최대: 45000 });
  await wait(4000);
  const js = '(() => { const code = ' + JSON.stringify(code) + '; const hits = [...document.querySelectorAll("option, input, [data-code], li, span, a")].filter(e => (e.value === code) || (e.getAttribute && (e.getAttribute("data-code") === code || e.getAttribute("data-value") === code))).map(e => e.tagName + " | " + (e.textContent || "").trim().slice(0, 60) + " | sel=" + (e.selected || e.checked || "") + " | parent=" + ((e.parentElement && (e.parentElement.name || e.parentElement.id)) || "")); const html = document.documentElement.outerHTML; const i = html.indexOf(code); const sel = [...document.querySelectorAll("select")].map(s => (s.name || s.id) + "=" + s.value + "(" + ((s.selectedOptions[0] && s.selectedOptions[0].textContent) || "").trim() + ")").filter(x => /S[12R]N/.test(x)); return JSON.stringify({ hits: hits.slice(0, 10), around: i < 0 ? "없음" : html.slice(Math.max(0, i - 250), i + 200).split(/\\s+/).join(" "), sel }); })()';
  console.log(String(await 재기(c, js, 30000)));
});
