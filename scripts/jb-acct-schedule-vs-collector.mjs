#!/usr/bin/env node
// jb-acct-schedule-vs-collector.mjs — read-only: lists the jbnews account's scheduled tasks (name, schedule, enabled, last run)
// and marks which of them the collector (collect-jbnews-sports-articles.mjs) knows by trigger id.
import { 프로필탭 } from './chrome-profile-page.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
const puppeteer = require('puppeteer-core');
const ORG = '953d4e54-f96e-4d6d-b33e-33311fbd09ad';
const src = fs.readFileSync(new URL('./collect-jbnews-sports-articles.mjs', import.meta.url), 'utf8');
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 });
const page = await 프로필탭(b, 'Default');
try {
  await page.goto('https://claude.ai/recents', { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 4000));
  const out = await page.evaluate(async (org) => {
    const r = await fetch('/api/organizations/' + org + '/cowork/scheduled_tasks?limit=100', { credentials: 'include' });
    if (!r.ok) return 'HTTP ' + r.status;
    return await r.json();
  }, ORG);
  if (typeof out === 'string') { console.log(out); process.exitCode = 1; }
  else {
    const list = Array.isArray(out) ? out : (out.data || out.scheduled_tasks || out.items || []);
    if (!list.length) console.log(JSON.stringify(out).slice(0, 600));
    for (const t of list) {
      const id = t.id || t.uuid || t.trigger_id || '';
      const known = id && src.includes(id);
      console.log([(t.enabled === false || t.status === 'paused') ? '꺼짐' : '켜짐', known ? '수집함' : '수집안함', t.name || t.title, t.cron || t.schedule?.cron || JSON.stringify(t.schedule || '').slice(0, 60), 'last ' + (t.last_run_at || t.last_fired_at || '-'), id].join(' | '));
    }
    if (list[0]) console.log('keys:', Object.keys(list[0]).join(','));
  }
} finally { await page.close().catch(() => {}); b.disconnect(); }
