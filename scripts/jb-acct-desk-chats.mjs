#!/usr/bin/env node
/**
 * jb-acct-desk-chats.mjs — reads today's "[자동 데스킹]" chats of the Jungbu account on claude.ai (work Chrome, port 9222).
 * Why: since 2026-12-17 the account no longer mails its manuscript; the text exists only in its chats.
 *      The mail-based watcher reported "0 manuscripts" on 2026-12-22 while an article was waiting.
 *   node scripts/jb-acct-desk-chats.mjs                 one line per article title found today (JSON)
 *   node scripts/jb-acct-desk-chats.mjs --원고 "<title>"  prints the latest desk result for that title
 * Never calls b.close(); closes only the tab it opened.
 */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch { puppeteer = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json')('puppeteer-core'); }
const want = process.argv.includes('--원고') ? process.argv[process.argv.indexOf('--원고') + 1] : '';
const today = new Date().toLocaleDateString('sv-SE');
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 });
// 2026-12-26: with two profile windows open, newPage() lands in the parkintaek2 profile and reads the wrong account (0 titles for 4 hours)
const { 프로필탭 } = await import('./chrome-profile-page.mjs');
// 2026-12-28: a freshly opened tab can answer 403 while a claude.ai tab that is already open answers 200. Use the open one first, and never close it.
let p = null, 빌린탭 = false;
for (const x of await b.pages()) {
  if (!/^https:\/\/claude\.ai\/(projects|recents|new)/.test(x.url())) continue;
  const s = await Promise.race([x.evaluate(async () => (await fetch('/api/organizations')).status).catch(() => 0), new Promise((r) => setTimeout(() => r(0), 15000))]);
  if (s === 200) { p = x; 빌린탭 = true; break; }
}
if (!p) p = await 프로필탭(b, 'Default');
let out = { ok: false, articles: [] };
try {
  if (!빌린탭) await p.goto('https://claude.ai/recents', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  if (!빌린탭) await new Promise((r) => setTimeout(r, 5000));
  out = await p.evaluate(async (today) => {
    const res = await fetch('/api/organizations'); if (!res.ok) return { ok: false, why: 'organizations HTTP ' + res.status, articles: [] };
    const orgs = await res.json(); const found = [];
    for (const o of orgs) {
      const list = await (await fetch('/api/organizations/' + o.uuid + '/chat_conversations?limit=30')).json(); if (!Array.isArray(list)) continue;
      for (const c of list.filter((c) => /^\[(자동|특별 기사) 데스킹\]/.test(c.name) && new Date(c.updated_at).toLocaleDateString('sv-SE') === today)) {
        const full = await (await fetch('/api/organizations/' + o.uuid + '/chat_conversations/' + c.uuid + '?tree=True&rendering_mode=messages')).json();
        const msgs = (full.chat_messages || []).map((m) => ({ who: m.sender, text: (m.content || []).map((x) => x.text || '').join('\n') }));
        const answer = (msgs.filter((m) => m.who === 'assistant').pop() || {}).text || '';
        // 2026-12-26: one desk chat can hold two articles ("# 1. …" / "# 2. …", split by ---), and the title may sit on the same line as **[제목]**
        for (const part of answer.split(/\n---\s*\n(?=#\s)/)) {
          const t = /\*\*\[제목\]\*\*[ \t]*\n*[ \t]*([^\n]+)/.exec(part);
          if (t) found.push({ title: t[1].trim(), chat: c.uuid, name: c.name, at: c.updated_at, answer: part });
        }
      }
    }
    return { ok: true, articles: found };
  }, today);
} finally { if (!빌린탭) await p.close().catch(() => {}); b.disconnect(); }
if (!out.ok) { console.log(JSON.stringify({ ok: false, why: out.why || 'could not read' })); process.exit(2); }
// the same slot ("[자동 데스킹] 날짜 09시") is desked again after a rewrite: keep only the newest chat of each name, or one game is registered twice under two titles
const 새대화 = new Map(); for (const a of out.articles) if (!새대화.has(a.name) || 새대화.get(a.name).at < a.at) 새대화.set(a.name, a);
out.articles = out.articles.filter((a) => 새대화.get(a.name).chat === a.chat);
const latest = new Map(); for (const a of out.articles.sort((x, y) => x.at.localeCompare(y.at))) latest.set(a.title, a);
if (want) {
  const hit = [...latest.values()].find((a) => a.title.includes(want) || want.includes(a.title));
  if (!hit) { console.log('NOT FOUND'); process.exit(1); }
  console.log(hit.answer.replace(/```\s*This block is not supported on your current device yet\.\s*```/g, '').replace(/\n{3,}/g, '\n\n'));
} else console.log(JSON.stringify({ ok: true, titles: [...latest.values()].map((a) => ({ title: a.title, at: a.at, chat: a.chat })) }));
