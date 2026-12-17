// 중부매일 2026년 심층보도 판정표(본문을 읽고 판정)를 엑셀로 만든다. 쓰는 법: node 이파일 <final.json> <out.xlsx>
// 기준: 네이버 제휴 규정의 심층보도 정의 + 지난 심사 만점 제출본 24편. 선거는 정치, 정치와 사회는 따로 집계(사장님 2026-12-17)
import fs from 'node:fs';
import { 통만든다, 적는다 } from './lib/xlsx-쓴다.mjs';
const { rows, tab, un, ex } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const 통 = 통만든다();
const h = (v) => ({ v, 꼴: '머리' }); const L = (v) => ({ v, 꼴: '글왼쪽' }); const C = (v) => ({ v, 꼴: '글' });
const N = (v) => ({ v, 꼴: v ? '수' : '빨강수' });
const 합 = (f) => ({ f, 꼴: '굵은수' });
const 갈래 = Object.keys(tab);
const a = 통.새장('월별 인정 가능 편수');
a.너비([24, ...Array(12).fill(7), 9]); a.틀고정('B2');
a.줄(['카테고리', ...Array.from({ length: 12 }, (_, i) => `${i + 1}월`), '합계'].map(h));
갈래.forEach((k, i) => a.줄([{ v: k, 꼴: '굵은글' }, ...tab[k].map(N), 합(`SUM(B${i + 2}:M${i + 2})`)]));
const 끝 = 갈래.length + 1;
a.줄([{ v: '인정 가능 합계', 꼴: '굵은글' }, ...'BCDEFGHIJKLMN'.split('').map((c) => 합(`SUM(${c}2:${c}${끝})`))]);
a.줄([C('불확실'), ...un.map((v) => ({ v, 꼴: '수' })), 합(`SUM(B${끝 + 2}:M${끝 + 2})`)]);
a.줄([C('제외'), ...ex.map((v) => ({ v, 꼴: '수' })), 합(`SUM(B${끝 + 3}:M${끝 + 3})`)]);
a.줄([{ v: '12월은 16일까지입니다. 김성식·조혁연 기자의 9~12월 연재는 기획보도로 생활/문화에 넣었습니다.', 꼴: '주석' }]);
const b = 통.새장('심사 3개월별 조건');
b.너비([14, 12, ...갈래.map(() => 11), 16, 44]); b.틀고정('B2');
b.줄(['심사 3개월', '인정 가능', ...갈래, '24편 이상', '1편도 없는 카테고리(5개 기준)'].map(h));
for (let s = 0; s < 10; s += 1) {
  const 수 = 갈래.map((k) => tab[k].slice(s, s + 3).reduce((x, y) => x + y, 0));
  const 계 = 수.reduce((x, y) => x + y, 0);
  const 빈 = 갈래.slice(0, 5).filter((_, i) => !수[i]);
  b.줄([{ v: `${s + 1}~${s + 3}월`, 꼴: '굵은글' }, { v: 계, 꼴: '굵은수' }, ...수.map(N), C(계 >= 24 ? '충족' : '부족'), { v: 빈.join(', ') || '없음', 꼴: 빈.length ? '빨강글' : '글' }]);
}
const 목록 = (이름, 판정) => {
  const s = 통.새장(이름);
  s.너비([6, 7, 78, 20, 58, 13, 20, 26, 14, 11, 60, 36, 40]); s.틀고정('D2');
  s.줄(['No.', '월', '기사 제목', '송고 시간', '기사 URL', '카테고리', '기자', '기자 이메일', '현재 분류', '구분', '판정 사유', '연재명', '비고'].map(h));
  rows.filter((r) => r.p === 판정).forEach((r, i) => s.줄([{ v: i + 1, 꼴: '수' }, C(`${r.m}월`), L(r.t), C(r.d), L(`https://www.jbnews.com/news/articleView.html?idxno=${r.n}`), C(r.cat), C(r.rep), C(r.em), C(r.sec), C(r.g === 'A' ? '우수' : r.g === 'B' ? '인정' : r.g || r.p), L(r.why), L(r.ser), L(r.nt)]));
};
목록('인정 가능', '인정'); 목록('불확실', '불확실'); 목록('제외', '제외');
적는다(통, process.argv[3]);
