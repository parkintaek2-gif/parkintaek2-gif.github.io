#!/usr/bin/env node
// 선거 기사를 보도자료로 분류한 이유 설명 문안(내부 자료) 워드 파일.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const D = createRequire(import.meta.url)('docx'); const F = '맑은 고딕';
const p = (t, o = {}) => new D.Paragraph({ spacing: { before: o.h ? 260 : 0, after: o.h ? 110 : 90 }, alignment: o.c ? D.AlignmentType.CENTER : undefined, bullet: o.b ? { level: 0 } : undefined, indent: o.q ? { left: 400, right: 400 } : undefined, shading: o.q ? { type: D.ShadingType.CLEAR, fill: 'EEF3FA' } : undefined, keepNext: o.h, children: [new D.TextRun({ text: t, font: F, size: o.s || 21, bold: !!(o.h || o.c), color: o.h || o.c ? '1D3A6B' : undefined })] });
const L = fs.readFileSync('docs/보고/중부매일-선거기사-보도자료분류-설명논리-20261223.txt', 'utf8').split(/\r?\n/).filter((x) => x.trim());
const c = L.map((x, i) => (i === 0 ? p(x.replace(/^\[내부 자료\] /, '').replace(/ \(질문.*$/, ''), { c: 1, s: 28 }) : /^\d\. /.test(x) ? p(x, { h: 1, s: 24 }) : x.startsWith('- ') ? p(x.slice(2), { b: 1 }) : p(x, { q: 1 })));
c.splice(1, 0, p('중부매일 내부 자료 · 심사 중 질문이 있을 때만 사용 · 2026-12-23', { s: 18 }));
fs.writeFileSync(process.argv[2], await D.Packer.toBuffer(new D.Document({ sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1100, bottom: 1000, left: 1100, right: 1100 } } }, children: c }] })));
