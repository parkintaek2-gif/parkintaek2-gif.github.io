/**
 * 중부매일-전면데스킹-원문-받는다.mjs — 전면 데스킹 대상 기사의 원문(제목·부제·본문·사진설명)을 CMS 수정 서식에서 읽어 저장한다. 읽기만 한다.
 * 사장님 2026-12-08 「전면 데스킹해서 분류 바꿔」
 *   node scripts/중부매일-전면데스킹-원문-받는다.mjs            (대상 전체. 이미 받은 것은 건너뛴다)
 * 대상: docs/자국/중부매일-전면데스킹-20261208/대상.json
 * 결과: docs/자국/중부매일-전면데스킹-20261208/원문/<번호>.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { 서식주소, 상태글, 본문읽는글 } from './중부매일-기자와분류-바꾼다.mjs';
import { 새탭에서, 자리잡기, 재기 } from './lib/cdp.mjs';

const 곳 = 'docs/자국/중부매일-전면데스킹-20261208/';
const 원문폴더 = process.env.JB_ORIG_FOLDER || '원문';
fs.mkdirSync(곳 + 원문폴더, { recursive: true });
/* JB_DESK_TARGET — 다른 대상 파일(예: 보도자료 85% 맞추기, 사장님 2026-12-11)을 줄 때 */
const 대상 = JSON.parse(fs.readFileSync(process.env.JB_DESK_TARGET || (곳 + '대상.json'), 'utf8'));
const 쉰다 = (ms) => new Promise((r) => setTimeout(r, ms));
const 더읽는글 = [
  '(() => {',
  '  const v = (q) => { const e = document.querySelector(q); return e ? String(e.value || "") : null; };',
  '  const 칸 = [...document.querySelectorAll("input[type=text], textarea")].filter((e) => e.name && e.value && e.value.length > 3)',
  '    .map((e) => ({ 이름: e.name, id: e.id, 길이: e.value.length, 앞: e.value.slice(0, 80) }));',
  '  let 원본 = null; try { 원본 = CKEDITOR.instances.FCKeditor1.getData(); } catch (e) { 원본 = null; }',
  '  return JSON.stringify({ 부제: v("#subTitle"), 요약: v("#summary"), 키워드: v("#keyword"), 원본HTML: 원본 ?? v("#FCKeditor1"), 칸 });',
  '})()',
].join('\n');

let 받음 = 0; let 탈 = 0;
for (const x of 대상) {
  const 파일 = path.join(곳, 원문폴더, x.번호 + '.json');
  if (fs.existsSync(파일)) continue;
  let r = null;
  try {
    r = await 새탭에서(서식주소(x.번호), async (c) => {
      await 자리잡기(c, { 최대: 45000 }); await 쉰다(3500);
      const 상태 = JSON.parse(String(await 재기(c, 상태글, 25000)));
      const 본 = JSON.parse(String(await 재기(c, 본문읽는글, 25000)));
      const 더 = JSON.parse(String(await 재기(c, 더읽는글, 25000)));
      return { 상태, 본문: 더.원본HTML, 부제: 더.부제, 요약: 더.요약, 키워드: 더.키워드 };
    });
  } catch (e) { r = null; console.log('🔴 ' + x.번호 + ' ' + String(e.message).slice(0, 80)); }
  if (r && r.상태 && r.상태.제목 && r.본문) {
    fs.writeFileSync(파일, JSON.stringify({ ...x, ...r, 받은때: new Date().toLocaleString('sv-SE') }, null, 1));
    받음 += 1;
    console.log('받음 ' + x.번호 + ' · 본문 ' + r.본문.length + '자 · ' + r.상태.제목.slice(0, 30));
  } else { 탈 += 1; console.log('🔴 못 읽음 ' + x.번호); }
  await 쉰다(5000);
}
console.log('끝 · 받음 ' + 받음 + ' · 탈 ' + 탈 + ' · 대상 ' + 대상.length);
