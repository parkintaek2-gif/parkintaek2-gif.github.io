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
const N = ['A-1 사실 검증, 사실·의견 분리', 'A-2 출처·취재원의 투명성', 'A-3 제작 정보 표기', 'B-1 사회적 의제·여론 형성', 'B-2 선정적·자극적 보도 제한', 'B-3 피해자 보호', 'C-1 보도의 균형', 'C-2 반론 기회 부여', 'D-1 약자·소수자 입장 배려', 'D-2 의제와 시각 다양성', 'E 지역성', 'F-1 제목·본문 일치, 교열', 'F-2 전재·번역의 투명성', 'F-3 후속 조치', 'G-1 새로운 사실 발굴', 'G-2 완성도 높은 구성', 'G-3 깊이 있는 맥락', 'G-4 입체적 취재·균형성', 'G-5 공익적 성과', 'H 광고윤리', 'I 이용자 편의성'];
const B = [2, 2, 1, 2, 2, 1, 2, 2, 2, 2, 4, 1, 1, 1, 2, 2, 2, 2, 2, 10, 5];
const V = { u: [1.2, 1.2, 0.6, 1.2, 1.2, 0.6, 1.0, 1.2, 1.2, 1.2, 2.8, 0.4, 0.6, 0.8, 1.2, 1.2, 1.2, 1.2, 1.2, 10, 5],
  a: [1.2, 1.2, 0.6, 1.2, 1.2, 0.6, 0.8, 1.2, 1.4, 0.8, 2.8, 0.4, 0.6, 0.7, 1.2, 1.2, 1.2, 1.4, 1.2, 10, 4.7],
  b: [1.2, 1.2, 0.6, 1.2, 1.2, 0.6, 1.2, 1.2, 1.2, 1.2, 3.2, 0.4, 0.6, 0.8, 1.2, 1.2, 1.2, 1.2, 1.2, 10, 3.35],
  j: [1.2, 1.2, 0.6, 1.2, 1.2, 0.6, 1.0, 1.2, 1.2, 1.2, 2.8, 0.4, 0.6, 0.8, 1.2, 1.2, 1.2, 1.2, 1.2, 9.51, 3.68] };
const sum = (k) => Math.round(V[k].reduce((x, y) => x + y, 0) * 100) / 100, f2 = (x) => x.toFixed(2); const T = { u: sum('u'), a: sum('a'), b: sum('b'), j: sum('j') };
if (B.reduce((x, y) => x + y, 0) !== 50 || T.u !== 36.2 || T.a !== 35.6 || T.b !== 35.15 || T.j !== 34.39) throw new Error(JSON.stringify(T));
const doc = [p('중부매일 네이버 심사 재가채점 표', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 160 }),
  h('1. 채점 주체별 총점'),
  tb([3400, 1500, 1700, 1700, 1700, 4600], [['채점한 곳', '정량', '정성', '답에 적힌 총점', '반영한 총점', '비고'],
    [y('5번'), y('50.0'), y(f2(T.u)), y('86.44 (이전)'), y(f2(50 + T.u)), y('모바일 로딩 6초 이하 전제로 이용자 편의성 1단계. 로딩이 지금 그대로면 84.55')],
    ['제미나이', '50.0', f2(T.a), '85.8', f2(50 + T.a), '표의 점수를 더하면 35.60'],
    ['ChatGPT', '50.0', f2(T.b), '80.85', f2(50 + T.b), '광고윤리를 1단계(10.00)로 반영. 답에 적힌 2단계(6.70) 그대로면 81.85'],
    ['중부계정', '50.0', f2(T.j), '84.4', f2(50 + T.j), '검산 결과 같음']], [5]),
  h('2. 정성평가 세부 항목별 점수 (50점)'),
  tb([4600, 1100, 1800, 2300, 2300, 1800], [['세부 항목', '배점', '5번', '제미나이', 'ChatGPT', '중부계정'], ...N.map((n, i) => [n, String(B[i]), f2(V.u[i]), f2(V.a[i]), f2(V.b[i]), f2(V.j[i])]), [y('정성 합계'), y('50'), y(f2(T.u)), y(f2(T.a)), y(f2(T.b)), y(f2(T.j))], [y('총점 (정량 50점 포함)'), y('100'), y(f2(50 + T.u)), y(f2(50 + T.a)), y(f2(50 + T.b)), y(f2(50 + T.j))]], [0]),
  p('', { after: 40 }),

  p('· ChatGPT는 광고윤리를 감점 사유 없이 2단계(6.70)로 두어, 1단계(10.00)로 반영했습니다. 후속 조치 점수의 계산 오류(0.40 → 0.80)도 바로잡았습니다.'),
  p('· 5번은 모바일 로딩이 6초 이하로 줄어든다는 전제로 이용자 편의성을 1단계(5.00)로 반영했습니다. 지금 로딩은 첫 화면 10.6초, 기사 7.3초입니다.'),
  h('3. 5번이 다시 채점하며 바꾼 항목'),
  tb([3600, 1500, 1500, 8200], [['세부 항목', '이전', '다시 채점', '바꾼 근거'],
    ['C-1 보도의 균형', '0.92', '1.00', '표본 60건 중 한쪽 입장 기사 5건은 그대로이고, 「충청 쟁점」이 찬반을 함께 제시함. 3단계와 4단계의 중간'],
    ['C-2 반론 기회 부여', '1.28', '1.20', '답변 사례 12건으로 3단계는 분명하나, 답변 없는 비판 기사가 남아 2단계의 근거는 없음'],
    ['D-1 약자·소수자 입장 배려', '1.28', '1.20', '「함께 사는 충청」은 이미 있던 기사 36건을 모은 페이지여서 단계를 올리는 근거가 되지 못함'],
    ['D-2 의제와 시각 다양성', '1.28', '1.20', '여러 입장이 뚜렷한 기사가 적다는 자료는 그대로임'],
    ['G-4 입체적 취재·균형성', '1.28', '1.20', '3편 교체 뒤에도 24편 중 4편에 반대쪽 입장이 없어 2단계의 근거는 없음'],
        [y('합계 변화'), y('86.44'), y(f2(50 + T.u)), y('이전 표의 86.44점에서 다섯 항목을 다시 채점한 결과')]], [3])];
fs.writeFileSync(process.argv[2], await Packer.toBuffer(new Document({ sections: [{ properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 800, bottom: 700, left: 1000, right: 1000 } } }, children: doc }] }))); console.log(T);
