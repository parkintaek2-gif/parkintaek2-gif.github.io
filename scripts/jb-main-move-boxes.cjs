// moves boxes between areas of the front-page editor of the site CMS, in the same way the editor itself does. Editing state only: nothing is published.
// usage: node <this> <backup.json>            save the present order
//        node <this> <backup.json> --apply    put TV, sports and the three below it under the regional block
//        node <this> <backup.json> --undo     put everything back as saved
const p = require('C:/Users/User/Documents/GitHub/klifemap/node_modules/puppeteer-core'); const fs = require('fs'); const [file, mode] = process.argv.slice(2);
const MOVE = ['350', '234', '231', '287', '236'], TARGET = '26';
const read = () => Object.fromEntries([...document.querySelectorAll('.edit-level1')].map(a => [a.dataset.area, [...a.querySelectorAll('.level1-handle')].filter(h => h.closest('.edit-level1') === a).map(h => String($(h).data('edit_idxno')))]));
(async () => { const b = await p.connect({ browserURL: 'http://[::1]:9222', defaultViewport: null }); const g = await b.newPage(); await g.setViewport({ width: 1600, height: 1100 }); g.on('dialog', d => { console.log('dialog', d.message()); d.dismiss(); });
  const open = async () => { await g.goto('https://cms.jbnews.com/edit/adminSection.html?type=MAIN', { waitUntil: 'networkidle2', timeout: 60000 }).catch(() => {}); await new Promise(r => setTimeout(r, 2500)); return g.evaluate(read); };
  try { const now = await open(); console.log(JSON.stringify(now)); if (!mode) { if (fs.existsSync(file)) throw new Error('backup exists'); fs.writeFileSync(file, JSON.stringify({ when: new Date().toLocaleString('ko-KR'), areas: now }, null, 1)); console.log('saved'); return; }
    const saved = JSON.parse(fs.readFileSync(file, 'utf8')).areas; let want;
    if (mode === '--undo') want = saved; else { if (JSON.stringify(saved) !== JSON.stringify(now)) throw new Error('the order changed since the backup'); want = JSON.parse(JSON.stringify(now)); for (const a in want) want[a] = want[a].filter(x => !MOVE.includes(x)); want[TARGET] = [...want[TARGET], ...MOVE]; }
    const flat = o => Object.values(o).flat().sort().join(); if (flat(want) !== flat(now)) throw new Error('box set differs');
    const send = Object.keys(want).filter(a => JSON.stringify(want[a]) !== JSON.stringify(now[a])).flatMap(a => want[a].map((x, i) => ({ idxno: Number(x), area: Number(a), step: i + 1 }))); console.log('send', JSON.stringify(send));
    console.log('answer', await g.evaluate(j => new Promise(r => $.ajax({ type: 'POST', url: '/edit/ajax/adminEditMove.php', cache: false, dataType: 'json', data: { jsondata: j }, success: d => r(JSON.stringify(d)), error: (q, s, e) => r('ERR ' + q.status + ' ' + q.responseText.slice(0, 200)) })), JSON.stringify(send)));
    await new Promise(r => setTimeout(r, 1500)); const after = await open(); console.log(JSON.stringify(after) === JSON.stringify(want) ? 'OK as wanted' : 'DIFFERENT ' + JSON.stringify(after)); } catch (e) { console.log('STOP', e.message); } finally { await g.close(); b.disconnect(); } })();
