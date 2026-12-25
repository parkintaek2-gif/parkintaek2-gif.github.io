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
// [항목, 배점, 단계, 점수, 반영한 홈페이지 작업(작업 목록 번호), 한 단계 높을 때 더해지는 점수 또는 0]
const Q = [
  ['A-1 사실 검증, 사실·의견 분리', 2, '3', 1.2, '없음 (제출 기사로 평가)', 0],
  ['A-2 출처·취재원의 투명성', 2, '3', 1.2, '변화지도 출처·기준 연도 표시 (5번)', 0],
  ['A-3 제작 정보 표기', 1, '3', 0.6, '윤리강령 제10항 신설과 문구 정정 (17·18번)', 0],
  ['B-1 사회적 의제·여론 형성', 2, '3', 1.2, '없음 (제출 기사로 평가)', 0],
  ['B-2 선정적·자극적 보도 제한', 2, '3', 1.2, '없음 (제출 기사로 평가)', 0],
  ['B-3 피해자 보호', 1, '3', 0.6, '없음 (제출 기사로 평가)', 0],
  ['C-1 보도의 균형', 2, '4', 0.8, '충청 쟁점 (2번)', 0.4],
  ['C-2 반론 기회 부여', 2, '4', 0.8, '반론·후속보도 모음 12건, 반론 신청 안내 (3·4번)', 0.4],
  ['D-1 약자·소수자 입장 배려', 2, '3', 1.2, '없음 (제출 기사로 평가)', 0],
  ['D-2 의제와 시각 다양성', 2, '4', 0.8, '충청 쟁점 (2번)', 0.4],
  ['E 지역성', 4, '3', 2.4, '충청 변화지도, 지역별 관련 기사, 지역소식 영역 이동 (1·6·10번)', 0.8],
  ['F-1 제목·본문 일치, 교열', 1, '4', 0.4, '없음 (제출 기사로 평가)', 0],
  ['F-2 전재·번역의 투명성', 1, '3', 0.6, '없음 (제출 기사로 평가)', 0],
  ['F-3 후속 조치', 1, '3', 0.6, '반론·후속보도 모음, 하단 메뉴 「정정·반론보도」 (3·7·9번)', 0.2],
  ['G-1 새로운 사실 발굴', 2, '3', 1.2, '없음 (심층보도 24편으로 평가)', 0],
  ['G-2 완성도 높은 구성', 2, '3', 1.2, '없음 (심층보도 24편으로 평가)', 0],
  ['G-3 깊이 있는 맥락', 2, '3', 1.2, '없음 (심층보도 24편으로 평가)', 0],
  ['G-4 입체적 취재·균형성', 2, '3', 1.2, '없음 (심층보도 24편으로 평가)', 0],
  ['G-5 공익적 성과', 2, '3', 1.2, '반론·후속보도 모음의 「보도 뒤에 달라진 일」 (3번)', 0],
  ['H 광고윤리', 10, '1', 10, '「광고」 표시, 대체 문구, 광고와 가독성 실측 (11·12·13번)', 0],
  ['I 이용자 편의성', 5, '1', 5, '변화지도 인포그래픽, 모바일 하단 메뉴, 속도 측정과 배너 축소 (1·8·14·15·16번)', 0],
];
const r2 = (x) => Math.round(x * 100) / 100, f = (x) => x.toFixed(1);
const base = r2(Q.reduce((a, x) => a + x[3], 0)), up = r2(Q.reduce((a, x) => a + x[5], 0)); if (Q.reduce((a, x) => a + x[1], 0) !== 50 || base !== 34.6 || up !== 2.2) throw new Error('합계 ' + base + ' ' + up);
const doc = [p('중부매일 네이버 심사 가채점 (홈페이지 작업 반영)', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 160 }),
  p('홈페이지 작업 18건이 모두 반영됐다는 전제로 계산했습니다. 작업 번호는 함께 보낸 「홈페이지 작업 목록」의 번호입니다.'),
  h('1. 결론'),
  tb([4300, 1700, 1700, 1700, 4500], [['구분', '정량', '정성', '총점', '설명'],
    [y('기본 가채점'), y('50.0'), y(f(base)), y(f(50 + base)), y('작업 18건을 반영한 값. 합격 기준 85점에 0.4점 부족')],
    ['반론 기회가 한 단계 높을 때', '50.0', f(base + 0.4), f(50 + base + 0.4), '제미나이와 ChatGPT가 모두 3단계로 본 항목'],
    ['다섯 항목이 모두 한 단계 높을 때', '50.0', f(base + up), f(50 + base + up), '작업으로 받을 수 있는 최고값']], [4]),
  p('', { after: 40 }),
  p('· 기본 가채점 84.6점은 작업이 반영된 값이어서, ND소프트 작업이 끝나도 이 숫자가 더 오르지는 않습니다.'),
  p('· 85.0점과 86.8점은 심사위원이 해당 페이지를 보고 한 단계 높게 평가하는 경우입니다. 작업으로 확정할 수 있는 점수가 아닙니다.'),
  p('· 정량 50점은 자체기사 비율 15점, 심층보도 24편 인정이 전제입니다.'),
  h('2. 한 단계 높게 평가될 수 있는 다섯 항목'),
  tb([3000, 1300, 1500, 1700, 6400], [['항목', '기본 단계', '기본 점수', '한 단계 높을 때', '근거가 되는 작업'], ...Q.filter((x) => x[5]).map((x) => [x[0], x[2] + '단계', f(x[3]), f(x[3] + x[5]) + ' (+' + f(x[5]) + ')', x[4]]), [y('합계'), y(''), y(f(Q.filter((x) => x[5]).reduce((a, x) => a + x[3], 0))), y(f(Q.filter((x) => x[5]).reduce((a, x) => a + x[3] + x[5], 0)) + ' (+' + f(up) + ')'), y('')]], [4]),
  h('3. 정성평가 세부 항목별 점수 (50점)'),
  tb([3700, 1000, 1100, 1100, 7000], [['항목', '배점', '단계', '점수', '반영한 홈페이지 작업'], ...Q.map((x) => [x[0], String(x[1]), x[2], x[1] >= 5 ? f(x[3]) : String(x[3]), x[4]]), [y('합계'), y('50'), y(''), y(f(base)), y('')]], [0, 4]),
  h('4. 계산 기준'),
  p('· 단계별 점수는 5단계 항목에서 한 단계마다 배점의 20%씩 차이가 난다고 가정했습니다. 규정에는 단계별 점수가 적혀 있지 않습니다.'),
  p('· 단계는 12월 25일 중부계정 가채점의 값입니다. 같은 자료로 제미나이는 84.6점(반론 기회를 3단계로 보면 85.0점), ChatGPT는 85.4~85.9점으로 계산했습니다.'),
  p('· 광고윤리와 이용자 편의성은 1단계(만점)로 두었습니다. 1단계는 신청사의 상위 15%에만 줄 수 있어(규정 표.3), 위원에 따라 2단계가 나올 수 있습니다.'),
  p('· 모바일 첫 화면 로딩은 배너 교체 뒤에도 10.6초입니다. 남은 개선(16번)이 끝나야 이용자 편의성 만점의 근거가 갖춰집니다.')];
fs.writeFileSync(process.argv[2], await Packer.toBuffer(new Document({ sections: [{ properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1000, right: 1000 } } }, children: doc }] }))); console.log(50 + base, 50 + base + up);
