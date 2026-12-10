// 중부매일-주분류와-참조섹션-맞바꾼다.mjs — 주 분류가 정치·사회 등이고 스포츠·문화가 참조섹션에 걸린 기사를
// «스포츠·문화를 주 분류로, 원래 주 분류를 참조섹션으로» 한 번의 저장으로 맞바꾼다.
// 사장님 2026-12-10 「스포츠, 문화를 주분류로 하고, 나머지 분류를 참조섹션으로 수정해」
// ⛔ 승인된 기사만 다룬다. 제목·본문·기자·노출시간은 건드리지 않는다. 저장 뒤 다시 열어 확인한다. 요청 사이 5초 쉰다.
//   CDP_ROOT=http://[::1]:9222 node scripts/중부매일-주분류와-참조섹션-맞바꾼다.mjs [--한건 번호] [--시험]
//   대상: docs/자국/중부매일-네이버영역-월별-2026.json 의 스문중복(남길것 = 문화|스포츠)
import fs from 'node:fs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';
import { 서식주소, 상태글, 골라넣기글, 승인고르기글, 저장누르기글 } from './중부매일-기자와분류-바꾼다.mjs';

const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 목표1차 = { 문화: 'S1N4', 스포츠: 'S1N10' };
const 기록곳 = 'docs/자국/중부매일-주분류참조-맞바꾼기록-20261210.json';
const 기록 = fs.existsSync(기록곳) ? JSON.parse(fs.readFileSync(기록곳, 'utf8')) : [];
const 인자 = process.argv.slice(2);
const 한건 = 인자.includes('--한건') ? 인자[인자.indexOf('--한건') + 1] : null;
const 시험 = 인자.includes('--시험');

/* 참조 줄마다 select 값(코드)과 글을 읽는다 */
const 참조값읽기 = "(() => JSON.stringify([...document.querySelectorAll('#refer-section-list-div .refer-section-div')].map((d) => [...d.querySelectorAll('select')].map((s) => ({ 값: s.value, 글: ((s.selectedOptions[0] || {}).text || '').trim() })))))()";
/* i 번째 참조 줄의 j 번째 select 를 값으로 고른다 */
const 참조고르기 = (i, j, 값) => '(() => { const d = document.querySelectorAll("#refer-section-list-div .refer-section-div")[' + i + ']; if (!d) return "🔴 줄이 없다"; const s = d.querySelectorAll("select")[' + j + ']; if (!s) return "🔴 칸이 없다"; if (![...s.options].some((o) => o.value === ' + JSON.stringify(값) + ')) return "🔴 목록에 없다 " + [...s.options].map((o) => o.value).join(",").slice(0, 100); s.value = ' + JSON.stringify(값) + '; s.dispatchEvent(new Event("change", { bubbles: true })); return s.value === ' + JSON.stringify(값) + ' ? "골랐다" : "🔴 안 골라졌다"; })()';

async function 맞바꾸기(번호, 남길것) {
  return 새탭에서(서식주소(번호), async (붙음) => {
    const 대화글 = [];
    붙음.듣기('Page.javascriptDialogOpening', (p) => { 대화글.push(String((p && p.message) || '')); 붙음.보내기('Page.handleJavaScriptDialog', { accept: true }).catch(() => {}); });
    await 자리잡기(붙음, { 최대: 45000 }); await 쉰다(3500);
    const 전 = JSON.parse(String(await 재기(붙음, 상태글, 25000)));
    if (!전.승인) return { 된것: false, 말: '⏸ 미승인 기사라 건드리지 않았다' };
    const 목표 = 목표1차[남길것];
    if (전.섹션1 === 목표) return { 된것: true, 말: '이미 ' + 남길것 + '가 주 분류다 — 그대로', 전 };
    const 참조 = JSON.parse(String(await 재기(붙음, 참조값읽기, 25000)));
    const i = 참조.findIndex((줄) => 줄[0] && 줄[0].값 === 목표);
    if (i < 0) return { 된것: false, 말: '🔴 참조섹션에 ' + 남길것 + ' 줄이 없다 — ' + JSON.stringify(참조.map((줄) => 줄.map((c) => c.글).join('>'))), 전 };
    const 새2차 = 참조[i][1] && 참조[i][1].값;
    const 새연재 = 참조[i][2] && 참조[i][2].값;
    if (!새2차) return { 된것: false, 말: '🔴 참조 줄의 2차 값이 비었다', 전 };
    const 옛1 = 전.섹션1, 옛2 = 전.섹션2, 옛연재 = 전.연재;
    const 계획 = '주 ' + 옛1 + '/' + 옛2 + ' → ' + 목표 + '/' + 새2차 + ' · 참조 ' + i + '번 줄 ' + 목표 + '/' + 새2차 + ' → ' + 옛1 + '/' + 옛2;
    if (시험) return { 된것: true, 말: '시험 — ' + 계획, 전 };
    const 말 = [];
    let r = String(await 재기(붙음, 골라넣기글('#sectionCode', 목표), 25000)); if (r !== '골랐다') return { 된것: false, 말: '🔴 주 1차 ' + r, 전 }; await 쉰다(3000);
    r = String(await 재기(붙음, 골라넣기글('#subSectionCode', 새2차), 25000)); if (r !== '골랐다') return { 된것: false, 말: '🔴 주 2차 ' + r, 전 }; await 쉰다(2000);
    if (새연재) { r = String(await 재기(붙음, 골라넣기글('#serialCode', 새연재), 25000)); 말.push('연재 ' + r); await 쉰다(1000); }
    r = String(await 재기(붙음, 참조고르기(i, 0, 옛1), 25000)); if (r !== '골랐다') return { 된것: false, 말: '🔴 참조 1차 ' + r, 전 }; await 쉰다(3000);
    r = String(await 재기(붙음, 참조고르기(i, 1, 옛2), 25000)); if (r !== '골랐다') return { 된것: false, 말: '🔴 참조 2차 ' + r, 전 }; await 쉰다(1500);
    if (옛연재) { r = String(await 재기(붙음, 참조고르기(i, 2, 옛연재), 25000)); 말.push('참조연재 ' + r); await 쉰다(1000); }
    말.push('승인 ' + String(await 재기(붙음, 승인고르기글, 25000)));
    const 저장 = String(await 재기(붙음, 저장누르기글, 25000));
    if (저장 !== '눌렀다') return { 된것: false, 말: '🔴 저장 못 누름 ' + 저장, 전 };
    await 쉰다(9000);
    let 뒤주소 = ''; try { 뒤주소 = String(await 재기(붙음, 'location.href', 15000)); } catch (e) { 뒤주소 = '못 읽음 ' + String(e.message).slice(0, 60); }
    console.log('   저장 뒤 주소 ' + 뒤주소.slice(0, 120) + (대화글.length ? ' · 대화상자 ' + 대화글.join(' | ').slice(0, 160) : ''));
    await 붙음.보내기('Page.navigate', { url: 서식주소(번호) }).catch(() => {}); await 쉰다(4000); await 자리잡기(붙음, { 최대: 60000 }); await 쉰다(3500);
    const 뒤 = JSON.parse(String(await 재기(붙음, 상태글, 25000)));
    const 참조뒤 = JSON.parse(String(await 재기(붙음, 참조값읽기, 25000)));
    const 어긋남 = [];
    if (뒤.섹션1 !== 목표 || 뒤.섹션2 !== 새2차) 어긋남.push('주 분류 ' + 뒤.섹션1 + '/' + 뒤.섹션2);
    if (!참조뒤.some((줄) => 줄[0] && 줄[0].값 === 옛1 && 줄[1] && 줄[1].값 === 옛2)) 어긋남.push('참조섹션에 옛 주 분류가 없다');
    if (뒤.노출날 !== 전.노출날 || 뒤.노출시각 !== 전.노출시각) 어긋남.push('🔴 노출시간 바뀜');
    if (!뒤.승인) 어긋남.push('🔴 미승인으로 떨어짐');
    return { 된것: !어긋남.length, 말: (어긋남.length ? '🔴 ' + 어긋남.join(' · ') : '됐다 · ' + 뒤.섹션1글 + ' > ' + 뒤.섹션2글 + ' · 참조 ' + 참조뒤.map((줄) => 줄.map((c) => c.글).join('>')).join(' / ')) + ' ' + 말.join(' '), 전, 뒤, 계획 };
  });
}

const 대상 = JSON.parse(fs.readFileSync('docs/자국/중부매일-네이버영역-월별-2026.json', 'utf8')).스문중복
  .filter((x) => !한건 || x.번호 === 한건)
  .filter((x) => !기록.some((y) => y.번호 === x.번호 && y.된것 && !y.시험));
console.log('대상 ' + 대상.length + '건' + (시험 ? ' (시험 — 저장 안 함)' : ''));
let 된 = 0, 탈 = 0;
for (const x of 대상) {
  let r; try { r = await 맞바꾸기(x.번호, x.남길것); } catch (e) { r = { 된것: false, 말: String(e.message).slice(0, 140) }; }
  console.log((r.된것 ? '✅ ' : '🔴 ') + x.월 + '월 ' + x.번호 + ' ' + x.기자 + ' — ' + r.말);
  기록.push({ 번호: x.번호, 월: x.월, 남길것: x.남길것, 된것: !!r.된것, 시험, 말: r.말, 계획: r.계획 || null, 전: r.전 ? { 섹션1: r.전.섹션1, 섹션2: r.전.섹션2 } : null, 때: new Date().toLocaleString('ko-KR') });
  fs.writeFileSync(기록곳, JSON.stringify(기록, null, 1));
  if (r.된것) 된++; else 탈++;
  await 쉰다(5000);
}
console.log('끝 · 됨 ' + 된 + ' · 탈 ' + 탈);
process.exit(0);
