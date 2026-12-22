const {chromium,webkit}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve('design-preview'),prefix='/Astro-Nova-Pro-Web/',webKit=process.argv.includes('--webkit');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.txt':'text/plain','.wasm':'application/wasm'};
const originalSW=fs.readFileSync(path.join(root,'sw.js'),'utf8'),release=/const RELEASE = '([^']+)'/.exec(originalSW)[1];
let version=release,networkRequests=0,legacyRelease=false;
const requestLog=[];
let serverOffline=false,brokenRelease=false;
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 if(serverOffline){req.socket.destroy();return}
 networkRequests++;requestLog.push({path:url.pathname,method:req.method,agent:req.headers['user-agent'],destination:req.headers['sec-fetch-dest']});const rel=decodeURIComponent(url.pathname.slice(prefix.length))||'index.html',base=legacyRelease?path.resolve('www'):root,f=path.resolve(base,rel);
 if(!f.startsWith(base+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}
 if(brokenRelease&&rel==='runtime.html'){res.writeHead(503).end();return}
 res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');
 if(version!==release&&['sw.js','pwa.js'].includes(rel)){res.end(fs.readFileSync(f,'utf8').replaceAll(release,version));return}
 if(version!==release&&rel==='index.html'){res.end(fs.readFileSync(f,'utf8').replace('</head>','<meta name="test-update" content="v2"></head>'));return}
 fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await (webKit?webkit:chromium).launch(webKit?{headless:true}:{channel:'chrome',headless:true});
 const url='http://127.0.0.1:'+server.address().port+prefix;
 try{
  // Stage 7.1: actual original application saves a record on the same origin
  // before the approved shell is loaded. This isolates storage migration
  // from legacy service-worker replacement (covered separately).
  const migration=await browser.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  try {
   await migration.route(url+'index.html',route=>route.fulfill({contentType:'text/html; charset=utf-8',path:path.resolve('www/index.html')}));
   await migration.route(url+'pwa.js',route=>route.fulfill({contentType:'text/javascript',body:''}));
   const legacy=await migration.newPage();
   await legacy.goto(url+'index.html',{waitUntil:'domcontentloaded'});
   await legacy.locator('#wheel svg').waitFor({state:'attached',timeout:120000});
   await legacy.waitForFunction(()=>{const b=document.getElementById('save');return b&&!b.disabled&&typeof b.onclick==='function'},null,{timeout:120000});
   await legacy.locator('#save').evaluate(el=>el.click());
   // R48 overrides the original #ok handler with the DL06C person editor.
   await legacy.locator('#dl06cEdit_name').waitFor({state:'visible',timeout:60000});
   for(const [key,value] of Object.entries({name:'Eski sürüm geçiş kaydı',date:'01.01.2000',time:'12:00:00',place:'Greenwich',lat:'51.483333',lon:'0',zone:'+00:00',notes:'R48 migration note'}))await legacy.locator('#dl06cEdit_'+key).fill(value);
   await legacy.locator('#dl06cEdit_birthTimeStatus').selectOption('Biliniyor');
   await legacy.locator('#dl06cEditSave').click();
   await legacy.waitForFunction(()=>JSON.parse(localStorage.anCases||'[]').some(r=>r.name==='Eski sürüm geçiş kaydı'),null,{timeout:30000}).catch(async e=>{console.error('Legacy editor status:',await legacy.locator('#dl06cEditStatus').textContent().catch(()=>''));throw e});
   const before=await legacy.evaluate(()=>JSON.parse(localStorage.anCases||'[]'));
   assert.ok(before.some(r=>r.name==='Eski sürüm geçiş kaydı'),'original save failed');
   await legacy.close();
   await migration.unroute(url+'index.html');
   await migration.unroute(url+'pwa.js');
   const upgraded=await migration.newPage();
   await upgraded.goto(url+'index.html',{waitUntil:'domcontentloaded'});
   await upgraded.locator('html[data-engine=ready]').waitFor({timeout:120000});
   const after=await upgraded.evaluate(()=>JSON.parse(localStorage.anCases||'[]'));
   assert.deepEqual(after,before,'original records changed during initial shell load');
   await upgraded.locator('#personInfoOpen').click();
   await upgraded.locator('.personCard').filter({hasText:'Eski sürüm geçiş kaydı'}).getByRole('button',{name:'A · Haritayı Aç',exact:true}).click();
   const opened=await upgraded.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.state());
   assert.equal(opened.name,'Eski sürüm geçiş kaydı');
   assert.equal(opened.p.date,before.find(r=>r.name===opened.name).p.date);
   console.log('PASS original application record survives initial shell migration and opens');
  } finally {await migration.close()}
  // Stage 7.2: real legacy worker installation and same-scope update.
  if(!webKit){
  legacyRelease=true;
  const migration=await browser.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  try {
   const legacy=await migration.newPage();
   await legacy.goto(url+'index.html',{waitUntil:'domcontentloaded'});
   await legacy.locator('#wheel svg').waitFor({state:'attached',timeout:120000});
   await legacy.waitForFunction(()=>{const b=document.getElementById('save');return b&&!b.disabled&&typeof b.onclick==='function'},null,{timeout:120000});
   await legacy.locator('#save').evaluate(el=>el.click());
   // R48 overrides the original #ok handler with the DL06C person editor.
   await legacy.locator('#dl06cEdit_name').waitFor({state:'visible',timeout:60000});
   for(const [key,value] of Object.entries({name:'Eski sürüm geçiş kaydı',date:'01.01.2000',time:'12:00:00',place:'Greenwich',lat:'51.483333',lon:'0',zone:'+00:00',notes:'R48 migration note'}))await legacy.locator('#dl06cEdit_'+key).fill(value);
   await legacy.locator('#dl06cEdit_birthTimeStatus').selectOption('Biliniyor');
   await legacy.locator('#dl06cEditSave').click();
   await legacy.waitForFunction(()=>JSON.parse(localStorage.anCases||'[]').some(r=>r.name==='Eski sürüm geçiş kaydı'),null,{timeout:30000}).catch(async e=>{console.error('Legacy editor status:',await legacy.locator('#dl06cEditStatus').textContent().catch(()=>''));throw e});
   await legacy.waitForFunction(async()=>!!navigator.serviceWorker.controller&&await caches.has('astro-nova-pwa-web-03'),null,{timeout:120000});
   const before=await legacy.evaluate(()=>JSON.parse(localStorage.anCases||'[]'));
   assert.ok(before.some(r=>r.name==='Eski sürüm geçiş kaydı'),'original save failed');
   legacyRelease=false;
   await legacy.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
   await legacy.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,null,{timeout:120000});
   assert.equal(await legacy.locator('#nativeRuntime').count(),0);
   await legacy.close();
   await new Promise(r=>setTimeout(r,2000));
   await migration.setOffline(true);
   const upgraded=await migration.newPage();
   await upgraded.goto(url+'index.html',{waitUntil:'domcontentloaded'});
   await upgraded.locator('html[data-engine=ready]').waitFor({timeout:120000});
   await upgraded.locator('#offlineStatus[data-state=ready]').waitFor({state:'attached',timeout:120000});
   const after=await upgraded.evaluate(()=>JSON.parse(localStorage.anCases||'[]'));
   assert.deepEqual(after,before,'original records changed during initial shell load');
   await upgraded.locator('#personInfoOpen').click();
   await upgraded.locator('.personCard').filter({hasText:'Eski sürüm geçiş kaydı'}).getByRole('button',{name:'A · Haritayı Aç',exact:true}).click();
   const opened=await upgraded.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.state());
   assert.equal(opened.name,'Eski sürüm geçiş kaydı');
   assert.equal(opened.p.date,before.find(r=>r.name===opened.name).p.date);
   console.log('PASS actual R48 worker upgrades to new release and opens original record offline');
  } finally {legacyRelease=false;await migration.close()}
  }
  const context=await browser.newContext({viewport:{width:430,height:932},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  const errors=[];const attach=p=>{p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());p.setDefaultTimeout(60000)};
  let page=await context.newPage();attach(page);
  const ready=async p=>{await p.locator('html[data-engine=ready]').waitFor({timeout:120000});await p.locator('#offlineStatus[data-state=ready]').waitFor({state:'attached',timeout:120000})};
  await page.goto(url,{waitUntil:'domcontentloaded'});await ready(page);
  assert.ok(await page.evaluate(()=>!!navigator.serviceWorker.controller));
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
  assert.equal(manifest.id,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');
  assert.ok(manifest.icons.length>=2);
  const cached=await page.evaluate(async()=>{const keys=await caches.keys(),key=keys.find(k=>k.startsWith('astro-nova-dl06c:'));const c=await caches.open(key);return (await c.keys()).map(r=>new URL(r.url).pathname)});
  for(const name of ['index.html','runtime.html','design.css','design.js','catalog.js','pwa.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'])assert.ok(cached.includes(prefix+name),'not cached '+name);
  console.log('PASS installed scope, original manifest identity/icons and complete versioned offline release');
  const native=()=>page.frameLocator('#nativeRuntime');const state=()=>page.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.state());
  async function createPerson(name,city){
   await page.locator('#personInfoOpen').click();await page.locator('#infoTab').click();
   const f=page.locator('#personForm');await f.locator('[name=name]').fill(name);await f.locator('[name=date]').fill('01.01.2000');await f.locator('[name=time]').fill('12:00:00');await f.locator('[name=timeAccuracy]').selectOption('exact');await f.locator('[name=place]').fill(city);
   await page.locator('#cityResults button').first().waitFor();await page.locator('#cityResults button').filter({hasText:new RegExp(city,'i')}).first().click();
   await page.locator('#saveOpenPerson').click();await page.locator('#personEditor[open]').waitFor({state:'hidden'});assert.equal((await state()).name,name);
  }
  await createPerson('Çevrimdışı arşiv','London');
  const orig=(await state()).p;
  // A genuinely cold navigation under the GitHub Pages subdirectory, with
  // browser network disabled. The iframe runtime must be served, not index.html.
  await page.close();const requestsBefore=networkRequests;serverOffline=true;await context.setOffline(true);
  page=await context.newPage();attach(page);await page.goto(url+'index.html',{waitUntil:'domcontentloaded'});await ready(page);
  assert.equal(networkRequests,requestsBefore);
  assert.equal(await page.locator('#nativeRuntime').count(),1);assert.equal(await native().locator('#wheel svg').count(),1);
  assert.equal(await native().locator('#nativeRuntime').count(),0,'recursive runtime');
  await page.locator('#personInfoOpen').click();const saved=page.locator('.personCard').filter({hasText:'Çevrimdışı arşiv'});
  await saved.getByRole('button',{name:'A · Haritayı Aç',exact:true}).click();
  assert.equal((await state()).p.date,orig.date);assert.equal((await state()).name,'Çevrimdışı arşiv');
  assert.equal(await page.locator('#workspace .chart svg').evaluate(x=>x.outerHTML),await native().locator('#wheel svg').evaluate(x=>x.outerHTML));
  await createPerson('İnternetsiz yeni kişi','Paris');
  assert.equal((await state()).p.engine,'Swiss Eph.');
  async function enter(group,title){await page.locator('#more').click();await page.locator('#categoryJump').getByRole('button',{name:group,exact:true}).click();await page.locator('[data-module="'+title+'"]').click()}
  await page.locator('#more').click();
  await page.locator('#moduleSearch').fill('return solar');
  assert.equal(await page.locator('#moduleGroups [data-module]').count(),1);
  assert.equal(await page.locator('#moduleGroups [data-module]').getAttribute('data-module'),'Solar Return');
  await page.locator('#moduleSearch').press('Enter');
  assert.equal(await page.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.screen().page),21);
  await page.locator('#studioYBack').click();
  assert.equal(await page.locator('#moduleSearch').inputValue(),'return solar');
  assert.equal(await page.locator('#moduleSearchCount').innerText(),'1 modül');
  await page.locator('#backChart').click();
  assert.equal(networkRequests,requestsBefore);
  console.log('PASS offline bilingual search, direct module route and restored search context');
  // Duplicate-only archive round trip must work with no network and no added records.
  const existingArchive=await page.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.exportPeople());
  const beforeArchive=await page.evaluate(()=>JSON.parse(localStorage.anCases));
  await enter('Kişiler','Kişi İçe/Dışa Aktar');
  await page.locator('#archiveInput').setInputFiles({name:'offline-people.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(existingArchive))});
  await page.locator('#archiveApply:enabled').waitFor();
  assert.ok(await page.locator('#archivePreview').isVisible());
  const counts=await page.locator('#archivePreview dd').allTextContents();assert.deepEqual(counts,['0','0','0',String(existingArchive.profiles.length)]);
  await page.locator('#archiveApply').click();
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.anCases)),beforeArchive);
  await page.locator('#closeDetail').click();assert.equal(networkRequests,requestsBefore);
  console.log('PASS offline archive preview and duplicate-safe restore');
  await enter('Ayarlar','Hesaplama Motoru');await page.locator('#pref-engine').selectOption('Moshier');await page.locator('#prefApply').click();await page.locator('#detail[open]').waitFor({state:'hidden'});assert.equal((await state()).p.engine,'Moshier');
  await page.locator('.mobile-nav [data-screen="Haritalar"]').click();await page.locator('[data-module="Transit"]').click();assert.equal((await state()).mode,1);
  await enter('Uranyen','90° Kadran');assert.ok(await page.locator('#studioYBody svg').count()>0);await page.locator('#studioYChart').click();
  await enter('Medikal','Organ ve Sistem Kütüphanesi');assert.ok((await page.locator('#studioYBody').innerText()).length>100);await page.locator('#studioYChart').click();
  assert.equal(networkRequests,requestsBefore);
  console.log('PASS cold offline launch, saved profile, offline city atlas/new save, Swiss/Moshier, transit, Uranian and medical library');
  // Stage 7.5: additional offline feature acceptance in both browser engines.
  for(const [group,title,expected] of [
   ['Haritalar','Sekonder Progresyon',24],
   ['Araçlar','Ev sistemi karşılaştırması',null],
   ['Uranyen','Asteroitler',17],
   ['Element ve Mizaç','Mizaç Hesaplama',75]
  ]){
   await enter(group,title);
   await page.locator('#studioYBody').waitFor({state:'visible'});
   const screen=await page.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.screen());
   if(expected!==null)assert.equal(screen.page,expected,title);
   assert.ok((await page.locator('#studioYBody').innerText()).trim().length>30,title);
   await page.locator('#studioYChart').click();
  }
  await enter('Öngörüler','Kesin Temaslar');
  await page.locator('#studioOptionsOpen').click();
  await page.locator('#contact-moving').selectOption('1');
  await page.locator('#contact-target').selectOption('0');
  await page.locator('#contact-angle').selectOption('90');
  await page.locator('#contact-days').selectOption('7');
  await page.locator('#contactRun').click();
  await page.locator('#studioYBody .native-work').waitFor({timeout:120000});
  assert.ok((await page.locator('#studioYBody').innerText()).includes('doğrulanmış kök'));
  await page.locator('#studioYChart').click();
  await enter('Haritalar','Sekonder Progresyon');
  const studyName='Offline acceptance study';
  await page.locator('#studioOptionsOpen').click();
  await page.locator('#studySaveDetails summary').click();
  await page.locator('#studySaveName').fill(studyName);
  await page.locator('#studySaveRun').click();
  assert.ok(await page.evaluate(name=>JSON.parse(localStorage.anCases).some(r=>r.name===name&&r.studio?.page===24),studyName));
  await page.locator('#studioOptionsClose').click();
  await page.locator('#studioYChart').click();
  await page.close();
  page=await context.newPage();attach(page);await page.goto(url+'index.html',{waitUntil:'domcontentloaded'});await ready(page);
  await enter('Kişiler','Analiz Arşivi');
  await page.locator('.archiveStudy').filter({hasText:studyName}).click();
  assert.equal(await page.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.screen().page),24);
  await page.locator('#studioYChart').click();
  assert.equal(networkRequests,requestsBefore,'offline feature audit reached server: '+JSON.stringify(requestLog.slice(requestsBefore)));
  console.log('PASS offline progression, houses, asteroids, temperament, exact contacts and saved study after cold restart');
  // Mobile regression: synthetic multi-touch exercises the same event handlers
  // in Chromium and WebKit; actual hardware gesture arbitration remains manual.
  await enter('Haritalar','Transit');assert.equal((await state()).mode,1);
  await enter('Haritalar','Natal Harita');assert.equal((await state()).mode,0);
  assert.ok(await page.locator('#personInfoDetails').isVisible());
  await page.locator('#analysisTabs').getByRole('button',{name:'Tablolar',exact:true}).click();
  assert.equal(await page.locator('.technicalTitle').count(),15);
  assert.equal(await page.locator('.technicalPanel:not([hidden])').count(),0);
  const showTable=async(key,count)=>{
   await page.locator('[data-technical="'+key+'"]').click();
   const table=page.locator('table[data-kind="'+key+'"]');
   assert.equal(await table.locator('tbody tr').count(),count,key);
   assert.equal(await page.locator('.technicalPanel:not([hidden])').count(),1,key);
   const shown=await table.locator('tbody tr').evaluateAll(rows=>rows.map(r=>[...r.cells].map(c=>c.textContent)));
   const nativeRows=await page.evaluate(k=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.technicalData(k).rows,key);
   assert.deepEqual(shown,nativeRows,key);
   return shown;
  };
  const coords=await showTable('coordinates',11);
  assert.ok(coords[0].slice(2).every(v=>Number.isFinite(parseFloat(v))),JSON.stringify(coords[0]));
  const speeds=await showTable('speeds',11);
  assert.ok(parseFloat(speeds[0][1])>0&&speeds[0][2]==='İleri',JSON.stringify(speeds[0]));
  const houseRows=await showTable('houses',14);
  assert.ok(houseRows[0][0].includes('Ev')&&Number.isFinite(parseFloat(houseRows[0][1])));
  const distances=await showTable('distances',55),dignities=await showTable('dignities',7),midpoints=await showTable('midpoints',55);
  assert.equal(dignities[0].length,6);
  const wrap=x=>((x%360)+360)%360;
  const sun=parseFloat(coords[0][2]),moon=parseFloat(coords[1][2]),delta=wrap(moon-sun+180)-180;
  assert.ok(Math.abs(parseFloat(distances[0][2])-Math.abs(delta))<0.000002);
  assert.ok(Math.abs(wrap(parseFloat(midpoints[0][2])-wrap(sun+delta/2)+180)-180)<0.000002);
  assert.ok(Math.abs(Math.abs(wrap(parseFloat(midpoints[0][3])-parseFloat(midpoints[0][2])+180)-180)-180)<0.000002);
  await page.locator('[data-technical="midpoints"]').click();
  assert.equal(await page.locator('.technicalPanel:not([hidden])').count(),0);
  assert.equal(networkRequests,requestsBefore,'technical tables reached network');
  console.log('PASS six native technical tables, numeric consistency, isolated folds and offline operation');
  await page.locator('#analysisTabs').getByRole('button',{name:'Konumlar',exact:true}).click();
  const wheel=page.locator('#workspace .chart svg'),frame=page.locator('#workspace .chart');const originalWidth=(await wheel.boundingBox()).width,frameWidth=(await frame.boundingBox()).width;
  const checkChartTheme=async locator=>{
   const result=await locator.evaluate(svg=>{
    const original=document.body.classList.contains('light')?'light':'dark',markup=svg.outerHTML;
    const surface=svg.querySelector('circle[fill]:not([fill="none"])'),label=svg.querySelector('text[fill="#243c63"],text[fill="#223e66"],text[fill="#254261"],text[fill="#17263b"]');
    const read=()=>({surface:getComputedStyle(surface).fill,label:label?getComputedStyle(label).fill:null,masks:[...svg.querySelectorAll('mask [fill]')].map(e=>getComputedStyle(e).fill)});
    try{setTheme('light',false);const light=read();setTheme('dark',false);const dark=read();return {light,dark,unchanged:svg.outerHTML===markup}}finally{setTheme(original,false)}
   });
   const brightness=color=>color.match(/\d+/g).slice(0,3).map(Number).reduce((a,b)=>a+b,0)/3;
   assert.ok(brightness(result.light.surface)>200&&brightness(result.dark.surface)<90,JSON.stringify(result));
   if(result.light.label)assert.ok(brightness(result.dark.label)>brightness(result.light.label)+30,JSON.stringify(result));
   assert.deepEqual(result.dark.masks,result.light.masks,'mask colors must not be themed');
   assert.ok(result.unchanged,'theme must preserve native SVG geometry and attributes');
  };
  await checkChartTheme(wheel);
  // Zoom is presentation-only: no chart serialization or engine/UI refresh per gesture.
  assert.ok(await page.evaluate(()=>{const first=document.querySelector('#analysisRows .resultRow');renderAnalysis();return !!first&&first===document.querySelector('#analysisRows .resultRow')}));
  assert.equal(await page.evaluate(()=>{const original=refreshChart;let calls=0;try{refreshChart=(...args)=>{calls++;return original(...args)};changeZoom(1.25);changeZoom(1);return calls}finally{refreshChart=original}}),0,'visual zoom must not regenerate chart or toolbar');
  await page.locator('#zoomIn').click();
  const gesture=async(type,points)=>page.evaluate(({type,points})=>{
   const chart=document.querySelector('#workspace .chart'),e=new Event(type,{bubbles:true,cancelable:true});
   Object.defineProperty(e,'touches',{value:points.map(([clientX,clientY])=>({clientX,clientY}))});chart.dispatchEvent(e);
  },{type,points});
  await gesture('touchstart',[[100,100],[200,100]]);
  await gesture('touchmove',[[60,100],[240,100]]);
  await page.waitForFunction(()=>Number(document.querySelector('#workspace .chart').dataset.zoom)>1.5);
  assert.ok((await wheel.boundingBox()).width>originalWidth*1.5);assert.ok(Math.abs((await frame.boundingBox()).width-frameWidth)<1);
  await gesture('touchend',[]);
  await gesture('touchstart',[[100,100]]);await gesture('touchmove',[[145,130]]);await gesture('touchend',[]);
  assert.notEqual(await page.locator('#workspace .chart svg').evaluate(e=>e.style.translate),'');
  await page.locator('#zoomReset').click();
  assert.equal(await page.locator('#workspace .chart svg').evaluate(e=>e.style.translate),'');assert.ok(Math.abs((await wheel.boundingBox()).width-originalWidth)<1);

  async function assertFullscreenPan(target){
   assert.equal(await target.evaluate(e=>getComputedStyle(e).touchAction),'none');
   const svg=target.locator('svg').first(),b=await target.boundingBox();
   assert.ok(b.width>100&&b.height>100);
   const before=await svg.boundingBox(),x=Math.round(b.x+b.width/2),y=Math.round(b.y+b.height/2);
   async function swipe(dx,dy){
    if(webKit){
     for(const [type,points] of [['touchstart',[[x,y]]],['touchmove',[[x+dx,y+dy]]],['touchend',[]]])await target.evaluate((host,{type,points})=>{const e=new Event(type,{bubbles:true,cancelable:true});Object.defineProperty(e,'touches',{value:points.map(([clientX,clientY])=>({clientX,clientY}))});host.dispatchEvent(e)},{type,points});
    }else{
     const cdp=await context.newCDPSession(page);
     try{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});for(let i=1;i<=6;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+Math.round(dx*i/6),y:y+Math.round(dy*i/6)}]});await page.waitForTimeout(18)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}finally{await cdp.detach()}
    }
    await page.waitForTimeout(50);
   }
   await swipe(0,-35);const up=await svg.boundingBox();assert.ok(up.y<before.y-10,'fullscreen vertical pan must move the chart upward');
   await swipe(35,0);const right=await svg.boundingBox();assert.ok(right.x>up.x+10,'fullscreen horizontal pan must move the chart right');
   await swipe(0,35);const down=await svg.boundingBox();assert.ok(down.y>right.y+10,'fullscreen vertical pan must move the chart downward');
   assert.ok(Math.abs(down.width-before.width)<2,'panning must preserve zoom');
  }
  for(const scale of ['360° Kadran','90° Kadran','45° Kadran','22.5° Kadran']){
   await enter('Uranyen',scale);
   const dial=page.locator('#studioYBody .dialViewport'),svg=dial.locator('svg');
   assert.equal(await dial.count(),1);
   await checkChartTheme(svg);
   assert.ok(await svg.locator('[data-aries-vector]').count()>0,'Aries vector must exist');
   assert.equal(await svg.evaluate(e=>[...e.querySelectorAll('[mask]')].filter(n=>{const id=n.getAttribute('mask').match(/^url\(#(.+)\)$/)?.[1];return id&&!Array.from(e.querySelectorAll('[id]')).some(x=>x.id===id)}).length),0,'All mask references must resolve');
   const w=(await svg.boundingBox()).width,fw=(await dial.boundingBox()).width;
   const controls=page.locator('#studioYBody .dialViewport + .tabs');
   assert.equal(await controls.locator('button').count(),5);
   if(scale==='360° Kadran'){
    await controls.getByRole('button',{name:'Tam ekran',exact:true}).click();
    assert.ok(await page.locator('#moduleStudio.studioChartFocus .chartFocus').isVisible());
    const focus=await dial.boundingBox();assert.ok(focus.y>=-1&&focus.y+focus.height<=await page.evaluate(()=>innerHeight)+1);
    await controls.getByRole('button',{name:'Yakınlaştır',exact:true}).click();await controls.getByRole('button',{name:'Yakınlaştır',exact:true}).click();await assertFullscreenPan(dial);await controls.getByRole('button',{name:'Sığdır',exact:true}).click();
    await controls.getByRole('button',{name:'Tam ekrandan çık',exact:true}).click();
    assert.equal(await page.locator('#moduleStudio.studioChartFocus').count(),0);
    await controls.getByRole('button',{name:'Harita görünümü',exact:true}).click();
    assert.equal(await page.locator('#detailTitle').innerText(),'Harita görünümü');
    const degrees=page.locator('#detailContent [data-view-key=degree]');const previous=await degrees.isChecked();
    const beforeAppearance=await svg.evaluate(e=>e.innerHTML);await degrees.setChecked(!previous);
    assert.notEqual(await svg.evaluate(e=>e.innerHTML),beforeAppearance,'dial appearance must change drawn SVG');
    await degrees.setChecked(previous);await page.locator('#closeDetail').click();
   }
   for(let i=0;i<16;i++)await controls.getByRole('button',{name:'Yakınlaştır',exact:true}).click();
   assert.ok(Math.abs((await svg.boundingBox()).width/w-5)<.05);
   assert.ok(Math.abs((await dial.boundingBox()).width-fw)<1);
   await controls.getByRole('button',{name:'Sığdır',exact:true}).click();
   assert.ok(Math.abs((await svg.boundingBox()).width-w)<1);
   const dialGesture=async(type,points)=>dial.evaluate((host,{type,points})=>{const e=new Event(type,{bubbles:true,cancelable:true});Object.defineProperty(e,'touches',{value:points.map(([clientX,clientY])=>({clientX,clientY}))});host.dispatchEvent(e)},{type,points});
   await dialGesture('touchstart',[[100,100],[200,100]]);
   await dialGesture('touchmove',[[50,100],[250,100]]);
   await dialGesture('touchend',[]);
   assert.ok(Math.abs((await svg.boundingBox()).width/w-2)<.05);
   const before=await svg.boundingBox();
   await dialGesture('touchstart',[[100,100]]);
   await dialGesture('touchmove',[[140,130]]);
   await dialGesture('touchend',[]);
   const after=await svg.boundingBox();
   assert.ok(Math.abs(after.x-before.x-40)<2&&Math.abs(after.y-before.y-30)<2,'Dial pan must move rendered geometry');
   assert.ok(Math.abs(after.width-before.width)<1);
   await controls.getByRole('button',{name:'Sığdır',exact:true}).click();
   const reset=await svg.boundingBox(),bounds=await dial.boundingBox();
   assert.ok(Math.abs(reset.width-w)<1&&Math.abs(reset.x-bounds.x)<2&&Math.abs(reset.y-bounds.y)<2);
   const settings=page.locator('#studioYBody .anpDialSettings');
   assert.equal(await settings.count(),1);
   assert.ok(await dial.evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#studioYBody .anpDialSettings'))&Node.DOCUMENT_POSITION_FOLLOWING)));
   await page.locator('#studioYChart').click();
  }
  console.log('PASS mobile natal navigation, birth details, numerical table, pinch, drag, reset and four dial routes');
  // Use actual Chromium touch input: synthetic touch events alone do not exercise browser scrolling.
  async function assertChartSwipe(selector,scrollSelector){
   const target=page.locator(selector).first(),scroller=page.locator(scrollSelector);
   await target.waitFor({state:'visible'});
   assert.equal(await target.evaluate(e=>getComputedStyle(e).touchAction),'pan-y');
   if(webKit)return;
   await target.evaluate(e=>e.scrollIntoView({block:'start',inline:'nearest'}));
   const b=await target.boundingBox(),v=await scroller.boundingBox();
   const top=Math.max(b.y,v.y)+12,bottom=Math.min(b.y+b.height,v.y+v.height)-12;
   assert.ok(bottom-top>85,'chart must have room for a vertical swipe');
   const before=await scroller.evaluate(e=>e.scrollTop);
   const cdp=await context.newCDPSession(page);
   try{
    const x=Math.round(b.x+b.width/2),y=Math.round(bottom-5),dy=Math.min(140,Math.round(bottom-top-10));
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-Math.round(dy*i/8)}]});await page.waitForTimeout(18)}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.waitForFunction(({sel,before})=>document.querySelector(sel).scrollTop>before+15,{sel:scrollSelector,before},{timeout:5000});
   }finally{await cdp.detach()}
  }
  await page.setViewportSize({width:390,height:844});
  await assertChartSwipe('#workspace .chart','#workspace');
  await page.locator('#zoomIn').click();await assertChartSwipe('#workspace .chart','#workspace');await page.locator('#zoomReset').click();
  await page.locator('#chartFullscreen').click();await page.locator('#workspace.anp-fullscreen').waitFor();await page.locator('#zoomIn').click();await page.locator('#zoomIn').click();await assertFullscreenPan(page.locator('#workspace .chart'));await page.locator('#chartFullscreen').click();await page.locator('#workspace:not(.anp-fullscreen)').waitFor();
  await enter('Uranyen','45° Kadran');
  await assertChartSwipe('#studioYBody .dialViewport','#studioYBody');
  await page.locator('#studioYChart').click();
  console.log('PASS vertical chart swipes at fit and zoom, including Uranian dial');
  // Both transit chart variants and animation expose the same presentation-only zoom.
  for(const [title,id] of [['Transit gökyüzü',19],['Transit ve natal',20]]){
   await enter('Haritalar','Transit');
   await page.locator('#chartWorkControls').getByRole('button',{name:title,exact:true}).click();
   const viewport=page.locator('#studioYBody .chartViewport').first(),svg=viewport.locator('svg'),bar=page.locator('#studioYBody .stackZoom').first();
   await viewport.waitFor({state:'visible'});
   const before=await svg.boundingBox(),markup=await svg.evaluate(e=>e.outerHTML);
   await bar.getByRole('button',{name:'Yakınlaştır',exact:true}).click();
   assert.ok((await svg.boundingBox()).width>before.width*1.2);
   assert.equal(await svg.evaluate(e=>e.outerHTML),markup,'visual zoom must not rewrite SVG');
   assert.equal(await viewport.getAttribute('data-zoom'),'1.25');
   await bar.getByRole('button',{name:'Harita görünümü',exact:true}).click();
   assert.equal(await page.locator('#detailTitle').innerText(),'Harita görünümü');
   const glyphs=page.locator('#detailContent [data-view-key=glyphs]'),checked=await glyphs.isChecked();
   const drawn=await svg.evaluate(e=>e.innerHTML);await glyphs.setChecked(!checked);
   assert.notEqual(await svg.evaluate(e=>e.innerHTML),drawn,'ring view setting must change the rendered SVG');
   await glyphs.setChecked(checked);await page.locator('#closeDetail').click();
   assert.equal(await viewport.getAttribute('data-zoom'),'1.25');
   await assertChartSwipe('#studioYBody .chartViewport','#studioYBody');
   await bar.getByRole('button',{name:'Tam ekran',exact:true}).click();
   assert.ok(await page.locator('#moduleStudio.studioChartFocus .chartFocus').isVisible());
   assert.equal(await viewport.getAttribute('data-zoom'),'1.25');
   await assertFullscreenPan(viewport);
   await bar.getByRole('button',{name:'Tam ekrandan çık',exact:true}).click();
   assert.equal(await page.locator('#moduleStudio.studioChartFocus').count(),0);
   await bar.getByRole('button',{name:'Sığdır',exact:true}).click();
   assert.ok(Math.abs((await svg.boundingBox()).width-before.width)<1);
   assert.equal(await viewport.getAttribute('data-zoom'),'1');
   await page.locator('#studioYChart').click();
  }
  console.log('PASS both transit chart types zoom and reset without altering native SVG; vertical scroll remains available');
  // Transit target reset must stop playback and rebase the animation at step zero.
  await enter('Haritalar','Transit animasyonu');
  const scrub=page.locator('#native-ui-scrub');
  await scrub.waitFor();
  const retainedScrub=await scrub.elementHandle();
  await scrub.evaluate(e=>{e.value='-6';e.dispatchEvent(new Event('input',{bubbles:true}))});
  await page.waitForFunction(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.animationTime().step===-6);
  await page.waitForFunction(()=>document.querySelector('#native-ui-animated h3')?.textContent.includes(' · -6 adım'));
  assert.ok(await retainedScrub.evaluate(e=>e===document.getElementById('native-ui-scrub')),'moving timeline retains active slider in Chrome/WebKit');
  await retainedScrub.dispose();
  await page.locator('#studioOptionsOpen').click();
  await page.locator('#studioTransitDetails summary').click();
  const transitInputs=page.locator('#studioTransitDetails .transitForm');
  await transitInputs.locator('[name=date]').fill('01.01.2000');
  await transitInputs.locator('.transitNow').click();
  await page.waitForFunction(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.animationTime().step===0);
  const nowCheck=await page.evaluate(()=>{const a=document.querySelector('#nativeRuntime').contentWindow.AstroNative,t=a.animationTime(),p=a.state().p;return {t,p,label:document.querySelector('#native-ui-animated h3').textContent}});
  assert.equal(nowCheck.t.local,nowCheck.p.transit+' '+nowCheck.p.tt);
  assert.equal(nowCheck.t.offset,nowCheck.p.tz);
  assert.ok(nowCheck.label.includes(nowCheck.t.local+' UTC'+nowCheck.t.offset+' · 0 adım'));
  assert.equal(await scrub.inputValue(),'0');
  await assertChartSwipe('#studioYBody .stackImg','#studioYBody');
  assert.equal(await scrub.inputValue(),'0','vertical transit swipe must not change frame');
  await page.locator('#studioYChart').click();
  console.log('PASS transit target resets animation to current local timestamp and zero step');
  // Physical-device regression: fixed header and toolbar must leave a fully visible dial.
  for(const dims of [{width:320,height:568},{width:360,height:640},{width:390,height:844},{width:430,height:932}]){
   await page.setViewportSize(dims);
   await enter('Uranyen','360° Kadran');
   const fold=page.locator('#studioOptionsDialog'),dial=page.locator('#studioYBody .dialViewport');
   assert.equal(await fold.evaluate(e=>e.open),false);
   const head=await page.locator('#studioYHead').boundingBox(),actions=await page.locator('#studioYHead button').evaluateAll(nodes=>nodes.map(n=>({y:n.getBoundingClientRect().y,w:n.getBoundingClientRect().width})));assert.ok(head.height<=76&&actions.every(n=>Math.abs(n.y-actions[0].y)<2&&n.w>=38),'compact header single action row');
   assert.equal(await page.locator('#studioYHead #studioOptionsOpen').count(),1);
   assert.equal(await page.locator('[data-module="360° Kadran"]').count(),1,'only the catalog tile owns the module selector');
   const bounds=await dial.evaluate(e=>{
    const r=e.getBoundingClientRect(),body=document.getElementById('studioYBody').getBoundingClientRect(),tools=document.getElementById('studioYTools').getBoundingClientRect();
    return {top:r.top,bottom:r.bottom,bodyTop:body.top,bodyBottom:body.bottom,toolsBottom:tools.bottom,height:r.height,scrollWidth:document.documentElement.scrollWidth,width:innerWidth};
   });
   assert.ok(bounds.top>=bounds.bodyTop-1&&bounds.top>=bounds.toolsBottom-1&&bounds.bottom<=bounds.bodyBottom+1&&bounds.height>120&&bounds.scrollWidth<=bounds.width+1,JSON.stringify({dims,bounds}));
   await page.locator('#studioYTools [data-dial-scale="45"]').click();
   assert.equal(await page.locator('#studioYTitle').innerText(),'45° Kadran');
   assert.equal(await page.locator('#studioYTools [aria-pressed=true]').innerText(),'45°');
   assert.equal(await page.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.screen().dial),45);
   await page.locator('#studioYTools [data-dial-scale="360"]').click();
   assert.equal(await page.locator('#studioYTitle').innerText(),'360° Kadran');
   assert.equal(await page.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.screen().dial),360);
   await page.locator('#studioOptionsOpen').click();
   assert.equal(await fold.evaluate(e=>e.open),true);
   assert.ok(await page.locator('#studioTransitDetails summary').isVisible());
   await page.locator('#studioTransitDetails summary').click();
   const form=page.locator('#studioTransitDetails .transitForm');
   assert.ok(await form.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'transit form must fit mobile width');
   if(dims.width===360){
    await form.locator('[name=date]').fill('01.01.2000');
    assert.ok(await form.locator('.transitNow').isVisible());
    await form.locator('.transitNow').click();
    assert.equal(await fold.evaluate(e=>e.open),false,'reset applies current instant and closes options');
    await page.locator('#studioOptionsOpen').click();
    await page.locator('#studioTransitDetails summary').click();
    assert.equal(await form.locator('.transitNow').isVisible(),false);
   }
   await page.locator('#studioOptionsClose').click();
   assert.equal(await fold.evaluate(e=>e.open),false);
   await page.locator('#studioYChart').click();
  }
  console.log('PASS full initial dial visibility, compact controls and live scale title at four physical viewport sizes');

  // Shared analysis toolbar must not consume mobile result space.
  for(const dims of [{width:360,height:640},{width:390,height:844}]){
   await page.setViewportSize(dims);
   await enter('Haritalar','Sekonder Progresyon');
   const popup=page.locator('#studioOptionsDialog'),result=page.locator('#studioYBody');
   const before=await result.evaluate(e=>({height:e.clientHeight,overflow:getComputedStyle(e).overflowY,scrollHeight:e.scrollHeight}));
   assert.ok(before.height>=dims.height*.6&&before.overflow==='auto',JSON.stringify({dims,before}));
   assert.equal(await popup.evaluate(e=>e.open),false);
   for(const id of ['studioTransitDetails','studioOrbDetails','studySaveDetails','studioReportDetails'])assert.equal(await page.locator('#'+id).isVisible(),false,id);
   await page.locator('#studioOptionsOpen').click();
   assert.equal(await popup.evaluate(e=>e.open),true);
   for(const id of ['studioTransitDetails','studioOrbDetails','studySaveDetails','studioReportDetails'])assert.equal(await page.locator('#'+id).isVisible(),true,id);
   assert.equal(await result.evaluate(e=>e.clientHeight),before.height);
   const box=await popup.boundingBox();assert.ok(box.y>=0&&box.y+box.height<=dims.height+1);
   await page.locator('#studioOptionsClose').click();
   assert.equal(await popup.evaluate(e=>e.open),false);
   await page.locator('#studioOptionsOpen').click();
   await page.locator('#studioOrbDetails summary').click();
   const orb=page.locator('#studioOrbDetails input'),value=await orb.inputValue();
   await orb.fill(value);
   await page.locator('#studioOrbDetails').getByRole('button',{name:'Orbu uygula'}).click();
   assert.equal(await popup.evaluate(e=>e.open),false);
   if(before.scrollHeight>before.height){assert.ok(await result.evaluate(e=>{e.scrollTop=e.scrollHeight;return e.scrollTop>0}));}
   await page.locator('#studioYChart').click();
  }
  console.log('PASS common modal controls and independent mobile result scrolling');

  // Test the requested scrolling and standard mobile sizes without live network.
  await page.locator('#indicatorOptions').click();await page.locator('#settingsCats').getByRole('button',{name:'Kraliyet yıldızları',exact:true}).click();
  assert.equal(await page.locator('#settingsRows input[type=checkbox]').count(),4);assert.equal(await page.locator('#analysisPanel').isVisible(),false);assert.equal(await page.locator('#catalog').isVisible(),false);
  await page.locator('#indicatorOptions').click();
  for(const dims of [{width:360,height:800},{width:430,height:932},{width:844,height:390}]){await page.setViewportSize(dims);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.ok(await page.locator('#more').isVisible());const r=await page.locator('#more').boundingBox();assert.ok(r.x>=-1&&r.x+r.width<=dims.width+1&&r.y+r.height<=dims.height+2);await page.locator('#chartFullscreen').click();await page.locator('#workspace.anp-fullscreen').waitFor();assert.equal(await page.locator('#offlineStatus').isVisible(),false,'fullscreen hides offline status');assert.equal(await page.locator('#pwaReleaseControls').isVisible(),false,'fullscreen hides version and update controls');assert.equal(await page.locator('#zoomIn').isVisible(),true);await page.locator('#chartFullscreen').click();await page.locator('#workspace:not(.anp-fullscreen)').waitFor();assert.equal(await page.locator('#pwaReleaseControls').isVisible(),false,'release information is only in Settings')}
  console.log('PASS 360/430px portrait and landscape navigation, isolated settings and fullscreen return while offline');
  for(const dims of [{width:320,height:568},{width:360,height:640},{width:390,height:844},{width:430,height:932},{width:844,height:390}]){
   await page.setViewportSize(dims);
   await page.locator('#analysisTabs').getByRole('button',{name:'Tablolar',exact:true}).click();
   await page.locator('[data-technical="coordinates"]').click();
   const last=page.locator('.numericPositions tbody tr').last().locator('th');
   // Native mutation refresh must preserve row identity and the expanded card.
   const stable=await page.evaluate(()=>{
    const root=document.getElementById('analysisRows'),row=root.querySelector('.numericPositions tbody tr:last-child'),open=root.querySelector('[data-technical="coordinates"]'),closed=root.querySelector('[data-technical="speeds"]');
    renderAnalysis();syncNative();
    return row.isConnected&&root.querySelector('.numericPositions tbody tr:last-child')===row&&open.isConnected&&open.getAttribute('aria-expanded')==='true'&&closed.getAttribute('aria-expanded')==='false';
   });
   assert.ok(stable,'Numerical rows or menu folds replaced during native refresh');
   await last.scrollIntoViewIfNeeded();
   const geometry=await last.evaluate(e=>{const r=e.getBoundingClientRect(),n=document.querySelector('.mobile-nav').getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,navTop:n.top,navBottom:n.bottom,width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth}});
   assert.ok(geometry.scrollWidth<=geometry.width+1,JSON.stringify({dims,geometry}));
   assert.ok(geometry.top>=-1&&geometry.bottom<=geometry.height+1,JSON.stringify({dims,geometry}));
   assert.ok(geometry.navBottom<=geometry.height+2,JSON.stringify({dims,geometry}));
   assert.ok(geometry.bottom<=geometry.navTop+1, 'Last numerical row overlaps navigation: '+JSON.stringify({dims,geometry}));
   await page.locator('#analysisTabs').getByRole('button',{name:'Konumlar',exact:true}).click();
  }
  console.log('PASS last numerical row accessible above navigation at five viewport sizes');
  await page.setViewportSize({width:360,height:640});
  await page.locator('#analysisTabs').getByRole('button',{name:'Tablolar',exact:true}).click();
  await page.locator('#analysisPanel').getByRole('button',{name:'Açı matrisi',exact:true}).click();
  const matrix=page.locator('#studioYBody .aspectMatrixScroll').first();
  await matrix.waitFor({state:'visible'});
  const audit=await matrix.evaluate(e=>{
   const row=e.querySelector('tr'),first=row.firstElementChild,last=row.lastElementChild;
   e.scrollLeft=0;const x=first.getBoundingClientRect().left;
   e.scrollLeft=e.scrollWidth;const b=e.getBoundingClientRect(),r=last.getBoundingClientRect();
   return {overflow:e.scrollWidth>e.clientWidth,scrolled:e.scrollLeft>0,lastVisible:r.right<=b.right+2,sticky:Math.abs(first.getBoundingClientRect().left-x)<2,header:getComputedStyle(first).position,documentFits:document.documentElement.scrollWidth<=innerWidth+1};
  });
  assert.ok(audit.overflow&&audit.scrolled&&audit.lastVisible&&audit.sticky&&audit.header==='sticky'&&audit.documentFits,JSON.stringify(audit));
  await page.locator('#studioYChart').click();
  console.log('PASS aspect matrix contained scrolling, final column access and pinned first heading');


  await page.setViewportSize({width:430,height:932});
  // Stage 7 migration readiness: a new release waits while existing sessions
  // use the previous cache, then activates after every window is closed.
  if(!webKit){
   // Stage 7.6: reject an incomplete release, preserve archive, then recover.
   const archiveBefore=await page.evaluate(()=>JSON.parse(localStorage.anCases));
   version='33333333333333333333';brokenRelease=true;
   await page.evaluate(async()=>{
    const reg=await navigator.serviceWorker.getRegistration();
    window.__failedUpdate=new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(Error('No failed worker installation observed')),60000);
     reg.addEventListener('updatefound',()=>{
      const worker=reg.installing;
      const check=()=>{if(worker.state==='redundant'||worker.state==='installed'){clearTimeout(timer);resolve(worker.state)}};
      worker.addEventListener('statechange',check);check();
     },{once:true});
    });
   });
   serverOffline=false;await context.setOffline(false);
   await page.evaluate(async()=>{try{await (await navigator.serviceWorker.getRegistration()).update()}catch{}});
   const failed=await page.evaluate(()=>window.__failedUpdate);
   assert.equal(failed,'redundant','incomplete release must not install');
   assert.equal(await page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting),false);
   assert.equal(await page.locator('meta[name=test-update]').count(),0);
   await page.close();serverOffline=true;await context.setOffline(true);
   page=await context.newPage();attach(page);await page.goto(url,{waitUntil:'domcontentloaded'});await ready(page);
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.anCases)),archiveBefore);
   assert.equal(await page.locator('meta[name=test-update]').count(),0);
   assert.ok(await native().locator('#wheel svg').count());
   console.log('PASS incomplete release rejected; previous release and entire archive survive offline restart');
   brokenRelease=false;
   version='22222222222222222222';serverOffline=false;await context.setOffline(false);
   await page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()});
   await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,null,{timeout:90000});
   assert.equal(await page.locator('meta[name=test-update]').count(),0);
   const keys=await page.evaluate(()=>caches.keys());assert.ok(keys.some(k=>k.endsWith(release))&&keys.some(k=>k.endsWith('22222222222222222222')));
   await page.close();await new Promise(r=>setTimeout(r,1500));serverOffline=true;await context.setOffline(true);
   page=await context.newPage();attach(page);await page.goto(url,{waitUntil:'domcontentloaded'});await ready(page);assert.equal(await page.locator('meta[name=test-update]').count(),1);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.anCases).filter(r=>!r.studio).length),2);
   assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.anCases)),archiveBefore);
   console.log('PASS atomic PWA update after closing sessions; records preserved and new release opens offline');
  }
  assert.deepEqual(errors,[],'uncaught JS errors');
  await page.screenshot({path:webKit?'design-preview-webkit.png':'design-preview-offline.png',fullPage:true});
  await context.close();
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
