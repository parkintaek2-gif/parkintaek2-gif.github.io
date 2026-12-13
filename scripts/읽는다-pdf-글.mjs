// 읽는다-pdf-글.mjs — PDF 본문 글을 쪽마다 뽑아 텍스트 파일로 남긴다. node scripts/읽는다-pdf-글.mjs <pdf> <out.txt>
import fs from 'node:fs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
const [, , 들, 날] = process.argv;
const doc = await getDocument({ data: new Uint8Array(fs.readFileSync(들)), useSystemFonts: true }).promise;
let 글 = '';
for (let i = 1; i <= doc.numPages; i += 1) {
  const c = await (await doc.getPage(i)).getTextContent();
  let 줄 = ''; let y = null;
  for (const t of c.items) { if (y !== null && Math.abs(t.transform[5] - y) > 2) 줄 += '\n'; 줄 += t.str + ' '; y = t.transform[5]; }
  글 += '\n===== ' + i + '쪽 =====\n' + 줄;
}
fs.writeFileSync(날, 글, 'utf8'); console.log(doc.numPages + '쪽 · ' + 글.length + '자');
