// jb-sheet-names-check.mjs - read the reporter-name column of the December sheet and compare with the names recorded by the 01:00 run.
// usage: node scripts/jb-sheet-names-check.mjs [--fix]   (--fix types the recorded name back into cells that differ)
import fs from 'node:fs';
import { 새탭에서, 자리잡기 } from './lib/cdp.mjs';
import { 시트손 } from './lib/gs-type.mjs';
const id = '18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA', gid = '1747466165', tab = '12월~ 기사량';
const dir = 'docs/자국/' + fs.readdirSync('docs/자국').find((d) => d.includes('시트-일일')) + '/';
const rec = JSON.parse(fs.readFileSync(dir + fs.readdirSync(dir).filter((x) => /^d{4}-dd-dd.json$/.test(x)).sort().pop(), 'utf8'));
const want = {}; for (const c of rec.칸) { const m = String(c.칸).match(/^E(\d+)$/); if (m) want[m[1]] = c.기자; }
const fix = process.argv.includes('--fix');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서('https://docs.google.com/spreadsheets/d/' + id + '/edit#gid=' + gid, async (c) => {
  const h = 시트손(c);
  await 자리잡기(c, { 최대: 60000 }); await wait(7000);
  await c.보내기('Page.bringToFront', {}).catch(() => {});
  const read = async (cell) => { let prev = null; for (let k = 0; k < 8; k += 1) { const s = await h.go(cell); if (s.box === cell && s.tab === tab) { if (prev !== null && prev === s.bar) return s.bar; prev = s.bar; } else prev = null; await wait(400); } return null; };
  const rows = Object.keys(want).map(Number).sort((a, b) => a - b);
  for (const r of [...rows, rows[rows.length - 1] + 1, rows[rows.length - 1] + 2]) {
    const a = await read('A' + r);
    const w = want[r];
    const ok = w === undefined ? (a === '' || a === null ? 'empty' : 'EXTRA') : (a === w || a === w + ' 기자' ? 'ok' : 'DIFF');
    let extra = '';
    if (ok !== 'ok' && ok !== 'empty') { const hh = await read('H' + r), ii = await read('I' + r), jj = await read('J' + r), ee = await read('E' + r); extra = ' E=' + ee + ' H=' + hh + ' I=' + ii + ' J=' + jj; }
    if (ok !== 'ok') console.log('A' + r + ' sheet=[' + a + '] want=[' + w + '] ' + ok + extra);
    if (fix && ok === 'DIFF') { await h.typeDown('A', r, [w], tab); await wait(1500); console.log('  fixed -> [' + (await read('A' + r)) + ']'); }
  }
  console.log('checked rows ' + rows[0] + '-' + rows[rows.length - 1]);
});
