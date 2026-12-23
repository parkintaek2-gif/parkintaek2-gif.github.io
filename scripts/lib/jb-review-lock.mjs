// jb-review-lock.mjs — 네이버 심사 대상 월(2026년 4·8·11월) 기사의 CMS 수정을 막는다.
// 사장님 2026-12-23 「심사대상기간 기사는 수정하지 마라」. 본문·제목·기자명·분류·사진 모두. 읽기는 막지 않는다.
// 목록: docs/자국/중부매일-심사3개월-20261223/목록-04·08·11.json. 풀 때는 사장님 지시를 받고 이 파일을 고친다.
import fs from 'node:fs';
const dir = new URL('../../docs/자국/중부매일-심사3개월-20261223/', import.meta.url);
let set;
export function 심사대상인가(n) {
  if (!set) set = new Set(['04', '08', '11'].flatMap((m) => JSON.parse(fs.readFileSync(new URL('목록-' + m + '.json', dir), 'utf8'))).map((x) => String(x.n)));
  return set.has(String(n));
}
export function 심사대상이면멈춘다(글) {
  const t = String(글 || ''); if (!/adminArticleWriteForm\.html|ArticleDelete|articleDelete|articleRecognition/.test(t)) return;
  for (const m of t.matchAll(/idxno=(\d{6,8})/g)) if (심사대상인가(m[1])) throw new Error('심사 대상 월 기사라 열지 않는다: ' + m[1] + ' (사장님 2026-12-23 수정 금지)');
}
