// LOOP 2 (v2.2) browser tests: FREEZE mechanic + visual regression.
// Reuses the harness pattern from playtest-v21.js (puppeteer-core, file:// load).
const puppeteer = require('/tmp/echo-loop-wave2/node_modules/puppeteer-core');
const fs = require('fs');
const crypto = require('crypto');
const policy = 'hatch-webgl-allowed-domains-v1\nogtest.local\n';
fs.writeFileSync('/tmp/echo-loop-wave2/policy.txt', policy);
const sha = crypto.createHash('sha256').update(policy).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const OUT = '/home/hatch/workspace/hackathons/opengame/evidence/wave2-loop1';
const src = fs.readFileSync('/home/hatch/workspace/hackathons/opengame/game/index.html', 'utf8');
const js = src.match(/<script>([\s\S]*)<\/script>/)[1];
function extract(name) { const s = js.indexOf('function ' + name + '('); let i = js.indexOf('{', s), d = 0, j = i; for (; j < js.length; j++) { if (js[j] === '{') d++; else if (js[j] === '}') { d--; if (d === 0) break; } } return js.slice(s, j + 1); }
const code = ['genLevelRaw', 'solvable', 'genLevelSafe'].map(extract).join('\n');
const genMod = new Function('let seed=1;\n' + code + '\nreturn {gen:(w,h)=>genLevelSafe(w,h), solvable, setSeed:s=>{seed=s;}};')();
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
  return keys;
}
const LEVELS = eval('[' + js.match(/const LEVELS=\[([\s\S]*?)\];/)[1] + ']');


(async () => {
  const browser = await puppeteer.launch({ executablePath: '/opt/meta-chromium/chrome', headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--window-size=1280,800', '--user-data-dir=/tmp/echo-loop-wave2/profile-v22',
      '--hatch-webgl-allowed-domains-file=/tmp/echo-loop-wave2/policy.txt', '--hatch-webgl-allowed-domains-sha256=' + sha] });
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

  // --- A. Freeze with NO echoes: must not consume charge or a move ---
  await page.evaluate(() => { [...document.querySelectorAll('#levels button')].find(b => b.textContent.trim().startsWith('1'))?.click(); });
  await sleep(300);
  let s = await st();
  rec('Freeze: HUD shows 2 charges on fresh level', s.fc === 2 && (await hud()).freeze === '2', JSON.stringify(s));
  await press('f'); s = await st();
  rec('Freeze: F with no echoes consumes nothing (charges 2, moves 0)', s.fc === 2 && s.moves === 0 && s.ft === 0, JSON.stringify(s));

  // --- B. L3 spike death -> Echo 1, charges refilled on new attempt ---
  await page.evaluate(() => document.getElementById('btnMenu').click()); await sleep(250);
  await page.evaluate(() => { [...document.querySelectorAll('#levels button')].find(b => b.textContent.trim().startsWith('3'))?.click(); });
  await sleep(300);
  for (let i = 0; i < 4; i++) await press('ArrowRight');
  await sleep(900); // death anim 650ms + respawn
  s = await st();
  rec('Freeze: death spawns Echo, attempt 2, charges refilled to 2', s.ne === 1 && s.attempt === 2 && s.fc === 2 && s.ft === 0, JSON.stringify(s));

  // burn moves to just before echo grace ends (born=4, grace 3 -> advances on move 8+)
  await press('ArrowDown'); await press('ArrowUp'); await press('ArrowDown'); // moves 5,6,7
  s = await st();
  rec('Freeze: echo still at start during grace (moves 7, i=0)', s.moves === 7 && s.ei === 0 && s.ex === 1 && s.ey === 1, JSON.stringify(s));
  await press('f'); s = await st();
  rec('Freeze: F freezes (charges 2->1, timer 2, costs 1 move)', s.fc === 1 && s.ft === 2 && s.moves === 8, JSON.stringify(s));
  await press('ArrowDown'); s = await st(); // move 9: timer 2->1, echo stays
  rec('Freeze: echo frozen on move 9 (timer 1, echo unmoved)', s.ft === 1 && s.ei === 0 && s.ex === 1, JSON.stringify(s));
  await page.screenshot({ path: OUT + '/14-freeze-frozen.png' });
  await press('ArrowUp'); s = await st(); // move 10: timer 1->0, echo stays
  rec('Freeze: echo frozen on move 10 (timer 0, echo unmoved)', s.ft === 0 && s.ei === 0 && s.ex === 1, JSON.stringify(s));
  await press('ArrowDown'); s = await st(); // move 11: echo resumes, i=1 -> (2,1)
  rec('Freeze: echo resumes after timer expiry (i=1, at 2,1)', s.ei === 1 && s.ex === 2 && s.ey === 1, JSON.stringify(s));

  // --- C. Undo refunds a freeze ---
  await press('f'); s = await st(); // charges 1->0, timer 2, moves 12
  rec('Freeze: second F uses last charge (0 left, timer 2)', s.fc === 0 && s.ft === 2 && s.moves === 12, JSON.stringify(s));
  await press('u'); s = await st();
  rec('Freeze: U undoes freeze (charge refunded 1, timer 0, moves 11)', s.fc === 1 && s.ft === 0 && s.moves === 11, JSON.stringify(s));

  // --- D. Charge exhaustion: F with 0 charges consumes nothing ---
  await press('f'); // fc 1->0, ft 2, moves 12
  await press('ArrowUp'); await press('ArrowDown'); // moves 13 (ft 1), 14 (ft 0); echo still frozen both
  s = await st();
  rec('Freeze: timer ticks down across 2 moves, echo unmoved', s.ft === 0 && s.ei === 1, JSON.stringify(s));
  const mvBefore = s.moves;
  await press('f'); s = await st();
  rec('Freeze: F with 0 charges consumes nothing (moves unchanged)', s.fc === 0 && s.moves === mvBefore && s.ft === 0, JSON.stringify(s));

  // --- E. R restart refills charges and adds the route as a 2nd Echo ---
  await press('r'); s = await st();
  rec('Freeze: R restart refills charges to 2, echoes 2', s.fc === 2 && s.ft === 0 && s.ne === 2 && s.attempt === 3, JSON.stringify(s));

  // --- F. Endless sector 1 still clears (freeze untouched) ---
  genMod.setSeed(1);
  await page.evaluate(() => document.getElementById('btnMenu').click()); await sleep(250);
  await page.evaluate(() => document.getElementById('bEnd').click()); await sleep(300);
  const map = genMod.gen(9, 7);
  const keys = solveMap(map);
  rec('Endless sector 1 solvable (predicted map)', !!keys, 'solution=' + (keys ? keys.length : 'none') + ' keys');
  if (keys) {
    for (const k of keys) { await page.keyboard.press(k); await sleep(70); }
    await sleep(900);
    const h = await hud();
    rec('Endless sector 1 cleared in browser', h.card.includes('LEVEL CLEAR'), h.card.slice(0, 70));
  }
  await page.screenshot({ path: OUT + '/15-endless-v22.png' });

  // --- G. Menu starfield renders, no console errors ---
  await page.evaluate(() => document.getElementById('btnMenu').click()); await sleep(600);
  await page.screenshot({ path: OUT + '/16-menu-v22.png' });
  rec('No JS/page errors during v2.2 tests', errors.length === 0, errors.join(' | ') || 'none');
  fs.writeFileSync(OUT + '/playtest-v22.json', JSON.stringify({ errors, results }, null, 2));
  console.log('=== V2.2 FREEZE: ' + results.filter(r => r.ok).length + '/' + results.length + ' passed ===');
  await browser.close();
})().catch(e => { console.error('TEST CRASH', e); process.exit(1); });
