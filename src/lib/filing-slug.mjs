/* Company page address for a KRX ticker, or null when the site has no page for that company. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { 주소표만들기 } from './company-slug.mjs';
import { 낼만한가, 지면낼만한가 } from './company-page.mjs';
const read = (f) => JSON.parse(readFileSync(path.resolve('src/data', f), 'utf8'));
let table;
const build = () => {
  const groups = new Map();
  for (const r of read('korea-financials-tape.json').rows) { if (!groups.has(r.code)) groups.set(r.code, []); groups.get(r.code).push(r); }
  const research = read('company-research.json').byCode;
  const heads = [...groups.entries()].map(([code, rs]) => ({ code, ...rs[0] }));
  const slugs = 주소표만들기(heads);
  return new Map(heads.filter((h) => { const rs = groups.get(h.code); return 지면낼만한가(rs, research[h.code] ?? null) && (낼만한가(rs) || String(h.name_en || '').trim()); }).map((h) => [h.code, slugs.get(h.code)]));
};
export const slugFor = (ticker) => { table ??= build(); return table.get(ticker) ?? null; };
