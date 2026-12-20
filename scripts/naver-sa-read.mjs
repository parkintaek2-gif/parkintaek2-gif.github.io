#!/usr/bin/env node
// naver-sa-read.mjs — read-only: reuses the open Naver Search Advisor tab (or opens one), goes to the given address, prints final address and page text. Clicks nothing, closes nothing.
// usage: node scripts/naver-sa-read.mjs <url> [chars=2500] [out.png]
import { createRequire } from 'node:module';
const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
const puppeteer = require('puppeteer-core');
const [, , url, n, out] = process.argv;
const b = await puppeteer.connect({ browserURL: process.env.CDP_ROOT || 'http://[::1]:9222', defaultViewport: null, protocolTimeout: 120000 });
try {
  const pages = await b.pages();
  console.log('tabs: ' + pages.map((p) => p.url().slice(0, 50)).join(' | '));
  let page = pages.find((p) => /searchadvisor\.naver\.com/.test(p.url())) || await b.newPage();
  try { await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); }
  catch (e) { console.log('retry in a new tab: ' + String(e.message).slice(0, 60)); page = await b.newPage(); await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); }
  await new Promise((r) => setTimeout(r, Number(process.env.SA_WAIT || 6000)));
  console.log('at ' + page.url().slice(0, 140));
  console.log((await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, Number(n || 2500)));
  if (out) await page.screenshot({ path: out, fullPage: true });
} finally { await b.disconnect(); }
