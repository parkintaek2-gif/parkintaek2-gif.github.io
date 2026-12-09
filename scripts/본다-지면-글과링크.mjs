// 본다-지면-글과링크.mjs — 주소 하나를 크롬 새 탭으로 열어 보이는 글과 링크를 읽는다(읽기만). 끝나면 탭을 닫는다.
//   node scripts/본다-지면-글과링크.mjs <주소> [글자수=3000] [링크에서 찾을 말]
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';

const [주소, 글자수 = '3000', 찾을말 = ''] = process.argv.slice(2);
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서(주소, async (c) => {
  await 자리잡기(c, { 최대: 45000 }); await 쉰다(4000);
  const r = JSON.parse(String(await 재기(c, "(() => JSON.stringify({ 주소: location.href, 제목: document.title, 글: (document.body ? document.body.innerText : '').replace(/\\n\\s*\\n+/g, '\\n').slice(0, " + Number(글자수) + "), 링크: [...document.querySelectorAll('a[href]')].map((a) => (a.innerText || a.title || '').trim().replace(/\\s+/g, ' ').slice(0, 40) + ' → ' + a.href).filter((t) => t.length > 6) }))()", 30000)));
  console.log('주소 ' + r.주소 + '\n제목 ' + r.제목 + '\n── 글\n' + r.글);
  const 링크 = [...new Set(r.링크)].filter((t) => !찾을말 || new RegExp(찾을말).test(t));
  console.log('── 링크 ' + 링크.length + '\n' + 링크.slice(0, 60).join('\n'));
});
