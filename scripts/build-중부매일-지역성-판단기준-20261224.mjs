#!/usr/bin/env node
// 네이버 제휴 심사 「지역성」 판단 기준(워드 1쪽). usage: node <this> <out.docx>
import fs from 'node:fs'; import { createRequire } from 'node:module';
const D = createRequire(import.meta.url)('docx'); const F = '맑은 고딕';
const run = (t, o = {}) => new D.TextRun({ text: t, font: F, size: o.s || 20, bold: !!o.b, color: o.c });
const p = (t, o = {}) => new D.Paragraph({ keepNext: !!(o.h || o.k), alignment: o.m ? D.AlignmentType.CENTER : undefined, spacing: { before: o.h ? 280 : 0, after: 90 }, children: [run(t, { s: o.s || (o.h ? 25 : 20), b: o.h || o.b, c: o.h ? '1F3864' : undefined })] });
const bd = { style: D.BorderStyle.SINGLE, size: 4, color: 'B8C2CE' }; const 표 = (w, r, 왼 = []) => new D.Table({ width: { size: 9900, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED, alignment: D.AlignmentType.CENTER, rows: r.map((x, i) => new D.TableRow({ cantSplit: true, tableHeader: !i, children: x.map((t, k) => new D.TableCell({ width: { size: w[k], type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, borders: { top: bd, bottom: bd, left: bd, right: bd }, margins: { top: 70, bottom: 70, left: 90, right: 90 }, shading: !i ? { type: D.ShadingType.CLEAR, fill: '1F3864' } : undefined, children: String(t).split('\n').map((z) => new D.Paragraph({ alignment: i && 왼.includes(k) ? D.AlignmentType.LEFT : D.AlignmentType.CENTER, children: [run(z, { s: 18, b: !i || !k, c: !i ? 'FFFFFF' : undefined })] })) })) })) });
const c = [p('네이버 제휴 심사 「지역성」 판단 기준', { m: 1, s: 32, b: 1 }), p('중부매일 · 2026년 12월 24일', { m: 1, s: 18 }),
  p('1. 결론', { h: 1 }), 표([5200, 4700], [['질문', '답'], ['지역성은 기사로만 판단하는가?', 'X']]),
  p('제출한 기사와 심사 자료, 심사하는 때의 홈페이지를 함께 봅니다. 묻는 내용이 「보도」이므로 중심은 기사이고 홈페이지는 보조입니다.'),
  p('2. 규정 근거', { h: 1 }), p('네이버 뉴스 제휴 심사 및 운영 평가 규정(2026년 11월 27일 개정)', { k: 1, s: 19 }),
  표([1900, 5600, 2400], [['위치', '규정 문구', '뜻'], ['제9조 제2항\n(27쪽)', '정성평가는 본 규정 제5조 제8항에 따라 언론사가 제출한 기사 및 심사 자료와 심사 시점의 언론사 웹페이지 등을 대상으로 진행한다.', '지역성도 정성평가 항목이므로 홈페이지를 포함'], ['제9조 제3항\n(27쪽)', '정성평가 항목G.기획·심층·탐사보도는 본 규정 제8조 제5항에 따라 제출한 ‘심층보도’ 기사만을 대상으로 진행한다.', '「기사만」이라는 제한은 심층보도에만 있음'], ['지역성 세부 기준\n(25쪽, 4점)', '해당 지역의 주요 의제·현안·생활 정보를 폭넓고 깊이 있게 보도하고 있는지', '지역 언론사에 적용하는 기준. 핵심은 보도 내용']], [1, 2]),
  p('3. 무엇으로 판단하나', { h: 1 }),
  표([2500, 4400, 3000], [['보는 것', '확인하는 내용', '비중'], ['제출한 기사', '2026년 4월·8월·11월에 나간 전체 기사의 지역 의제, 현안, 생활 정보', '중심'], ['심사하는 때의 홈페이지', '지역 기사 배치와 갱신, 지역 정보를 찾기 쉬운지', '보조'], ['심층보도 24편', '전체 기사에 포함. 심층보도 항목에서도 따로 평가', '제출한 기사에 포함']], [1]),
  p('규정에 기사와 홈페이지의 비율은 적혀 있지 않습니다. 「중심」과 「보조」는 지역성 문구를 바탕으로 한 해석입니다.', { s: 19 }),
  p('4. 「충청 변화지도」에 적용하면', { h: 1 }),
  표([3300, 6600], [['규정의 말', '변화지도에서 보여 주는 것'], ['폭넓게', '대전·세종·충북·충남 32곳을 한 화면에서 비교'], ['깊이 있게', '1년과 5년의 변화, 숫자를 설명하는 기사 연결'], ['생활 정보', '인구, 출생, 집값, 병·의원, 예산']], [1]),
  p('홈페이지도 심사 대상이므로 효과를 기대할 수 있습니다. 다만 제출한 기사를 대신하지는 못하며, 상위 10%를 보장하지 않습니다.'),
];
fs.writeFileSync(process.argv[2], await D.Packer.toBuffer(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1000, right: 1000 } } }, children: c }] }))); console.log('ok');
