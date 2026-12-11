// LOOP 3 (v2.3) full playthrough: all 12 levels with warp-aware BFS-optimal keys.
// Adapted from playthrough.js (v2.0/v2.2); profiles/policy under ~/workspace/.og-tmp
// because /tmp is full on this VM.
const puppeteer = require('/tmp/echo-loop-wave2/node_modules/puppeteer-core');
const fs = require('fs');
const crypto = require('crypto');
const BASE = '/tmp/echo-loop-wave2';
const policy = 'hatch-webgl-allowed-domains-v1\nogtest.local\n';
fs.writeFileSync(BASE + '/policy.txt', policy);
const sha = crypto.createHash('sha256').update(policy).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sols = JSON.parse(fs.readFileSync(BASE + '/solutions-v23.json', 'utf8'));
const OUT = '/home/hatch/workspace/hackathons/opengame/evidence/wave2-loop3';
(async () => {
  const browser = await puppeteer.launch({ executablePath: '/opt/meta-chromium/chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1280,800',
      '--user-data-dir=' + BASE + '/profile-playthrough-v23',
      '--hatch-webgl-allowed-domains-file=' + BASE + '/policy.txt', '--hatch-webgl-allowed-domains-sha256=' + sha] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file:///home/hatch/workspace/hackathons/opengame/game/index.html', { waitUntil: 'load' });
  await page.evaluate(() => localStorage.setItem('echoloop', JSON.stringify({ unlocked: 12, stars: {}, score: 0 })));
  await page.reload({ waitUntil: 'load' }); await sleep(300);
  const hud = () => page.evaluate(() => ({ level: document.getElementById('hLevel').textContent, score: document.getElementById('hScore').textContent, cores: document.getElementById('hCore').textContent, moves: document.getElementById('hMove').textContent, echoes: document.getElementById('hEcho').textContent, panel: getComputedStyle(document.getElementById('panel')).display, card: document.getElementById('card').textContent }));
  const results = [];
  // --- Spike death test on L3 first: walk into spike at (5,1) ---
  await page.evaluate(() => { [...document.querySelectorAll('#levels button')].find(b => b.textContent.trim().startsWith('3'))?.click(); });
  await sleep(300);
  for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowRight'); await sleep(120); }
  await sleep(900);
  let h = await hud();
  const spikeOk = h.echoes === '1' && h.cores === '0/2' && h.moves.split('/')[0] === '4';
  results.push({ test: 'Spike death L3 -> Echo spawned, respawn at start, cores reset', ok: spikeOk, detail: JSON.stringify(h) });
  console.log((spikeOk ? 'PASS' : 'FAIL') + ' | Spike death | ' + JSON.stringify(h));
  // --- Full playthrough: all 12 levels with BFS-optimal key sequences ---
  for (const sol of sols) {
    await page.evaluate(() => document.getElementById('btnMenu').click()); await sleep(250);
    await page.evaluate((n) => { [...document.querySelectorAll('#levels button')].find(b => b.textContent.trim().startsWith(String(n)))?.click(); }, sol.level);
    await sleep(300);
    await page.screenshot({ path: OUT + '/final-fixed-' + String(sol.level).padStart(2, '0') + '.png' });
    for (const k of sol.keys) { await page.keyboard.press(k); await sleep(70); }
    await sleep(900);
    h = await hud();
    const won = h.card.includes('LEVEL CLEAR') || h.card.includes('ALL SIGNALS');
    const mv = parseInt(h.moves.split('/')[0], 10);
    const stars = won ? ((/· (★+)/.exec(h.card) || ['', '?'])[1]) : '-'; // '· ★★★' in the body (last level's title also has a ★)
    const ok = won && h.panel === 'flex' && h.level === String(sol.level) && h.card.includes(sol.name+' cleared.') && mv === sol.optWarp && stars === '★★★';
    results.push({ test: 'Level ' + sol.level + ' ' + sol.name + ' cleared in browser', ok, moves: mv, par: sol.par, stars, score: Number(h.score), detail: 'moves ' + mv + ' (optimal ' + sol.optWarp + ') par ' + sol.par + ' stars ' + stars + ' | ' + h.card });
    console.log((ok ? 'PASS' : 'FAIL') + ' | L' + sol.level + ' ' + sol.name + ' | moves ' + mv + '/' + sol.par + ' optimal ' + sol.optWarp + ' | stars ' + stars);
    if (sol.level === 12) await page.screenshot({ path: OUT + '/20-all-clear.png' });
  }
  await page.evaluate(() => { document.getElementById('btnMenu').click(); return true; }); await sleep(300);
  const menuText = await page.evaluate(() => document.getElementById('card').textContent);
  const starsTotal = /Stars:\s*(\d+)\/36/.exec(menuText);
  console.log('MENU after full playthrough:', menuText.slice(-160));
  console.log('JS errors during playthrough:', errors.length ? errors.join(' | ') : 'none');
  results.push({ test: 'All 12 levels cleared, 36 stars and 23550 points recorded', ok: starsTotal && +starsTotal[1] === 36 && /Best score:\s*23550/.test(menuText), detail: menuText.slice(-160) });
  results.push({ test: 'No JS/page errors during playthrough', ok: errors.length === 0, detail: errors.join(' | ') || 'none' });
  fs.writeFileSync(OUT + '/playthrough-v23.json', JSON.stringify({ errors, results }, null, 2));
  console.log('=== PLAYTHROUGH V2.3: ' + results.filter(r => r.ok).length + '/' + results.length + ' passed ===');
  await browser.close();
})().catch(e => { console.error('TEST CRASH', e); process.exit(1); });
