#!/usr/bin/env node
/**
 * build-중부매일-윤리강령-제작정보표기.mjs — 윤리강령에 추가할 「제작 정보 표기」 조문과 실제 표기 문구를 담은 워드 파일.
 * 사장님 2026-12-14 「윤리강령에 추가하는 게 나을 듯 … 문구를 정리해서 줘」
 * 현재 윤리강령(jbnews.com/com/com-7.html, 1~10항 · 「~한다」 문체)에 맞춘다.
 */
import fs from 'node:fs';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, VerticalAlign, BorderStyle, ShadingType } from 'docx';

const out = 'docs/보고/중부매일-윤리강령-제작정보표기-문구-20261214.docx';
const FONT = '맑은 고딕'; const NAVY = '1F3864';
const p = (text, o = {}) => new Paragraph({ alignment: o.align || AlignmentType.LEFT, indent: o.indent ? { left: o.indent } : undefined, spacing: { before: o.before || 0, after: o.after ?? 110, line: 340 },
  children: [new TextRun({ text, font: FONT, size: o.size || 21, bold: !!o.bold, color: o.color })] });
const line = { style: BorderStyle.SINGLE, size: 4, color: '808080' };
const cell = (text, w, head) => new TableCell({ width: { size: w, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, shading: head ? { type: ShadingType.CLEAR, fill: 'D9E2F3' } : undefined,
  borders: { top: line, bottom: line, left: line, right: line }, margins: { top: 90, bottom: 90, left: 120, right: 120 },
  children: String(text).split('\n').map((t) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 320 }, children: [new TextRun({ text: t, font: FONT, size: 20, bold: !!head })] })) });
const table = (widths, rows) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
  rows: rows.map((r, i) => new TableRow({ children: r.map((t, k) => cell(t, widths[k], i === 0)) })) });

const 조문 = [
  '1) 기사 작성에 인공지능(AI)을 활용한 경우 그 사실을 기사 끝에 밝힌다.',
  '2) 인공지능으로 만든 사진, 그림, 영상은 사진설명에 인공지능으로 만든 것임을 밝힌다.',
  '3) 인공지능을 활용한 기사도 기자가 사실관계를 확인하며, 기사에 대한 책임은 기자와 편집책임자가 진다.',
  '4) 사진, 영상, 그래픽에는 출처를 밝힌다. 표기는 사진설명 끝에 마침표를 찍고 「 / 출처」를 적는 형식으로 통일한다. (예: ○○○ 모습. / 청주시청)',
  '5) 외부에서 제공받은 사진은 외부 사진으로 구분해 등록하며, 중부매일 워터마크를 넣지 않는다.',
  '6) 통신사, 기관, 단체가 제공한 자료와 사진은 제공처를 밝히고, 다른 매체의 보도를 인용할 때는 매체명을 밝힌다.',
];
const doc = new Document({ sections: [{ properties: { page: { margin: { top: 1100, bottom: 1100, left: 1100, right: 1100 } } }, children: [
  p('윤리강령에 추가할 「제작 정보 표기」 문구', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 80 }),
  p('중부매일 · 2026-12-14 작성 · 네이버 제휴 심사 「제작 정보 표기」 항목 대비', { size: 18, align: AlignmentType.CENTER, after: 300 }),
  p('1. 넣을 위치', { size: 23, bold: true, color: NAVY, after: 120 }),
  p('현재 9항 「윤리위원회 설치」 다음에 10항으로 넣고, 지금의 10항 「시행」을 11항으로 옮깁니다. 기존 항 번호가 바뀌지 않아 수정 범위가 가장 작습니다.'),
  p('2. 추가할 조문', { size: 23, bold: true, color: NAVY, before: 300, after: 120 }),
  p('10.제작 정보 표기', { bold: true }),
  ...조문.map((t) => p(t, { indent: 200 })),
  p('11.시행', { bold: true, before: 160 }),
  p('이 강령은 2004년 11월 1일부터 시행한다. 제10항은 2026년 12월 14일부터 시행한다.', { indent: 200 }),
  p('3. 실제 표기 문구', { size: 23, bold: true, color: NAVY, before: 300, after: 120 }),
  table([2700, 7000], [
    ['구분', '표기 문구'],
        ['기사 끝 표기', '※ AI 활용 기사 · 기자 확인'],
    ['외부 제공 사진', '▲ 청주시청 전경. / 청주시청'],
    ['자사 기자 사진', '▲ 청주시청 전경. / 홍길동 기자'],
    ['외부 제공 사진의 워터마크', '중부매일 워터마크 사용 안 함 (외부 사진으로 구분해 등록)'],
    ['인공지능으로 만든 이미지', '▲ 기사 내용에 맞춰 만든 이미지. / AI 생성'],
  ]),
  p('4. 확정 사항 (사장님 2026-12-14)', { size: 23, bold: true, color: NAVY, before: 300, after: 120 }),
  p('① 시행일: 2026년 12월 14일'),
  p('② 기사 끝 표기 문구: ※ AI 활용 기사 · 기자 확인'),
  p('③ 사진·영상 출처 표기: 사진설명 끝에 마침표를 찍고 「 / 출처」 (예: 청주시청 전경. / 청주시청)'),
  p('④ 외부 제공 사진: 외부 사진으로 구분해 등록, 중부매일 워터마크 사용 안 함'),
] }] });
fs.writeFileSync(out, await Packer.toBuffer(doc));
console.log('✅ ' + out + ' ' + fs.statSync(out).size + 'B');
