#!/usr/bin/env node
// ND소프트 업무요청서(워드): 활동상황 오기, 신문윤리강령 머리글, 홈페이지 하단 등록일
import fs from 'node:fs'; import { createRequire } from 'node:module';
const D = createRequire(import.meta.url)('docx'); const F = '맑은 고딕';
const run = (t, o = {}) => new D.TextRun({ text: t, font: F, size: o.s || 20, bold: !!o.b, color: o.c });
const p = (t, o = {}) => new D.Paragraph({ keepNext: !!(o.h || o.k), alignment: o.m ? D.AlignmentType.CENTER : undefined, spacing: { before: o.h ? 260 : 0, after: 90 }, children: [run(t, { s: o.s || (o.h ? 24 : 20), b: o.h || o.b, c: o.h ? '1F3864' : undefined })] });
const 표 = (w, r) => new D.Table({ width: { size: 9600, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED, alignment: D.AlignmentType.CENTER, rows: r.map((x, i) => new D.TableRow({ cantSplit: true, tableHeader: !i, children: x.map((t, j) => new D.TableCell({ width: { size: w[j], type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, shading: i ? undefined : { type: D.ShadingType.CLEAR, fill: 'D9E2F3' }, margins: { top: 70, bottom: 70, left: 90, right: 90 }, children: t.split('\n').map((q) => new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [run(q, { b: !i || !j, s: 19 })] })) })) })) });
const J = 'https://www.jbnews.com';
const c = [p('홈페이지 수정 요청', { m: 1, s: 32, b: 1 }), p('중부매일 · 2026년 12월 24일', { m: 1, s: 18 }),
  p('1. 활동상황 2024년 4월 29일', { h: 1 }), p(J + '/com/complaint-2.html?year=2024', { k: 1 }), 표([4800, 4800], [['지금', '바르게'], ['김경옥', '김경욱']]),
  p('2. 윤리강령', { h: 1 }), p(J + '/com/com-7.html', { k: 1 }), 표([4800, 4800], [['넣을 위치', '넣을 내용'], ['「한국신문윤리위원회 신문윤리강령」 제목과\n「제1조 언론의 자유」 사이', 'https://www.ikpec.or.kr/m2/sub1_1.asp\n「제1조」 바로 위 4문장 복사\n(우리 언론인은 자유롭고 ~ 다시 채택한다.)']]),
  p('3. 홈페이지 하단 등록일 (PC·모바일)', { h: 1 }), 표([4800, 4800], [['지금', '바르게'], ['1990-01-15', '2023-03-21']]),
  p('4. 고충처리인 표 처리내용', { h: 1 }), p(J + '/com/complaint-1.html', { k: 1 }), 표([1800, 2900, 4900], [['일시', '지금', '바르게'], ['25.09.24', '저작권자 표시 위반', '저작권자 표시 위반 지적에 따라 기사 삭제'], ['26.01.27', '출처 미표기', "출처 미표기 지적에 따라 출처를 '뉴스핌'으로 표기"]]),
];
fs.writeFileSync(process.argv[2], await D.Packer.toBuffer(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1100, right: 1100 } } }, children: c }] }))); console.log('만들었다');
