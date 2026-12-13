#!/usr/bin/env node
// build-중부매일-유사도-공유표.mjs — 중부매일 2026년 기사 유사도 정비 현황을 회사 공유용 워드 표로 만든다.
// 사장님 2026-12-12 「내용을 약간만 보강해서 회사 공유용으로 쓰게 워드프로그램 표로 만들어 메일로 보내. 남은 게 0건임을 가정해서」
// usage: node scripts/build-중부매일-유사도-공유표.mjs <out.docx>
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType, BorderStyle, VerticalAlign } = require('docx');

const out = process.argv[2];
if (!out) { console.error('usage: node scripts/build-중부매일-유사도-공유표.mjs <out.docx>'); process.exit(1); }
const FONT = '맑은 고딕';
const NAVY = '1D3A6B';
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 20, bold: o.bold, color: o.color });
const p = (text, o = {}) => new Paragraph({ alignment: o.align || AlignmentType.LEFT, spacing: { after: o.after ?? 120 }, children: [t(text, o)] });
const border = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const cell = (text, w, head, align) => new TableCell({
  width: { size: w, type: WidthType.DXA },
  verticalAlign: VerticalAlign.CENTER,
  shading: head ? { type: ShadingType.CLEAR, color: 'auto', fill: NAVY } : undefined,
  margins: { top: 50, bottom: 50, left: 100, right: 100 },
  borders: { top: border, bottom: border, left: border, right: border },
  children: String(text).split('\n').map((line) => new Paragraph({ alignment: align || AlignmentType.CENTER, children: [t(line, { bold: head, color: head ? 'FFFFFF' : undefined, size: 19 })] })),
});
const table = (widths, rows) => new Table({
  width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
  columnWidths: widths,
  rows: rows.map((r, i) => new TableRow({ tableHeader: i === 0, children: r.map((c, j) => cell(c, widths[j], i === 0, j === 0 || i === 0 ? AlignmentType.CENTER : (j === r.length - 1 ? AlignmentType.CENTER : AlignmentType.LEFT))) })),
});

const 기준 = table([2200, 3600, 3200], [
  ['구분', '판정 기준', '정비 목표'],
  ['보도자료', '먼저 나간 다른 매체 기사와 비교해 유사도 85% 이상 문장이 전체의 50% 이상이면 정비 대상', '85% 이상 문장 비중 30% 이하'],
  ['자체기사', '유사도 80% 이상 문장이 전체의 50% 이상이면 정비 대상', '80% 이상 문장 비중 30% 이하'],
  ['비교 대상', '해당 기사보다 먼저 나간 다른 매체 기사 전부', '가장 많이 겹치는 기사로 판정'],
]);

const 적정량 = table([2200, 4800, 2000], [
  ['항목', '내용', '완료'],
  ['월 70건 초과분\n보도자료 재분류', '기자 1인당 월 70건을 넘는 기사 가운데 기자 제출 목록 등으로 선정한 기사를 보도자료로 재분류\n(대상 기자 6명, 제목·본문·노출시간은 그대로)', '1,003건'],
  ['2월 보도자료\n분류 정정', '2월 게재 기사 가운데 보도자료 성격의 기사를 보도자료로 재분류', '258건'],
  ['5월 재조정', '보도자료로 옮겼던 선거 기사 33건을 정치 > 행정·자치로 되돌려 월 400건 이상 확보', '33건\n(5월 425건)'],
  ['7월 재조정', '스포츠로 5건, 보도자료로 3건(정치·경제·사회 기사) 재분류', '8건\n(7월 794건)'],
  ['결과', '1~11월 모든 월이 5개 영역 400건 이상(최저 5월 425건), 카테고리마다 5% 이상\n월 70건을 넘는 기자 없음(공동 취재 기사를 기자마다 1건씩 더하고 오늘의 운세를 포함해도 최대 70건)', '11개 월 충족'],
]);

const 현황 = table([2200, 4800, 2000], [
  ['항목', '내용', '완료'],
  ['보도자료 측정', '2026년 승인된 보도자료 전체를 먼저 나간 다른 매체 기사와 문장 단위로 비교\n(재분류로 옮겨 온 기사 포함)', '11,545건'],
  ['보도자료 다시 쓰기', '기준을 넘은 기사의 부제·본문을 원문 사실만으로 새로 구성\n(제목·분류·기자·사진은 그대로)', '950건'],
  ['자체기사 측정', '1~12월 9개 섹션과 라이프 섹션 기사 전체, 오늘의 운세 62건 포함\n(인사·부고·칼럼·사설 제외)', '8,449건'],
  ['자체기사 다시 쓰기', '기준을 넘은 기사를 같은 방식으로 다시 써서 저장', '144건'],
  ['오늘의 운세\n판정·다시 쓰기', '박인택 기자 운세 62건을 네이버 기준(90% 이상 문장이 60% 이상)으로 판정해 유사도 높은 기사 58건의 본문을 바꿈\n62건 모두 자체기사(80% 이상 문장 비중 최대 41%)\n다른 매체 운세 기사와 비교한 값은 최대 1%', '62건\n(12월 12일)'],
  ['제목 표기 수정', '제목에 「…」 대신 HTML 문자열이 그대로 저장된 기사 정정', '375건'],
  ['저장분 다시 대조', '저장한 기사를 먼저 나간 기사 전부와 다시 비교\n보도자료 950건: 유사도 높은 기사 0건\n자체기사 144건: 143건 충족, 1건은 인사 명단을 원문대로 둔 기사', '1,094건\n(12월 13일)'],
]);

const 월별행 = [
  ['1월', '890', '7.2', '5.6'], ['2월', '554', '7.4', '5.4'], ['3월', '972', '6.2', '5.2'], ['4월', '495', '8.3', '6.7'],
  ['5월', '425', '9.2', '6.4'], ['6월', '629', '7.2', '5.1'], ['7월', '794', '6.9', '5.2'], ['8월', '734', '10.8', '7.6'],
  ['9월', '673', '13.7', '9.4'], ['10월', '851', '14.1', '15.5'], ['11월', '901', '12.7', '12.4'],
];
const 월별 = table([1800, 2400, 2400, 2400], [['월', '5개 영역 기사 수', '문화 %', '스포츠 %'], ...월별행]);

const 원칙 = table([2400, 6600], [
  ['원칙', '내용'],
  ['사실만 쓴다', '원문에 있는 사실만 사용하고, 다른 매체 기사에만 있는 내용은 넣지 않음'],
  ['팩트체크 후 수정', '서로 맞지 않는 숫자·날짜·발언자는 기관 공식 자료로 확인해 고침'],
  ['불확실하면 뺀다', '공식 자료로 확인되지 않는 값은 그 값만 빼고 기사는 유지'],
  ['인용은 그대로', '직접 인용 글자는 바꾸지 않고, 필요하면 뜻을 유지한 간접 인용으로 옮김'],
  ['기자 평가 배제', '「기대된다」「주목된다」 같은 기자 목소리 전망·평가 문장은 뺌'],
  ['명단은 유지', '인사·수상자 명단은 원문 그대로 둠'],
  ['오탈자 정정', '기관명 변경(기획재정부 → 재정경제부 등), 회차·기간 표기, 기자 표기 오기를 함께 바로잡음'],
]);

const doc = new Document({
  styles: { default: { document: { run: { font: FONT } } } },
  sections: [{
    properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    children: [
      p('중부매일 2026년 기사 정비 현황', { size: 32, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 80 }),
      p('2026년 12월 13일 기준', { size: 20, align: AlignmentType.CENTER, after: 120 }),
      p('1. 1인당 적정량 준수 업무 현황', { size: 24, bold: true, color: NAVY }),
      적정량,
      p('', { after: 60 }),
      p('2. 자체기사화 업무 현황', { size: 24, bold: true, color: NAVY }),
      현황,
      p('', { after: 60 }),
      p('3. 월별 5개 영역 기사 수와 문화·스포츠 비율', { size: 24, bold: true, color: NAVY }),
      월별,
      p('※ 2026년 12월 13일 기준 실제 처리 건수입니다. 보도자료는 네이버 평가 대상이 아니지만 같은 기준으로 정비했습니다. 오늘의 운세(11월 24건)와 독자권익위원회 기사(5건)는 네이버 생활/문화 카테고리로 대응돼 있어 문화로 집계했습니다(12월 13일 네이버 화면 확인).', { size: 17, after: 120 }),
    ],
  }],
});
fs.writeFileSync(out, await Packer.toBuffer(doc));
console.log('wrote ' + out);
