const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const root=path.resolve('design-preview'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webmanifest':'application/manifest+json','.png':'image/png','.txt':'text/plain'};
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  page.setDefaultTimeout(90000);const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.on('console',m=>{if(m.type()==='error')console.error('native:',m.text().slice(0,300))});
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html',{waitUntil:'domcontentloaded'});
  await page.locator('html[data-engine=ready]').waitFor({timeout:90000});
  // Seed two neutral test profiles through the already-qualified original form bridge.
  await page.evaluate(()=>{const api=document.querySelector('#nativeRuntime').contentWindow.AstroNative;for(const [name,date] of [['Audit B','03.02.2000'],['Audit A','01.01.2000']])api.commitPerson({name,date,time:'12:00:00',place:'Greenwich, UK',lat:'51.483333',lon:'0',zone:'Europe/London',offset:'+00:00',timeAccuracy:'exact',notes:'',group:''},true)});
  const enter=async(group,title)=>{await page.locator('#more').click();await page.locator('#categoryJump').getByRole('button',{name:group,exact:true}).click();await page.locator('[data-module="'+title+'"]').click()};
  for(const [name,slot] of [['Audit A','A'],['Audit B','B']]){await enter('Kişiler','Kişi Kütüphanesi');await page.locator('.personCard').filter({hasText:name}).getByRole('button',{name:slot+' · Haritayı Aç',exact:true}).click()}
  await page.locator('#personA').click();
  const data=await page.evaluate(()=>({groups:groups.map(([name,_,items])=>[name,items.map(x=>x[1])]),routes}));
  assert.deepEqual(data.groups.find(g=>g[0]==='Haritalar')[1].slice(0,3),['Natal Harita','Transit','Transit animasyonu']);
  const seen=new Set(),opened=[],partial=[];const screen=()=>page.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.screen());
  const studio=page.locator('#moduleStudio');const detail=page.locator('#detail');const person=page.locator('#personEditor');
  let provenanceChecks=0;
  const checkProvenance=async()=>{const result=await page.evaluate(()=>{const root=document.querySelector('#studioYBody #native-ui-out')||document.querySelector('#studioYBody [data-med-panel]');if(!root)return null;const native=document.querySelector('#nativeRuntime').contentDocument.getElementById('out');const badges=n=>[...n.querySelectorAll('.warn,.chip')].filter(x=>/^(Kısmi kapsam|Bağımsız doğrulama bekliyor)$/.test(x.textContent.trim())).length;const extra=n=>[...n.querySelectorAll('.note,details.rcNotes')].filter(x=>/^Kaynak profili belirlenmedi\./i.test(x.textContent.trim())||/Geliştirme geçmişi/i.test(x.querySelector(':scope > summary')?.textContent||'')).length;return {original:badges(native)+native.querySelectorAll('#sourceProfile').length+extra(native),visible:badges(root)+root.querySelectorAll('#native-ui-sourceProfile,.moduleProvenance').length+extra(root)}});if(result){assert.equal(result.visible,0,'duplicate development/source status must not remain in module');if(result.original)provenanceChecks++}};
  const visualAudit=[];
  const inspectLayout=async(title)=>{const result=await page.evaluate(()=>{
   const root=[...document.querySelectorAll('dialog[open]')].at(-1)||document.querySelector('#workspace');
   if(!root)return null;
   const visible=n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden';
   const bounds=root.getBoundingClientRect();
   const controls=[...root.querySelectorAll('select,input,button')].filter(visible);
   return {viewport:innerWidth,dialogWidth:Math.round(bounds.width),documentOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),smallControls:controls.filter(n=>n.getBoundingClientRect().height<32&&!['checkbox','radio','range','color'].includes(n.type)).map(n=>({id:n.id,label:(n.textContent||n.getAttribute('aria-label')||'').trim().slice(0,80),height:Math.round(n.getBoundingClientRect().height)})),overflowControls:controls.filter(n=>!n.closest('.native-table-scroll')&&n.getBoundingClientRect().right>innerWidth+2).map(n=>({id:n.id,label:(n.textContent||'').trim().slice(0,80)}))};
  });if(result)visualAudit.push({title,...result})};
  const closeModal=async()=>{if(await detail.isVisible())await page.locator('#closeDetail').click();if(await person.isVisible())await page.locator('#exitPeople').click();if(await studio.isVisible())await page.locator('#studioYChart').click()};
  for(const [group,tiles] of data.groups)for(const title of tiles){
   console.log('CHECK',group,'/',title);
   await enter(group,title);
   if(title==='Kişi Kütüphanesi')assert.ok(await person.isVisible());
   else if(title==='Kişi İçe/Dışa Aktar'||group==='Ayarlar'){assert.ok(await detail.isVisible());assert.notEqual(await page.locator('#detailTitle').innerText(),'İşlem gerçekleştirilemedi');if(title==='Uygulama Görünümü'){assert.equal(await page.locator('#theme-light').count(),1);assert.equal(await page.locator('#theme-dark').count(),1)}else assert.ok((await page.locator('#detailContent').innerText()).length>10)}
   else if(['Natal Harita','Çift Harita','Üçlü Harita','Transit'].includes(title)){assert.equal((await screen()).mode,{'Natal Harita':0,'Çift Harita':2,'Üçlü Harita':4,'Transit':1}[title]);assert.equal(await page.locator('#workspace .chart svg').count(),1)}
   else{
    assert.ok(await studio.isVisible(),title+' studio');assert.equal(await page.locator('#studioYTitle').innerText(),title);
    if(['Kesin Temaslar','Durağanlıklar','Analiz Arşivi'].includes(title)){assert.ok((await page.locator('#studioYBody').innerText()).length>5)}
    else{
     const expected=data.routes[title][0];
     if(['Sinastri','Kompozit','Davison'].includes(title))await page.locator('#relationshipRun').click();
     assert.equal((await screen()).page,expected);
     const body=await page.locator('#studioYBody').innerText();assert.ok(body.length>30,title+' empty');assert.ok(!body.includes('Bu menünün özel bağlantısı henüz tamamlanmadı'),title);if(body.includes('Hesaplanamadı ·'))partial.push(title+' · '+body.split('\n').find(x=>x.includes('Hesaplanamadı ·')));
     await checkProvenance();seen.add(expected);
     for(const extra of data.routes[title].slice(1)){const names=await page.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.titles());await page.locator('#studioYTools .tabs').getByRole('button',{name:names[extra-1],exact:true}).click();assert.equal((await screen()).page,extra);assert.ok((await page.locator('#studioYBody').innerText()).length>30);await checkProvenance();seen.add(extra)}
    }
   }
   await inspectLayout(title);await closeModal();opened.push(title);
  }
  assert.equal(opened.length,new Set(opened).size);
  assert.equal(opened.length,103);
  assert.ok(provenanceChecks>=30,'centralization checked across modules: '+provenanceChecks);
  console.log('PASS source and validation metadata removed from working views: '+provenanceChecks+' module routes');
  // Remaining native pages are deliberate home/secondary destinations.
  const coverage=[...new Set([...seen,1,2,3,4,5,10,12,19,20,45,59,60,68])].sort((a,b)=>a-b);
  assert.deepEqual(coverage,Array.from({length:75},(_,i)=>i+1));
  // Stage 7.4: execute every native destination, including the 13 previously
  // counted by declared entry path rather than by the catalog traversal.
  const executed=[];
  for(const id of coverage){
   const result=await page.evaluate(id=>{
    const w=document.querySelector('#nativeRuntime').contentWindow,api=w.AstroNative;
    api.openPage(id);
    const out=w.document.getElementById('out');
    return {page:api.screen().page,title:api.titles()[id-1],length:out.textContent.trim().length,tables:out.querySelectorAll('table').length,charts:out.querySelectorAll('svg').length};
   },id);
   assert.equal(result.page,id,'native destination '+id);
   assert.ok(result.length>0||result.charts>0,'empty native destination '+id);
   executed.push(result);
   await page.evaluate(()=>document.querySelector('#nativeRuntime').contentWindow.AstroNative.home());
  }
  assert.equal(executed.length,75);
  console.log('PASS all 75 native destinations executed independently of catalog mapping');
  assert.deepEqual(errors,[],'uncaught JS errors');
  console.log('PASS catalog navigation: '+opened.length+' approved tiles, all 75 native pages have an entry path');
  if(partial.length)console.log('Native calculations requiring input/conditions during navigation: '+JSON.stringify(partial));
  fs.writeFileSync('design-preview-menu-audit.json',JSON.stringify({tiles:opened,nativePages:coverage,conditionalNativeResults:partial,executedNativePages:executed,visualAudit},null,2));
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exit(1)});
