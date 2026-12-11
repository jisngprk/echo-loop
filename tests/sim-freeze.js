// LOOP 3, candidate 2: FREEZE par simulation.
// Model (faithful to game/index.html rules): a player dies exactly once on a spike
// in attempt 1 (shortest route to each reachable spike), respawns with that route
// as an Echo (3-move grace, then it replays the route), and must win attempt 2.
// Phase 2 is a BFS over the full attempt-2 state (player, cores, keys, echo index,
// freeze charges/turns) with freeze allowed vs forbidden. Reports, per level:
//   optimal (no death) | par | best 1-death total WITH freeze | best WITHOUT freeze
// Freeze can only help by preventing a 2nd death (it costs 1 move per use); if a
// 1-death win within par is possible with freeze but not without, freeze eases par.
const fs = require('fs');
const src = fs.readFileSync('/home/hatch/workspace/hackathons/opengame/game/index.html', 'utf8');
const LEVELS = eval('[' + src.match(/const LEVELS=\[([\s\S]*?)\];/)[1] + ']');
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function parse(map) {
  const R = map.length, C = map[0].length;
  let sx = 0, sy = 0, ex = 0, ey = 0;
  const cores = [], keys = [], spikes = [], pairs = {};
  map.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === 'P') { sx = x; sy = y; }
    if (c === 'E') { ex = x; ey = y; }
    if (c === 'o') cores.push([x, y]);
    if (c === 'k') keys.push([x, y]);
    if (c === '^') spikes.push([x, y]);
    if (c >= '1' && c <= '3') { (pairs[c] = pairs[c] || []).push([x, y]); }
  }));
  return { R, C, sx, sy, ex, ey, cores, keys, spikes, pairs, map };
}
function warpResolve(P, x, y) {
  const t = P.map[y][x];
  if (t >= '1' && t <= '3') {
    const pr = P.pairs[t];
    if (pr && pr.length === 2) return (pr[0][0] === x && pr[0][1] === y) ? pr[1] : pr[0];
  }
  return [x, y];
}

// Phase 1: shortest routes from start to each spike (death with 0 keys held).
// State: (x, y, keysHeld, keysMask). Spikes only as the final step.
function deathRoutes(P) {
  const keyIdx = {}; P.keys.forEach(([x, y], i) => keyIdx[x + ',' + y] = i);
  const coreSet = new Set(P.cores.map(([x, y]) => x + ',' + y));
  const startKey = P.sx + ',' + P.sy + ',0,0';
  const prev = new Map(), seen = new Set([startKey]);
  const q = [[P.sx, P.sy, 0, 0]];
  const deaths = {}; // spike key -> {moves, path, keysMask}
  while (q.length) {
    const [x, y, kh, km] = q.shift();
    const curKey = x + ',' + y + ',' + kh + ',' + km;
    for (const [dx, dy] of DIRS) {
      let nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= P.C || ny >= P.R) continue;
      const t = P.map[ny][nx];
      if (t === '#') continue;
      // warp resolve (spikes are never warp tiles)
      let rx = nx, ry = ny;
      if (t >= '1' && t <= '3') { const d = warpResolve(P, nx, ny); rx = d[0]; ry = d[1]; }
      const rt = P.map[ry][rx];
      if (rt === '^') {
        if (kh === 0) {
          const sk = rx + ',' + ry;
          if (!deaths[sk]) {
            // reconstruct path (post-warp positions)
            const path = [[rx, ry]]; let ck = curKey;
            const steps = [];
            while (prev.has(ck)) { const [px, py, pkh, pkm, step] = prev.get(ck); steps.unshift(step); ck = px + ',' + py + ',' + pkh + ',' + pkm; }
            deaths[sk] = { moves: steps.length + 1, path: [...steps, [rx, ry]], keysMask: km };
          }
        }
        continue; // never walk THROUGH a spike in phase 1
      }
      let nkh = kh, nkm = km;
      if (rt === 'k' && keyIdx[rx + ',' + ry] !== undefined && !(km & (1 << keyIdx[rx + ',' + ry]))) {
        nkh = kh + 1; nkm = km | (1 << keyIdx[rx + ',' + ry]);
      }
      const nk = rx + ',' + ry + ',' + nkh + ',' + nkm;
      if (seen.has(nk)) continue;
      seen.add(nk); prev.set(nk, [x, y, kh, km, [rx, ry]]); q.push([rx, ry, nkh, nkm]);
    }
  }
  return deaths;
}

// Phase 2: minimal attempt-2 moves to win with a fixed echo path P (born = L1).
// freezeAllowed toggles the F action. Second death = prune (branch fails).
function winAttempt2(P, echoPath, L1, freezeAllowed, keysConsumed) {
  const keyIdx = {}; P.keys.forEach(([x, y], i) => keyIdx[x + ',' + y] = i);
  const coreIdx = {}; P.cores.forEach(([x, y], i) => coreIdx[x + ',' + y] = i);
  const full = (1 << P.cores.length) - 1;
  const allKeysMask = (1 << P.keys.length) - 1;
  // keys picked up in attempt 1 are gone (die() does not restore grid 'k' tiles)
  const startKeys = allKeysMask & ~keysConsumed;
  // echo position after i advances (i=0 -> start tile)
  const echoPos = (i) => i === 0 ? [P.sx, P.sy] : echoPath[Math.min(i - 1, echoPath.length - 1)];
  const start = { x: P.sx, y: P.sy, m: 0, kh: 0, km: startKeys, ei: 0, fc: 2, ft: 0, d: 0 };
  const key = (s) => [s.x, s.y, s.m, s.kh, s.km, s.ei, s.fc, s.ft, Math.min(s.d, 3)].join(',');
  const seen = new Set([key(start)]);
  const q = [start];
  while (q.length) {
    const s = q.shift();
    const acts = [...DIRS.map(([dx, dy]) => ({ dx, dy })), { wait: true }];
    if (freezeAllowed && s.fc > 0 && s.ft === 0) acts.push({ freeze: true });
    for (const a of acts) {
      const ns = { ...s, d: s.d + 1 };
      if (a.freeze) {
        ns.fc = s.fc - 1; ns.ft = 2;
        // freeze costs a move; echo does not advance, no catch check
      } else {
        let nx = s.x, ny = s.y;
        if (!a.wait) { nx = s.x + a.dx; ny = s.y + a.dy; }
        if (nx < 0 || ny < 0 || nx >= P.C || ny >= P.R) continue;
        let t = P.map[ny][nx];
        if (t === '#') continue;
        if (!a.wait && t >= '1' && t <= '3') { const d = warpResolve(P, nx, ny); nx = d[0]; ny = d[1]; t = P.map[ny][nx]; }
        ns.x = nx; ns.y = ny;
        if (!a.wait && t === 'k' && keyIdx[nx + ',' + ny] !== undefined && (ns.km & (1 << keyIdx[nx + ',' + ny]))) {
          ns.kh++; ns.km &= ~(1 << keyIdx[nx + ',' + ny]);
        }
        if (!a.wait && coreIdx[nx + ',' + ny] !== undefined) ns.m |= (1 << coreIdx[nx + ',' + ny]);
        if (!a.wait && t === '^') {
          if (ns.kh > 0) {
            // tryMove returns immediately after absorption: no Echo advance/catch.
            ns.kh--; const k = key(ns);
            if (!seen.has(k)) { seen.add(k); q.push(ns); }
            continue;
          }
          else continue; // second death: prune
        }
        // echo advance (frozen: timer ticks, no advance)
        if (ns.ft > 0) { ns.ft--; }
        else if (ns.d > 3 && ns.ei < echoPath.length) { ns.ei++; }
        // catch check (applies even while frozen; grace = first 3 moves)
        const [exx, eyy] = echoPos(ns.ei);
        if (ns.d > 3 && exx === ns.x && eyy === ns.y) continue; // caught: prune
        if (!a.wait && ns.x === P.ex && ns.y === P.ey && ns.m === full) return ns.d;
      }
      const k = key(ns);
      if (seen.has(k)) continue;
      seen.add(k); q.push(ns);
    }
  }
  return null; // cannot win attempt 2 under this model
}

function optimalNoDeath(P) {
  // plain BFS (no echoes, no deaths) for reference
  const coreIdx = {}; P.cores.forEach(([x, y], i) => coreIdx[x + ',' + y] = i);
  const full = (1 << P.cores.length) - 1;
  const seen = new Set([P.sx + ',' + P.sy + ',0']);
  const q = [[P.sx, P.sy, 0, 0]];
  while (q.length) {
    const [x, y, m, d] = q.shift();
    if (x === P.ex && y === P.ey && m === full) return d;
    for (const [dx, dy] of DIRS) {
      let nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= P.C || ny >= P.R) continue;
      let t = P.map[ny][nx];
      if (t === '#' || t === '^') continue;
      if (t >= '1' && t <= '3') { const w = warpResolve(P, nx, ny); nx = w[0]; ny = w[1]; t = P.map[ny][nx]; }
      if (t === 'E' && m !== full) continue;
      let nm = m; if (coreIdx[nx + ',' + ny] !== undefined) nm = m | (1 << coreIdx[nx + ',' + ny]);
      const k = nx + ',' + ny + ',' + nm;
      if (seen.has(k)) continue;
      seen.add(k); q.push([nx, ny, nm, d + 1]);
    }
  }
  return null;
}

const rows = [];
LEVELS.forEach((L, i) => {
  const P = parse(L.map);
  const opt = optimalNoDeath(P);
  if (P.spikes.length === 0) {
    rows.push({ level: i + 1, name: L.name, par: L.par, opt, note: 'no spikes: no attempt-1 death possible' });
    return;
  }
  const deaths = deathRoutes(P);
  let bestF = null, bestN = null;
  for (const sk of Object.keys(deaths)) {
    const dr = deaths[sk];
    // keys consumed in attempt 1 are gone in attempt 2: pass via allKeysMask minus consumed
    const w2f = winAttempt2(P, dr.path, dr.moves, true, dr.keysMask);
    const w2n = winAttempt2(P, dr.path, dr.moves, false, dr.keysMask);
    if (w2f !== null) bestF = bestF === null ? dr.moves + w2f : Math.min(bestF, dr.moves + w2f);
    if (w2n !== null) bestN = bestN === null ? dr.moves + w2n : Math.min(bestN, dr.moves + w2n);
  }
  rows.push({ level: i + 1, name: L.name, par: L.par, opt, deathSpikes: Object.keys(deaths).length, best1DeathFreeze: bestF, best1DeathNoFreeze: bestN });
});
console.log('level | par | opt | 1-death total w/ FREEZE | 1-death total w/o FREEZE | verdict');
rows.forEach(r => {
  const f = r.best1DeathFreeze === undefined ? '-' : (r.best1DeathFreeze === null ? 'cannot win' : r.best1DeathFreeze);
  const n = r.best1DeathNoFreeze === undefined ? '-' : (r.best1DeathNoFreeze === null ? 'cannot win' : r.best1DeathNoFreeze);
  let v = r.note || '';
  if (!r.note) {
    if (r.best1DeathFreeze !== null && r.best1DeathFreeze <= r.par && (r.best1DeathNoFreeze === null || r.best1DeathNoFreeze > r.par)) v = 'FREEZE flips par (win w/ freeze, fail w/o)';
    else if (r.best1DeathFreeze !== null && r.best1DeathFreeze <= r.par) v = '1-death win within par either way';
    else v = '1-death win exceeds par either way';
  }
  console.log(`L${r.level} ${r.name.padEnd(15)} par=${r.par} opt=${r.opt} freeze=${f} nofreeze=${n} :: ${v}`);
});
fs.writeFileSync((process.env.ECHO_EVIDENCE_DIR || __dirname) + '/sim-freeze.json', JSON.stringify(rows, null, 2));
