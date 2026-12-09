// jb-sheet-열고정.mjs — 「12월~ 기사량」 시트에서 기자명 열(A열)을 고정한다. 값은 건드리지 않는다.
//   사장님 2026-12-10 「기자명 열을 고정해서 오른쪽으로 이동해서 봐도 기자명 바로 확인할 수 있게 해」
//   보기 → 고정 → 1열 을 실제 마우스로 누른다(element.click 은 구글 시트 메뉴에서 안 먹는다).
//   node scripts/jb-sheet-열고정.mjs [찍을.png]
import fs from 'node:fs';
import { 새탭에서, 자리잡기 } from './lib/cdp.mjs';

const 시트id = '18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA';
const 시트gid = '1747466165';
const 찍을 = process.argv.slice(2).find((a) => /\.png$/.test(a));
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));

await 새탭에서('https://docs.google.com/spreadsheets/d/' + 시트id + '/edit#gid=' + 시트gid, async (c) => {
  await 자리잡기(c, { 최대: 60000 }); await 쉰다(12000);
  await c.보내기('Page.bringToFront', {}).catch(() => {});
  const 값 = async (식) => (await c.보내기('Runtime.evaluate', { expression: 식, returnByValue: true })).result.value;
  const 누른다 = async (x, y) => {
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) {
      await c.보내기('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
      await 쉰다(120);
    }
  };
  const 올린다 = async (x, y) => { await c.보내기('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none', buttons: 0 }); };
  /* 글자로 보이는 요소의 가운데 자리를 찾는다 */
  const 자리 = (글, 고르개) => 값(`(() => {
    const 맞다 = (t) => { const s = t.replace(/\\s+/g, ' ').trim(); const g = ${JSON.stringify(글)}; return s === g || (s.startsWith(g) && s.length <= g.length + 2 && !/[가-힣0-9]/.test(s.slice(g.length))); };
    const 후보 = [...document.querySelectorAll(${JSON.stringify(고르개)})].filter((e) => 맞다(e.innerText || '') && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden');
    if (!후보.length) return null; const r = 후보[0].getBoundingClientRect();
    return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
  })()`);

  const 보기 = await 값(`(() => { const e = document.getElementById('docs-view-menu') || [...document.querySelectorAll('#docs-menubar *')].find((x) => (x.innerText || '').trim() === '보기');
    if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)]; })()`);
  if (!보기) throw new Error('「보기」 메뉴를 못 찾았다');
  await 누른다(...보기); await 쉰다(1200);
  const 고정 = await 자리('고정', '.goog-menuitem-content, [role=menuitem]');
  if (!고정) throw new Error('「고정」 항목을 못 찾았다');
  await 올린다(...고정); await 쉰다(400); await 누른다(...고정); await 쉰다(1200);
  let 한열 = null;
  for (const 글 of ['1열', '열 1개', '1개 열', '열 1개까지']) { 한열 = await 자리(글, '.goog-menuitem-content, [role=menuitemcheckbox], [role=menuitem]'); if (한열) break; }
  if (!한열) {
    console.log(await 값(`[...document.querySelectorAll('.goog-menuitem')].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.innerText.replace(/\\s+/g, ' ').trim()).join(' | ')`));
    throw new Error('「1열」 항목을 못 찾았다');
  }
  await 올린다(...한열); await 쉰다(300); await 누른다(...한열); await 쉰다(2500);
  console.log('눌렀다 — 보기 → 고정 → 1열');
  if (찍을) { const p = await c.보내기('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(찍을, Buffer.from(p.data, 'base64')); console.log('찍었다 ' + 찍을); }
  await 쉰다(3000);
});
