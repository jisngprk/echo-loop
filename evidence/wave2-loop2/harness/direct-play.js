const fs=require('fs'),vm=require('vm'),assert=require('assert');
const puppeteer=require('/tmp/echo-loop-wave2/node_modules/puppeteer-core');
const out='evidence/wave2-loop2', tag=process.env.STAGE||'before';
const c=vm.createContext({require,console});vm.runInContext(fs.readFileSync('tests/solve-v23.js','utf8').split('const out =')[0],c);
const solve=map=>{c.map=map;return vm.runInContext('solve(map,true)',c)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const browser=await puppeteer.launch({executablePath:'/opt/meta-chromium/chrome',headless:true,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hatch-webgl-allowed-domains-file=/tmp/echo-loop-wave2/policy.txt','--hatch-webgl-allowed-domains-sha256='+require('crypto').createHash('sha256').update(fs.readFileSync('/tmp/echo-loop-wave2/policy.txt')).digest('hex')]});
try {
const page=await browser.newPage();await page.setViewport({width:1280,height:800});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('file://'+process.cwd()+'/game/index.html');await page.evaluate(()=>localStorage.clear());await page.reload();
const rows=[],latencies=[];
const snap=()=>page.evaluate(()=>({map:grid.map((r,y)=>r.map((t,x)=>x===start.x&&y===start.y?'P':x===exit.x&&y===exit.y?'E':cores.some(c=>c.x===x&&c.y===y)?'o':t).join('')),sector:levelIdx+1,moves,attempt,score:totalScore,screen,card:card.textContent,par:endless?20:LEVELS[levelIdx].par}));
async function play(kind,count){
for(let i=1;i<=count;i++){
 let before=await snap();assert.equal(before.sector,i);assert.equal(before.screen,'play');
 const solution=solve(before.map);assert(solution);
 await page.screenshot({path:`${out}/${tag}-${kind}-${String(i).padStart(2,'0')}.png`});
 for(const k of solution.keys){const t=Date.now();await page.keyboard.press(k);const m=await page.evaluate(()=>moves);latencies.push(Date.now()-t);assert.equal(m,++before.moves);await sleep(70);}
 await sleep(650);const after=await snap();assert.equal(after.screen,'card');assert(after.card.includes(kind==='endless'?`Sector ${i} cleared.`:'cleared.'));assert.equal(after.attempt,1);
 const inside=before.map.slice(1,-1).map(r=>r.slice(1,-1)).join('');
 rows.push({kind,level:i,dimensions:[before.map[0].length,before.map.length],walls:[...inside].filter(t=>t==='#').length,spikes:[...inside].filter(t=>t==='^').length,interior:inside.length,moves:after.moves,par:after.par,score:after.score,card:after.card,map:before.map});
 if(i<count){await page.locator('#card button').filter(b=>b.textContent.includes('Next level')).click();await sleep(100);}
}
}
await page.click('#bPlay');await play('fixed',12);
await page.click('#btnMenu');await page.click('#bEnd');await play('endless',12);
assert.deepEqual(errors,[]);latencies.sort((a,b)=>a-b);
fs.writeFileSync(`${out}/direct-${tag}.json`,JSON.stringify({browser:await browser.version(),errors,inputReadbackMs:{median:latencies[Math.floor(latencies.length*.5)],p95:latencies[Math.floor(latencies.length*.95)],max:latencies.at(-1),samples:latencies.length},rows},null,2));
console.log(JSON.stringify({tag,levels:rows.length,errors,inputP95:latencies[Math.floor(latencies.length*.95)],rows:rows.map(({kind,level,dimensions,walls,spikes,interior,moves,par,score})=>({kind,level,dimensions,walls,spikes,interior,moves,par,score}))},null,2));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
