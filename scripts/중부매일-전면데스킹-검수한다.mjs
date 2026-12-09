/**
 * 중부매일-전면데스킹-검수한다.mjs — 다시 쓴 원고를 원문과 기계로 대조한다. 읽기만 한다.
 *  ① 겹침: 새 본문의 8글자 조각 가운데 원문에도 있는 비율(공백·문장부호 제외, 직접 인용은 빼고 잰다)
 *  ② 숫자: 새 원고의 숫자가 원문(본문·제목·부제·사진설명) 또는 더한사실에 있는가
 *  ③ 인용: 큰따옴표 안 글이 원문에 그대로 있는가
 *  ④ 금지 표현, 문단 수, 제목 길이
 *   node scripts/중부매일-전면데스킹-검수한다.mjs            (고친것 전체)
 */
import fs from 'node:fs';
const D = 'docs/자국/중부매일-전면데스킹-20261208/';
const 묶음 = {};
for (const f of fs.readdirSync(D + '묶음')) for (const x of JSON.parse(fs.readFileSync(D + '묶음/' + f, 'utf8'))) 묶음[x.번호] = x;
const 다듬 = (t) => String(t).replace(/[\s.,·…'"‘’“”()\[\]［］<>《》「」『』~\-–—:;!?/]/g, '');
const 조각 = (t, n = 8) => { const s = 다듬(t); const o = new Set(); for (let i = 0; i + n <= s.length; i += 1) o.add(s.slice(i, i + n)); return o; };
const 인용들 = (t) => [...String(t).matchAll(/[“"]([^“”"]{6,})[”"]/g)].map((m) => m[1].trim());
const 숫자들 = (t) => [...String(t).matchAll(/[0-9][0-9,.]*/g)].map((m) => m[0].replace(/[,.]$/, '').replace(/,/g, ''));
const 금지 = ['관계자', '과의', '와의', '기대된다', '주목된다', '성료', '귀추', '전망이다', '보인다'];

const 줄 = []; let 통과 = 0; let 버림 = 0; let 걸림 = 0;
for (const f of fs.readdirSync(D + '고친것').filter((x) => x.endsWith('.json')).sort()) {
  let g;
  try { g = JSON.parse(fs.readFileSync(D + '고친것/' + f, 'utf8')); } catch { 줄.push(f + ' 🔴 JSON 이 아니다'); 걸림 += 1; continue; }
  const o = 묶음[g.번호];
  if (!o) { 줄.push(g.번호 + ' 🔴 묶음에 없는 번호'); 걸림 += 1; continue; }
  if (g.버림) { 버림 += 1; 줄.push(g.번호 + ' ⏸ 버림 — ' + String(g.버림이유).slice(0, 90)); continue; }
  const 새글 = [g.제목, g.부제, ...(g.문단 || [])].join(' ');
  const 새본문 = (g.문단 || []).join(' ');
  const 원 = [o.원제목, o.원부제, o.원본문, ...(o.사진설명 || [])].join(' ');
  const 탈 = [];
  // ① 겹침 — 인용을 뺀 본문으로 잰다
  let 인용뺀 = 새본문; for (const q of 인용들(새본문)) 인용뺀 = 인용뺀.split(q).join(' ');
  const a = 조각(인용뺀); const b = 조각(o.원본문);
  let 겹 = 0; for (const s of a) if (b.has(s)) 겹 += 1;
  const 겹침 = a.size ? Math.round((겹 / a.size) * 100) : 100;
  if (겹침 >= 30) 탈.push('겹침 ' + 겹침 + '%');
  // ② 숫자
  const 원숫자 = new Set(숫자들(원 + ' ' + (g.더한사실 || []).map((x) => x.사실).join(' ') + ' ' + o.날짜));
  const 새숫자 = [...new Set(숫자들(새글))].filter((n) => !원숫자.has(n));
  if (새숫자.length) 탈.push('원문에 없는 숫자 ' + 새숫자.join(','));
  // ③ 인용
  const 원다듬 = 다듬(원);
  const 틀린인용 = 인용들(새글).filter((q) => !원다듬.includes(다듬(q)));
  if (틀린인용.length) 탈.push('원문과 다른 인용 ' + 틀린인용.length + '개: ' + 틀린인용[0].slice(0, 30));
  // ④ 표현·형식
  const 쓴금지 = 금지.filter((w) => 새글.includes(w));
  if (쓴금지.length) 탈.push('표현 ' + 쓴금지.join(','));
  if (!g.문단 || g.문단.length < 4) 탈.push('문단 ' + (g.문단 ? g.문단.length : 0));
  if (/\n/.test(g.부제 || '')) 탈.push('부제 줄바꿈');
  if ((g.제목 || '').length > 42) 탈.push('제목 ' + g.제목.length + '자');
  if (새글.includes('중부매일') && /기자[］\]]/.test(새글)) 탈.push('기자 표기가 들어 있다');
  const 길이비 = Math.round((다듬(새본문).length / Math.max(1, 다듬(o.원본문).length)) * 100);
  if (탈.length) 걸림 += 1; else 통과 += 1;
  줄.push(g.번호 + ' ' + (탈.length ? '🔴 ' + 탈.join(' · ') : '🟢') + ' | 겹침 ' + 겹침 + '% · 길이 ' + 길이비 + '% · 더한사실 ' + (g.더한사실 || []).length + ' | ' + g.제목);
}
console.log(줄.join('\n'));
console.log('통과 ' + 통과 + ' · 걸림 ' + 걸림 + ' · 버림 ' + 버림);
