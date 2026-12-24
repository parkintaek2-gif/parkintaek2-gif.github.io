#!/usr/bin/env node
// build-korea-shareholders-tape.mjs — turns archive/raw/dart-shareholders/<year>.ndjson into src/data/korea-shareholders-tape.json for the "Who owns it" section.
// A figure that fails its own check (rows do not add up to the filed total, or a share outside 0-100) is left out, never repaired.
import fs from 'node:fs'; import { 이름로마자, 성관례 } from '../src/lib/korean-name-roman.mjs';
const year = process.argv[2] ?? '2025'; const rows = fs.readFileSync(`archive/raw/dart-shareholders/${year}.ndjson`, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').replace(/㈜|\(주\)|주식회사|\(유\)|\(특별계정\)|보통주/g, '').trim(); const num = (s) => { const n = Number(String(s ?? '').replace(/[,%\s]/g, '')); return String(s ?? '').trim() === '' || !Number.isFinite(n) ? null : n; };
const en = new Map(); for (const c of JSON.parse(fs.readFileSync('src/data/kr-listed-company-names.json', 'utf8')).회사들) en.set(clean(c.회사), String(c.name || '').trim());
const extra = { 삼성생명보험: 'Samsung Life Insurance', 국민연금공단: 'National Pension Service', 국민연금: 'National Pension Service', 한국산업은행: 'Korea Development Bank', 산업은행: 'Korea Development Bank', 중소기업은행: 'Industrial Bank of Korea', 예금보험공사: 'Korea Deposit Insurance Corporation', 한국수출입은행: 'Export-Import Bank of Korea', 기획재정부: 'Ministry of Economy and Finance' };
const tidy = (t) => t.split(' ').map((w) => (/^[A-Z&]{4,}$/.test(w) && !/&/.test(w) ? w[0] + w.slice(1).toLowerCase() : w)).join(' '); // all-capital company names read as shouting; short forms such as SK or LG stay
const common = (k) => /보통|의결권\s*(이\s*)?있는/.test(String(k ?? '')); const T = {}, stat = { group: 0, named: 0, minority: 0, treasury: 0, dropped: 0 };
for (const r of rows) {
  const o = {}; const total = r.h.find((x) => /^(계|합계|총계)$/.test(clean(x.nm)) && common(x.stock_knd)); const each = r.h.filter((x) => common(x.stock_knd) && !/^(계|합계|총계|소계)$/.test(clean(x.nm))).map((x) => ({ n: clean(x.nm), rel: String(x.relate ?? ''), v: num(x.trmend_posesn_stock_qota_rt) }));
  const g = num(total?.trmend_posesn_stock_qota_rt), sum = each.reduce((a, x) => a + (x.v ?? 0), 0);
  if (g != null && g > 0 && g < 95 && Math.abs(sum - g) <= 0.6) { o.group = g; o.holders = each.filter((x) => x.v > 0).length; stat.group += 1;
    const top = [...each].sort((a, b) => (b.v ?? 0) - (a.v ?? 0))[0]; if (top?.v > 0 && /본인|최대주주/.test(top.rel)) { o.topShare = top.v; const person = /^[가-힣]{3}$/.test(top.n) && 성관례[top.n[0]] && !en.has(top.n) && !/(조합|공단|은행|재단|투자|보험|증권|홀딩|물산|산업)$/.test(top.n); const name = extra[top.n] || en.get(top.n) || (person ? 이름로마자(top.n)?.로마자 : /^[A-Za-z0-9 .,&()'\-]+$/.test(top.n) ? top.n : null); if (name) { o.top = tidy(name); o.person = person || undefined; if (person) o.topKo = top.n; stat.named += 1; } } }
  else if (g != null) stat.dropped += 1;
  const m = r.m.find((x) => /소액/.test(x.se ?? '')) ?? null; const mr = num(m?.hold_stock_rate), mc = num(m?.shrholdr_co); if (mr > 0 && mr <= 100 && (o.group == null || mr + o.group <= 100.5)) { o.minority = mr; if (mc > 0) o.minorityHolders = mc; stat.minority += 1; }
  const s = r.s.find((x) => /^보통주/.test(clean(x.se) || String(x.se))) ?? r.s.find((x) => /보통/.test(x.se ?? '')); const iss = num(s?.istc_totqy), tr = num(s?.tesstk_co); if (iss > 0 && (tr == null ? String(s?.tesstk_co ?? '').trim() === '-' : tr <= iss)) { o.issued = iss; o.treasury = tr ?? 0; stat.treasury += 1; }
  o.asOf = r.h[0]?.stlm_dt ?? r.m[0]?.stlm_dt ?? r.s[0]?.stlm_dt; if ((o.group != null || o.minority != null) && o.asOf) T[r.code] = o;
}
fs.writeFileSync('src/data/korea-shareholders-tape.json', JSON.stringify({ _meta: { source: 'DART annual reports (hyslrSttus, mrhlSttus, stockTotqySttus)', year, companies: Object.keys(T).length }, byCode: T }) + '\n'); console.log(rows.length, 'read', Object.keys(T).length, 'kept', stat); for (const c of ['030000', '005930', '035420', '000660', '005380', '039130']) console.log(c, JSON.stringify(T[c]));
