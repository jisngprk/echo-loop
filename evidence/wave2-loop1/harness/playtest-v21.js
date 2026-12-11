const puppeteer = require('/tmp/echo-loop-wave2/node_modules/puppeteer-core');
const fs = require('fs');
const crypto = require('crypto');
const policy = 'hatch-webgl-allowed-domains-v1\nogtest.local\n';
fs.writeFileSync('/tmp/echo-loop-wave2/policy.txt', policy);
const sha = crypto.createHash('sha256').update(policy).digest('hex');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const OUT = '/home/hatch/workspace/hackathons/opengame/evidence/wave2-loop1';

// --- replicate the game's generator in Node to predict endless sectors 1-3 ---
const src = fs.readFileSync('/home/hatch/workspace/hackathons/opengame/game/index.html', 'utf8');
const js = src.match(/<script>([\s\S]*)<\/script>/)[1];
function extract(name){const s=js.indexOf('function '+name+'(');let i=js.indexOf('{',s),d=0,j=i;for(;j<js.length;j++){if(js[j]==='{')d++;else if(js[j]==='}'){d--;if(d===0)break;}}return js.slice(s,j+1);}
const code=['genLevelRaw','solvable','genLevelSafe'].map(extract).join('\n');
const genMod=new Function('let seed=1;\n'+code+'\nreturn {gen:(w,h)=>genLevelSafe(w,h), solvable, setSeed:s=>{seed=s;}};')();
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

function bfsTo(map,sx,sy,tx,ty){ // plain BFS avoiding # and ^, returns key list
  const R=map.length,C=map[0].length;const q=[[sx,sy]],prev=new Map(),seen=new Set([sx+','+sy]);
  const DIRS={'ArrowRight':[1,0],'ArrowLeft':[-1,0],'ArrowDown':[0,1],'ArrowUp':[0,-1]};
  while(q.length){const [x,y]=q.shift();if(x===tx&&y===ty){const keys=[];let cur=tx+','+ty;
    while(prev.has(cur)){const [px,py,k]=prev.get(cur);keys.unshift(k);cur=px+','+py;}return keys;}
    for(const [k,[dx,dy]] of Object.entries(DIRS)){const nx=x+dx,ny=y+dy;
      if(nx<0||ny<0||nx>=C||ny>=R||seen.has(nx+','+ny))continue;const t=map[ny][nx];
      if(t==='#'||t==='^')continue;seen.add(nx+','+ny);prev.set(nx+','+ny,[x,y,k]);q.push([nx,ny]);}}
  return null;
}

(async()=>{
  const browser = await puppeteer.launch({executablePath:'/opt/meta-chromium/chrome', headless:'new',
    args:['--no-sandbox','--disable-gpu','--window-size=1280,800','--user-data-dir=/tmp/echo-loop-wave2/profile-v21',
      '--hatch-webgl-allowed-domains-file=/tmp/echo-loop-wave2/policy.txt','--hatch-webgl-allowed-domains-sha256='+sha]});
  const page = await browser.newPage();
  await page.setViewport({width:1280,height:800});
  const errors=[];
  page.on('pageerror', e=>errors.push(e.message));
  page.on('console', m=>{ if(m.type()==='error') errors.push(m.text()); });
  await page.goto('file:///home/hatch/workspace/hackathons/opengame/game/index.html', {waitUntil:'load'});
  await page.evaluate(()=>localStorage.clear());
  await page.evaluate(()=>localStorage.setItem('echoloop', JSON.stringify({unlocked:12, stars:{}, score:0})));
  await page.reload({waitUntil:'load'}); await sleep(300);
  const hud = () => page.evaluate(()=>({level:document.getElementById('hLevel').textContent, cores:document.getElementById('hCore').textContent, moves:document.getElementById('hMove').textContent, echoes:document.getElementById('hEcho').textContent, score:document.getElementById('hScore').textContent, panel: getComputedStyle(document.getElementById('panel')).display, card: document.getElementById('card').textContent}));
  const results=[];
  const rec=(n,ok,d)=>{results.push({test:n,ok:!!ok,detail:d||''});console.log((ok?'PASS':'FAIL')+' | '+n+' | '+(d||''));};

  // --- 1. KEY SHIELD on L6 "Locked Garden" (key at (3,1), spikes at row 5) ---
  const L6=LEVELS[5].map;
  let kx=0,ky=0; L6.forEach((r,y)=>{const x=r.indexOf('k');if(x>=0){kx=x;ky=y;}});
  await page.evaluate(()=>{ [...document.querySelectorAll('#levels button')].find(b=>b.textContent.trim().startsWith('6'))?.click(); });
  await sleep(300);
  const toKey=bfsTo(L6,1,1,kx,ky);
  rec('Key shield: BFS path to key exists', !!toKey, 'keys='+ (toKey?toKey.length:0));
  for(const k of toKey){await page.keyboard.press(k);await sleep(90);}
  await sleep(200);
  let h=await hud();
  rec('Key shield: pickup gives +100 score', h.score==='100', 'score='+h.score);
  // find a spike adjacent to a reachable floor tile, walk there, step onto the spike
  let spikeStep=null;
  outer: for(let y=0;y<L6.length;y++)for(let x=0;x<L6[0].length;x++){
    if(L6[y][x]!=='^')continue;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const fx=x+dx,fy=y+dy;
      if(fx<0||fy<0||fx>=L6[0].length||fy>=L6.length)continue;
      if(L6[fy][fx]==='#'||L6[fy][fx]==='^')continue;
      const p=bfsTo(L6,kx,ky,fx,fy);
      if(p){spikeStep={path:p,dx:-dx,dy:-dy,spike:[x,y]};break outer;}
    }
  }
  rec('Key shield: reachable spike found for test', !!spikeStep, JSON.stringify(spikeStep&&spikeStep.spike));
  if(spikeStep){
    for(const k of spikeStep.path){await page.keyboard.press(k);await sleep(90);}
    await sleep(150);
    const before=await hud();
    const dir = spikeStep.dx===1?'ArrowRight':spikeStep.dx===-1?'ArrowLeft':spikeStep.dy===1?'ArrowDown':'ArrowUp';
    await page.keyboard.press(dir); await sleep(250);
    h=await hud();
    rec('Key shield: stepping on spike with key survives (no death, no echo)', h.echoes==='0' && h.panel==='none', 'before='+JSON.stringify(before)+' after='+JSON.stringify(h));
    await page.screenshot({path: OUT+'/12-key-shield.png'});
  }

  // --- 2. DYING input lock on L3: press keys during 650ms death window, moves must not change ---
  await page.evaluate(()=>document.getElementById('btnMenu').click()); await sleep(250);
  await page.evaluate(()=>{ [...document.querySelectorAll('#levels button')].find(b=>b.textContent.trim().startsWith('3'))?.click(); });
  await sleep(300);
  for(let i=0;i<4;i++){await page.keyboard.press('ArrowRight');await sleep(110);}
  // now dying (spike at (5,1)); hammer keys during the death window
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowLeft');
  await sleep(900);
  h=await hud();
  rec('Dying lock: input during death anim ignored (moves stay 4)', h.moves.split('/')[0]==='4' && h.echoes==='1', JSON.stringify(h));

  // --- 3. ENDLESS sectors 1-3 solvable in the real browser (predicted maps from seed=1) ---
  genMod.setSeed(1);
  await page.evaluate(()=>document.getElementById('btnMenu').click()); await sleep(250);
  await page.evaluate(()=>document.getElementById('bEnd').click()); await sleep(300);
  for(let s=0;s<3;s++){
    const map=genMod.gen(9,7);
    const keys=solveMap(map);
    rec('Endless sector '+(s+1)+' solvable (predicted map)', !!keys, 'solution='+(keys?keys.length:'none')+' keys');
    if(!keys) break;
    for(const k of keys){await page.keyboard.press(k);await sleep(70);}
    await sleep(900);
    h=await hud();
    const won=h.panel==='flex' && h.level==='∞ '+(s+1) && h.card.includes('Sector '+(s+1)+' cleared.') && h.card.includes('LEVEL CLEAR');
    rec('Endless sector '+(s+1)+' cleared in browser', won, h.card.slice(0,70));
    if(!won) break;
    if(s<2){ await page.evaluate(()=>{ [...document.querySelectorAll('#card button')].find(b=>b.textContent.includes('Next level'))?.click(); }); await sleep(300); }
  }
  await page.screenshot({path: OUT+'/13-endless-sector3.png'});
  console.log('JS errors:', errors.length?errors.join(' | '):'none');
  fs.writeFileSync(OUT+'/playtest-v21.json', JSON.stringify({errors, results}, null, 2));
  console.log('=== V2.1: '+results.filter(r=>r.ok).length+'/'+results.length+' passed ===');
  await browser.close();
})().catch(e=>{ console.error('TEST CRASH', e); process.exit(1); });
