const puppeteer = require('/tmp/og-verify-nm/node_modules/puppeteer-core');
const http = require('http');
const fs = require('fs');
const path = require('path');
const GAME = '/home/hatch/workspace/hackathons/opengame/game/index.html';
const OUT = '/home/hatch/workspace/hackathons/opengame/evidence/submit-prep';
fs.mkdirSync(OUT, {recursive:true});
const html = fs.readFileSync(GAME, 'utf8');
const server = http.createServer((req,res)=>{res.writeHead(200,{'Content-Type':'text/html'});res.end(html);});
const crypto = require('crypto');
const policy = 'hatch-webgl-allowed-domains-v1\nogtest.local\n';
fs.writeFileSync('/tmp/echo-loop-submit-prep/policy.txt', policy);
const policySha = crypto.createHash('sha256').update(policy).digest('hex');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
const results = [];
function rec(name, ok, detail){ results.push({name, ok: !!ok, detail: detail||''}); console.log((ok?'PASS':'FAIL')+' | '+name+' | '+(detail||'')); }

(async()=>{
  // Game is served by the already-running python http.server on 8137 (game dir).
  const port = 8137;
  const browser = await puppeteer.launch({executablePath:'/opt/meta-chromium/chrome', headless:'new',
    args:['--no-sandbox','--disable-gpu','--window-size=1280,800','--autoplay-policy=no-user-gesture-required',
      '--user-data-dir=/tmp/echo-loop-submit-prep/profile', '--disable-features=LocalNetworkAccessChecks',
      '--hatch-webgl-allowed-domains-file=/tmp/echo-loop-submit-prep/policy.txt','--hatch-webgl-allowed-domains-sha256='+policySha]});
  const page = await browser.newPage();
  await page.setViewport({width:1280,height:800});
  const errors=[], failedReq=[];
  page.on('console', m=>{ if(m.type()==='error') errors.push(m.text()); });
  page.on('pageerror', e=>errors.push('pageerror: '+e.message));
  page.on('requestfailed', r=>failedReq.push(r.url()));
  const t0=Date.now();
  // Single-file game: load via file:// (avoids Chrome 158 Local Network Access checks on loopback).
  await page.goto('file:///home/hatch/workspace/hackathons/opengame/game/index.html', {waitUntil:'load'});
  await page.evaluate(()=>localStorage.clear());
  await page.reload({waitUntil:'load'}); await sleep(300); // fresh profile: no saved progress
  const movesNum = h => parseInt(String(h.moves).split('/')[0], 10);
  const loadMs = Date.now()-t0;
  rec('Page loads, no console/page errors', errors.length===0, errors.join('; ')||'clean');
  rec('No failed requests', failedReq.length===0, failedReq.join('; ')||'none');
  rec('Load < 10s / first frame fast', loadMs<10000, loadMs+'ms');
  rec('Menu visible', await page.evaluate(()=>document.querySelector('#card').textContent.includes('ECHO')), await page.evaluate(()=>document.querySelector('#card h1')?.textContent));
  await page.screenshot({path: OUT+'/01-menu-1280.png'});
  // HUD state helper
  const hud = () => page.evaluate(()=>({level:document.getElementById('hLevel').textContent, cores:document.getElementById('hCore').textContent, moves:document.getElementById('hMove').textContent, echoes:document.getElementById('hEcho').textContent, score:document.getElementById('hScore').textContent, panel: getComputedStyle(document.getElementById('panel')).display, card: document.getElementById('card').textContent}));
  // Start level 1 via PLAY button
  await page.evaluate(()=>document.getElementById('bPlay').click());
  await sleep(300);
  let h = await hud();
  rec('PLAY starts Level 1, panel hidden', h.panel==='none' && h.level==='1', JSON.stringify(h));
  await page.screenshot({path: OUT+'/02-level1-start.png'});
  // Level 1 map (from source): P at (1,1), cores (4,1),(4,3), exit (6,5)
  // BFS in test: walls are # only; spikes none in L1.
  const L1 = ["#########","#P..o...#","#.......#","#...o...#","#.......#","#....E..#","#########"];
  function bfsPath(map, sx, sy, goals){
    const R=map.length, C=map[0].length;
    const q=[[sx,sy]], prev=new Map(), seen=new Set([sx+','+sy]);
    const goalSet=new Set(goals.map(g=>g[0]+','+g[1]));
    let found=null;
    while(q.length){ const [x,y]=q.shift(); if(goalSet.has(x+','+y)){found=[x,y];break;}
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx, ny=y+dy;
        if(nx<0||ny<0||nx>=C||ny>=R||seen.has(nx+','+ny)||map[ny][nx]==='#') continue;
        seen.add(nx+','+ny); prev.set(nx+','+ny,[x,y]); q.push([nx,ny]); } }
    if(!found) return null;
    const path=[]; let cur=found;
    while(cur[0]!==sx||cur[1]!==sy){ path.unshift(cur); cur=prev.get(cur[0]+','+cur[1]); }
    return path;
  }
  async function walkTo(path, start){
    let px=start[0], py=start[1]; // track from actual current position
    for(const [x,y] of path){
      const dx=x-px, dy=y-py;
      const key = dx===1?'ArrowRight':dx===-1?'ArrowLeft':dy===1?'ArrowDown':'ArrowUp';
      await page.keyboard.press(key); await sleep(90);
      px=x; py=y;
    }
    return [px,py];
  }
  // Play L1: to core1 (4,1), core2 (4,3), exit (6,5)
  // L1 map: P(1,1), cores (4,1),(4,3), exit E at (5,5) — row "#....E..#"
  let pos=[1,1];
  for(const target of [[[4,1]],[[4,3]],[[5,5]]]){
    const p = bfsPath(L1, pos[0], pos[1], target);
    rec('BFS path to '+JSON.stringify(target)+' exists', !!p, 'len '+(p?p.length:0));
    if(!p) break;
    pos = await walkTo(p, pos);
    await sleep(150);
  }
  h = await hud();
  await sleep(700); // win card delay 500ms
  h = await hud();
  rec('Level 1 cleared via keyboard (win card)', h.card.includes('LEVEL CLEAR')||h.card.includes('ALL SIGNALS'), h.card.slice(0,100)+' | HUD '+JSON.stringify(h));
  await page.screenshot({path: OUT+'/03-level1-clear.png'});
  const scoreAfterL1 = h.score;
  // Next level
  await page.evaluate(()=>{ [...document.querySelectorAll('#card button')].find(b=>b.textContent.includes('Next level'))?.click(); });
  await sleep(300);
  h = await hud();
  rec('Next level -> Level 2', h.level==='2' && h.panel==='none', JSON.stringify(h));
  // --- Death -> Echo test on Level 2: 3 moves then R (restart needs path.length>2 to spawn echo) ---
  await page.keyboard.press('ArrowRight'); await sleep(100);
  await page.keyboard.press('ArrowRight'); await sleep(100);
  await page.keyboard.press('ArrowDown'); await sleep(100);
  await page.keyboard.press('KeyR'); await sleep(200);
  h = await hud();
  rec('R restart creates 1 Echo (HUD echoes=1)', h.echoes==='1', JSON.stringify(h));
  // Undo test: move then U returns moves-1
  const mBefore = movesNum(await hud());
  await page.keyboard.press('ArrowDown'); await sleep(120);
  const mAfter = movesNum(await hud());
  await page.keyboard.press('KeyU'); await sleep(120);
  const mUndo = movesNum(await hud());
  rec('Undo (U) reverts a move', mAfter===mBefore+1 && mUndo===mBefore, `before ${mBefore} after ${mAfter} undo ${mUndo}`);
  // Wait (Space) advances echo: echo born at moves=2, grace 3 -> after 4+ waits echo should move; just check no crash and moves increments
  await page.keyboard.press('Space'); await sleep(120);
  h = await hud();
  rec('Space wait increments moves, no crash', movesNum(h)===mUndo+1, JSON.stringify(h));
  // Click adjacent tile to move
  const m2 = +h.moves;
  await page.mouse.click(640, 400); // centre click - may or may not be adjacent; just ensure no error
  await sleep(150);
  // Menu button
  await page.evaluate(()=>document.getElementById('btnMenu').click());
  await sleep(200);
  h = await hud();
  rec('MENU returns to level select, L2 unlocked', h.card.includes('ECHO') && h.card.includes('2'), h.card.slice(0,80));
  await page.screenshot({path: OUT+'/04-menu-after-l1.png'});
  // Sound toggle
  const sndBefore = await page.evaluate(()=>document.getElementById('btnSound').textContent);
  await page.evaluate(()=>document.getElementById('btnSound').click());
  const sndAfter = await page.evaluate(()=>document.getElementById('btnSound').textContent);
  rec('Sound toggle flips label', sndBefore!==sndAfter, sndBefore+' -> '+sndAfter);
  await page.evaluate(()=>document.getElementById('btnSound').click());
  // How to play
  await page.evaluate(()=>document.getElementById('bHow').click());
  await sleep(200);
  rec('HOW TO PLAY card shows echo rules', await page.evaluate(()=>document.getElementById('card').textContent.includes('Echo')), '');
  await page.screenshot({path: OUT+'/05-howto.png'});
  await page.evaluate(()=>{ const b=[...document.querySelectorAll('#card button')].find(b=>b.textContent.includes('Back')); if(b) b.click(); else document.getElementById('bPlay')?.click(); });
  await sleep(200);
  // Endless mode
  await page.evaluate(()=>document.getElementById('bEnd').click());
  await sleep(300);
  h = await hud();
  rec('Endless mode starts (∞ sector)', h.level.includes('∞'), JSON.stringify(h));
  await page.screenshot({path: OUT+'/06-endless.png'});
  // Resize responsiveness: 1366x768 and 1024x640
  for(const [w,hh] of [[1366,768],[1024,640],[1920,1080]]){
    await page.setViewport({width:w,height:hh}); await sleep(400);
    const ok = await page.evaluate(()=>{ const c=document.getElementById('cv'); return c.clientWidth>0 && c.clientHeight>0; });
    rec('Resize '+w+'x'+hh+' canvas fills viewport', ok, '');
  }
  await page.setViewport({width:1280,height:800}); await sleep(200);
  await page.screenshot({path: OUT+'/07-endless-1280.png'});
  // Spike death test: go to menu, load Level 3 (locked? L3 locked since only L1 cleared -> unlocked=2, so use level select L2 only; instead test spike via endless? Skip: test via L1 replay + R echo already done. Do direct: menu -> click level 2, walk into wall (blocked, no move increment)
  await page.evaluate(()=>document.getElementById('btnMenu').click()); await sleep(200);
  await page.evaluate(()=>{ [...document.querySelectorAll('#levels button')].find(b=>b.textContent.trim().startsWith('2'))?.click(); });
  await sleep(300);
  const mw0 = movesNum(await hud());
  await page.keyboard.press('ArrowLeft'); await sleep(120); // wall at x=0
  const mw1 = movesNum(await hud());
  rec('Wall bump blocked (moves unchanged)', mw0===mw1, `${mw0} -> ${mw1}`);
  // localStorage persistence
  const saved = await page.evaluate(()=>localStorage.getItem('echoloop'));
  rec('Progress saved to localStorage', !!saved && JSON.parse(saved).unlocked>=2, saved);
  // Reload: progress persists
  await page.reload({waitUntil:'networkidle0'}); await sleep(300);
  const saved2 = await page.evaluate(()=>localStorage.getItem('echoloop'));
  rec('Progress persists after reload', !!saved2 && JSON.parse(saved2).unlocked>=2, saved2);
  // ===== v2.0 regression tests =====
  // Back button from HOW TO PLAY (v1 bug: fn:showMenu() crashed, button dead)
  await page.evaluate(()=>document.getElementById('bHow').click()); await sleep(200);
  await page.evaluate(()=>{ [...document.querySelectorAll('#card button')].find(b=>b.textContent.includes('Back'))?.click(); }); await sleep(200);
  rec('v2 Back button returns to menu (v1 crash fixed)', await page.evaluate(()=>!!document.getElementById('bEnd')), '');
  // HUD shows moves/par
  await page.evaluate(()=>{ [...document.querySelectorAll('#levels button')].find(b=>b.textContent.trim().startsWith('1'))?.click(); }); await sleep(300);
  rec('v2 HUD shows MOVES as moves/par', (await hud()).moves==='0/12', JSON.stringify(await hud()));
  // Click-to-pathfind: click core tile (4,1) from (1,1) -> auto-walk 3 steps, collect core
  const pt = await page.evaluate(()=>{ const cv=document.getElementById('cv'); const r=cv.getBoundingClientRect();
    const ts=Math.min((r.width-40)/9,(r.height-40)/7), ox=(r.width-ts*9)/2, oy=(r.height-ts*7)/2;
    return {x: r.left+ox+4.5*ts, y: r.top+oy+1.5*ts}; });
  await page.mouse.click(pt.x, pt.y); await sleep(900);
  h = await hud();
  rec('v2 Click far tile auto-walks & collects core', h.cores==='1/2' && movesNum(h)===3, JSON.stringify(h));
  await page.screenshot({path: OUT+'/08-v2-pathfind.png'});
  // Pause with P, resume with P
  await page.keyboard.press('KeyP'); await sleep(250);
  const paused = await page.evaluate(()=>document.getElementById('card').textContent.includes('PAUSED'));
  await page.screenshot({path: OUT+'/09-v2-pause.png'});
  await page.keyboard.press('KeyP'); await sleep(250);
  const resumed = await page.evaluate(()=>getComputedStyle(document.getElementById('panel')).display==='none');
  rec('v2 Pause (P) shows overlay, P resumes', paused && resumed, 'paused='+paused+' resumed='+resumed);
  // Ambient toggle
  const ambBefore = await page.evaluate(()=>document.getElementById('btnAmbient').textContent);
  await page.evaluate(()=>document.getElementById('btnAmbient').click()); await sleep(200);
  const ambAfter = await page.evaluate(()=>document.getElementById('btnAmbient').textContent);
  rec('v2 Ambient toggle flips label', ambBefore!==ambAfter, ambBefore+' -> '+ambAfter);
  await page.evaluate(()=>document.getElementById('btnAmbient').click());
  // Mute persists
  await page.evaluate(()=>document.getElementById('btnSound').click()); await sleep(100);
  const muteSaved = await page.evaluate(()=>JSON.parse(localStorage.getItem('echoloop')).muted===true);
  rec('v2 Mute persists to localStorage', muteSaved, '');
  await page.evaluate(()=>document.getElementById('btnSound').click());
  await browser.close(); server.close();
  const fails = results.filter(r=>!r.ok);
  console.log('\n=== SUMMARY: '+results.filter(r=>r.ok).length+'/'+results.length+' passed, '+fails.length+' failed ===');
  fs.writeFileSync(OUT+'/playtest-v1.json', JSON.stringify({loadMs, results}, null, 2));
  if(fails.length) console.log('FAILED: '+fails.map(f=>f.name).join(' | '));
})().catch(e=>{ console.error('TEST CRASH', e); process.exit(1); });
