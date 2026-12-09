// 기사 여러 건의 CMS 수정 서식 값을 읽어 서로 다른 칸만 보여 준다. 읽기만 한다(저장하지 않는다).
//   node scripts/중부매일-기사서식-견준다.mjs 1517089 1517091
import { 서식주소 } from './중부매일-기자와분류-바꾼다.mjs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
const 글 = [
  '(() => {',
  '  const o = {};',
  '  for (const e of document.querySelectorAll("input, select, textarea")) {',
  '    const k = e.name || e.id; if (!k) continue;',
  '    if (e.type === "password" || e.type === "file" || e.type === "hidden" && /token|csrf/i.test(k)) continue;',
  '    if (/FCKeditor|summary|title|subTitle|keyword|content/i.test(k)) continue;',
  '    let v;',
  '    if (e.type === "checkbox" || e.type === "radio") { if (!e.checked) continue; v = "켜짐:" + (e.value || ""); const lb = document.querySelector("label[for=\\"" + e.id + "\\"]"); if (lb) v += "(" + lb.innerText.trim().slice(0, 14) + ")"; }',
  '    else if (e.tagName === "SELECT") v = (e.value || "") + (e.options[e.selectedIndex] ? "(" + e.options[e.selectedIndex].text.trim().slice(0, 16) + ")" : "");',
  '    else v = String(e.value || "").slice(0, 60);',
  '    o[k] = o[k] ? o[k] + " | " + v : v;',
  '  }',
  '  return JSON.stringify(o);',
  '})()',
].join('\n');
const 번호들 = process.argv.slice(2);
const 값 = {};
for (const n of 번호들) {
  값[n] = await 새탭에서(서식주소(n), async (c) => {
    await 자리잡기(c, { 최대: 45000 });
    await new Promise((r) => setTimeout(r, 4000));
    return JSON.parse(String(await 재기(c, 글, 25000)));
  });
}
const 칸들 = [...new Set(번호들.flatMap((n) => Object.keys(값[n])))];
for (const k of 칸들) {
  const v = 번호들.map((n) => 값[n][k] ?? '(없음)');
  const 다름 = new Set(v).size > 1;
  if (다름 || /recog|section|serial|embargo|portal|send|naver|auto|type|level|grade|show|view/i.test(k)) console.log((다름 ? '🔴 ' : '   ') + k + ' : ' + v.join('  ‖  '));
}
