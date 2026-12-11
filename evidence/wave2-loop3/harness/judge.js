const fs=require('fs'),assert=require('assert'),vm=require('vm');
const puppeteer=require('/tmp/echo-loop-wave2/node_modules/puppeteer-core');
const out='evidence/wave2-loop3';const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const browser=await puppeteer.launch({executablePath:'/opt/meta-chromium/chrome',headless:true,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--hatch-webgl-allowed-domains-file=/tmp/echo-loop-wave2/policy.txt','--hatch-webgl-allowed-domains-sha256='+require('crypto').createHash('sha256').update(fs.readFileSync('/tmp/echo-loop-wave2/policy.txt')).digest('hex')]});
try{
 const page=await browser.newPage();await page.setViewport({width:1280,height:800});const errors=[],steps=[],t=Date.now();page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file://'+process.cwd()+'/game/index.html');await page.evaluate(()=>localStorage.clear());await page.reload();
 const snap=async name=>{const state=await page.evaluate(()=>({screen,level:levelIdx+1,player,moves,attempt,echoes,path,toast:toastEl.textContent,card:card.textContent}));steps.push({name,elapsedMs:Date.now()-t,...state});await page.screenshot({path:`${out}/judge-${name}.png`});return state;};
 const key=async k=>{await page.keyboard.press(k);await sleep(150);};
 await snap('01-menu');await page.click('#bHow');await snap('02-help');await page.click('#card button');await page.click('#bPlay');await snap('03-l1');
 await key('ArrowRight');await key('ArrowRight');let recorded=(await snap('04-route')).path;
 await key('r');let s=await snap('05-first-echo');assert.deepEqual(s.echoes[0].path,recorded);assert.equal(s.attempt,2);
 await key('ArrowRight');await key('Space');await key('Space');await snap('06-grace');await key('Space');await sleep(750);
 s=await snap('07-death');assert.equal(s.attempt,3);assert.equal(s.echoes.length,2);assert.equal(s.player.x,1);assert.deepEqual(s.echoes[1].path,[{x:2,y:1},{x:2,y:1},{x:2,y:1},{x:2,y:1}]);
 // Detour below the recorded row; collect both cores, then exit. No state mutation.
 for(const k of ['ArrowDown','ArrowDown','ArrowRight','ArrowRight','ArrowRight','ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowDown','ArrowDown','ArrowRight'])await key(k);
 await sleep(750);s=await snap('08-l1-clear');assert(s.card.includes('First Signal cleared.'));assert.equal(s.screen,'card');
 await page.locator('#card button').filter(b=>b.textContent.includes('Next level')).click();s=await snap('09-l2');assert.equal(s.level,2);assert.equal(s.screen,'play');
 assert.deepEqual(errors,[]);assert(Date.now()-t<300000);
 fs.writeFileSync(out+'/judge.json',JSON.stringify({errors,durationMs:Date.now()-t,limitation:'L1 cannot kill a fresh player. Follow the HOW TO PLAY R demonstration to create an Echo before actual collision death.',steps},null,2));console.log('PASS menu -> help -> L1 -> R Echo -> actual collision death -> two Echoes -> detour clear -> L2',Date.now()-t,'ms');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
