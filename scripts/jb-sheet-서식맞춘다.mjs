// jb-sheet-서식맞춘다.mjs — 「12월~ 기사량」 시트의 새 열(H~J)에 기존 열(G)의 서식만 입힌다. 값은 건드리지 않는다.
// 사장님 2026-12-09 「새 항목들을 현재 표 스타일에 맞춰야지」
//   node scripts/jb-sheet-서식맞춘다.mjs <본뜰 범위> <입힐 범위> <찍을 파일.png>
//   예: node scripts/jb-sheet-서식맞춘다.mjs G1:G40 H1:J40 out.png
import fs from 'node:fs';
import { 새탭에서, 자리잡기 } from './lib/cdp.mjs';
import { 시트손 } from './lib/gs-type.mjs';

const 시트id = '18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA';
const 시트gid = '1747466165';
const 시트이름 = '12월~ 기사량';
const [본뜰, 입힐, 찍을] = process.argv.slice(2);
if (!/^[A-Z]+\d+:[A-Z]+\d+$/.test(본뜰 || '') || !/^[A-Z]+\d+:[A-Z]+\d+$/.test(입힐 || '')) { console.log('범위 둘을 준다 (예: G1:G40 H1:J40)'); process.exit(1); }
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));

await 새탭에서('https://docs.google.com/spreadsheets/d/' + 시트id + '/edit#gid=' + 시트gid, async (c) => {
  const h = 시트손(c);
  await 자리잡기(c, { 최대: 60000 }); await 쉰다(9000);
  await c.보내기('Page.bringToFront', {}).catch(() => {});
  const 값읽기 = async (칸들) => { const o = {}; for (const k of 칸들) o[k] = (await h.go(k)).bar; return o; };
  const 볼칸 = ['H1', 'I1', 'J1', 'H6', 'I6', 'J6', 'I11', 'J11'];
  const 전 = await 값읽기(볼칸);
  const a = await h.go(본뜰);
  if (a.tab !== 시트이름 || a.box !== 본뜰) { console.log('🔴 본뜰 범위를 고르지 못했다 ' + a.tab + ' ' + a.box); return; }
  await h.key('c', 'KeyC', 67, 2); await 쉰다(900);                      /* Ctrl+C */
  const b = await h.go(입힐);
  if (b.tab !== 시트이름 || b.box !== 입힐) { console.log('🔴 입힐 범위를 고르지 못했다 ' + b.tab + ' ' + b.box); return; }
  await h.key('v', 'KeyV', 86, 3); await 쉰다(2500);                     /* Ctrl+Alt+V — 서식만 붙여넣기 */
  await h.key('Escape', 'Escape', 27); await 쉰다(500);
  const 뒤 = await 값읽기(볼칸);
  const 달라진 = 볼칸.filter((k) => 전[k] !== 뒤[k]);
  console.log(달라진.length ? '🔴 값이 달라졌다 ' + 달라진.map((k) => k + ': ' + 전[k] + ' → ' + 뒤[k]).join(' · ') : '✔ 값은 그대로다 ' + JSON.stringify(뒤));
  await h.go('A1'); await 쉰다(3000);
  if (찍을) { const p = await c.보내기('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(찍을, Buffer.from(p.data, 'base64')); console.log('찍었다 ' + 찍을); }
  await 쉰다(3000);
});
