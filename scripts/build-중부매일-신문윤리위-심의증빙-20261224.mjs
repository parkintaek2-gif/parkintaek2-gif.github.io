#!/usr/bin/env node
// 네이버 제출용 증빙(워드): 한국신문윤리위원회의 중부매일 심의 결정(2024년 4건)과 서약사 명단 화면
import fs from 'node:fs'; import { createRequire } from 'node:module';
const D = createRequire(import.meta.url)('docx'); const [, , 낼곳, T] = process.argv; const F = '맑은 고딕';
const run = (t, o = {}) => new D.TextRun({ text: t, font: F, size: o.s || 20, bold: !!o.b, color: o.c });
const p = (t, o = {}) => new D.Paragraph({ pageBreakBefore: !!o.n, keepNext: !!o.h, alignment: o.m ? D.AlignmentType.CENTER : undefined, spacing: { before: o.h && !o.n ? 220 : 0, after: 90 }, children: [run(t, { s: o.s || (o.h ? 24 : 20), b: o.h || o.b, c: o.h ? '1F3864' : undefined })] });
const 표 = (w, r) => new D.Table({ width: { size: 9600, type: D.WidthType.DXA }, columnWidths: w, layout: D.TableLayoutType.FIXED, alignment: D.AlignmentType.CENTER, rows: r.map((x, i) => new D.TableRow({ cantSplit: true, tableHeader: !i, children: x.map((t, j) => new D.TableCell({ width: { size: w[j], type: D.WidthType.DXA }, verticalAlign: D.VerticalAlign.CENTER, shading: i ? undefined : { type: D.ShadingType.CLEAR, fill: 'D9E2F3' }, margins: { top: 70, bottom: 70, left: 90, right: 90 }, children: [new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [run(t, { b: !i, s: 19 })] })] })) })) });
const 그림 = (f) => { const d = fs.readFileSync(f); const w = d.readUInt32BE(16), h = d.readUInt32BE(20); const k = Math.min(630 / w, 830 / h); return new D.Paragraph({ alignment: D.AlignmentType.CENTER, children: [new D.ImageRun({ type: 'png', data: d, transformation: { width: Math.round(w * k), height: Math.round(h * k) } })] }); };
const u = (d, n) => `https://www.ikpec.or.kr/m2/sub2_3_2.asp?DecideBaseNo=Y${d}&DecideNo=${n}`;
const L = [['20240313', '2024-1078', '2024년 3월 13일', '제984차', '「“돌봄·교육은 국가 책임” 하반기 전국 학교 확대 목표」 기사'], ['20240417', '2024-1104', '2024년 4월 17일', '제985차', '「‘무당층’ 지지높은 이종배, 김경욱에 6%p 우세」 기사 제목'], ['20241008', '2024-3426', '2024년 10월 8일', '제990차', '투신 사건 기사 제목(중부매일 등 4개사)'], ['20241008', '2024-4086', '2024년 10월 8일', '제990차', '「송중기 체포」 광고(중부매일 등 16개사)']];
const c = [p('한국신문윤리위원회 서약과 심의 증빙', { m: 1, s: 32, b: 1 }), p('중부매일 · 2026년 12월 24일', { m: 1, s: 18 }),
  p('1. 2년 이상 심의를 받아 온 근거', { h: 1 }), p('한국신문윤리위원회 홈페이지에 공개된 2024년 심의 결정입니다. 네 건 모두 심의 대상에 중부매일과 발행인 이름이 적혀 있습니다.'),
  표([1500, 1900, 1300, 4900], [['결정번호', '회의일', '회차', '심의 대상']].concat(L.map((x) => [x[1], x[2], x[3], x[4]]))), p(''),
  p('심의 결과와 조치사항은 고충처리인 페이지에 공개하고 있습니다.'), p('https://www.jbnews.com/com/complaint-1.html'),
  p('2. 서약사 근거', { h: 1 }), p('한국신문윤리위원회 서약사 명단: https://www.ikpec.or.kr/m2/sub5_5.asp'), p('신문 판권란의 서약 문구(2026년 12월 24일 9면): 「본지는 한국신문윤리위원회의 서약사로서 신문윤리강령을 준수합니다」'), p('2024년 12월 20일 13면 판권란의 문구: 「본지는 신문윤리강령 및 그 실천요강을 준수합니다」'),
  ...L.flatMap((x, i) => [p(`첨부 ${i + 1}. 결정 ${x[1]} (${x[2]})`, { h: 1, n: 1 }), p(u(x[0], x[1]), { s: 16 }), 그림(`${T}/ik/${x[1]}.png`)]),
  p('첨부 5. 서약사 명단', { h: 1, n: 1 }), 그림(T + '/서약사명단-중부매일-20261224.png')];
fs.writeFileSync(낼곳, await D.Packer.toBuffer(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 900, bottom: 800, left: 1100, right: 1100 } } }, children: c }] }))); console.log('만들었다');
