#!/usr/bin/env node
// chrome-find-hung-tabs.mjs — asks every tab of the work Chrome (port 9222) for an answer within 5 seconds and lists the ones that stay silent. One silent tab makes puppeteer.connect().pages() hang for every tool.
// Read-only by default. --close closes a silent tab only when it shows an address our own tools open (keyword planner, klifemap.ai, 100yearmap.com, seoulmarkets.com, about:blank).
const root = process.env.CDP_ROOT || 'http://[::1]:9222'; const own = /keyword-planner|^https:\/\/(www\.)?(klifemap\.ai|100yearmap\.com|seoulmarkets\.com)\/|^about:blank/;
const list = (await (await fetch(root + '/json/list')).json()).filter((t) => t.type === 'page');
const ask = (t) => new Promise((ok) => { const w = new WebSocket(t.webSocketDebuggerUrl); const end = (v) => { clearTimeout(k); try { w.close(); } catch {} ok(v); }; const k = setTimeout(() => end(false), 5000); w.onopen = () => w.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: '1' } })); w.onmessage = () => end(true); w.onerror = () => end(false); });
const r = await Promise.all(list.map(async (t) => [t, await ask(t)])); let n = 0;
for (const [t, ok] of r) if (!ok) { n++; const mine = own.test(t.url); console.log('silent', t.id.slice(0, 8), t.url.slice(0, 90)); if (process.argv.includes('--close') && mine) { await fetch(root + '/json/close/' + t.id); console.log('  closed'); } }
console.log('tabs ' + list.length + ' silent ' + n);
