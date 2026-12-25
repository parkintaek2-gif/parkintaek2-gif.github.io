#!/usr/bin/env node
// Splits the final ND request mail text into three Word files (design / development / design+development). node <this> <mail.txt> <outdir>
import fs from 'node:fs'; import { createRequire } from 'node:module';
const D = createRequire(import.meta.url)('docx'); const { Document, Packer, Paragraph, TextRun, AlignmentType } = D;
const [src, dir] = process.argv.slice(2); const s = fs.readFileSync(src, 'utf8').replace('12월 25일 측정값', '측정값');
const cut = (a, b) => { const i = s.indexOf(a), j = b ? s.indexOf(b) : s.length; if (i < 0 || j < 0) throw new Error('구간 없음 ' + a); return s.slice(i + a.length, j).trim(); };
const parts = { 디자인: cut('[디자인] 1건', '[개발] 4건'), 개발: cut('[개발] 4건', '[디자인+개발] 1건'), '디자인+개발': cut('[디자인+개발] 1건', '작업이 끝나면') };
const pre = {
  디자인: ['앞서 올린 「충청 변화지도 설치(최종), 하단·모바일 메뉴와 광고 표시」의 12번 「외부 광고 배너」 가운데 표시 모양은 이 요청서의 내용으로 대신합니다.', '적용 범위와 방법은 함께 보내는 「디자인+개발 요청서」에 있습니다.'],
  개발: ['앞서 올린 「충청 변화지도 설치(최종), 하단·모바일 메뉴와 광고 표시」의 1번 압축 파일(HTML-2)은 이 요청서의 개발 1번으로 대신합니다. HTML-2로는 작업하지 않으셔도 됩니다.', '「광고 배너 「광고」 표시를 영역 단위로 적용 (12번 대체)」의 4번(이미지 대체 문구)은 이 요청서의 개발 4번과 같은 내용입니다.', '그 밖의 앞선 요청(정정 및 반론 보도 목록 상단, PC 하단 메뉴, 모바일 하단과 전체메뉴, 매체소개 화면 메뉴, 윤리강령 문구 3곳)은 그대로 진행합니다.', '첨부 파일: 충청변화지도-HTML-3.zip'],
  '디자인+개발': ['앞서 올린 아래 두 가지는 이 요청서의 내용으로 대신합니다. 앞선 내용으로는 작업하지 않으셔도 됩니다.', '- 「충청 변화지도 설치(최종), 하단·모바일 메뉴와 광고 표시」의 12번 「외부 광고 배너」', '- 「광고 배너 「광고」 표시를 영역 단위로 적용 (12번 대체)」 글 전체', '화면 예시 그림은 「개발 요청서」에 첨부한 충청변화지도-HTML-3.zip의 화면예시 폴더에 있습니다.'],
};
const ti = { 디자인: '「광고」 표시 모양 1종', 개발: '충청 변화지도 파일 교체, 기사 화면 연결 상자, 모바일 로딩 단축, 배너 대체 문구', '디자인+개발': '광고 배너에 「광고」 표시 적용' };
const F = '맑은 고딕'; const p = (t, o = {}) => new Paragraph({ alignment: o.align, spacing: { after: o.after ?? 80, before: o.before ?? 0, line: 320 }, indent: o.indent ? { left: o.indent } : undefined, children: [new TextRun({ text: t, font: F, size: o.size || 21, bold: o.bold, color: o.color })] });
for (const [k, body] of Object.entries(parts)) {
  const n = (body.match(new RegExp('^' + k.replace('+', '\\+') + ' \\d+\\. ', 'gm')) || []).length; if (!n) throw new Error('항목 없음 ' + k);
  const doc = [p('중부매일 홈페이지 작업 요청서 (' + k + ')', { size: 30, bold: true, color: '1D3A6B', align: AlignmentType.CENTER, after: 80 }), p(ti[k] + ' · ' + n + '건', { align: AlignmentType.CENTER, color: '555555', after: 240 }),
    p('앞선 요청과의 관계', { bold: true, size: 23, color: '1D3A6B', after: 100 }), ...pre[k].map((x) => p(x)), p('', { after: 60 }), p('요청 내용', { bold: true, size: 23, color: '1D3A6B', before: 160, after: 100 })];
  for (const l of body.split('\n')) { if (!l.trim()) continue; if (new RegExp('^' + k.replace('+', '\\+') + ' \\d+\\. ').test(l)) doc.push(p(l, { bold: true, before: 200, after: 90, size: 22 })); else doc.push(p(l.trim(), { indent: /^·/.test(l.trim()) ? 500 : 200 })); }
  const f = dir + '/중부매일-ND소프트-작업요청-' + k.replace('+', '-') + '.docx';
  fs.writeFileSync(f, await Packer.toBuffer(new Document({ sections: [{ properties: { page: { margin: { top: 1100, bottom: 1000, left: 1200, right: 1200 } } }, children: doc }] }))); console.log(f, n);
}
