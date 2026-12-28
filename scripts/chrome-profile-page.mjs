// chrome-profile-page.mjs — the work Chrome (9222) now runs two profiles at once (2026-12-21):
//   'Default'   = admin@klifedesign.net — claude.ai (중부매일 account) and the CMS session live here
//   'Profile 1' = parkintaek2@gmail.com — saved passwords (Naver and most channels) live here
// b.newPage() lands in whichever window was used last, so a tool must say which profile it needs.
// usage: import { 프로필탭 } from './chrome-profile-page.mjs'; const page = await 프로필탭(b, 'Profile 1');
const 찾은것 = new Map();
// Chrome refuses Target.createTarget for a profile's context, so a new tab is opened from a tab that profile already has.
const 연다 = async (b, ctx) => {
  const c = await b.target().createCDPSession();
  try {
    const { targetInfos } = await c.send('Target.getTargets');
    const 앞 = targetInfos.filter((t) => t.type === 'page' && t.browserContextId === ctx);
    for (const 닻 of [...앞.filter((t) => /^https?:/.test(t.url)), ...앞.filter((t) => !/^https?:/.test(t.url))]) {
      const t = b.targets().find((x) => x._targetId === 닻.targetId); if (!t) continue;
      const s = await t.createCDPSession().catch(() => null); if (!s) continue; // 2026-12-27: a tab closed by another job in between is skipped
      try {
        const 전 = new Set(b.targets().map((x) => x._targetId));
        await s.send('Runtime.evaluate', { expression: "window.open('about:blank', '_blank')", userGesture: true });
        const 새 = await b.waitForTarget((x) => x.type() === 'page' && !전.has(x._targetId) && x.url() === 'about:blank', { timeout: 8000 }).catch(() => null);
        if (새) return await 새.page();
      } catch { /* try the next tab of this profile */ } finally { await s.detach().catch(() => {}); }
    }
    return null;
  } finally { await c.detach().catch(() => {}); }
};
// 2026-12-28: a popup of Chrome closing at the same moment made one call fail with "No target with given id" and the 09:20 collection was lost. Try again.
export async function 프로필탭(b, 프로필) {
  for (let i = 1; ; i++) {
    try { return await 프로필탭한번(b, 프로필); } catch (e) {
      if (i >= 4 || !/No target with given id|Target closed|Session closed|could not open a tab|no open window/.test(String(e?.message))) throw e;
      await new Promise((r) => setTimeout(r, 2500 * i));
    }
  }
}
async function 프로필탭한번(b, 프로필) {
  { // one window open (사장님 2026-12-21: everything runs in the parkintaek2 profile) — there is nothing to choose between
    const c0 = await b.target().createCDPSession(); const { targetInfos: 전부 } = await c0.send('Target.getTargets'); await c0.detach().catch(() => {});
    if (new Set(전부.filter((t) => t.type === 'page').map((t) => t.browserContextId)).size <= 1) return await b.newPage();
  }
  if (!찾은것.has(프로필)) {
    const c = await b.target().createCDPSession();
    const { targetInfos } = await c.send('Target.getTargets'); await c.detach().catch(() => {});
    for (const ctx of [...new Set(targetInfos.filter((t) => t.type === 'page').map((t) => t.browserContextId))]) {
      const p = await 연다(b, ctx); if (!p) continue;
      await p.goto('chrome://version', { timeout: 15000 }).catch(() => {});
      const path = await p.evaluate(() => (document.querySelector('#profile_path') || {}).textContent || '').catch(() => ''); await p.close().catch(() => {});
      const name = path.trim().split(/[\\/]/).pop(); if (name) 찾은것.set(name, ctx);
    }
  }
  // 2026-12-26 (사장님: the bookmark 중부매일 > Claude project in this Chrome opens the jbnews account): the parkintaek2 profile ("Profile 1")
  // is signed in to the same claude.ai account, so tools that asked for "Default" use "Profile 1" and never leave the profile that holds the CMS session.
  if (프로필 === 'Default' && 찾은것.has('Profile 1')) 프로필 = 'Profile 1';
  if (!찾은것.has(프로필)) throw new Error('work Chrome has no open window for profile "' + 프로필 + '" (open: ' + [...찾은것.keys()].join(', ') + ')');
  const p = await 연다(b, 찾은것.get(프로필)); if (!p) throw new Error('could not open a tab in profile "' + 프로필 + '"');
  // 2026-12-26: browser.newPage() opens in the window that was active last. After a tab is opened in the Default profile (the jbnews Claude account),
  // every tool that uses newPage() for the CMS landed in that profile, saw "로그인을 해주세요" and the article registration failed.
  // So when a tab of another profile is closed, hand the front back to the main profile ("Profile 1").
  if (프로필 !== 'Profile 1' && 찾은것.has('Profile 1')) {
    const 닫기 = p.close.bind(p);
    p.close = async (...a) => { try { return await 닫기(...a); } finally { await 주프로필앞으로(b).catch(() => {}); } };
  }
  return p;
}

/** make a tab of the main profile ("Profile 1") the active one, so that newPage() opens there */
export async function 주프로필앞으로(b) {
  const ctx = 찾은것.get('Profile 1'); if (!ctx) return false;
  const c = await b.target().createCDPSession();
  try {
    const { targetInfos } = await c.send('Target.getTargets');
    const t = targetInfos.find((x) => x.type === 'page' && x.browserContextId === ctx); if (!t) return false;
    await c.send('Target.activateTarget', { targetId: t.targetId }); return true;
  } finally { await c.detach().catch(() => {}); }
}
