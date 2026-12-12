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

const 적정량 = table([2000, 4300, 1700, 1000], [
  ['항목', '내용', '진행', '남은 것'],
  ['월 70건 초과분\n보도자료 재분류', '기자 1인당 월 70건을 넘는 기사 가운데 기자 제출 목록 등으로 선정한 기사를 보도자료로 재분류\n(대상 기자 6명, 제목·본문·노출시간은 그대로)', '1,109 / 1,109건\n(12-12 현재 1,003건)', '0건'],
  ['2월 보도자료\n분류 정정', '2월 게재 기사 가운데 보도자료 성격의 기사를 보도자료로 재분류', '395 / 395건\n(12-12 현재 258건)', '0건'],
  ['합계', '', '1,504 / 1,504건\n(12-12 현재 1,261건)', '0건'],
]);

const 현황 = table([2000, 4300, 1700, 1000], [
  ['항목', '내용', '진행', '남은 것'],
  ['보도자료 측정', '2026년 승인된 보도자료 전체를 먼저 나간 다른 매체 기사와 문장 단위로 비교', '10,635 / 10,635건\n(100%)', '0건'],
  ['보도자료 다시 쓰기', '기준을 넘은 기사의 부제·본문을 원문 사실만으로 새로 구성\n(제목·분류·기자·사진은 그대로)', '약 870 / 870건\n(12-12 현재 697건)', '0건'],
  ['자체기사 측정', '1~12월 9개 섹션과 라이프 섹션 기사 전체\n(인사·부고·칼럼·사설·운세 제외)', '약 8,300 / 8,300건\n(12-12 현재 8,127건)', '0건'],
  ['자체기사 다시 쓰기', '기준을 넘은 기사를 같은 방식으로 다시 써서 저장', '약 145 / 145건\n(12-12 현재 92건)', '0건'],
  ['제목 표기 수정', '제목에 「…」 대신 HTML 문자열이 그대로 저장된 기사 정정\n(네이버 반영을 고려해 2분에 1건씩)', '375 / 375건\n(12-12 현재 125건)', '0건'],
  ['저장분 다시 대조', '저장한 기사를 먼저 나간 기사 전부와 다시 비교해 기준 확인', '약 1,015 / 1,015건\n(보도자료+자체기사 저장분)', '0건'],
]);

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
      p('2026년 12월', { size: 20, align: AlignmentType.CENTER, after: 120 }),
      p('1. 1인당 적정량 준수 업무 현황', { size: 24, bold: true, color: NAVY }),
      적정량,
      p('', { after: 60 }),
      p('2. 자체기사화 업무 현황', { size: 24, bold: true, color: NAVY }),
      현황,
      p('※ 남은 것 0건을 가정한 완료 기준입니다. 측정이 끝나지 않은 항목의 건수는 지금까지의 발생 비율로 추산한 값(약)이며, 괄호 안은 2026년 12월 12일 실제 처리 건수입니다.', { size: 17, after: 120 }),
    ],
  }],
});
fs.writeFileSync(out, await Packer.toBuffer(doc));
console.log('wrote ' + out);
