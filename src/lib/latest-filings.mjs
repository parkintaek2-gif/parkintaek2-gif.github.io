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
/* Per-company rows for /company/[slug]: the five latest ownership reports (no holder names) and convertible issues, with counts. */
export function filingsByTicker() {
  const out = new Map(); const get = (t) => { if (!out.has(t)) out.set(t, { own: [], ownCount: 0, cb: [], cbCount: 0, cbKrw: 0 }); return out.get(t); };
  const own = read('korea-ownership-filings-tape.json'); const last = own.rows.reduce((a, r) => (r.filedOn > a ? r.filedOn : a), ''); const yearAgo = new Date(day(last) - 365 * DAY).toISOString().slice(0, 10);
  for (const r of own.rows) { if (!r.ticker || !r.filedOn) continue; const g = get(r.ticker); if (r.filedOn > yearAgo) g.ownCount += 1; g.own.push({ d: r.filedOn, ch: r.stakeChangePct, st: r.stakePct }); }
  for (const r of read('korea-mezzanine-tape.json').rows) { if (!r.ticker || !r.boardResolutionDate || !r.totalFaceValueKrw) continue; const g = get(r.ticker); g.cbCount += 1; g.cbKrw += r.totalFaceValueKrw || 0; g.cb.push({ d: r.boardResolutionDate, t: r.instrumentType, krw: r.totalFaceValueKrw, c: r.couponRatePct, p: r.strikePriceKrw, m: r.maturityDate }); }
  for (const g of out.values()) { g.own = g.own.sort((a, b) => b.d.localeCompare(a.d)).slice(0, 5); g.cb = g.cb.sort((a, b) => b.d.localeCompare(a.d)).slice(0, 5); }
  return { byTicker: out, last, yearAgo };
}
