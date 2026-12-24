// builds the short guide that goes to the site developer with the HTML of 「충청 변화지도」. usage: node <this> <out.docx> <home.png> <category.png>
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const d = require('docx');
const [out, home, cat] = process.argv.slice(2);
const run = (t, o = {}) => new d.TextRun({ text: t, font: '맑은 고딕', size: 20, ...o });
const P = (t, o = {}, r = {}) => new d.Paragraph({ spacing: { after: 100, line: 300 }, children: [run(t, r)], ...o });
const H = (t, o = {}) => new d.Paragraph({ spacing: { before: 240, after: 100 }, keepNext: true, ...o, children: [run(t, { bold: true, size: 25, color: '1F3864' })] });
const B = { style: d.BorderStyle.SINGLE, size: 4, color: 'BFC7D1' };
const cell = (t, w, h) => new d.TableCell({
  width: { size: w, type: d.WidthType.DXA }, verticalAlign: d.VerticalAlign.CENTER,
  shading: h ? { fill: '1F3864', type: d.ShadingType.CLEAR } : undefined,
  margins: { top: 80, bottom: 80, left: 110, right: 110 }, borders: { top: B, bottom: B, left: B, right: B },
  children: t.split('\n').map((x) => new d.Paragraph({ alignment: h ? d.AlignmentType.CENTER : d.AlignmentType.LEFT, spacing: { line: 280 }, children: [run(x, h ? { bold: true, color: 'FFFFFF' } : {})] })),
});
const table = (ws, rows) => new d.Table({
  width: { size: ws.reduce((a, b) => a + b), type: d.WidthType.DXA }, columnWidths: ws,
  rows: rows.map((r, i) => new d.TableRow({ cantSplit: true, tableHeader: !i, children: r.map((t, j) => cell(t, ws[j], !i)) })),
});
const pic = (f, w, h) => new d.Paragraph({ alignment: d.AlignmentType.CENTER, spacing: { before: 80, after: 160 }, children: [new d.ImageRun({ type: 'png', data: fs.readFileSync(f), transformation: { width: w, height: h } })] });
const children = [
  new d.Paragraph({ spacing: { after: 60 }, children: [run('충청 변화지도 적용 안내', { bold: true, size: 36, color: '1F3864' })] }),
  P('중부매일 · 2026년 12월 24일', {}, { color: '6B7280' }),
  H('1. 적용할 위치'),
  table([2300, 3000, 4500], [
    ['위치', '기존', '수정'],
    ['공통', '없음', 'cbmap 폴더를 사이트 최상위에 올림\n(https://www.jbnews.com/cbmap/)'],
    ['PC 첫 화면\n지역소식', '지역소식 제목 아래에 충남, 대전·세종, 충북 기사', '제목과 기사 사이에 include-home.html 내용 삽입'],
    ['모바일 첫 화면\n중부매일tv', '스포츠 다음에 중부매일tv', '스포츠와 중부매일tv 사이에 include-home-mobile.html 내용 삽입'],
    ['충청 카테고리\nsc_section_code=S1N32\n(PC, 모바일)', '기사 목록만 있음', '기사 목록 위(정치 카테고리의 list-top 자리)에 include-category.html 내용 삽입'],
    ['하위 페이지 7개', '없음', '사이트 공통 머리, 메뉴, 하단 안에 각 파일의 「본문 시작」부터 「본문 끝」까지 삽입'],
  ]),
  H('2. 하위 페이지'),
  table([3000, 2300, 4500], [
    ['주소', '이름', '기능'],
    ['/cbmap/life.html', '생활정보', '지역과 주제 선택, 마감이 지난 정보 자동 숨김'],
    ['/cbmap/budget.html', '2027년 예산', '표 정렬'],
    ['/cbmap/population.html', '인구', '지도, 표 정렬'],
    ['/cbmap/education.html', '교육', '표 정렬'],
    ['/cbmap/care.html', '의료와 돌봄', '표 정렬'],
    ['/cbmap/living.html', '생활환경', '표 정렬'],
    ['/cbmap/region.html', '우리 지역', '주소 뒤에 #괴산군처럼 지역 이름을 붙이면 그 지역이 열림'],
  ]),
  H('3. 파일 설명', { pageBreakBefore: true }),
  table([3000, 6800], [
    ['파일', '내용'],
    ['cbmap.css', '디자인. 모든 규칙이 .cbm 안에서만 적용됨'],
    ['include-home.html\ninclude-home-mobile.html\ninclude-category.html', '세 영역에 넣을 내용. 동작 코드가 함께 들어 있음'],
    ['life.html 등 7개', '하위 페이지. 외부 라이브러리를 쓰지 않음'],
    ['preview-로 시작하는 3개', '확인용. 사이트에는 적용하지 않음'],
  ]),
  P('첫 화면, 충청 카테고리, 하위 페이지의 head에 /cbmap/cbmap.css를 연결합니다.', { spacing: { before: 120, after: 60 } }),
  H('4. 자료 갱신'),
  P('인구는 매월, 생활정보는 수시로 바뀝니다. 중부매일에서 cbmap 폴더의 파일을 직접 교체할 수 있는 업로드 방법이 필요합니다.'),
  H('5. 적용 화면', { pageBreakBefore: true }),
  P('PC 첫 화면 지역소식', {}, { bold: true }), pic(home, 620, 433),
  P('충청 카테고리', {}, { bold: true }), pic(cat, 600, 437),
];
const doc = new d.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 900, left: 1050, right: 1050 } } }, children }] });
fs.writeFileSync(out, await d.Packer.toBuffer(doc));
