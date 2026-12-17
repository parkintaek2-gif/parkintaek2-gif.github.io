// 중부매일 2026년 심층보도 판정표(본문을 읽고 판정)를 엑셀로 만든다. 쓰는 법: node 이파일 <final.json> <out.xlsx>
// 기준: 네이버 제휴 규정의 심층보도 정의 + 지난 심사 만점 제출본 24편. 선거는 정치, 정치와 사회는 따로 집계(사장님 2026-12-17)
import fs from 'node:fs';
import { 통만든다, 적는다 } from './lib/xlsx-쓴다.mjs';
const { rows, tab, tabA, tabU } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const 통 = 통만든다();
const h = (v) => ({ v, 꼴: '머리' }); const L = (v) => ({ v, 꼴: '글왼쪽' }); const C = (v) => ({ v, 꼴: '글' });
const N = (v) => ({ v, 꼴: v ? '수' : '빨강수' });
const 합 = (f, v) => {
  // 값 없이 수식만 넣으면 휴대폰·미리보기에서 빈 칸으로 보인다(2026-12-17 사장님 지적). 값이 없으면 파일을 만들지 않는다
  if (!Number.isFinite(v)) throw new Error(`합계 값이 없다: ${f}`);
  return { f, v, 꼴: '굵은수' };
};
const 갈래 = Object.keys(tab);
const a = 통.새장('월별 편수');
a.너비([13, 14, ...Array(12).fill(7), 9]); a.틀고정('C2');
a.줄(['판정', '카테고리', ...Array.from({ length: 12 }, (_, i) => `${i + 1}월`), '합계'].map(h));
let 줄 = 1;
const 더하기 = (xs) => xs.reduce((x, y) => x + y, 0);
const 합친 = Object.fromEntries(갈래.map((k) => [k, tab[k].map((v, i) => v + tabA[k][i])]));
for (const [이름, 표] of [['인정+보완', 합친], ['인정 가능', tab], ['보완 후보', tabA], ['불확실', tabU]]) {
  const 첫 = 줄 + 1;
  for (const k of 갈래) { 줄 += 1; a.줄([C(이름), { v: k, 꼴: '굵은글' }, ...표[k].map(N), 합(`SUM(C${줄}:N${줄})`, 더하기(표[k]))]); }
  줄 += 1;
  const 월합 = Array.from({ length: 12 }, (_, m) => 더하기(갈래.map((k) => 표[k][m])));
  a.줄([{ v: 이름, 꼴: '굵은글' }, { v: '합계', 꼴: '굵은글' }, ...[...월합, 더하기(월합)].map((v, i) => { const c = 'CDEFGHIJKLMNO'[i]; return 합(`SUM(${c}${첫}:${c}${줄 - 1})`, v); })]);
}
a.줄([{ v: '12월은 16일까지입니다. 김성식·조혁연 기자의 9~12월 연재는 기획보도로 생활/문화에 넣었습니다.', 꼴: '주석' }]);
// 월마다 가치가 높은 기사부터 위에 놓는다(사장님 2026-12-17). 순위는 자료의 rk(월 전체)·ck(카테고리 안)
const 구분 = (r) => (r.g === 'A' ? '우수' : r.g === 'B' ? '인정' : r.p === '보완' ? '보완 후보' : r.g || r.p);
const 목록 = (이름, 판정, 순위) => {
  const s = 통.새장(이름);
  s.너비([7, 7, ...(순위 ? [10] : []), 13, 78, 14, 66, 20, 26, 20, 14, 36, 44, 58]); s.틀고정('C2');
  s.줄(['월', 순위 ? '순위' : 'No.', ...(순위 ? ['카테고리 안 순위'] : []), '카테고리', '기사 제목', '구분', '판정 사유', '기자', '기자 이메일', '송고 시간', '현재 분류', '연재명', '비고', '기사 URL'].map(h));
  rows.filter((r) => 판정.includes(r.p)).forEach((r, i) => s.줄([C(`${r.m}월`), { v: 순위 ? r.rk : i + 1, 꼴: 순위 ? '굵은수' : '수' }, ...(순위 ? [{ v: r.ck, 꼴: '수' }] : []), C(r.cat), L(r.t), C(구분(r)), L(r.why), C(r.rep), C(r.em), C(r.d), C(r.sec), L(r.ser), L(r.nt), L(`https://www.jbnews.com/news/articleView.html?idxno=${r.n}`)]));
};
목록('월별 가치 순위', ['인정', '보완'], true); 목록('불확실', ['불확실']); 목록('제외', ['제외']);
적는다(통, process.argv[3]);
