#!/usr/bin/env node
// Turns a plain-text ND request (first line = title) into a Word file. node <this> <in.txt> <out.docx>
import fs from 'node:fs'; import { createRequire } from 'node:module';
const { Document, Packer, Paragraph, TextRun, AlignmentType } = createRequire(import.meta.url)('docx');
const [src, out] = process.argv.slice(2); const L = fs.readFileSync(src, 'utf8').split('\n');
const p = (t, o = {}) => new Paragraph({ alignment: o.align, keepNext: o.keep, spacing: { after: o.after ?? 70, before: o.before ?? 0, line: 310 }, indent: o.indent ? { left: o.indent } : undefined, children: [new TextRun({ text: t, font: '맑은 고딕', size: o.size || 21, bold: o.bold, color: o.color })] });
const doc = [p(L[0], { size: 27, bold: true, color: '1D3A6B', align: AlignmentType.CENTER, after: 260 })];
for (const raw of L.slice(1)) { const l = raw.trimEnd(); if (!l.trim()) continue;
  if (/^[가-마]\. /.test(l) || /^(취소하는 글|함께 취소하는 첨부 파일|이미 작업한 부분)$/.test(l)) doc.push(p(l, { bold: true, size: 24, color: '1D3A6B', before: 280, after: 110, keep: true }));
  else if (/^\d+\. \[(개발|디자인|디자인\+개발)\] /.test(l)) doc.push(p(l, { bold: true, size: 22, before: 190, after: 80, keep: true }));
  else if (/^\s+·/.test(l)) doc.push(p(l.trim(), { indent: 560 }));
  else if (/^- /.test(l) || /^\d+\. /.test(l)) doc.push(p(l, { indent: 220 }));
  else doc.push(p(l)); }
fs.writeFileSync(out, await Packer.toBuffer(new Document({ sections: [{ properties: { page: { margin: { top: 1100, bottom: 1000, left: 1200, right: 1200 } } }, children: doc }] }))); console.log(out);
