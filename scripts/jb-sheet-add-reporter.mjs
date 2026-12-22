#!/usr/bin/env node
// jb-sheet-add-reporter.mjs — adds one reporter row to the "12월~ 기사량" tab above an existing reporter's row, copying that row's formulas.
// usage: node scripts/jb-sheet-add-reporter.mjs <new name> <name of the row it goes above> [--dry]
// Checks the anchor row before, and both rows after. Touches nothing else.
import { 새탭에서, 자리잡기 } from './lib/cdp.mjs';
import { 시트손 } from './lib/gs-type.mjs';
const id = '18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA', gid = '1747466165', tab = '12월~ 기사량';
const [name, anchor] = process.argv.slice(2).filter((a) => !a.startsWith('--')); const dry = process.argv.includes('--dry');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let bad = 0; const say = (m) => console.log(m);
await 새탭에서('https://docs.google.com/spreadsheets/d/' + id + '/edit#gid=' + gid, async (c) => {
  const h = 시트손(c); await 자리잡기(c, { 최대: 60000 }); await wait(7000); await c.보내기('Page.bringToFront', {}).catch(() => {});
  const read = async (cell) => { let prev = null; for (let k = 0; k < 6; k += 1) { const s = await h.go(cell); if (s.box === cell && s.tab === tab) { if (prev !== null && prev === s.bar) return s.bar; prev = s.bar; } else prev = null; await wait(350); } return null; };
  let row = 0; for (let r = 2; r < 80; r += 1) { const v = await read('A' + r); if (v === name) { say('already there: A' + r); return; } if (v === anchor) { row = r; break; } if (v === '합계' || v === null) break; }
  if (!row) { say('🔴 anchor row not found: ' + anchor); bad += 1; return; }
  const cols = 'BCDEFGHIJ'.split(''); const f = {}; for (const col of cols) f[col] = await read(col + row);
  say('anchor ' + anchor + ' at row ' + row + ' · ' + JSON.stringify(f));
  if (dry) return;
  await h.go('A' + row); await wait(400);
  await h.key('/', 'Slash', 191, 1); await wait(1500);                                      // Alt+/: menu search
  await c.보내기('Input.insertText', { text: '위에 행 1개 삽입' }); await wait(2500);
  await h.enter(); await wait(3000);
  const a = await read('A' + row), b = await read('A' + (row + 1));
  if (a !== '' || b !== anchor) { say('🔴 row was not inserted as expected: A' + row + '=' + JSON.stringify(a) + ' A' + (row + 1) + '=' + JSON.stringify(b)); bad += 1; return; }
  const put = async (cell, v) => { const col = cell.replace(/\d+/, ''); const r = Number(cell.replace(/\D+/, '')); const t = await h.typeDown(col, r, [v], tab); if (!t.ok) { say('🔴 ' + cell + ' ' + t.why); bad += 1; } };
  await put('A' + row, name);
  for (const col of cols) { const v = f[col]; if (typeof v === 'string' && v.startsWith('=')) await put(col + row, v.replace(new RegExp('([A-Z]{1,2})' + row + '\\b', 'g'), '$1' + row)); }
  const after = {}; for (const col of ['A', ...cols]) after[col] = await read(col + row);
  say('new row ' + row + ' · ' + JSON.stringify(after)); say('row below · A' + (row + 1) + '=' + (await read('A' + (row + 1))) + ' E=' + (await read('E' + (row + 1))) + ' G=' + (await read('G' + (row + 1))));
  if (after.A !== name) bad += 1;
});
process.exit(bad ? 1 : 0);
