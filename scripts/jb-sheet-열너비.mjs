// jb-sheet-열너비.mjs — 「12월~ 기사량」 시트의 열 머리 경계를 끌어 열 너비를 넓힌다. 값은 건드리지 않는다.
//   node scripts/jb-sheet-열너비.mjs "x,y,넓힐픽셀" ["x,y,넓힐픽셀" …] <찍을 파일.png>
//   오른쪽 열부터 준다(왼쪽 경계의 자리가 밀리지 않게). x,y 는 화면에 찍힌 열 머리 경계의 자리다.
import fs from 'node:fs';
import { 새탭에서, 자리잡기 } from './lib/cdp.mjs';

const 시트id = '18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA';
const 시트gid = '1747466165';
const 인자 = process.argv.slice(2);
const 찍을 = 인자.filter((a) => /\.png$/.test(a))[0];
const 끌것 = 인자.filter((a) => /^\d+,\d+,-?\d+$/.test(a)).map((a) => a.split(',').map(Number));
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));

await 새탭에서('https://docs.google.com/spreadsheets/d/' + 시트id + '/edit#gid=' + 시트gid, async (c) => {
  await 자리잡기(c, { 최대: 60000 }); await 쉰다(12000);
  await c.보내기('Page.bringToFront', {}).catch(() => {});
  const 쥐 = (type, x, y, 눌림) => c.보내기('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !눌림 ? 'none' : 'left', buttons: 눌림 ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
  for (const [x, y, d] of 끌것) {
    await 쥐('mouseMoved', x - 6, y, false); await 쉰다(200);
    await 쥐('mouseMoved', x, y, false); await 쉰다(500);
    await 쥐('mousePressed', x, y, true); await 쉰다(300);
    const 걸음 = 8;
    for (let i = 1; i <= 걸음; i += 1) { await 쥐('mouseMoved', x + Math.round((d * i) / 걸음), y, true); await 쉰다(80); }
    await 쥐('mouseReleased', x + d, y, false); await 쉰다(900);
    console.log('끌었다 ' + x + ' → ' + (x + d));
  }
  await 쉰다(2500);
  if (찍을) { const p = await c.보내기('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(찍을, Buffer.from(p.data, 'base64')); console.log('찍었다 ' + 찍을); }
  await 쉰다(3000);
});
