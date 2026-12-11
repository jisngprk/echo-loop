const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync('game/index.html', 'utf8');
const js = src.match(/<script>([\s\S]*)<\/script>/)[1];
function extract(name) { const s=js.indexOf('function '+name+'('); let j=js.indexOf('{',s),d=0; for(;j<js.length;j++){if(js[j]==='{')d++;if(js[j]==='}'&&!--d)break;} return js.slice(s,j+1); }
const code=['genLevelRaw','solvable','genLevelSafe'].map(extract).join('\n');
const c=vm.createContext({}); vm.runInContext('let seed=1;'+code+'; let attempts=0; const originalRaw=genLevelRaw; genLevelRaw=(w,h)=>{attempts++;return originalRaw(w,h)};',c);
const solver=vm.createContext({require,console});vm.runInContext(fs.readFileSync('tests/solve-v23.js','utf8').split('const out =')[0],solver);
function independent(map){solver.map=map;return vm.runInContext('solve(map,true)',solver);}
const rows=[];
for(let i=0;i<30;i++){
 const seed=1000+i*7919;c.inputSeed=seed;
 const result=vm.runInContext('seed=inputSeed; attempts=0; constMap=genLevelSafe(9,7); ({map:constMap,attempts,solvable:solvable(constMap)})',c);
 const solution=independent(result.map);
 // Actual fallback has no warp; raw always attempts warp placement. Count branch directly below via instrumented safe body.
 rows.push({seed,...result,independentSolvable:!!solution,moves:solution?.keys.length});
}
const counted=vm.createContext({});vm.runInContext('let seed=1;let fallbackCount=0;'+code,counted);
// Instrument only the safe function's fallback branch, leaving generator randomness unchanged.
vm.runInContext(extract('genLevelSafe').replace('const g=Array.from','fallbackCount++;const g=Array.from'),counted);
for(const row of rows){counted.s=row.seed;vm.runInContext('seed=s;genLevelSafe(9,7)',counted);}
const fallbackCount=vm.runInContext('fallbackCount',counted);
const forced=vm.runInContext('genLevelRaw=()=>["###","#P#","###"];genLevelSafe(9,7)',counted);
assert(independent(forced));
fs.writeFileSync('evidence/wave2-loop1/endless-30.json',JSON.stringify({dimensions:[9,7],seedFormula:'1000 + i * 7919; i=0..29',rows,fallbackCount,forcedFallback:forced},null,2));
console.log(`Safe independent seeds: ${rows.filter(r=>r.solvable).length}/30; independent BFS: ${rows.filter(r=>r.independentSolvable).length}/30; fallback: ${fallbackCount}/30; max attempts: ${Math.max(...rows.map(r=>r.attempts))}; forced fallback: solvable`);
for(const r of rows)assert(r.solvable&&r.independentSolvable,`seed ${r.seed}`);
assert(fallbackCount<3);
