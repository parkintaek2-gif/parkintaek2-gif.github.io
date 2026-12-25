#!/usr/bin/env node
// Trial score for the Naver review with the website work reflected, item by item. node <this> <out.docx>
import fs from 'node:fs'; import { createRequire } from 'node:module';
const D = createRequire(import.meta.url)('docx'); const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType, BorderStyle, VerticalAlign, PageOrientation } = D;
const F = '맑은 고딕', NAVY = '1D3A6B';
const t = (s, o = {}) => new TextRun({ text: s, font: F, size: o.size || 19, bold: o.bold, color: o.color });
const p = (s, o = {}) => new Paragraph({ alignment: o.align, keepNext: o.keepNext, spacing: { after: o.after ?? 90, before: o.before ?? 0, line: 300 }, children: [t(s, o)] });
const h = (s) => p(s, { size: 23, bold: true, color: NAVY, before: 260, after: 110, keepNext: true });
const bd = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
const cell = (c, w, hd, left) => { const o = typeof c === 'object' ? c : { g: c }; return new TableCell({ width: { size: w, type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER, margins: { top: 30, bottom: 30, left: 90, right: 90 }, borders: { top: bd, bottom: bd, left: bd, right: bd }, shading: hd ? { type: ShadingType.CLEAR, fill: NAVY, color: 'auto' } : o.y ? { type: ShadingType.CLEAR, fill: 'FFF2CC', color: 'auto' } : undefined, children: String(o.g).split('\n').map((l) => new Paragraph({ alignment: left && !hd ? AlignmentType.LEFT : AlignmentType.CENTER, spacing: { line: 270 }, children: [t(l, { size: 17, bold: hd || o.b, color: hd ? 'FFFFFF' : undefined })] })) }); };
const tb = (W, rows, leftCols = []) => new Table({ width: { size: W.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: W, rows: rows.map((r, i) => { if (r.length !== W.length) throw new Error('칸 수 ' + JSON.stringify(r)); return new TableRow({ tableHeader: i === 0, cantSplit: true, children: r.map((c, j) => cell(c, W[j], i === 0, leftCols.includes(j))) }); }) });
const y = (g) => ({ g, y: true, b: true });
const f = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);
// [작업, 심사 항목, 하기 전, 한 후] 5번 가채점 기준
const W = [
  ['심층보도 24편 가운데 3편 교체 (반대쪽 입장이 없는 기사 7편 → 4편)', 'G-4 입체적 취재·균형성 (2점)', 1.2, 1.28],
  ['「함께 사는 충청」 페이지 신설 (노동자·노인·장애인·아동·이주민 기사 36건)', 'D-1 약자·소수자 입장 배려 (2점)', 1.2, 1.28],
  ['「기획·연재」 페이지 신설 (9묶음 32건), 첫 화면 상단에 「기획·탐사」 목록 추가 (12월 기사 4건)', 'B-1 사회적 의제·여론 형성 (2점)', 1.2, 1.28],
  ['반론·후속보도 모음 5건 → 12건, 반론 신청 안내 추가', 'C-2 반론 기회 부여 (2점)', 0.8, 1.28],
  ['모바일 첫 화면 배너 9.2MB → 4.2MB (로딩 14.8초 → 10.6초)', 'I 이용자 편의성 (5점)', 5, 5]];
const b0 = W.reduce((a, x) => a + x[2], 0), b1 = W.reduce((a, x) => a + x[3], 0), up = Math.round((b1 - b0) * 100) / 100, add = 0.24;
const doc = [p('중부매일 네이버 심사 가채점: 작업 전후 점수와 채점 주체별 결과', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 160 }),
  h('1. 작업별 점수 변화 (5번 가채점 기준)'),
  tb([6300, 3500, 1300, 1300, 1500], [['작업', '심사 항목', '하기 전 점수', '한 후 점수', '상승 점수'], ...W.map((x) => [x[0], x[1], f2(x[2]), f2(x[3]), x[3] === x[2] ? '0 (만점 유지)' : '+' + f2(x[3] - x[2])]), [y('합계'), y(''), y(f2(b0)), y(f2(b1)), y('+' + f2(up))]], [0, 1]),
  p('', { after: 40 }),
  p('· 위 3건(심층보도 교체, 「함께 사는 충청」, 「기획·연재」와 첫 화면 목록)은 오늘 저녁에 추가한 작업입니다. 이 3건으로 5번 가채점이 86.3점에서 86.5점으로 올랐습니다.'),
  p('· 점수는 심사위원 10명 가운데 일부가 한 단계 높게 본다고 계산한 값입니다. 위원 전원이 한 단계 높게 보면 항목마다 0.4점씩 오릅니다.'),
  p('· 「함께 사는 충청」과 「기획·연재」 페이지는 12월 28일 이후 ND소프트가 설치해야 점수에 반영됩니다. 첫 화면 「기획·탐사」 목록은 오늘 실제 사이트에 반영했습니다.'),
  p('· 심층보도 교체는 12월 28일 제출용 엑셀에 반영합니다.'),
  h('2. 채점 주체별 가채점 (최종 작업 반영)'),
  tb([3600, 1500, 1700, 1700, 5400], [['채점한 곳', '정량', '추가 작업 전', '추가 작업 후', '설명'],
    [y('5번'), y('50.0'), y('86.3'), y(f(86.28 + add)), y('세부 항목마다 작업과 제출 기사를 대조한 값')],
    ['ChatGPT의 단계로 계산', '50.0', '85.4~85.9', f(85.4 + add) + '~' + f(85.9 + add), '받은 단계에 추가 작업 3건의 상승분 0.24점을 더한 값'],
    ['제미나이', '50.0', '85.0', f(85.0 + add), '받은 단계에 추가 작업 3건의 상승분 0.24점을 더한 값'],
    ['중부계정', '50.0', '85.0', f(85.0 + add), '받은 단계에 추가 작업 3건의 상승분 0.24점을 더한 값']], [4]),
  p('', { after: 40 }),
  p('· 네 곳 모두 합격 기준 85점 이상입니다. 가장 낮은 값은 85.2점입니다.'),
  p('· ChatGPT, 제미나이, 중부계정은 추가 작업 3건을 직접 다시 채점한 값이 아닙니다. 기존에 받은 단계에 5번이 계산한 상승분을 더했습니다.'),
  p('· 정량 50점은 자체기사 비율 15점과 심층보도 24편 인정이 전제입니다.'),
  h('3. 남은 작업'),
  p('· 모바일 로딩 시간: 첫 화면 10.6초, 기사 7.3초로 규정의 약 6초를 넘습니다. 이미지 지연 로딩 설정을 ND소프트 요청서에 넣습니다.'),
  p('· ND소프트 요청서는 12월 28일 설치 점검 뒤 한 번에 보냅니다. 이전 요청과 달라지는 부분은 「이전 요청 대신 이 내용으로 작업」이라고 항목마다 적습니다.')];
fs.writeFileSync(process.argv[2], await Packer.toBuffer(new Document({ sections: [{ properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1000, right: 1000 } } }, children: doc }] }))); console.log(b0, b1, up);
