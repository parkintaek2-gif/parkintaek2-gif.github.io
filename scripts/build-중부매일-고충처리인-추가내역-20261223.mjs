#!/usr/bin/env node
// 고충처리인 페이지 활동 내역에 더할 네 줄 — 워드(보고용)와 HTML 표 줄(붙여 넣기용).
import fs from 'node:fs';
import { createRequire } from 'node:module';
const D = createRequire(import.meta.url)('docx'); const F = '맑은 고딕';
export const 줄 = [
  ['26.02.24', '신문윤리위원회', "비만치료제 '마운자로' 위고비 꺾었다 기사의 이미지에 대한 주의", '클립아트코리아 저작권 표시 누락. 사진·그래픽 출처 표기 기준을 윤리강령에 명시(26.11.14 시행)'],
  ['26.06.09', '언론중재위원회', '어디는 7번 어디는 0번, 청주문화원 문화고리 공연 선정 공정성 논란 제하의 기사', '반론보도 게재 (https://www.jbnews.com/news/articleView.html?idxno=1505679)'],
  ['26.11.11', '신문윤리위원회', "천만원으로 일단 '이 주식' 담으세요 인생을 바꿀 1순위 매집주 제목의 광고", '허위·과장 광고라는 지적에 따라 광고 게재 중단'],
  ['26.12.08', '신문윤리위원회', '청주 지킨 함제도 신부 선종 기사의 제목에 주의', "외국인을 '푸른 눈'으로 표현했다는 지적에 따라 제목에서 '푸른 눈' 삭제"],
];
const [워드, 코드] = process.argv.slice(2);
const p = (t, o = {}) => new D.Paragraph({ alignment: o.왼 ? undefined : D.AlignmentType.CENTER, spacing: { before: o.b ?? 0, after: o.a ?? 0 }, children: [new D.TextRun({ text: t, font: F, size: o.s || 20, bold: !!o.굵, color: o.색 })] });
const 폭 = [1500, 2000, 5400, 5100];
const 칸 = (t, i, 머) => new D.TableCell({ width: { size: 폭[i], type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, margins: { top: 90, bottom: 90, left: 110, right: 110 }, shading: 머 ? { fill: '1F3A68', type: D.ShadingType.CLEAR, color: 'auto' } : undefined, children: [p(t, { 굵: 머, 색: 머 ? 'FFFFFF' : undefined })] });
const 표 = new D.Table({ width: { size: 14000, type: D.WidthType.DXA }, columnWidths: 폭, alignment: D.AlignmentType.CENTER, rows: [new D.TableRow({ tableHeader: true, children: ['일시', '독자명', '내용', '처리내용'].map((t, i) => 칸(t, i, true)) }), ...줄.map((r) => new D.TableRow({ cantSplit: true, children: r.map((t, i) => 칸(t, i)) }))] });
const 안 = [['넣을 위치', { 굵: 1, s: 24, b: 260, a: 80, 색: '1F3A68' }], ['· 26.02.24 줄: 기존 26.02.24 두 줄 바로 아래'], ['· 나머지 세 줄: 기존 마지막 줄(26.03.24) 아래에 순서대로'],
  ['일시', { 굵: 1, s: 24, b: 200, a: 80, 색: '1F3A68' }], ['· 26.02.24: 같은 회의(2월 11일)에서 결정된 기존 두 건이 26.02.24로 적혀 있어 맞췄습니다.'], ['· 26.11.11, 26.12.08: 신문윤리위원회 회의일입니다. 공문을 받은 날이 다르면 그 일자로 바꿉니다.']];
fs.writeFileSync(워드, await D.Packer.toBuffer(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838, orientation: D.PageOrientation.LANDSCAPE }, margin: { top: 900, bottom: 800, left: 1300, right: 1300 } } }, children: [p('고충처리인 내역 추가분 4건', { 굵: 1, s: 32, 색: '1F3A68', a: 60 }), p('홈페이지 > 고충처리인 > 활동상황 · 2026-12-23 작성', { s: 18, a: 200 }), 표, ...안.map(([t, o]) => p(t, { 왼: 1, a: 40, ...(o || {}) }))] }] })));
fs.writeFileSync(코드, 줄.map((r) => '<tr>\r\n  ' + r.map((t) => `<td>${t}</td>`).join('\r\n  ') + '\r\n</tr>').join('\r\n') + '\r\n');
