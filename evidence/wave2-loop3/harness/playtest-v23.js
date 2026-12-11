// LOOP 3 (v2.3) browser tests: WARP gates + FREEZE regression.
// Harness pattern from playtest-v22.js (puppeteer-core, file:// load).
// NOTE: /tmp is full on this VM, so profiles/policy live under ~/workspace/.og-tmp.
const puppeteer = require('/tmp/echo-loop-wave2/node_modules/puppeteer-core');
const fs = require('fs');
const crypto = require('crypto');
const BASE = '/tmp/echo-loop-wave2';
const policy = 'hatch-webgl-allowed-domains-v1\nogtest.local\n';
fs.writeFileSync(BASE + '/policy.txt', policy);
const sha = crypto.createHash('sha256').update(policy).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const OUT = '/home/hatch/workspace/hackathons/opengame/evidence/wave2-loop3';
const src = fs.readFileSync('/home/hatch/workspace/hackathons/opengame/game/index.html', 'utf8');
const js = src.match(/<script>([\s\S]*)<\/script>/)[1];
function extract(name) { const s = js.indexOf('function ' + name + '('); let i = js.indexOf('{', s), d = 0, j = i; for (; j < js.length; j++) { if (js[j] === '{') d++; else if (js[j] === '}') { d--; if (d === 0) break; } } return js.slice(s, j + 1); }
const code = ['genLevelRaw', 'solvable', 'genLevelSafe'].map(extract).join('\n');
const genMod = new Function('let seed=1;\n' + code + '\nreturn {gen:(w,h)=>genLevelSafe(w,h), solvable, setSeed:s=>{seed=s;}};')();
// Warp-aware solver (same transitions as the game: stepping on a gate resolves to its twin)
function solveMap(map) {
  const R = map.length, C = map[0].length; let sx, sy, ex, ey; const cores = []; const pairs = {};
  map.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === 'P') { sx = x; sy = y; } if (c === 'E') { ex = x; ey = y; }
    if (c === 'o') cores.push([x, y]);
    if (c >= '1' && c <= '3') { (pairs[c] = pairs[c] || []).push([x, y]); }
  }));
  const ci = {}; cores.forEach(([x, y], i) => ci[x + ',' + y] = i); const full = (1 << cores.length) - 1;
  const q = [[sx, sy, 0]], prev = new Map(), seen = new Set([sx + ',' + sy + ',0']);
  const DIRS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
  let found = null;
  while (q.length) { const [x, y, m] = q.shift(); if (x === ex && y === ey && m === full) { found = [x, y, m]; break; }
    for (const [k, [dx, dy]] of Object.entries(DIRS)) { let nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue; let t = map[ny][nx];
      if (t === '#' || t === '^') continue; let w = false;
      if (t >= '1' && t <= '3') { const pr = pairs[t]; if (pr && pr.length === 2) { w = true; const o = (pr[0][0] === nx && pr[0][1] === ny) ? pr[1] : pr[0]; nx = o[0]; ny = o[1]; t = map[ny][nx]; } }
      if (t === 'E' && m !== full) continue;
      let nm = m; if (ci[nx + ',' + ny] !== undefined) nm = m | (1 << ci[nx + ',' + ny]);
      const kk = nx + ',' + ny + ',' + nm; if (seen.has(kk)) continue; seen.add(kk); prev.set(kk, [x, y, m, k, w]); q.push([nx, ny, nm]); } }
  if (!found) return null;
  const keys = []; let usedWarp = false; let cur = found[0] + ',' + found[1] + ',' + found[2];
  while (prev.has(cur)) { const [px, py, pm, k, w] = prev.get(cur); keys.unshift(k); if (w) usedWarp = true; cur = px + ',' + py + ',' + pm; }
  return { keys, usedWarp };
}
const LEVELS = eval('[' + js.match(/const LEVELS=\[([\s\S]*?)\];/)[1] + ']');

(async () => {
  const browser = await puppeteer.launch({ executablePath: '/opt/meta-chromium/chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage', '--window-size=1280,800',
      '--user-data-dir=' + BASE + '/profile-v23',
      '--hatch-webgl-allowed-domains-file=' + BASE + '/policy.txt', '--hatch-webgl-allowed-domains-sha256=' + sha] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('file:///home/hatch/workspace/hackathons/opengame/game/index.html', { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.evaluate(() => localStorage.setItem('echoloop', JSON.stringify({ unlocked: 12, stars: {}, score: 0 })));
  await page.reload({ waitUntil: 'load' }); await sleep(300);
  const hud = () => page.evaluate(() => ({ level: document.getElementById('hLevel').textContent, cores: document.getElementById('hCore').textContent, moves: document.getElementById('hMove').textContent, echoes: document.getElementById('hEcho').textContent, freeze: document.getElementById('hFreeze').textContent, score: document.getElementById('hScore').textContent, panel: getComputedStyle(document.getElementById('panel')).display, card: document.getElementById('card').textContent }));
  const st = () => page.evaluate(() => ({ px: player.x, py: player.y, moves, fc: freezeCharges, ft: freezeTurns, ne: echoes.length, ei: echoes.length ? echoes[0].i : -1, ex: echoes.length ? echoes[0].x : -1, ey: echoes.length ? echoes[0].y : -1, attempt, dying }));
  const results = [];
  const rec = (n, ok, d) => { results.push({ test: n, ok: !!ok, detail: d || '' }); console.log((ok ? 'PASS' : 'FAIL') + ' | ' + n + ' | ' + (d || '')); };
  const press = async (k, ms) => { await page.keyboard.press(k); await sleep(ms || 110); };
  const openLevel = async (n) => {
    await page.evaluate(() => document.getElementById('btnMenu').click()); await sleep(250);
    await page.evaluate((nn) => { [...document.querySelectorAll('#levels button')].find(b => b.textContent.trim().startsWith(String(nn)))?.click(); }, n);
    await sleep(300);
  };
  // poll player positions; returns true if any consecutive samples jump >1 tile (a warp)
  const watchForJump = async (ms) => {
    const seen = [];
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { const s = await st(); seen.push([s.px, s.py]); await sleep(90); }
    for (let i = 1; i < seen.length; i++) {
      if (Math.abs(seen[i][0] - seen[i - 1][0]) + Math.abs(seen[i][1] - seen[i - 1][1]) > 1) return { jumped: true, samples: seen };
    }
    return { jumped: false, samples: seen };
  };

  // --- A. L9 warp teleport there and back (gate A (6,3) <-> B (8,1)) ---
  await openLevel(9);
  for (const k of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowRight']) await press(k);
  let s = await st();
  rec('Warp L9: stepping on gate A (6,3) teleports to B (8,1) in 7 moves', s.px === 8 && s.py === 1 && s.moves === 7, JSON.stringify(s));
  await page.screenshot({ path: OUT + '/17-warp-l9.png' });
  await press('ArrowRight'); // (9,1)
  await press('ArrowLeft');  // step back onto B -> warp to A
  s = await st();
  rec('Warp L9: stepping on gate B again returns to A (6,3), 9 moves', s.px === 6 && s.py === 3 && s.moves === 9, JSON.stringify(s));

  // --- B. L9 cannot be won without the warp: BFS no-warp = NONE (Node-verified); here, walk the sealed chamber check via findPath ---
  // Click the exit tile: click-to-move must route THROUGH the warp (only way in).
  await openLevel(9);
  const clickTile = async (gx, gy) => {
    const pt = await page.evaluate((x, y) => {
      const r = cv.getBoundingClientRect();
      const ts = Math.min((W - 40) / cols, (H - 40) / rows), ox = (W - ts * cols) / 2, oy = (H - ts * rows) / 2;
      return { x: r.left + ox + x * ts + ts / 2, y: r.top + oy + y * ts + ts / 2 };
    }, gx, gy);
    await page.mouse.click(pt.x, pt.y);
  };
  const watch = watchForJump(4000);
  await clickTile(9, 6); // exit tile (E at (8,6); click (9,6) floor next to it)
  const w = await watch;
  s = await st();
  rec('Warp L9: click-to-move to sealed chamber routes through a gate (teleport observed)', w.jumped, 'end=' + JSON.stringify(s) + ' samples=' + JSON.stringify(w.samples.slice(0, 12)));

  // --- C. Echo replays the warp: die on L9 spike after a warp trip, echo teleports on replay ---
  // Route avoids both keys (a held key would absorb the spike instead of killing).
  await openLevel(9);
  // attempt 1: down col 1, core, across to gate A, warp out, core, warp back, row 6 to spike (2,6), die (30 moves)
  // (row 5 col 4 is a wall — the return leg goes via row 6, not row 5)
  const route1 = ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowDown',
    'ArrowRight', 'ArrowRight', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowRight',
    'ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowLeft',
    'ArrowRight', 'ArrowUp', 'ArrowUp', 'ArrowUp', 'ArrowLeft',
    'ArrowLeft', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft'];
  for (const k of route1) await press(k);
  await sleep(900); // death anim + respawn
  s = await st();
  rec('Warp Echo: death after warp trip spawns 1 Echo, attempt 2', s.ne === 1 && s.attempt === 2 && s.moves === 30, JSON.stringify(s));
  // attempt 2: replay the first 16 moves of the same route; echo must teleport to (8,1) at i=13
  const route2 = route1.slice(0, 16);
  for (const k of route2) await press(k);
  s = await st();
  rec('Warp Echo: echo teleports with the route (i=13 at (8,1) after 16 moves)', s.ei === 13 && s.ex === 8 && s.ey === 1, JSON.stringify(s));
  rec('Warp Echo: player unharmed while echo replays (attempt still 2)', s.attempt === 2 && s.ne === 1, JSON.stringify(s));

  // --- D. L11 click-to-move to the exit uses the warp (9 moves via gate) ---
  await openLevel(11);
  const watch2 = watchForJump(3000);
  await clickTile(10, 7); // exit tile
  const w2 = await watch2;
  s = await st();
  rec('Warp L11: click-to-move to exit teleports through gate, ends at exit in 9 moves', w2.jumped && s.px === 10 && s.py === 7 && s.moves === 9, JSON.stringify(s) + ' jumped=' + w2.jumped);

  // --- E. Endless sector 1 has a warp pair and clears in the browser ---
  genMod.setSeed(1);
  await page.evaluate(() => document.getElementById('bEnd').click()); await sleep(300);
  const map = genMod.gen(9, 7);
  const warpCount = map.join('').split('').filter(c => c === '1').length;
  const sol = solveMap(map);
  rec('Endless sector 1 generated with exactly one warp pair', warpCount === 2, map.join(' | '));
  rec('Endless sector 1 solvable with warp-aware BFS', !!sol, 'solution=' + (sol ? sol.keys.length + ' keys, warpUsed=' + sol.usedWarp : 'none'));
  if (sol) {
    const watch3 = watchForJump(sol.keys.length * 110 + 1500);
    for (const k of sol.keys) { await page.keyboard.press(k); await sleep(70); }
    const w3 = await watch3;
    await sleep(900);
    const h = await hud();
    rec('Endless sector 1 cleared in browser', h.card.includes('LEVEL CLEAR'), h.card.slice(0, 70));
    if (sol.usedWarp) rec('Endless: solution used the warp and a teleport was observed', w3.jumped, 'jumped=' + w3.jumped);
    else rec('Endless: solution did not need the warp (clear still counts)', true, 'warpUsed=false');
  }
  await page.screenshot({ path: OUT + '/18-endless-v23.png' });

  // --- F. FREEZE regression (v2.2 behaviour intact) ---
  await openLevel(1);
  s = await st();
  rec('Freeze regression: HUD shows 2 charges on fresh level', s.fc === 2, JSON.stringify(s));
  await press('f'); s = await st();
  rec('Freeze regression: F with no echoes consumes nothing', s.fc === 2 && s.moves === 0, JSON.stringify(s));
  await openLevel(3);
  for (let i = 0; i < 4; i++) await press('ArrowRight');
  await sleep(900);
  s = await st();
  rec('Freeze regression: L3 spike death spawns Echo, charges refilled', s.ne === 1 && s.attempt === 2 && s.fc === 2, JSON.stringify(s));
  await press('f'); s = await st();
  rec('Freeze regression: F freezes (charges 2->1, timer 2, costs 1 move)', s.fc === 1 && s.ft === 2 && s.moves === 5, JSON.stringify(s));

  // --- G. Menu renders, no console errors ---
  await page.evaluate(() => document.getElementById('btnMenu').click()); await sleep(600);
  await page.screenshot({ path: OUT + '/19-menu-v23.png' });
  rec('No JS/page errors during v2.3 tests', errors.length === 0, errors.join(' | ') || 'none');
  fs.writeFileSync(OUT + '/playtest-v23.json', JSON.stringify({ errors, results }, null, 2));
  console.log('=== V2.3 WARP: ' + results.filter(r => r.ok).length + '/' + results.length + ' passed ===');
  await browser.close();
})().catch(e => { console.error('TEST CRASH', e); process.exit(1); });
