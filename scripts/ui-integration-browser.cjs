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
  // Native record creation and switching through the consolidated library.
  async function save(name){await page.locator('#save').click();await page.locator('#dl06cEdit_name').fill(name);await page.locator('#dl06cEditOpen').click();await page.waitForFunction(()=>!document.querySelector('#modal').open);}
  await save('VegaProfileTest');
  await page.evaluate(()=>{const form=document.querySelector('#f'),date=form.elements.namedItem('date');date.value='03.02.2001';date.dispatchEvent(new Event('input',{bubbles:true}));form.requestSubmit();});
  await page.waitForFunction(()=>document.querySelector('#chartOwner').textContent.includes('03.02.2001'));
  await save('SiriusProfileTest');
  async function pick(slot,name){
   await page.locator('#dl06cPerson'+slot).click();
   await page.locator('#dl06cPeopleQuery').fill(name);
   const card=page.locator('#dl06cPeopleRows .dl06c-person-card').filter({hasText:name});
   await card.getByRole('button',{name:'Haritayı Aç',exact:true}).click();
   await page.waitForFunction(n=>document.querySelector('#chartOwner').textContent.includes(n),name);
  }
  await pick('A','VegaProfileTest');
  await pick('B','SiriusProfileTest');
  assert.equal(await page.locator('#dl06cPersonB').getAttribute('aria-pressed'),'true');
  await page.locator('#dl06cPersonA').click();await page.waitForFunction(()=>document.querySelector('#chartOwner').textContent.includes('VegaProfileTest'));
  assert.equal(await page.locator('#dl06cPersonA').getAttribute('aria-pressed'),'true');
  // Groups, record metadata, editing and search use the same native archive.
  await page.locator('#dl06cPersonInfo').click();
  await page.locator('#dl06cPeopleGroups').click();
  await page.locator('#dl06cGroupName').fill('Test Aile');await page.locator('#dl06cGroupAdd').click();
  assert((await page.locator('#dl06cGroupRows').innerText()).includes('Test Aile'));
  await page.locator('#dl06cPeopleList').click();await page.locator('#dl06cPeopleQuery').fill('VegaProfileTest');
  await page.locator('#dl06cPeopleRows .dl06c-person-card').filter({hasText:'VegaProfileTest'}).getByRole('button',{name:'Düzenle',exact:true}).click();
  await page.locator('#dl06cEdit_group').selectOption('Test Aile');await page.locator('#dl06cEdit_notes').fill('Arşiv test notu');
  await page.locator('#dl06cEditSave').click();
  await page.locator('#dl06cPeopleFilter').selectOption('Test Aile');
  assert.equal(await page.locator('#dl06cPeopleRows .dl06c-person-card').count(),1);
  assert((await page.locator('#dl06cPeopleRows').innerText()).includes('Not var'));
  const stored=await page.evaluate(()=>JSON.parse(localStorage.anCases).find(r=>r.name==='VegaProfileTest'));
  assert.equal(stored.dl06cMeta.notes,'Arşiv test notu');assert.equal(stored.dl06cMeta.group,'Test Aile');
  // Download a real compatible JSON backup and re-import without duplicates.
  await page.locator('#dl06cTransfer').click();
  const downloadWait=page.waitForEvent('download');await page.locator('#dl06cExportPeople').click();const backupDownload=await downloadWait;
  const backupPath=await backupDownload.path();const backup=JSON.parse(fs.readFileSync(backupPath,'utf8'));
  assert.equal(backup.format,'AstroNova1');assert.equal(backup.profiles.length,2);assert(backup.groups.includes('Test Aile'));
  page.once('dialog',d=>d.accept());await page.locator('#dl06cImportFile').setInputFiles({name:'same.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
  await page.waitForFunction(()=>document.querySelector('#dl06cImportStatus')?.textContent.includes('2 tekrar atlandı'));
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.anCases).length),2);
  const original=backup.profiles.find(r=>r.name==='VegaProfileTest');
  const legacy={format:'AstroNova1',profiles:[{name:'LegacyProfileTest',p:{...original.p,date:'04.03.2002'},refs:original.refs}]};
  page.once('dialog',d=>d.accept());await page.locator('#dl06cImportFile').setInputFiles({name:'legacy.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(legacy))});
  await page.waitForFunction(()=>document.querySelector('#dl06cImportStatus')?.textContent.includes('1 kişi aktarıldı'));
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.anCases).length),3);
  await page.locator('#close').click();
  // Apply only actual native form choices; validate chart recalculation and persistence.
  await page.locator('#phoneDock [data-mobile=tools]').click();
  await page.locator('#dl06cChips [data-dlcategory="Ayarlar"]').click();
  await page.locator('#dl06cModuleGroups [data-dlroute="native:p4-settings-engine"]').click();
  assert.equal(await page.locator('#dl06cSetting_engine option').count(),2);
  await page.locator('#dl06cSetting_engine').selectOption('Moshier');await page.locator('#dl06cSettingsApply').click();
  assert((await page.locator('#dl06cSettingsStatus').innerText()).includes('kaydedildi'));
  assert.equal(await page.locator('#f select[name=engine]').inputValue(),'Moshier');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('anpCalcPrefsV1')).engine),'Moshier');
  await page.locator('#dl06cSettingsBack').click();
  await page.locator('#dl06cModuleGroups [data-dlroute="native:p4-settings-houses"]').click();
  await page.locator('#dl06cSetting_h').selectOption('Koch');await page.locator('#dl06cSettingsApply').click();
  assert.equal(await page.locator('#f select[name=h]').inputValue(),'Koch');
  await page.locator('#dl06cSettingsBack').click();
  await page.locator('#dl06cModuleGroups [data-dlroute="native:p4-orbs"]').click();
  await page.locator('#dl06cAnalysisOrb').fill('1.5');await page.locator('#dl06cChartOrb').fill('5');await page.locator('#dl06cOrbsApply').click();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('anpOrbPrefsV1')).chart),5);
  await page.locator('#close').click();
  // A/B saved record identifiers and actual native settings survive a reload.
  await page.reload({waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>document.querySelector('#chartOwner')?.textContent.includes('VegaProfileTest')&&document.querySelector('#f select[name=engine]')?.value==='Moshier',null,{timeout:120000});
  assert.equal(await page.locator('#f select[name=h]').inputValue(),'Koch');
  await page.locator('#dl06cPersonB').click();await page.waitForFunction(()=>document.querySelector('#chartOwner').textContent.includes('SiriusProfileTest'));
  assert.equal(await page.locator('#f select[name=engine]').inputValue(),'Moshier');
  await page.locator('#phoneDock [data-mobile=compare]').click();assert(await page.locator('#dl06cModuleGroups').innerText().then(s=>s.includes('Çift Harita')));await page.locator('#close').click();
  await page.waitForFunction(async()=>!!navigator.serviceWorker.controller && !!(await caches.match('./index.html')),null,{timeout:120000});
  await page.context().setOffline(true);
  await page.reload({waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForFunction(()=>document.querySelector('#wheel svg')&&document.querySelector('#chartOwner')?.textContent.includes('SiriusProfileTest'),null,{timeout:120000});
  assert.equal(await page.locator('#f select[name=engine]').inputValue(),'Moshier');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.anCases).length),3);
  await page.locator('#dl06cPersonA').click();
  await page.waitForFunction(()=>document.querySelector('#chartOwner')?.textContent.includes('VegaProfileTest'));
  await page.context().setOffline(false);
  console.log('PASS offline PWA reload, archive persistence and chart switching.');
  assert.deepEqual(errors,[],'uncaught browser errors');
  console.log('PASS mobile Chrome: original wheel, indicators, fullscreen, native A/B, person groups, notes, JSON export/import/deduplication, native settings and reload persistence.');
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
