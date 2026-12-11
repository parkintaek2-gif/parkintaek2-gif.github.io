#!/usr/bin/env node
/**
 * 중부매일-사진설명-바꾼다.mjs — 승인 기사의 대표 사진 설명에서 낱말 하나를 바꾼다(나머지 글자는 그대로).
 * 사장님 2026-12-11 「(1514951) 재정경제부장관상으로 바꿔」 — 본문·제목을 고친 뒤 사진 설명에 옛 이름이 남아 있었다.
 *   node scripts/중부매일-사진설명-바꾼다.mjs <번호> <틀린말> <바른말>
 * 등록 도구와 같은 길로 간다: 사진 창(photoWriteForm)을 열어 설명 칸을 고치고 「확인」, 다시 열어 읽는다.
 * ⛔ 「눌렀다」를 「적혔다」로 읽지 않는다.
 */
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 사진정보읽기 } from './중부매일-별자리-등록.mjs';
import { 사진창주소 } from './중부매일-사진설명-고친다.mjs';

const [n, 틀, 바] = process.argv.slice(2);
if (!/^\d{6,8}$/.test(n || '') || !틀 || !바) { console.log('쓰는 법: <번호> <틀린말> <바른말>'); process.exit(1); }
const 서식 = 'https://cms.jbnews.com/news/adminArticleWriteForm.html?mode=modify&idxno=' + n;
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));

await 새탭에서(서식, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(9000);
  let 것 = null;
  try { 것 = JSON.parse(String(await 재기(c, 사진정보읽기, 25000))); } catch { 것 = null; }
  if (!것 || !것.사진번호) { console.log('🔴 사진이 없다'); return; }
  const 앞 = String(것.이미적힌설명 || '');
  if (!앞.includes(틀)) { console.log('🔴 설명에 「' + 틀 + '」가 없다 — ' + 앞); return; }
  const 새 = 앞.split(틀).join(바);
  await c.보내기('Page.navigate', { url: 사진창주소(것) }); await 쉰다(10000);
  const 넣음 = String(await 재기(c, '(() => { const 칸 = document.querySelector("textarea#caption, textarea[name=caption]"); if (!칸) return "설명 칸이 없다"; 칸.value = ' + JSON.stringify(새) + '; 칸.dispatchEvent(new Event("input", { bubbles: true })); 칸.dispatchEvent(new Event("change", { bubbles: true })); const b = [...document.querySelectorAll("button,a,input[type=button],input[type=submit]")].filter((e) => ((e.innerText || e.value || "") + "").trim() === "확인"); if (!b.length) return "확인 단추가 없다"; b[0].click(); return "넣고 눌렀다"; })()', 25000));
  if (넣음 !== '넣고 눌렀다') { console.log('🔴 ' + 넣음); return; }
  await 쉰다(9000);
  await c.보내기('Page.navigate', { url: 서식 }); await 쉰다(11000);
  let 다시 = null;
  try { 다시 = JSON.parse(String(await 재기(c, 사진정보읽기, 25000))); } catch { 다시 = null; }
  const 뒤 = 다시 ? String(다시.이미적힌설명 || '') : '';
  console.log(뒤.includes(바) && !뒤.includes(틀) ? '🟢 바꿨다 — ' + 뒤 : '🔴 안 바뀌었다 — ' + 뒤);
});
