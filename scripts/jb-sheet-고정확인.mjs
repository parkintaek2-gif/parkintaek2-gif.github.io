// jb-sheet-고정확인.mjs — 「12월~ 기사량」 시트를 오른쪽 끝(J열 뒤)으로 옮긴 화면을 찍어, 기자명 열이 고정돼 보이는지 확인한다(읽기만).
//   node scripts/jb-sheet-고정확인.mjs <찍을.png>
import fs from 'node:fs';
import { 새탭에서, 자리잡기 } from './lib/cdp.mjs';

const 찍을 = process.argv[2];
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
await 새탭에서('https://docs.google.com/spreadsheets/d/18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA/edit#gid=1747466165&range=Z5', async (c) => {
  await 자리잡기(c, { 최대: 60000 }); await 쉰다(12000);
  await c.보내기('Page.bringToFront', {}).catch(() => {});
  for (let i = 0; i < 6; i += 1) { await c.보내기('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 700, y: 350, deltaX: 400, deltaY: 0 }); await 쉰다(400); }
  await 쉰다(1500);
  const p = await c.보내기('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(찍을, Buffer.from(p.data, 'base64')); console.log('찍었다 ' + 찍을);
});
