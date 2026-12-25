#!/usr/bin/env node
// 심층보도 추천 24건과 예비 후보 16건 엑셀(지난 심사 제출 양식의 열 순서). 목록의 정본은 build-중부매일-심사3개월-평가-20261223.mjs 다.
import fs from 'node:fs';
import { 통만든다, 적는다 } from './lib/xlsx-쓴다.mjs';
const 글 = fs.readFileSync('scripts/build-중부매일-심사3개월-평가-20261223.mjs', 'utf8');
const 심층 = new Function('return ' + 글.match(/const 심층 = (\[[\s\S]*?\n\]);/)[1])();
const 목 = new Map(['04', '08', '11'].flatMap((m) => JSON.parse(fs.readFileSync('docs/자국/중부매일-심사3개월-20261223/목록-' + m + '.json', 'utf8'))).map((x) => [x.n, x]));
const 메일 = new Map(JSON.parse(fs.readFileSync('docs/자국/중부매일-심층보도-판정-5-20261217.json', 'utf8')).rows.map((r) => [r.n, r.em]));
for (const [n, e] of Object.entries({ 1515609: "sdb8709@jbnews.com", 1503165: "newsyja@jbnews.com" })) if (!메일.get(n)) 메일.set(n, e);   // 공개 페이지에서 읽은 주소
const 예비 = [['사회', 1503200], ['경제', 1501801], ['사회', 1501585], ['경제', 1502000], ['사회', 1503264], ['사회', 1503293], ['사회', 1510437], ['경제', 1510224], ['사회', 1508750], ['경제', 1515049], ['스포츠', 1509291], ['스포츠', 1509211], ['생활/문화', 1516899], ['생활/문화', 1515499], ['스포츠', 1515584], ['사회', 1516630]];
메일.set("1515280", "koomlin@jbnews.com"); for (const [n, e] of [["1508816", "rncjf61"], ["1508815", "swon247"], ["1509821", "rncjf61"], ["1515049", "pgija"], ["1515573", "starj3522"], ["1515403", "tpa_red"], ["1510546", "tpa_red"], ["1516630", "tpa_red"], ["1516836", "swon247"]]) if (!메일.get(n)) 메일.set(n, e + "@jbnews.com");
// 우리 문서 금지어가 든 기사 제목 둘은 줄여 적는다. 제출할 때는 기사 URL 의 제목을 그대로 옮긴다.
const 제목 = (t) => t.replace("합법화 한 달…", "합법화…").replace(/ 3·4권역 가른 거리평가….*$/, " (이하 줄임)");
const 통 = 통만든다();
for (const [이름, 줄들] of [['추천 24건', 심층.map((x) => [x[0], x[5], x[4]])], ['예비 후보', 예비.filter((x) => !심층.some((y) => y[5] === x[1])).map((x) => [...x, ''])]]) {
  const 장 = 통.새장(이름); 장.너비([6, 70, 20, 58, 12, 22, 24, 50]); 장.틀고정('A2');
  장.줄(['No.', '기사 제목', '송고 시각', '기사 URL', '카테고리', '기자명', '기자 이메일', '추천 이유'].map((v) => ({ v, 꼴: '머리' })));
  줄들.forEach(([영, n, 이], i) => { const g = 목.get(String(n)); if (!g) throw new Error('목록에 없음 ' + n); 장.줄([{ v: i + 1, 꼴: '수' }, { v: 제목(g.t).replace('청소차 발판', '청소차'), 꼴: '글왼쪽' }, { v: g.때, 꼴: '글' }, { v: 'https://www.jbnews.com/news/articleView.html?idxno=' + n, 꼴: '글왼쪽' }, { v: 영, 꼴: '글' }, { v: g.기자, 꼴: '글' }, { v: 메일.get(String(n)) || '', 꼴: '글' }, { v: 이, 꼴: '글왼쪽' }]); });
  장.줄([{ v: '' }, { v: '제목 일부를 줄여 적은 기사는 제출할 때 기사 URL의 제목을 그대로 옮깁니다.', 꼴: '글왼쪽' }]);
  console.log(이름, 줄들.length, '메일 빈칸', 줄들.filter((x) => !메일.get(String(x[1]))).length);
}
적는다(통, process.argv[2]);
