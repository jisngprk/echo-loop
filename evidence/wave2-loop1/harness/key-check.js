const puppeteer=require('/tmp/echo-loop-wave2/node_modules/puppeteer-core');
const fs=require('fs');
(async()=>{
 const browser=await puppeteer.launch({executablePath:'/opt/meta-chromium/chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--hatch-webgl-allowed-domains-file=/tmp/echo-loop-wave2/policy.txt','--hatch-webgl-allowed-domains-sha256='+require('crypto').createHash('sha256').update(fs.readFileSync('/tmp/echo-loop-wave2/policy.txt')).digest('hex')]});
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file://'+process.cwd()+'/game/index.html');
 await page.evaluate(()=>{localStorage.clear();loadLevel(5);window.keySounds=0;const original=sfx.key;sfx.key=()=>{window.keySounds++;original();};});
 const state=()=>page.evaluate(()=>({player,keys,score,dying,attempt,echoes:echoes.length,toast:toastEl.textContent,hudKey:document.getElementById('hKey')?.textContent??null,hudScore:document.getElementById('hScore').textContent,keySounds:window.keySounds}));
 const route=await page.evaluate(()=>{const target=grid.flatMap((r,y)=>r.map((t,x)=>({t,x,y}))).find(p=>p.t==='k');return findPath(target.x,target.y);});
 const steps=[];
 async function walk(route){for(const p of route){const before=await state();const dx=p[0]-before.player.x,dy=p[1]-before.player.y;const k=dx===1?'ArrowRight':dx===-1?'ArrowLeft':dy===1?'ArrowDown':'ArrowUp';steps.push(k);await page.keyboard.press(k);}}
 const before=await state();await walk(route);const pickup=await state();
 const spikeRoute=await page.evaluate(()=>{for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(grid[y][x]==='^')for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=findPath(x+dx,y+dy);if(p)return [...p,[x,y]];}});
 await walk(spikeRoute);const absorbed=await state();
 const checks={pickup100:pickup.score-before.score===100,pickupToast:pickup.toast.includes('KEY +100'),sound:pickup.keySounds===1,absorbed:absorbed.keys===0&&!absorbed.dying&&absorbed.attempt===1&&absorbed.echoes===0,absorbToast:absorbed.toast==='KEY absorbed the spike! 0 left',hud:before.hudKey==='0'&&pickup.hudKey==='1'&&absorbed.hudKey==='0',scoreHUD:pickup.hudScore==='100'&&absorbed.hudScore==='100',noErrors:errors.length===0};
 const result={before,pickup,absorbed,steps,checks,errors};console.log(JSON.stringify(result,null,2));
 await page.screenshot({path:'evidence/wave2-loop1/key-'+(process.env.STAGE||'after')+'.png'});
 await browser.close();if(Object.values(checks).some(v=>!v))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
