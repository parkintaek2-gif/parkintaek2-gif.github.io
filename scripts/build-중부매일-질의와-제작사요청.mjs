#!/usr/bin/env node
/**
 * build-중부매일-질의와-제작사요청.mjs — 네이버에 질의할 5가지와 엔디소프트(제작사)에 보낼 요청 문구만 담은 워드 파일.
 * 사장님 2026-12-14 「질의 5가지와 엔디소프트 제작사에 줄 요청문구를 다시 줘」「워드파일로」
 * 내용은 2026-12-13 보고서(중부매일-네이버-정량평가-질의-개선-20261213.docx)와 같다.
 */
import fs from 'node:fs';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, VerticalAlign, BorderStyle, ShadingType } from 'docx';

const out = 'docs/보고/중부매일-네이버-질의5가지-제작사요청-20261214.docx';
const FONT = '맑은 고딕';
const NAVY = '1F3864';
const p = (text, o = {}) => new Paragraph({ alignment: o.align || AlignmentType.LEFT, spacing: { before: o.before || 0, after: o.after ?? 120, line: 340 },
  children: [new TextRun({ text, font: FONT, size: o.size || 21, bold: !!o.bold, color: o.color })] });
const line = { style: BorderStyle.SINGLE, size: 4, color: '808080' };
const cell = (text, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
  shading: o.head ? { type: ShadingType.CLEAR, fill: 'D9E2F3' } : undefined,
  borders: { top: line, bottom: line, left: line, right: line }, margins: { top: 90, bottom: 90, left: 120, right: 120 },
  children: String(text).split('\n').map((t) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 320 }, children: [new TextRun({ text: t, font: FONT, size: 20, bold: !!o.head })] })) });
const table = (widths, rows) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths,
  rows: rows.map((r, i) => new TableRow({ children: r.map((t, k) => cell(t, widths[k], { head: i === 0 })) })) });

const 질의 = [
  ['1', '정성평가 A~G 항목의 1~5단계, H·I 항목의 1~3단계에 각각 배점의 몇 %(또는 몇 점)를 부여합니까?', '규정 제7조 제7항 <표.3>에는 단계별 언론사 비율만 있고 점수가 나와 있지 않습니다.'],
  ['2', '<표.3>의 「1~3단계에 해당하지 않는 정성평가 대상 언론사」(4·5단계)와 H·I 항목 3단계는 0점입니까? 4단계와 5단계는 어떻게 나눕니까?', '해당 단계가 0점인지에 따라 준비해야 할 수준이 크게 달라집니다.'],
  ['3', '설명회 자료에 「시리즈도 기사 한 건씩 계산」이라고 되어 있습니다. 3회 연재 기사는 3건으로 제출하면 됩니까?', '연재 전체를 1건으로 보는지 회차마다 1건으로 보는지에 따라 24건을 맞추는 방법이 달라집니다.'],
  ['4', '지정하는 3개 월에 2026년 12월도 포함될 수 있습니까?', '대상 기간이 신청 시작일 기준 1년 이내(2025-12-28 ~ 2026-12-27)여서 12월은 온전한 월이 아닙니다.'],
  ['5', '광고윤리·이용자 편의성은 어느 시점의 페이지로 평가합니까? 접수 기간 중입니까, 정성평가 기간 중입니까?', '규정 제9조 제2항에 「심사 시점의 언론사 웹페이지」라고만 되어 있습니다.'],
];
const 요청 = [
  ['고충처리인 안내 문장\n(현재)', '중부매일 보도와 관련 피해를 입을 경우 우편이나, 팩스를 통해 구체적 사례를 보내주시면 신속하고 엄정하게 처리해 독자권익이 침해되지 않도록 최선을 다하겠습니다.'],
  ['고충처리인 안내 문장\n(수정안)', '중부매일 보도와 관련해 피해를 입은 경우 우편, 팩스, 이메일 또는 불편신고 페이지로 구체적 사례를 보내주시면 신속하고 엄정하게 처리해 독자 권익이 침해되지 않도록 최선을 다하겠습니다.'],
  ['고충처리인 활동상황', '2022·2023·2025·2026년 탭 추가와 실적 등록 방법 안내'],
  ['구글 광고 코드 삭제', '첫 화면, 기사 페이지, 기사 목록, 모바일 화면의 구글 광고 코드 삭제\n(12월 27일까지 완료 요청 — 네이버 제휴 심사 접수 시작 12월 28일)'],
];

const doc = new Document({ sections: [{ properties: { page: { margin: { top: 1100, bottom: 1100, left: 1100, right: 1100 } } }, children: [
  p('네이버 질의 5가지 · 엔디소프트(제작사) 요청 문구', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 80 }),
  p('중부매일 · 2026-12-14 작성 (내용은 2026-12-13 보고서와 같음)', { size: 18, align: AlignmentType.CENTER, after: 300 }),
  p('1. 네이버에 질의할 내용 (5가지)', { size: 23, bold: true, color: NAVY, after: 140 }),
  table([700, 5300, 3700], [['번호', '질의 내용', '질의하는 이유'], ...질의]),
  p('2. 엔디소프트(제작사)에 보낼 요청 문구', { size: 23, bold: true, color: NAVY, before: 360, after: 140 }),
  table([2600, 7100], [['구분', '요청 내용'], ...요청]),
] }] });
fs.writeFileSync(out, await Packer.toBuffer(doc));
console.log('✅ ' + out + ' ' + fs.statSync(out).size + 'B');
