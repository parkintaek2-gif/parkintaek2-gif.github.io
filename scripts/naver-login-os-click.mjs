#!/usr/bin/env node
// naver-login-os-click.mjs — the saved-account list of Chrome did not open for clicks sent through the debugging port (2026-12-21).
// This one puts the Chrome window in front and clicks the id box with a real operating-system mouse click, then picks from the list with real key presses.
// The password is never typed or read (only whether the box is filled). Presses 로그인 only when the wanted id and its password are filled.
// usage: node scripts/naver-login-os-click.mjs <naver id> <return url>
import { 프로필탭 } from './chrome-profile-page.mjs';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire('file:///C:/Users/User/Documents/GitHub/klifemap/package.json');
const puppeteer = require('puppeteer-core');
const [, , want, back] = process.argv;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ps = (code) => spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', code], { encoding: 'utf8' });
const b = await puppeteer.connect({ browserURL: 'http://127.0.0.1:9222', defaultViewport: null, protocolTimeout: 120000 });
const page = await 프로필탭(b, 'Profile 1');
try {
  const mark = 'NaverLogin' + Date.now();
  await page.goto('https://nid.naver.com/nidlogin.login?url=' + encodeURIComponent(back), { waitUntil: 'networkidle2', timeout: 60000 });
  await wait(3000); await page.bringToFront();
  const state = () => page.evaluate(() => { const id = document.querySelector('#id'), pw = document.querySelector('#pw'); return { id: id ? id.value : null, pwFilled: pw ? pw.value.length > 0 : null, captcha: !!document.querySelector('#captcha, #captchaimg, .captcha_wrap img') }; });
  if ((await state()).id === null) { console.log('no login form: ' + page.url().slice(0, 90)); }
  else {
    await page.evaluate((m) => { document.title = m; }, mark); await wait(800);
    const pos = await page.evaluate(() => { const r = document.querySelector('#id').getBoundingClientRect(); const dpr = window.devicePixelRatio; const top = window.screenY + (window.outerHeight - window.innerHeight); return { x: Math.round((window.screenX + r.left + 60) * dpr), y: Math.round((top + r.top + r.height / 2) * dpr), dpr, sx: window.screenX, sy: window.screenY }; });
    console.log('screen point: ' + JSON.stringify(pos));
    const code = `
Add-Type @"
using System; using System.Runtime.InteropServices;
public class W { [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int n); [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y); [DllImport("user32.dll")] public static extern void mouse_event(uint f, uint x, uint y, uint d, UIntPtr e); [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow(); [DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, uint f, UIntPtr e); }
"@
$p = Get-Process chrome | Where-Object { $_.MainWindowTitle -like '*${mark}*' } | Select-Object -First 1
if (-not $p) { 'window not found'; exit }
# 2026-12-31: a task started in the background may not bring a window to the front unless a key was just pressed (Alt), so press Alt first and try up to 4 times.
# Without the front window the arrow and Enter keys would go to another program, so stop instead of typing.
$fg = $false
for ($i = 0; $i -lt 4 -and -not $fg; $i++) { [W]::keybd_event(0x12,0,0,[UIntPtr]::Zero); [W]::keybd_event(0x12,0,2,[UIntPtr]::Zero); if ($i -gt 0) { [W]::ShowWindow($p.MainWindowHandle, 6) | Out-Null; Start-Sleep -Milliseconds 400 }; [W]::ShowWindow($p.MainWindowHandle, 9) | Out-Null; [W]::SetForegroundWindow($p.MainWindowHandle) | Out-Null; Start-Sleep -Milliseconds 900; $fg = ([W]::GetForegroundWindow() -eq $p.MainWindowHandle) }
'foreground=' + $fg
if (-not $fg) { 'not in front'; exit }
[W]::SetCursorPos(${pos.x}, ${pos.y}) | Out-Null; Start-Sleep -Milliseconds 300
[W]::mouse_event(2,0,0,0,[UIntPtr]::Zero); Start-Sleep -Milliseconds 80; [W]::mouse_event(4,0,0,0,[UIntPtr]::Zero); Start-Sleep -Milliseconds 2500
Add-Type -AssemblyName System.Windows.Forms
[System.Windows.Forms.SendKeys]::SendWait('{DOWN}'); Start-Sleep -Milliseconds 600
'clicked'`;
    const said = ps(code).stdout.trim().replace(/\s+/g, ' ').slice(0, 200); console.log(said);
    if (!/clicked/.test(said)) { console.log('STOP the login window could not be put in front'); process.exitCode = 1; throw new Error('window not in front'); }
    let ok = false;
    for (let k = 1; k <= 4 && !ok; k++) {
      const s0 = await state();
      /* the highlighted entry is previewed in the boxes; Enter accepts it, another DOWN moves on */
      ps(`Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('{ENTER}'); Start-Sleep -Milliseconds 1500`);
      const s = await state(); console.log('entry ' + k + ': before ' + JSON.stringify(s0) + ' after ' + JSON.stringify(s));
      if (s.captcha) { console.log('STOP captcha shown'); break; }
      if (s.id === want && s.pwFilled) { ok = true; break; }
      if (s.id === null) break;
      await page.evaluate(() => { document.querySelector('#id').value = ''; document.querySelector('#pw').value = ''; });
      ps(`Add-Type @"
using System; using System.Runtime.InteropServices;
public class M { [DllImport("user32.dll")] public static extern void mouse_event(uint f, uint x, uint y, uint d, UIntPtr e); }
"@
[M]::mouse_event(2,0,0,0,[UIntPtr]::Zero); Start-Sleep -Milliseconds 80; [M]::mouse_event(4,0,0,0,[UIntPtr]::Zero); Start-Sleep -Milliseconds 2000
Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('${'{DOWN}'.repeat(k + 1)}'); Start-Sleep -Milliseconds 600`);
    }
    if (ok) { await page.click('#loginBtn_row').catch(() => page.keyboard.press('Enter')); await wait(9000); console.log('after login press: ' + page.url().slice(0, 100)); console.log((await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))).slice(0, 200)); }
    else console.log('STOP the list did not give ' + want);
  }
  fs.writeFileSync(process.env.TEMP + '/naver-login-last.png', await page.screenshot());
} finally { await page.close().catch(() => {}); b.disconnect(); }
