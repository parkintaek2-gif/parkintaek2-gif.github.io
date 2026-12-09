// jb-sheet-머리글-본다.mjs — 구글 시트 「12월~ 기사량」의 1줄 머리글과 몇 줄의 수식 줄 값을 읽는다(읽기만).
//   node scripts/jb-sheet-머리글-본다.mjs [줄,줄,…]
import { 새탭에서, 자리잡기 } from './lib/cdp.mjs';
import { 시트손 } from './lib/gs-type.mjs';

const 시트id = '18rEcErHG_PyVPy94ycAqSFLwXcXxtl-FXCoJkQ9tWpA';
const 시트gid = '1747466165';
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 줄들 = (process.argv[2] || '1,2,3,11,25').split(',').map(Number);
const 열이름 = (i) => (i < 26 ? String.fromCharCode(65 + i) : 'A' + String.fromCharCode(65 + i - 26));

await 새탭에서('https://docs.google.com/spreadsheets/d/' + 시트id + '/edit#gid=' + 시트gid, async (c) => {
  const h = 시트손(c);
  await 자리잡기(c, { 최대: 60000 }); await 쉰다(7000);
  await c.보내기('Page.bringToFront', {}).catch(() => {});
  let 끝열 = 0;
  for (const 줄 of 줄들) {
    const 칸들 = [];
    for (let i = 0; i < 16; i += 1) {
      const s = await h.go(열이름(i) + 줄);
      if (줄 === 1 && !s.bar && i > 3) { 끝열 = i; break; }
      if (줄 !== 1 && 끝열 && i >= 끝열) break;
      칸들.push(열이름(i) + '=' + s.bar);
    }
    console.log(줄 + '줄 | ' + 칸들.join(' | '));
  }
});
