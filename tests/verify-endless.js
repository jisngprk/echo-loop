// Verify the v2.1 endless generator: extract genLevelRaw/solvable/genLevelSafe from
// the real game file by brace-matching, then test solvability.
// Checks: (a) old raw generator baseline, (b) safe generator, sequential seeds (real
// gameplay order) and independent seeds, 100 each, (c) 12 fixed levels still solvable.
const fs = require('fs');
const src = fs.readFileSync('/home/hatch/workspace/hackathons/opengame/game/index.html', 'utf8');
const js = src.match(/<script>([\s\S]*)<\/script>/)[1];

function extract(name) {
  const start = js.indexOf('function ' + name + '(');
  if (start < 0) throw new Error('function not found: ' + name);
  let i = js.indexOf('{', start), depth = 0, j = i;
  for (; j < js.length; j++) {
    if (js[j] === '{') depth++;
    else if (js[j] === '}') { depth--; if (depth === 0) break; }
  }
  return js.slice(start, j + 1);
}
const code = ['genLevelRaw', 'solvable', 'genLevelSafe'].map(extract).join('\n');
const LEVELS = eval('[' + js.match(/const LEVELS=\[([\s\S]*?)\];/)[1] + ']');

function makeEnv() {
  let seed = 1;
  const sandbox = { seed: 1 };
  const fn = new Function('sandbox', code + '\n;return {genLevelRaw, solvable, genLevelSafe, getSeed:()=>seed};');
  // genLevel functions close over `seed` declared in their scope; re-declare via wrapper:
  return null;
}
// The extracted functions reference a top-level `let seed`. Rebuild a test module:
const modSrc = 'let seed = 1;\n' + code + '\nreturn {gen: (w,h)=>genLevelSafe(w,h), raw:(w,h)=>genLevelRaw(w,h), solvable, setSeed:(s)=>{seed=s;}, getSeed:()=>seed};';
const makeGen = new Function(modSrc);

function testBatch(label, makeMap, n, seedMode) {
  let ok = 0, fails = [];
  for (let i = 0; i < n; i++) {
    const g = makeGen();
    if (seedMode === 'seq') g.setSeed(1);           // sequential: seed evolves across calls
    else g.setSeed(1000 + i * 7919);                // independent seeds
    // for seq mode we must reuse ONE generator across the batch; handled by caller
    const m = makeMap(g);
    if (g.solvable(m)) ok++;
    else fails.push(i);
  }
  console.log(label + ': ' + ok + '/' + n + ' solvable' + (fails.length ? ' | FAIL idx: ' + fails.slice(0, 10).join(',') : ''));
  return { ok, n, fails };
}

// (a) Baseline: OLD raw generator, 30 independent seeds (reproduces the evaluation's 15/30)
{
  const g = makeGen();
  let ok = 0, fails = [];
  for (let i = 0; i < 30; i++) {
    g.setSeed(1000 + i * 7919);
    const m = g.raw(9, 7);
    if (g.solvable(m)) ok++; else fails.push(i);
  }
  console.log('BASELINE raw genLevel (old code), 30 independent seeds: ' + ok + '/30 solvable | FAIL idx: ' + fails.join(','));
}
// (b) Safe generator, sequential (real gameplay: sectors 1..100 in one session)
{
  const g = makeGen(); g.setSeed(1);
  let ok = 0, fails = [], attempts = 0;
  for (let i = 0; i < 100; i++) {
    const before = g.getSeed();
    const m = g.gen(9 + Math.min(3, Math.floor(i / 3)), 7 + Math.min(2, Math.floor(i / 4)));
    if (g.solvable(m)) ok++; else fails.push(i);
  }
  console.log('SAFE genLevelSafe, 100 SEQUENTIAL sectors (seed=1 session): ' + ok + '/100 solvable' + (fails.length ? ' | FAIL: ' + fails.join(',') : ''));
}
// (c) Safe generator, 100 independent seeds, mixed sizes
{
  const g = makeGen();
  let ok = 0, fails = [];
  for (let i = 0; i < 100; i++) {
    g.setSeed(5000 + i * 104729);
    const w = 9 + (i % 4), h = 7 + (i % 3);
    const m = g.gen(w, h);
    if (g.solvable(m)) ok++; else fails.push(i + ':' + w + 'x' + h);
  }
  console.log('SAFE genLevelSafe, 100 INDEPENDENT seeds (9-12 x 7-9): ' + ok + '/100 solvable' + (fails.length ? ' | FAIL: ' + fails.join(',') : ''));
}
// (d) Fallback path: force it (cap 40) by calling genLevelSafe with a stubbed raw that always fails?
// Instead verify fallback map directly: open-room shape is solvable by construction.
{
  const g = makeGen();
  const fb = ['#########', '#P.....o#', '#.......#', '#...o...#', '#.......#', '#o.....E#', '#########'];
  console.log('Fallback open-room shape solvable: ' + g.solvable(fb));
}
// (e) 12 fixed levels still solvable (regression)
{
  const g = makeGen();
  let ok = 0;
  LEVELS.forEach((L) => { if (g.solvable(L.map)) ok++; });
  console.log('Fixed 12 levels solvable: ' + ok + '/12');
}
