// LOOP 3 (v2.3): warp-aware BFS solver for the 12 fixed levels.
// Reports, per level: optimal WITH warps, optimal IGNORING warps (gates as plain
// floor), and whether the with-warp optimal route steps on a gate. A gate that no
// optimal route uses is decoration; a gate whose optimal uses it earns its place.
const fs = require('fs');
const src = fs.readFileSync('/home/hatch/workspace/hackathons/opengame/game/index.html', 'utf8');
const LEVELS = eval('[' + src.match(/const LEVELS=\[([\s\S]*?)\];/)[1] + ']');
const DIRS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };

function solve(map, useWarps) {
  const R = map.length, C = map[0].length;
  let sx, sy, ex, ey; const cores = [];
  const pairs = {};
  map.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === 'P') { sx = x; sy = y; }
    if (c === 'E') { ex = x; ey = y; }
    if (c === 'o') cores.push([x, y]);
    if (c >= '1' && c <= '3') { (pairs[c] = pairs[c] || []).push([x, y]); }
  }));
  const ci = {}; cores.forEach(([x, y], i) => ci[x + ',' + y] = i);
  const full = (1 << cores.length) - 1;
  const q = [[sx, sy, 0]], prev = new Map(), seen = new Set([sx + ',' + sy + ',0']);
  let found = null;
  while (q.length) {
    const [x, y, m] = q.shift();
    if (x === ex && y === ey && m === full) { found = [x, y, m]; break; }
    for (const [k, [dx, dy]] of Object.entries(DIRS)) {
      let nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= C || ny >= R) continue;
      let t = map[ny][nx];
      if (t === '#' || t === '^') continue;
      let steppedOnWarp = false;
      if (useWarps && t >= '1' && t <= '3') {
        const pr = pairs[t];
        if (pr && pr.length === 2) {
          steppedOnWarp = true;
          const o = (pr[0][0] === nx && pr[0][1] === ny) ? pr[1] : pr[0];
          nx = o[0]; ny = o[1]; t = map[ny][nx];
        }
      }
      if (t === 'E' && m !== full) continue;
      let nm = m; if (ci[nx + ',' + ny] !== undefined) nm = m | (1 << ci[nx + ',' + ny]);
      const kk = nx + ',' + ny + ',' + nm;
      if (seen.has(kk)) continue;
      seen.add(kk); prev.set(kk, [x, y, m, k, steppedOnWarp]); q.push([nx, ny, nm]);
    }
  }
  if (!found) return null;
  const keys = []; let usedWarp = false; let cur = found[0] + ',' + found[1] + ',' + found[2];
  while (prev.has(cur)) {
    const [px, py, pm, k, w] = prev.get(cur);
    keys.unshift(k); if (w) usedWarp = true; cur = px + ',' + py + ',' + pm;
  }
  return { keys, usedWarp };
}

const out = LEVELS.map((L, i) => {
  const withWarp = solve(L.map, true);
  const noWarp = solve(L.map, false);
  return {
    level: i + 1, name: L.name, par: L.par,
    optWarp: withWarp ? withWarp.keys.length : null,
    optNoWarp: noWarp ? noWarp.keys.length : null,
    warpUsedInOptimal: withWarp ? withWarp.usedWarp : null,
    keys: withWarp ? withWarp.keys : null,
  };
});
out.forEach(o => console.log(
  'L' + o.level, o.name.padEnd(15), 'par=' + o.par,
  'optWarp=' + (o.optWarp === null ? 'NONE' : o.optWarp),
  'optNoWarp=' + (o.optNoWarp === null ? 'NONE' : o.optNoWarp),
  'warpInOptimal=' + o.warpUsedInOptimal
));
fs.writeFileSync((process.env.ECHO_EVIDENCE_DIR || __dirname) + '/solutions-v23.json', JSON.stringify(out, null, 2));
console.log('wrote solutions-v23.json');
