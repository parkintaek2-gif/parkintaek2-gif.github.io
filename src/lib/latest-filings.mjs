/* Latest rows for /data/mezzanine and /data/ownership. Reads the API tables at build time, so the page and the API show the same release. Holder names are left out. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
const read = (f) => JSON.parse(readFileSync(path.resolve('src/data', f), 'utf8'));
const DAY = 864e5;
const day = (s) => Date.parse(`${s}T00:00:00Z`);
export function latestMezzanine(n = 25) {
  const all = read('korea-mezzanine-tape.json').rows.filter((r) => r.boardResolutionDate && r.totalFaceValueKrw);
  const last = all.reduce((a, r) => (r.boardResolutionDate > a ? r.boardResolutionDate : a), '');
  const byYear = {};
  for (const r of all) { const y = r.boardResolutionDate.slice(0, 4); byYear[y] ??= { filings: 0, krw: 0 }; byYear[y].filings += 1; byYear[y].krw += r.totalFaceValueKrw; }
  return { last, rows: [...all].sort((a, b) => b.boardResolutionDate.localeCompare(a.boardResolutionDate) || b.totalFaceValueKrw - a.totalFaceValueKrw).slice(0, n), byYear: Object.entries(byYear).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 6) };
}
export function latestOwnership(n = 25, days = 30) {
  const all = read('korea-ownership-filings-tape.json').rows.filter((r) => r.filedOn && r.stakeChangePct != null && r.stakePct != null);
  const last = all.reduce((a, r) => (r.filedOn > a ? r.filedOn : a), '');
  const win = all.filter((r) => day(last) - day(r.filedOn) < days * DAY);
  const pick = (up) => win.filter((r) => (up ? r.stakeChangePct > 0 : r.stakeChangePct < 0)).sort((a, b) => (up ? b.stakeChangePct - a.stakeChangePct : a.stakeChangePct - b.stakeChangePct)).slice(0, n);
  return { last, first: new Date(day(last) - (days - 1) * DAY).toISOString().slice(0, 10), filings: win.length, up: pick(true), down: pick(false) };
}
