#!/usr/bin/env node
/** xlsx-글로-본다.mjs — 엑셀 파일의 시트를 탭으로 나눈 글로 찍는다(읽기 전용).
 *   node scripts/xlsx-글로-본다.mjs <파일> [최대줄=60] */
import fs from 'node:fs';
import JSZip from 'jszip';
const z = await JSZip.loadAsync(fs.readFileSync(process.argv[2]));
const 최대 = Number(process.argv[3] || 60);
const 풀 = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const ss = z.file('xl/sharedStrings.xml') ? [...(await z.file('xl/sharedStrings.xml').async('string')).matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => 풀([...m[1].matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map((t) => t[1]).join(''))) : [];
const wb = await z.file('xl/workbook.xml').async('string');
const 이름 = [...wb.matchAll(/<sheet [^>]*name="([^"]+)"/g)].map((m) => 풀(m[1]));
for (let i = 0; i < 이름.length; i++) {
  const f = z.file(`xl/worksheets/sheet${i + 1}.xml`); if (!f) continue;
  const x = await f.async('string');
  const rows = [...x.matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)];
  console.log(`\n■ ${이름[i]} — ${rows.length}줄`);
  for (const r of rows.slice(0, 최대)) {
    const cells = [...r[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)].map((c) => {
      const t = /t="s"/.test(c[2]); const v = (c[3] || '').match(/<v>([^<]*)<\/v>/); const is = (c[3] || '').match(/<t[^>]*>([^<]*)<\/t>/);
      return v ? (t ? ss[+v[1]] : v[1]) : (is ? 풀(is[1]) : '');
    });
    console.log(cells.join('\t').slice(0, 260));
  }
}
