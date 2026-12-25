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
// 5번 가채점의 단계와 점수 (Q와 같은 순서)
const U = [['3', 1.2], ['3', 1.2], ['3', 0.6], ['3', 1.2], ['3', 1.2], ['3', 0.6], ['4 (일부 3)', 0.92], ['3 (일부 2)', 1.28], ['3', 1.2], ['3 (일부 2)', 1.28], ['2와 3 반반', 2.8], ['4', 0.4], ['3', 0.6], ['2', 0.8], ['3', 1.2], ['3', 1.2], ['3', 1.2], ['3', 1.2], ['3', 1.2], ['1', 10], ['1', 5]];
const base = r2(Q.reduce((a, x) => a + x[3], 0)), mine = r2(U.reduce((a, x) => a + x[1], 0)); if (Q.length !== U.length || Q.reduce((a, x) => a + x[1], 0) !== 50 || base !== 34.6 || mine !== 36.28) throw new Error('합계 ' + base + ' ' + mine);
const doc = [p('중부매일 네이버 심사 가채점 (홈페이지 작업 반영)', { size: 30, bold: true, color: NAVY, align: AlignmentType.CENTER, after: 160 }),
  p('홈페이지 작업 18건이 모두 반영됐다는 전제로 계산했습니다. 작업 번호는 함께 보낸 「홈페이지 작업 목록」의 번호입니다.'),
  h('1. 결론: 85.0~86.3점'),
  tb([3600, 1500, 1500, 1500, 5800], [['채점한 곳', '정량', '정성', '총점', '설명'],
    [y('5번'), y('50.0'), y(f(mine)), y(f(50 + mine)), y('세부 항목마다 작업과 제출 기사를 대조해 매긴 값')],
    ['ChatGPT의 단계로 계산', '50.0', '35.4~35.9', '85.4~85.9', '같은 자료를 주고 받은 단계로 계산한 값'],
    ['제미나이', '50.0', '35.0', '85.0', '반론 기회를 3단계로 본 값'],
    ['중부계정 (오늘 보강 반영)', '50.0', f(base + 0.4), f(50 + base + 0.4), '반론 기회를 4단계에서 3단계로 고친 값. 고치기 전은 84.6점']], [4]),
  p('', { after: 40 }),
  p('· 네 곳 모두 합격 기준 85점 이상입니다. 가장 낮은 85.0점은 여유가 없습니다.'),
  p('· 중부계정의 84.6점은 반론·후속보도 모음에 답변 사례가 5건뿐이던 때의 값입니다. 오늘 12건으로 늘렸고, 그중 6건이 제출한 심층보도입니다. 나머지 세 곳은 보강 전에도 이 항목을 3단계로 봤습니다.'),
  p('· 정량 50점은 자체기사 비율 15점, 심층보도 24편 인정이 전제입니다.'),
  p('· 부칙 특례에 따라 2027~2029년에는 85점 이상이 2개사 미만이면, 과락이 아닌 곳 가운데 총점이 높은 2개사를 뽑습니다. 2026년도에는 148개사가 신청해 합격한 곳이 없었습니다.'),
  h('2. 작업이 점수에 반영된 항목'),
  tb([3000, 1600, 1300, 1600, 1300, 5100], [['항목', '5번 단계', '5번 점수', '중부계정 단계', '중부계정 점수', '근거가 되는 작업'], ...Q.map((x, i) => [x, U[i]]).filter(([x]) => x[5]).map(([x, u]) => [x[0], u[0], String(u[1]), x[0].startsWith('C-2') ? '3 (고치기 전 4)' : x[2], x[0].startsWith('C-2') ? '1.2' : String(x[3]), x[4]])], [5]),
  h('3. 정성평가 세부 항목별 점수 (50점)'),
  tb([3300, 800, 1500, 1100, 1300, 1100, 4800], [['항목', '배점', '5번 단계', '5번 점수', '중부계정 단계', '중부계정 점수', '반영한 홈페이지 작업'], ...Q.map((x, i) => [x[0], String(x[1]), U[i][0], String(U[i][1]), x[0].startsWith('C-2') ? '3' : x[2], x[0].startsWith('C-2') ? '1.2' : String(x[3]), x[4]]), [y('합계'), y('50'), y(''), y(String(mine)), y(''), y(f(base + 0.4)), y('')]], [0, 6]),
  h('4. 계산 기준'),
  p('· 단계별 점수는 5단계 항목에서 한 단계마다 배점의 20%씩 차이가 난다고 가정했습니다. 규정에는 단계별 점수가 적혀 있지 않습니다.'),
  p('· 광고윤리와 이용자 편의성은 1단계(만점)로 두었습니다. 1단계는 신청사의 상위 15%에만 줄 수 있어(규정 표.3), 위원에 따라 2단계가 나올 수 있습니다.'),
  p('· 모바일 첫 화면 로딩은 배너 교체 뒤에도 10.6초입니다. 남은 개선(16번)이 끝나야 이용자 편의성 만점의 근거가 갖춰집니다.')];
fs.writeFileSync(process.argv[2], await Packer.toBuffer(new Document({ sections: [{ properties: { page: { size: { orientation: PageOrientation.LANDSCAPE, width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1000, right: 1000 } } }, children: doc }] }))); console.log(50 + mine, 50 + base + 0.4);
