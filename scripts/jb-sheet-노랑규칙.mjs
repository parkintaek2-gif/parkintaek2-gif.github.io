// jb-sheet-노랑규칙.mjs — 「12월~ 기사량」 시트에 조건부 서식 하나를 만든다: 「N월 전체」(실측)와 「전체 예측」이 80건 이상이면 노란 바탕·굵은 글자.
// 사장님 2026-12-17 「기사량 기준은 전체기사 80건으로 하고, 실측치와 예측치 모두 80건이면 노랑색 바탕색으로 표시」
// 🔴 사장님 2026-12-20 「1인당 생산 가능 기사한도를 월 100건으로 바꿔 적용해」 — 기준을 80건에서 100건으로 올렸다.
// 규칙은 시트 안에 남아 값이 바뀌면 저절로 칠한다. 열이 새로 생긴 월에 한 번만 부른다.
//   node scripts/jb-sheet-노랑규칙.mjs "E2:E35,J2:J35" <찍을 파일.png>
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 시트손 } from './lib/gs-type.mjs';
import { 알린다 as 바이라인규칙알린다 } from './lib/jb-byline-rule.mjs';
바이라인규칙알린다();
const [, , 범위, 찍을] = process.argv; const 첫 = 범위.match(/^([A-Z]+\d+)/)[1];
const 수식 = `=AND(ISNUMBER(${첫}),${첫}>=100)`;
const w = (m) => new Promise((r) => setTimeout(r, m));
await 새탭에서('https://docs.google.com/spreadsheets/d/18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA/edit#gid=1747466165', async (c) => {
  const h = 시트손(c); await 자리잡기(c, { 최대: 60000 }); await w(8000); await c.보내기('Page.bringToFront', {}).catch(() => {});
  const 누른다 = async (글, 이름) => {
    const p = JSON.parse(String(await 재기(c, `(() => { const e = (${글})(); if (!e) return 'null'; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return JSON.stringify({ x: r.x + r.width / 2, y: r.y + r.height / 2 }); })()`, 20000)));
    if (!p) { const q = await c.보내기('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(찍을.replace('.png', '-err.png'), Buffer.from(q.data, 'base64')); throw new Error('못 찾았다: ' + 이름); }
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await c.보내기('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: type === 'mouseMoved' ? 'none' : 'left', clickCount: type === 'mouseMoved' ? 0 : 1 });
    await w(1000); console.log('눌렀다 ' + 이름);
  };
  const 글로 = (sel, re) => `() => [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.offsetWidth && ${re}.test(x.textContent.trim()))`;
  const 쓴다 = async (t) => { await h.key('a', 'KeyA', 65, 2); await c.보내기('Input.insertText', { text: t }); await w(700); };
  await h.go('A1'); await h.go(첫 + ':' + 첫.replace(/\d+/, '35'));
  await 누른다(글로('.menu-button', '/^서식$/'), '서식'); await 누른다(글로('.goog-menuitem', '/^조건부 서식/'), '조건부 서식'); await w(6000);
  const 편집중 = () => 재기(c, `[...document.querySelectorAll('.waffle-range-selection-input')].some((x) => x.offsetWidth)`, 9000);
  // 패널이 목록으로 열리면 이 범위의 규칙이 있을 때는 그것을 고치고, 없으면 새로 만든다
  if (!(await 편집중())) {
    const 있다 = await 재기(c, `[...document.querySelectorAll('[class*=conditionalformat] *')].some((x) => x.offsetWidth && !x.children.length && x.textContent.trim().startsWith('${첫}:'))`, 9000);
    if (있다) await 누른다(`() => [...document.querySelectorAll('[class*=conditionalformat] *')].find((x) => x.offsetWidth && !x.children.length && x.textContent.trim().startsWith('${첫}:'))`, '있던 규칙');
    else await 누른다(글로('[class*=conditionalformat] [role=button], .jfk-button', '/다른 규칙 추가/'), '다른 규칙 추가');
    await w(2000);
  }
  await 누른다(`() => [...document.querySelectorAll('.waffle-range-selection-input')].find((x) => x.offsetWidth)`, '범위'); await 쓴다(범위);
  await 누른다(`() => [...document.querySelectorAll('.goog-flat-menu-button[aria-label="조건"], .waffle-conditionalformat-boolean-condition-picker-body .goog-flat-menu-button')].find((x) => x.offsetWidth)`, '조건');
  await 누른다(글로('.goog-menuitem', '/^맞춤 수식/'), '맞춤 수식');
  await 누른다(`() => [...document.querySelectorAll('.waffle-conditionalformat-boolean-condition-picker-body input, .waffle-conditionalformat-boolean-condition-picker-body textarea, .waffle-conditionalformat-boolean-condition-picker-body [contenteditable=true]')].find((x) => x.offsetWidth)`, '수식 칸'); await 쓴다(수식);
  if (!(await 재기(c, `[...document.querySelectorAll('.waffle-conditionalformat-custom-toolbar [aria-label="굵게"]')].some((x) => x.offsetWidth && (x.getAttribute('aria-pressed') === 'true' || /checked/.test(x.className)))`, 9000))) await 누른다(`() => [...document.querySelectorAll('.waffle-conditionalformat-custom-toolbar [aria-label="굵게"]')].find((x) => x.offsetWidth)`, '굵게');
  await 누른다(`() => [...document.querySelectorAll('.waffle-conditionalformat-custom-toolbar [aria-label="채우기 색상"]')].filter((x) => x.offsetWidth).map((x) => x.querySelector('.goog-toolbar-menu-button-dropdown') || x)[0]`, '채우기 색상'); await w(1500);
  console.log('색 이름', String(await 재기(c, `[...document.querySelectorAll('[aria-label]')].filter((x) => x.getBoundingClientRect().width > 0 && /노|yellow/i.test(x.getAttribute('aria-label'))).map((x) => x.getAttribute('aria-label')).join(' / ')`, 9000)).slice(0, 300));
  await 누른다(`() => [...document.querySelectorAll('[aria-label]')].find((x) => /^(노란색|노랑|yellow)$/i.test(x.getAttribute('aria-label').trim()) && x.getBoundingClientRect().width > 0)`, '노란색');
  /* 사장님 2026-12-17 「노랑 바탕으로 하니 안 보임. 흰색 글자라서 그런다」 — 어두운 화면에서 기본 글자가 흰색이 되므로 글자색을 규칙에 고정한다 */
  await w(1200);
  await 누른다(`() => [...document.querySelectorAll('.waffle-conditionalformat-custom-toolbar [aria-label="텍스트 색상"]')].filter((x) => x.offsetWidth).map((x) => x.querySelector('.goog-toolbar-menu-button-dropdown') || x)[0]`, '텍스트 색상'); await w(1500);
  await 누른다(`() => [...document.querySelectorAll('[aria-label]')].find((x) => x.getAttribute('aria-label').trim() === '진한 빨간색 2' && x.getBoundingClientRect().width > 0)`, '진한 빨간색 2'); await w(1000);
  const 찍는다 = async (f) => { const p = await c.보내기('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(f, Buffer.from(p.data, 'base64')); };
  await 찍는다(찍을.replace('.png', '-pre.png'));
  await 누른다(글로('.jfk-button-action', '/^완료$/'), '완료'); await w(2500);
  console.log('남은 규칙', String(await 재기(c, `[...document.querySelectorAll('[class*=conditionalformat]')].filter((e) => e.offsetWidth).map((e) => e.innerText).sort((a, b) => b.length - a.length)[0] || ''`, 9000)).replace(/\s+/g, ' ').slice(0, 300));
  await 찍는다(찍을); await w(3000);
});
