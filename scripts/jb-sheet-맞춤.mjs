// jb-sheet-맞춤.mjs — 「12월~ 기사량」 시트 범위의 가로·세로 맞춤을 바꾼다. 값은 건드리지 않는다.
// 사장님 2026-12-09 「기자명은 가로세로 가운데 맞춤, 각 셀은 가로 오른쪽 맞춤 세로 가운데 맞춤」
//   node scripts/jb-sheet-맞춤.mjs "A1:A40=가운데" "B2:J40=오른쪽" [찍을 파일.png] [--단추본다]
//   가로: 가운데(Ctrl+Shift+E) · 오른쪽(Ctrl+Shift+R) · 왼쪽(Ctrl+Shift+L). 세로는 언제나 가운데로 맞춘다.
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 시트손 } from './lib/gs-type.mjs';

const 시트id = '18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA';
const 시트gid = '1747466165';
const 시트이름 = '12월~ 기사량';
const 인자 = process.argv.slice(2);
const 찍을 = 인자.find((a) => /\.png$/.test(a));
const 할것 = 인자.filter((a) => /^[A-Z]+\d+:[A-Z]+\d+=(가운데|오른쪽|왼쪽)$/.test(a)).map((a) => a.split('='));
const 가로키 = { 가운데: ['e', 'KeyE', 69], 오른쪽: ['r', 'KeyR', 82], 왼쪽: ['l', 'KeyL', 76] };
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));

await 새탭에서('https://docs.google.com/spreadsheets/d/' + 시트id + '/edit#gid=' + 시트gid, async (c) => {
  const h = 시트손(c);
  await 자리잡기(c, { 최대: 60000 }); await 쉰다(9000);
  await c.보내기('Page.bringToFront', {}).catch(() => {});
  const 누른다 = async (x, y) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) { await c.보내기('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 }); await 쉰다(120); } };
  const 찾는다 = async (정규식글) => String(await 재기(c, "(() => { const re = " + 정규식글 + "; const e = [...document.querySelectorAll('[aria-label],[data-tooltip]')].find((x) => re.test(((x.getAttribute('aria-label') || x.getAttribute('data-tooltip') || '')).trim()) && x.getBoundingClientRect().width > 0); if (!e) return ''; const r = e.getBoundingClientRect(); return JSON.stringify({ x: r.x + r.width / 2, y: r.y + r.height / 2, 이름: e.getAttribute('aria-label') || e.getAttribute('data-tooltip') }); })()", 20000));
  if (인자.includes('--단추본다')) {
    console.log(String(await 재기(c, "(() => JSON.stringify([...document.querySelectorAll('[aria-label],[data-tooltip]')].filter((x) => x.getBoundingClientRect().width > 0 && x.getBoundingClientRect().y < 110).map((x) => (x.getAttribute('aria-label') || x.getAttribute('data-tooltip') || '').trim()).filter((t) => /맞춤|정렬|align/i.test(t))))()", 20000)));
    return;
  }
  const 볼칸 = ['A2', 'A11', 'E6', 'I11', 'J6'];
  const 전 = {}; for (const k of 볼칸) 전[k] = (await h.go(k)).bar;
  for (const [범위, 가로] of 할것) {
    const s = await h.go(범위);
    if (s.tab !== 시트이름 || s.box !== 범위) { console.log('🔴 ' + 범위 + ' 를 고르지 못했다 (' + s.tab + ' ' + s.box + ')'); continue; }
    const [k, code, vk] = 가로키[가로];
    await h.key(k, code, vk, 2 | 8); await 쉰다(900);                       /* Ctrl+Shift+글자 */
    const 단추 = await 찾는다('/^(세로 맞춤|Vertical align)/i');
    if (!단추) { console.log('🔴 ' + 범위 + ' 세로 맞춤 단추를 못 찾았다 (가로 ' + 가로 + ' 는 했다)'); continue; }
    const b = JSON.parse(단추); await 누른다(b.x, b.y); await 쉰다(900);
    const 가운데 = await 찾는다('/^(가운데|중간|Middle)$/i');
    if (!가운데) { console.log('🔴 ' + 범위 + ' 세로 가운데 항목을 못 찾았다'); await h.key('Escape', 'Escape', 27); continue; }
    const m = JSON.parse(가운데); await 누른다(m.x, m.y); await 쉰다(900);
    console.log('✔ ' + 범위 + ' 가로 ' + 가로 + ' · 세로 가운데(' + m.이름 + ')');
  }
  const 달라진 = []; for (const k of 볼칸) { const v = (await h.go(k)).bar; if (v !== 전[k]) 달라진.push(k + ': ' + 전[k] + ' → ' + v); }
  console.log(달라진.length ? '🔴 값이 달라졌다 ' + 달라진.join(' · ') : '✔ 값은 그대로다');
  await h.go('A1'); await 쉰다(3000);
  if (찍을) { const p = await c.보내기('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(찍을, Buffer.from(p.data, 'base64')); console.log('찍었다 ' + 찍을); }
  await 쉰다(3000);
});
