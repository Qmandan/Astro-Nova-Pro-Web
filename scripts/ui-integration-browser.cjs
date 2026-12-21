// Browser-level mobile smoke test, separate from the offline Node regression suite.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../www');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 try{const url=new URL(req.url,'http://localhost');const filename=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(!filename.startsWith(root+path.sep)||!fs.statSync(filename).isFile()){res.writeHead(404);return res.end();}
 res.setHeader('Content-Type',mime[path.extname(filename)]||'application/octet-stream');fs.createReadStream(filename).pipe(res);
 }catch{res.writeHead(404);res.end();}
});
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  browser=await chromium.launch({headless:true,channel:process.env.ANP_BROWSER_CHANNEL||'chrome'});
  const page=await browser.newPage({viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('BROWSER ERROR:',e.message)});
  page.setDefaultTimeout(20000);
  await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>document.querySelector('#wheel svg')&&document.querySelector('#dl06cPersonInfo')?.title==='Kişi bilgileri ve profil seçimi',null,{timeout:120000});
  const owner=await page.locator('#chartOwner').innerText();assert(!owner.includes('Henüz harita hesaplanmadı'));
  const viewbox=await page.locator('#wheel svg').first().getAttribute('viewBox');
  await page.locator('#layersBtn').click();
  await page.locator('#dl06cLayerTabs button').filter({hasText:'Kraliyet yıldızları'}).click();
  assert.equal(await page.locator('#dl06cLayerRows input[type=checkbox]').count(),4);
  const rows=await page.locator('#dl06cLayerRows').innerText();
  for(const name of ['Fomalhaut','Regulus','Aldebaran','Antares'])assert(rows.includes(name),name);
  assert(!rows.includes('Algol'));
  const pos=await page.evaluate(()=>window.scrollY);
  const rect=await page.locator('#dl06cPreferences').boundingBox();await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height-25);await page.mouse.wheel(0,1800);await page.waitForTimeout(300);
  assert.equal(await page.evaluate(()=>window.scrollY),pos,'background scroll must not move');
  await page.locator('#dl06cLayerRows label').filter({hasText:'Fomalhaut'}).click();
  assert(await page.evaluate(()=>JSON.parse(localStorage.anLayers).includes('star:Fomalhaut')));
  await page.locator('#dl06cLayerSearch').fill('regulus');assert.equal(await page.locator('#dl06cLayerRows input').count(),1);
  await page.locator('#dl06cPrefClose').click();
  await page.locator('#layersBtn').click();assert.equal(await page.locator('#dl06cLayerRows input').count(),4);assert(await page.locator('#dl06cLayerRows label').filter({hasText:'Fomalhaut'}).locator('input').isChecked());
  await page.locator('#dl06cPrefClose').click();
  await page.locator('#viewOpen').click();
  await page.locator('#dl06cViewTabs button').filter({hasText:'Açı çizgileri'}).click();
  assert.equal(await page.locator('#vpFields details:visible').count(),1);
  const before=await page.locator('#showAspects').isChecked();
  await page.locator('#showAspects').click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.anChartView).aspect),!before);
  assert.equal(await page.locator('#viewSavePersonal').isVisible(),false);assert.equal(await page.locator('#viewLoadPersonal').isVisible(),false);
  await page.locator('#dl06cViewTabs button').filter({hasText:'Görünüm'}).click();
  await page.locator('#dl06cViewFull').click();
  assert(await page.locator('#chart').evaluate(x=>x.classList.contains('max')));
  assert(await page.locator('#dl06cExitFull').isVisible());
  await page.locator('#dl06cExitFull').click();
  assert.equal(await page.locator('#chart').evaluate(x=>x.classList.contains('max')),false);
  assert(await page.locator('#phoneDock').isVisible());
  // Preserve the actual rendered wheel and verify that the native fullscreen
  // toggle also returns from the view button, rather than opening preferences.
  await page.locator('#viewOpen').click();await page.locator('#dl06cViewFull').click();await page.locator('#viewOpen').click();
  assert.equal(await page.locator('#chart').evaluate(x=>x.classList.contains('max')),false);
  assert.equal(await page.locator('#dl06cPreferences').evaluate(el=>el.open),false);
  assert(await page.locator('#wheel svg').count());
  if(viewbox)assert(await page.locator('#wheel svg').first().getAttribute('viewBox'));
  // Native record creation and switching through the new A/B UI.
  async function save(name){await page.locator('#save').click();await page.locator('#modal input').fill(name);await page.locator('#ok').click();await page.waitForFunction(()=>!document.querySelector('#modal').open);}
  await save('VegaProfileTest');
  await page.evaluate(()=>{const form=document.querySelector('#f'),date=form.elements.namedItem('date');date.value='03.02.2001';date.dispatchEvent(new Event('input',{bubbles:true}));form.requestSubmit();});
  await page.waitForFunction(()=>document.querySelector('#chartOwner').textContent.includes('03.02.2001'));
  await save('SiriusProfileTest');
  await page.locator('#dl06cPersonA').click();await page.locator('#dl06cPersonSearch').fill('VegaProfileTest');await page.locator('#dl06cPersonSelect').selectOption({label:await page.locator('#dl06cPersonSelect option').filter({hasText:'VegaProfileTest'}).innerText()});console.log('A picker value:',await page.locator('#dl06cPersonSelect').inputValue(),await page.locator('#dl06cPersonSelect option').allTextContents());
  await page.locator('#dl06cPersonApply').click();
  console.log('A picker result:',await page.evaluate(()=>({owner:document.querySelector('#chartOwner').textContent,msg:document.querySelector('#msg').textContent,modal:document.querySelector('#modal').open,date:document.querySelector('#f').elements.namedItem('date').value,person:document.querySelector('#dl06cPersonInfo').textContent})));
  assert((await page.locator('#chartOwner').innerText()).includes('VegaProfileTest'),'A must load the first real saved record');
  await page.locator('#dl06cPersonB').click();await page.locator('#dl06cPersonSearch').fill('SiriusProfileTest');await page.locator('#dl06cPersonSelect').selectOption({label:await page.locator('#dl06cPersonSelect option').filter({hasText:'SiriusProfileTest'}).innerText()});await page.locator('#dl06cPersonApply').click();
  await page.waitForFunction(()=>document.querySelector('#chartOwner').textContent.includes('SiriusProfileTest'));
  assert.equal(await page.locator('#dl06cPersonB').getAttribute('aria-pressed'),'true');
  await page.locator('#dl06cPersonA').click();await page.waitForFunction(()=>document.querySelector('#chartOwner').textContent.includes('VegaProfileTest'));
  assert.equal(await page.locator('#dl06cPersonA').getAttribute('aria-pressed'),'true');
  await page.locator('#phoneDock [data-mobile=compare]').click();assert(await page.locator('#dl06cModuleGroups').innerText().then(s=>s.includes('Çift Harita')));await page.locator('#close').click();
  assert.deepEqual(errors,[],'uncaught browser errors');
  console.log('PASS mobile Chrome: real wheel and layer catalog, four royal stars, isolated scroll, persistent native view options, fullscreen return, saved profile A/B and charts route.');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
