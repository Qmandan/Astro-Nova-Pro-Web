// Appended AFTER the original R48 module. No native calculation/rendering function is rewritten.
(() => {
  const requireReady = () => { if (!sw || !charts || !p) throw Error("Efemeris henüz hazırlanmadı."); };
  const clone = value => structuredClone(value);
  let previousStation=null, previousDetail=null;
  let animationFormatter=null, animationZone=null;
  const choose = (m) => { requireReady(); openStudio(false); mode=m; zoom=1; render(); };
  const openPage = i => { requireReady(); if ($("studio").hidden) { page=i; openStudio(true); } else go(i); };
  // Redraw only the chart SVG in open ring studies; retain ring order and animation state.
  function refreshStudyView(){
    if($("studio").hidden)return;
    for(const root of $("out").querySelectorAll(".stack[data-views][data-order]")){
      const views=JSON.parse(decodeURIComponent(root.dataset.views));
      const layers=root.dataset.order.split(",").map(k=>views[Number(k)]);
      const host=root.querySelector(".stackImg");
      if(host&&layers.every(Boolean)){host.innerHTML=svgLayers(layers,range(11),{aspect:true,orb,labels:true});r40MountStack(root);}
    }
  }
  function resetChartAppearance(){
    drawOptions={...drawOptions,aspect:true,labels:true,cusps:true};
    for(const el of viewInputs)if(!el.dataset.vp.startsWith("hide"))delete drawOptions[el.dataset.vp];
    Object.assign(drawOptions,{aspect:true,labels:true,cusps:true});
    delete drawOptions.rounded;delete drawOptions.lastDeg;delete drawOptions.lastMin;
    layerKeys=layerKeys.filter(k=>!["hideHouses","hideAxes"].includes(k));
    applyView();refreshStudyView();
  }
  const dialFields={degree:"Cisim derecesi",minute:"Cisim dakikası",sym:"Simgeler",ruler:"Ölçek sayıları",ticks:"Ölçek çizgileri",link:"Kılavuz çizgileri",focus:"Odak ekseni",hits:"Orta nokta işaretleri",center:"Merkez bilgisi"};
  function setDialAppearance(key,value){
    if(page!==17||$("studio").hidden)throw Error("Kadran açık değil.");
    if(key==="reset"){drawOptions.dial={};const prefs=savedPrefs();if(prefs[17]){prefs[17].dialView={};localStorage.setItem(preferenceKey,JSON.stringify(prefs));}}
    else if(key==="clockwise"||Object.hasOwn(dialFields,key))drawOptions.dial={...drawOptions.dial,[key]:!!value};
    else throw Error("Kadran seçeneği bulunamadı.");
    localStorage.setItem("anChartView",JSON.stringify(drawOptions));study();
  }
  const setView = (key, checked) => {
    const el = viewInputs.find(x=>x.dataset.vp===key);
    if (!el) throw Error("Görünüm seçeneği bulunamadı.");
    el.checked=checked; el.dispatchEvent(new Event("change",{bubbles:true}));refreshStudyView();
  };
  // Design-only metadata extends the original native record; the ephemeris is untouched.
  let activePersonId=null;
  const id=()=>crypto.randomUUID?.()||('p-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
  const calcKeys=["engine","z","h","node"];
  const readJSON=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}};
  function ensurePeopleIds(){const used=new Set();for(const r of cases){if(r.studio)continue;if(typeof r.personId!=="string"||!r.personId||used.has(r.personId))r.personId=id();used.add(r.personId);}}
  const recordById=key=>{ensurePeopleIds();return cases.find(r=>!r.studio&&r.personId===key)};
  const identity=r=>partnerID(r);
  const currentPersonId=()=>{const r=activePersonId&&recordById(activePersonId);return r&&identity(r)===identity({name:caseName,p})?activePersonId:null};
  const currentSnap=()=>({...clone(snap()),personId:currentPersonId()});
  function groupsList(){const raw=readJSON("anDesignGroups",[]),out=[];for(const name of [...(Array.isArray(raw)?raw:[]),...cases.filter(c=>!c.studio).map(c=>c.personGroup)]){
    if(typeof name!=="string"||!name.trim()||name.length>60)continue;if(!out.some(x=>personSearchKey(x)===personSearchKey(name)))out.push(name.trim());
  }return out.sort((a,b)=>a.localeCompare(b,"tr"))}
  function groupName(name){name=String(name??"").trim();if(!name||name.length>60)throw Error("1–60 karakterlik grup adı girin.");return name}
  function refreshPeopleProfiles(){const old=ringProfiles.slice(),previous=clone(orders);ringProfiles.length=0;updateProfiles();for(const m of [2,4]){
    const next=previous[m].map(k=>k<5?k:ringProfiles.findIndex(q=>Object.keys(q).every(x=>q[x]===old[k-5]?.[x]))+5);
    if(next.every((k,i)=>k>=0&&(previous[m][i]<5||k>=5))&&new Set(next).size===next.length)orders[m]=next;
    else orders[m]=m===2?[0,1]:[0,2,1];
  }if(stacked())render()}
  function transaction(next,groups,extra={}){
    const changes={anCases:JSON.stringify(next),anDesignGroups:JSON.stringify(groups),...extra};
    const old=Object.fromEntries(Object.keys(changes).map(k=>[k,localStorage.getItem(k)]));
    try{for(const [k,v] of Object.entries(changes)){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}}
    catch(e){
      // Restore in reverse write order; skip unchanged keys to minimize storage pressure.
      let rollbackFailed=false;
      for(const [k,v] of Object.entries(old).reverse())try{if(localStorage.getItem(k)===v)continue;if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(_){rollbackFailed=true}
      throw Error(rollbackFailed?"Tarayıcı kaydı başarısız; kayıtların geri alınması doğrulanamadı. Yedeğinizi koruyun ve uygulamayı yeniden açın.":"Tarayıcı kaydı başarısız; değişiklikler geri alındı.");
    }
    cases=next;refreshPeopleProfiles();
  }
  function editGroup(action,oldName,newName){requireReady();const groups=groupsList();const old=groups.find(x=>personSearchKey(x)===personSearchKey(oldName));
    if(action!=="create"&&!old)throw Error("Grup bulunamadı.");
    if(action!=="delete"){newName=groupName(newName);if(groups.some(x=>personSearchKey(x)===personSearchKey(newName)&&x!==old))throw Error("Bu grup zaten var.");}
    const next=groups.filter(x=>x!==old);if(action!=="delete")next.push(newName);
    const rows=cases.map(r=>!r.studio&&old&&personSearchKey(r.personGroup)===personSearchKey(old)?{...r,personGroup:action==="delete"?"":newName}:r);
    transaction(rows,next);return groupsList();
  }
  function validatePrefs(patch){if(!patch||typeof patch!=="object")throw Error("Ayarlar geçersiz.");for(const [k,v] of Object.entries(patch)){if(![...calcKeys,"birthTimeStatus"].includes(k)||typeof v!=="string"||![...fields[k].options].some(o=>o.value===v))throw Error("Geçersiz ayar: "+k);}return patch}
  function checkedOrb(x){if(typeof x!=="number"||!Number.isFinite(x)||x<0||x>15)throw Error("Orb 0–15° arasında olmalıdır.");return x}
  function applyOrbPrefs(chart,study,save=true){chart=checkedOrb(chart);study=checkedOrb(study);if(save)localStorage.setItem("anDesignOrbs",JSON.stringify({chart,study}));drawOptions.orb=chart;orb=study;applyView();if(! $("studio").hidden&&$("orbs")){$("orbs").value=orb;}}
  function verifyRefs(raw){return range(4).map(i=>{const r=raw?.[i]||{};if(!r||typeof r!=="object"||Array.isArray(r))throw Error("Referans tablosu geçersiz.");return Object.fromEntries(Object.entries(r).map(([k,v])=>{if(!/^(?:[0-9]|[12][0-9]|30)$/.test(k)||!Number.isFinite(v)||v<0||v>=360)throw Error("Referans derecesi geçersiz.");return [k,v]}))})}
  function textField(v,max,label,allowEmpty=false){if(typeof v!=="string"||v.length>max||(!allowEmpty&&!v.trim()))throw Error(label+" geçersiz.");return v}
  function verifyProfile(raw){
    if(!raw||typeof raw!=="object"||!raw.p||typeof raw.p!=="object")throw Error("Geçersiz kişi kaydı.");
    const q={};for(const k of Object.keys(p)){let v=k==="birthTimeStatus"?birthTimeStatus(raw.p[k]):raw.p[k];q[k]=textField(v,160,k,k==="place");}
    validatePrefs(Object.fromEntries(calcKeys.map(k=>[k,q[k]])));if(!r33Location(r33InputCoord(q.lat),r33InputCoord(q.lon)))throw Error("Koordinatlar geçersiz.");
    jd(q.date,q.time,q.zone);jd(q.transit,q.tt,q.tz);
    const zone=raw.atlasTimeZone??null;
    if(zone&&(typeof zone!=="string"||zone.length>100||!timezoneChoices(q.date,q.time,zone).includes(q.zone)||!timezoneChoices(q.transit,q.tt,zone).includes(q.tz)))throw Error("Yedekteki IANA ve UTC farkı uyuşmuyor.");
    const name=textField(raw.name,160,"Kişi adı"),personGroup=textField(raw.personGroup??"",60,"Grup",true).trim(),notes=textField(raw.notes??"",3000,"Not",true);
    return {...snap(),p:q,refs:verifyRefs(raw.refs),name,at:typeof raw.at==="string"&&raw.at.length<=80?raw.at:new Date().toLocaleString("tr-TR"),personId:id(),personGroup,notes,timeAccuracy:raw.timeAccuracy==="rectified"&&q.birthTimeStatus==="Biliniyor"?"rectified":undefined,atlasTimeZone:zone,threshold:[0.01,0.1,1,10,30,60].includes(raw.threshold)?raw.threshold:60,eventStep:[8,24,48,96].includes(raw.eventStep)?raw.eventStep:8,mode:0,group:0,tab:0,orders:{2:[0,1],4:[0,2,1]},ringLinks:{},filterMode:0,studio:null};
  }
  // Bound imported config to plain JSON; reject markup and prototype keys in native study settings.
  function dataTree(x,depth=0){if(depth>12)throw Error("Yedek veri derinliği geçersiz.");if(x===null||typeof x==="boolean")return x;if(typeof x==="number"&&Number.isFinite(x)&&Math.abs(x)<=1e12)return x;if(typeof x==="string"&&x.length<=10000&&!/[<>]/.test(x))return x;if(Array.isArray(x)&&x.length<=4000)return x.map(v=>dataTree(v,depth+1));
    if(x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).length<=5000){const entries=Object.entries(x);if(entries.some(([k])=>["__proto__","prototype","constructor"].includes(k)||k.length>200||/[<>]/.test(k)))throw Error("Geçersiz yedek anahtarı.");return Object.fromEntries(entries.map(([k,v])=>[k,dataTree(v,depth+1)]));}throw Error("Yedek içinde desteklenmeyen veri var.")
  }
  function validateStudy(raw){const base=verifyProfile(raw),s=raw.studio;if(!s||!Number.isInteger(s.page)||s.page<1||s.page>titles.length||!Array.isArray(s.weights)||s.weights.length!==5||s.weights.some(v=>!Number.isFinite(v)||v<0||v>1000)||typeof s.sz!=="boolean"||typeof s.formulas!=="string"||s.formulas.length>100000)throw Error("Analiz kaydı geçersiz.");
    const c=dataTree(s.cfg);if(!c||Array.isArray(c)||typeof c!=="object")throw Error("Analiz seçenekleri geçersiz.");
    delete base.personId;return {...base,personName:textField(raw.personName??raw.name,160,"Analiz kişisi"),studio:{page:s.page,orb:checkedOrb(s.orb),cfg:c,weights:s.weights.slice(),sz:s.sz,formulas:s.formulas}};
  }
  const portablePerson=r=>({name:r.name,p:clone(r.p),refs:clone(r.refs),threshold:r.threshold,eventStep:r.eventStep,atlasTimeZone:r.atlasTimeZone??null,at:r.at,personGroup:r.personGroup||"",notes:r.notes||"",timeAccuracy:r.timeAccuracy});
  const extraKeys=["anElementF","anMedMethodsS","anMedVisible","anFormula","anMinorPersonalV1","astro.rect.questions.v1","anDesignModulePrefs","anDesignScanPrefs"];
  function exportPeople(){return {format:"AstroNova1",profiles:cases.filter(r=>!r.studio).map(portablePerson),groups:groupsList()}}
  function settingsBackup(){return {calc:Object.fromEntries(calcKeys.map(k=>[k,p[k]])),orbs:{chart:drawOptions.orb,study:orb},view:clone(drawOptions),layers:layerKeys.slice(),extras:Object.fromEntries(extraKeys.map(k=>[k,readJSON(k,null)]))}}
  function validateSettings(raw){
    const calc=validatePrefs(raw?.calc);if(calcKeys.some(k=>typeof calc[k]!=="string"))throw Error("Hesaplama ayarları eksik.");
    const orbs={chart:checkedOrb(raw.orbs?.chart),study:checkedOrb(raw.orbs?.study)};
    const keys=[...viewInputs.map(x=>x.dataset.vp),"rounded","lastDeg","lastMin","extras","labels","cusps"];
    const view={cusps:true,aspect:true,labels:true,orb:orbs.chart};for(const k of keys)if(!k.startsWith("hide")&&typeof raw.view?.[k]==="boolean")view[k]=raw.view[k];
    if(raw.view?.dial){const d=dataTree(raw.view.dial);if(typeof d!=="object"||Array.isArray(d))throw Error("Kadran görünümü geçersiz.");view.dial=d;}
    if(Array.isArray(raw.view?.hiddenPoints))view.hiddenPoints=raw.view.hiddenPoints.map(x=>textField(x,200,"Gösterge"));
    if(!Array.isArray(raw.layers)||raw.layers.length>3000)throw Error("Gösterge listesi geçersiz.");
    const layers=raw.layers.map(x=>{x=textField(x,200,"Gösterge");if(/[<>]/.test(x))throw Error("Geçersiz gösterge.");return x});
    const extras={};for(const k of extraKeys){const v=raw.extras?.[k];if(v==null){extras[k]=null;continue;}
      if(k==="anElementF"){if(!Array.isArray(v)||v.length!==elementWeightsF.length||v.some(x=>!Number.isInteger(x)||x<0||x>1000))throw Error("Element puanları geçersiz.");extras[k]=v;}
      else if(k==="anMedVisible"){if(!Array.isArray(v)||v.length!==4||v.some(x=>typeof x!=="boolean"))throw Error("Medikal seçimler geçersiz.");extras[k]=v;}
      else if(k==="anFormula"){const N=names.slice(),X=L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus)).slice();appendLots(N,X,birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?null:lotSect(dates[0],E2,+p.lon,+p.lat),true);const src=formulaSources(N,X);evaluateList(v,...src);extras[k]=v;}
      else if(k==="anDesignModulePrefs"){extras[k]=validateModulePrefs(v);}
      else if(k==="anMinorPersonalV1"){extras[k]=minorBackupParse(JSON.stringify({format:"AstroNovaMinorPersonal",version:1,entries:v}));}
      else extras[k]=dataTree(v);
    }
    return {calc,orbs,view,layers,extras};
  }
  function importPlan(data,full){
    requireReady();if(!data||typeof data!=="object"||data.format!==(full?"AstroNovaDL06C1":"AstroNova1")||!Array.isArray(data.profiles)||data.profiles.length>1000)throw Error("Yedek biçimi geçersiz.");
    if(data.groups!==undefined&&(!Array.isArray(data.groups)||data.groups.length>1000))throw Error("Grup arşivi geçersiz.");
    if(full&&data.theme!==undefined&&!["light","dark"].includes(data.theme))throw Error("Görünüm teması geçersiz.");
    const people=data.profiles.map(verifyProfile),analyses=full?(Array.isArray(data.analyses)&&data.analyses.length<=1000?data.analyses.map(validateStudy):(()=>{throw Error("Analiz arşivi geçersiz.")})()):[];
    const groups=groupsList(),oldGroupCount=groups.length;for(const name of [...(Array.isArray(data.groups)?data.groups:[]),...people.map(r=>r.personGroup).filter(Boolean)]){
      const v=groupName(name);if(!groups.some(n=>personSearchKey(n)===personSearchKey(v)))groups.push(v);
    }
    const known=new Set(cases.filter(r=>!r.studio).map(identity)),studyKey=r=>JSON.stringify([r.name,r.p,r.studio]),knownStudies=new Set(cases.filter(r=>r.studio).map(studyKey));
    const additions=[],newAnalyses=[];for(const r of people){const k=identity(r);if(known.has(k))continue;known.add(k);additions.push(r);}
    for(const r of analyses){const k=studyKey(r);if(knownStudies.has(k))continue;knownStudies.add(k);newAnalyses.push(r);}
    return {people:additions,analyses:newAnalyses,skipped:people.length+analyses.length-additions.length-newAnalyses.length,groups,groupsAdded:groups.length-oldGroupCount,settings:full?validateSettings(data.settings):null,theme:full?data.theme:undefined};
  }
  function applyImport(data,full){
    const plan=importPlan(data,full),s=plan.settings,old=clone(snap()),oldId=activePersonId;
    if(s){for(const [k,v] of Object.entries(s.calc))fields[k].value=v;if(!run(false)){restore(old,true);activePersonId=oldId;throw Error("Hesaplama ayarları geri yüklenemedi.");}}
    const extra=s?{anDesignCalc:JSON.stringify(s.calc),anDesignOrbs:JSON.stringify(s.orbs),anChartView:JSON.stringify(s.view),anLayers:JSON.stringify(s.layers),anVisibilityR18:"1",...(plan.theme?{anDesignTheme:plan.theme}:{}),...Object.fromEntries(Object.entries(s.extras).map(([k,v])=>[k,v===null?null:JSON.stringify(v)]))}:{};
    try{transaction([...plan.people,...plan.analyses,...cases],plan.groups,extra);}
    catch(e){if(s){restore(old,true);activePersonId=oldId;}throw e}
    if(s){drawOptions=s.view;layerKeys=s.layers;custom=clone(s.extras.anFormula||[]);elementSessionH=null;applyOrbPrefs(s.orbs.chart,s.orbs.study,false);render();}
    return {people:plan.people.length,analyses:plan.analyses.length,skipped:plan.skipped,groupsAdded:plan.groupsAdded};
  }


  // Only reusable method/display options may be stored, never a person's data,
  // event history, chart dates, search text, relocation coordinates or playback position.
  const preferenceKey="anDesignModulePrefs";
  const reuseKeys=new Set("afBonus afMode angleRule angleX approach ascS asp aspectBand astStation axisRule bonus bspTolerance comHouse contactCosmoOrb contactFamily contactGraphDays contactGraphMoving contactGraphPlanet contactGraphSecond contactGraphTargets contactSolarMethod davGeo dialFocus dirKey eSpan eVoc edays elA elB eleAsp extra fine firdarNodes graphBody harm harmOrigin horaryOrb horizon horizonDays houseE how interval matrix minorAsp modulo moonS motion mover order pane parA parB parKind parRadius parScope pasp pattern patternAspectOrb patternFamily patternOrb period picFilter picTransit picType pkey plimit pm pointSet preDays primaryTarget psense questionHouse r30Days r31Beam r31Burnt r31DayLord r31ElOrb r31Home r31Hour r31HourDay r31HouseGate r31MoonMal r31Next r31Phase r31Speed r31Topic r31TopicGate r32Method r32Prom r32RectShow r33ParDistance r33StarContact r34Ayan r34D60 r34DashaMethod r35AVBody r35AVOccupancy r35AVView r35Drishti r36Body r36Mercury r36View r37Extended r38Gaja r38Karaka r38Kema r38YogaAll r40Orbs r42Draw r42Focus r42House radius rate rdays relExactDays relExtraExact relForecastMode relForecastOrb relMinorOrb relUDial relUMixed relUOrb retroE returnDir returnN riseRule rplanet sens sense set single span stepAnim stepE stepR stride sunE synth temper tr trCusps trSet track tripMode uAxisMode uCustomLots uFocus ua uh ul uxDays uxOffset uxProgress uxSolar varga vocBodies vocClock vocDays weekday widthR zrContext".split(" "));
  const reusable=k=>reuseKeys.has(k)||/^(?:ua|ast)\d{1,3}$/.test(k);
  const defaultsCalc=Object.fromEntries(calcKeys.map(k=>[k,[...fields[k].options].find(o=>o.defaultSelected)?.value??fields[k].options[0].value]));
  function validateModulePrefs(v){
    if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).length>75)throw Error("Modül ayarları geçersiz.");
    for(const [k,e] of Object.entries(v)){
      if(!/^\d+$/.test(k)||+k<1||+k>75||!e||!e.cfg||typeof e.cfg!=="object"||Array.isArray(e.cfg)||Object.keys(e.cfg).some(x=>!reusable(x)))throw Error("Modül seçimi geçersiz.");
      checkedOrb(e.orb);dataTree(e);
      if(e.weights&&(![13,14].includes(+k)||!Array.isArray(e.weights)||e.weights.length!==5||e.weights.some(x=>!Number.isFinite(x)||x<0||x>99)))throw Error("Modül puanları geçersiz.");
      if(e.medGeometry&&(+k!==75||![e.medGeometry.aspect,e.medGeometry.midpoint].every(x=>typeof x==="number"&&x>=0&&x<=5)))throw Error("Medikal orb geçersiz.");
    }return v;
  }
  const savedPrefs=()=>{try{return validateModulePrefs(readJSON(preferenceKey,{}))}catch{return {}}};
  const extrasForPage=n=>n===7?["anFormula"]:n===11?["anElementF"]:n===75?["anMedMethodsS","anMedVisible"]:[];
  function moduleKeys(n){
    const keys=new Set();
    if(n===page&&!$("studio").hidden)for(const e of $("out")?.querySelectorAll("[data-key],[data-text],[data-u],[data-ast]")||[]){
      const k=e.dataset.key??e.dataset.text??e.dataset.u??("ast"+e.dataset.ast);if(reusable(k))keys.add(k);
    }
    if(n===17)for(const k of Object.keys(cfg))if(/^(?:ua\d*|uh|ul|uFocus|uAxisMode|uCustomLots|uxDays|uxOffset|uxProgress|uxSolar|dialFocus|picFilter|picTransit|picType)$/.test(k))keys.add(k);
    if(n===13||n===14)for(const k of ["afBonus","afMode"])keys.add(k);
    if(n===60||$("out")?.querySelector("[data-r40]"))keys.add("r40Orbs");
    return keys;
  }
  function setModuleSave(n){
    requireReady();if(n!==page||$("studio").hidden)throw Error("Modül açık değil.");
    const values=Object.fromEntries([...moduleKeys(n)].filter(k=>Object.hasOwn(cfg,k)).map(k=>[k,dataTree(cfg[k])]));
    const prefs=savedPrefs(), entry={cfg:values,orb:checkedOrb(orb)};
    if(n===13||n===14){entry.weights=weights.slice();entry.sz=sz;}
    if(n===17&&drawOptions.dial)entry.dialView=dataTree(drawOptions.dial);
    if(n===75)entry.medGeometry=dataTree(anSessionMedGeometry);
    if(n===11&&elementSessionH){const w=elementSessionH.weights;if(w.some(v=>!Number.isInteger(v)||v<0||v>1000))throw Error("Element ağırlıkları geçersiz.");localStorage.setItem("anElementF",JSON.stringify(w));}prefs[n]=entry;localStorage.setItem(preferenceKey,JSON.stringify(prefs));
    return entry;
  }
  function applyModuleSave(n){
    requireReady();if(n!==page||$("studio").hidden)return false;
    const entry=savedPrefs()[n];if(!entry){const initial=readJSON("anDesignOrbs",null)?.study??1;if(orb!==initial){orb=checkedOrb(initial);if($("orbs"))$("orbs").value=orb;study();}return false;}
    const values=entry.cfg&&typeof entry.cfg==="object"?Object.fromEntries(Object.entries(entry.cfg).filter(([k])=>reusable(k))):{};
    const moduleFields=moduleKeys(n),keys=[...new Set([...moduleFields,...Object.keys(values)])].sort();
    const signature=()=>JSON.stringify([keys.map(k=>[k,Object.hasOwn(cfg,k),cfg[k]]),orb,n===13||n===14?[weights,sz]:null,n===17?drawOptions.dial:null,n===75?anSessionMedGeometry:null]);
    const previous=signature();
    for(const k of moduleFields)delete cfg[k];Object.assign(cfg,dataTree(values));
    orb=checkedOrb(entry.orb);if($("orbs")&&Number($("orbs").value)!==orb)$("orbs").value=orb;
    if((n===13||n===14)&&Array.isArray(entry.weights)&&entry.weights.length===5&&entry.weights.every(v=>Number.isFinite(v)&&v>=0&&v<=99)){weights=entry.weights.slice();sz=entry.sz!==false;}
    if(n===17&&entry.dialView){drawOptions.dial=dataTree(entry.dialView);localStorage.setItem("anChartView",JSON.stringify(drawOptions));}
    if(n===75&&entry.medGeometry){const g=entry.medGeometry;if([g.aspect,g.midpoint].every(v=>typeof v==="number"&&v>=0&&v<=5))anSessionMedGeometry=clone(g);}
    if(signature()!==previous)study();return true;
  }
  function resetModuleSave(n){
    requireReady();if(n!==page||$("studio").hidden)throw Error("Modül açık değil.");
    const prefs=savedPrefs(),entry=prefs[n];delete prefs[n];localStorage.setItem(preferenceKey,JSON.stringify(prefs));
    for(const k of [...moduleKeys(n),...Object.keys(entry?.cfg||{}).filter(reusable)])delete cfg[k];
    for(const k of extrasForPage(n))localStorage.removeItem(k);
    if(n===7){const pins=new Set(custom.map(([name],i)=>"lot:"+(8+i)+":"+name));layerKeys=layerKeys.filter(k=>!pins.has(k));localStorage.setItem("anLayers",JSON.stringify(layerKeys));custom=[];}if(n===11)elementSessionH=null;
    if(n===13||n===14){delete cfg.afCells;delete cfg.afKey;weights=[5,4,3,2,1];sz=true;}
    if(n===17){delete drawOptions.dial;localStorage.setItem("anChartView",JSON.stringify(drawOptions));}
    if(n===75)anSessionMedGeometry={aspect:1.5,midpoint:1.5};
    orb=readJSON("anDesignOrbs",null)?.study??1;if($("orbs"))$("orbs").value=orb;study();
  }
  function resetAllPreferences(){
    requireReady();const old=clone(snap()),id=activePersonId;
    for(const [k,v] of Object.entries(defaultsCalc))fields[k].value=v;
    if(!run(false)){restore(old,true);activePersonId=id;throw Error("Varsayılan hesaplama ayarları uygulanamadı.");}
    const changes={anDesignCalc:JSON.stringify(defaultsCalc),anDesignOrbs:JSON.stringify({chart:6,study:1}),anChartView:JSON.stringify({cusps:true,aspect:true,labels:true,orb:6}),anLayers:"[]",anVisibilityR18:"1",anDesignTheme:"dark",anPersonalChartView:null,[preferenceKey]:null,anDesignScanPrefs:null,anElementF:null,anMedMethodsS:null,anMedVisible:null,anFormula:null};
    try{transaction(cases,groupsList(),changes)}catch(e){restore(old,true);activePersonId=id;throw e}
    for(const k of Object.keys(cfg))if(reusable(k))delete cfg[k];
    custom=[];delete cfg.afCells;delete cfg.afKey;weights=[5,4,3,2,1];sz=true;elementSessionH=null;anSessionMedGeometry={aspect:1.5,midpoint:1.5};
    drawOptions={cusps:true,aspect:true,labels:true,orb:6};layerKeys=[];orb=1;applyView();render();return true;
  }
  function moduleDevelopment(){
    const names=ids=>ids.map(id=>referenceSource(id)).filter(Boolean).map(r=>[r.author,r.title,r.edition].filter(Boolean).join(' · '));
    const summarize=(p,separate=false)=>({title:p.title,primary:names(p.primary),support:names(p.support),rule:p.rule,separate});
    return titles.map((title,i)=>{const n=i+1,profile=referenceProfile(n);return {page:n,title,partial:partial.includes(n),source:!!profile?.primary?.length,status:profile?.status||"Kaynak profili belirlenmedi",rule:profile?.rule||"",note:progressNotes()[n]||"",references:[...(profile?[summarize(profile)]:[]),...(n===26?referenceProfiles.filter(p=>p.id==="CONTACT").map(p=>summarize(p,true)):[])],evidence:!!profile&&/kısmi (?:sayısal|formül|kaynak|yöntem)|denetimi|testleri geçti|denetim \(koşullu\)|kaynak\/sayısal denetim/i.test(profile.status)&&!/denetim açık|kabulü yok/i.test(profile.status)};});
  }
  window.AstroNative = Object.freeze({
    setModuleSave,applyModuleSave,resetModuleSave,resetAllPreferences,moduleDevelopment,
    ready:()=>Boolean(sw&&charts&&p&&$("wheel").querySelector("svg")),
    presentationState:()=>{requireReady();return {p:clone(p),name:caseName,mode,zone:calculatedZone,identity:$("chartOwner").textContent,engine:p.engine};},
    state:()=>{requireReady();return {p:clone(p),name:caseName,mode,zone:calculatedZone,identity:$("chartOwner").textContent,engine:p.engine,slots:clone(snap())};},
    chart:()=>{requireReady();return $("wheel").querySelector("svg")?.outerHTML;},
    choose, openPage,
    // Resolve the scale by value; R48 internally orders [90,22.5,45,360].
    dial:degrees=>{requireReady();const i=scales.indexOf(Number(degrees));if(i<0)throw Error("Geçersiz kadran ölçeği.");showDial(i);},
    screen:()=>({studio:!$("studio").hidden,page,dial:scales[cfg.dial]||90,orb,tab,mode}),
    studyOrb:value=>{requireReady();const n=Number(value);if(!Number.isFinite(n)||n<0||n>15)throw Error("Orb 0–15° aralığında olmalı.");const input=$("orbs");if(!input)throw Error("Analiz ekranı açık değil.");input.value=n;input.dispatchEvent(new Event("change",{bubbles:true}));},
    stationScreen:(duration,step)=>{
      requireReady();duration=Number(duration);step=Number(step);
      if(![7,30,90,180,365].includes(duration)||![8,24,48,96].includes(step))throw Error("Geçersiz durağanlık tarama aralığı.");
      if(!previousStation)previousStation={days,eventStep,tab};
      openStudio(false);days=duration;eventStep=step;tab=1;detail();
    },
    closeStation:()=>{if(previousStation){({days,eventStep,tab}=previousStation);previousStation=null;detail();}},
    // Expose the original detail() engine, not a second contact calculation.
    detailScreen:(kind,opts={})=>{
      requireReady();if(!["contacts","audit"].includes(kind))throw Error("Geçersiz denetim türü.");
      if(kind==="contacts"){
        const d=Number(opts.days),e=Number(opts.step),m=Number(opts.moving),t=Number(opts.target),a=Number(opts.angle);
        if(![7,30,90,180,365].includes(d)||![8,24,48,96].includes(e)||!Number.isInteger(m)||m<0||m>16||!Number.isInteger(t)||t<0||t>=names.length||![0,22.5,30,45,60,67.5,72,90,112.5,120,135,144,150,157.5,180].includes(a))throw Error("Geçersiz kesin temas seçimi.");
        if(!previousDetail)previousDetail={days,eventStep,tab,moving,target,angle};
        days=d;eventStep=e;moving=m;target=t;angle=a;tab=2;
      }else{if(!previousDetail)previousDetail={days,eventStep,tab,moving,target,angle};tab=0;}
      openStudio(false);detail();
    },
    closeDetailScreen:()=>{if(previousDetail){({days,eventStep,tab,moving,target,angle}=previousDetail);previousDetail=null;detail();}},
    contactOptions:()=>({moving:names.slice(0,17),target:names.slice(),days,eventStep,focus:moving,targetIndex:target,angle}),
    chartZoom:()=>zoom,
    setChartZoom:value=>{requireReady();const v=Number(value);if(!Number.isFinite(v))throw Error("Geçersiz yakınlaştırma.");zoom=Math.max(.7,Math.min(3,v));draw();return zoom;},
    inspector:()=> $("inspector"),
    inspectOverlay:i=>showLayerPoint(i),
    openHistory:()=>records(true),
    archiveDelete:i=>{requireReady();i=Number(i);if(!Number.isInteger(i)||!cases[i]?.studio)throw Error("Analiz bulunamadı.");transaction(cases.filter((_,j)=>j!==i),groupsList());},
    animationTime:()=>{
      requireReady();
      if(page!==61)return null;
      const step=Number(cfg.frame||0), j=dates[1]+step*[1/1440,1/24,1,7][cfg.stepAnim??2];
      const utc=stampUTC(j);
      const instant=new Date(Math.round((j-2440587.5)*86400)*1000);
      let offset=p.tz,local;
      if(calculatedZone){
        if(animationZone!==calculatedZone||!animationFormatter){animationZone=calculatedZone;animationFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:calculatedZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});}
        const parts=Object.fromEntries(animationFormatter.formatToParts(instant).map(x=>[x.type,x.value]));
        local=parts.day+'.'+parts.month+'.'+parts.year+' '+parts.hour+':'+parts.minute+':'+parts.second;
        const minutes=Math.round((Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute,+parts.second)-instant.getTime())/60000);
        const abs=Math.abs(minutes);offset=(minutes<0?'-':'+')+String(Math.floor(abs/60)).padStart(2,'0')+':'+String(abs%60).padStart(2,'0');
      }else{
        const m=/^([+-])(\d{2}):(\d{2})$/.exec(offset);
        const minutes=m?(m[1]==='-'?-1:1)*(+m[2]*60 + +m[3]):0;
        local=stampUTC(j+minutes/1440);
      }
      return {step,local,offset,utc};
    },
    transit:input=>{
      requireReady();const previous=clone(snap()),studioOpen=!$("studio").hidden,oldPage=page,oldTab=tab;
      try{
        const date=String(input.date).trim(),time=String(input.time).trim(),offset=String(input.offset).trim();
        jd(date,time,offset); // same native validation and time conversion as run()
        const zone=calculatedZone;
        if(zone){
          const opts=timezoneChoices(date,time,zone);
          if(!opts.includes(offset))throw Error("Transit için "+zone+" saat dilimine uygun UTC farkını seçin.");
          zoneSelections.set(JSON.stringify([zone,"transit",date,time]),offset);
        }
        fields.transit.value=date;fields.tt.value=time;fields.tz.value=offset;
        if(studioOpen&&oldPage===61){clearInterval(playing);playing=null;cfg.frame=0;}
        if(!run(false))throw Error("Transit hesaplanamadı.");log();
        if(studioOpen){page=oldPage;go(oldPage);}else if(oldTab===1){tab=1;detail();}
        return {date:p.transit,time:p.tt,offset:p.tz};
      }catch(e){restore(previous,true);if(studioOpen)openPage(oldPage);else if(oldTab===1){tab=1;detail();}throw e;}
    },
    rings:()=>{
      requireReady();if(!stacked())return null;
      updateProfiles();return {order:orders[mode].slice(),options:[...chartNames,...ringProfiles.map(q=>"Arşiv · "+q.name+" · "+q.date)]};
    },
    setRing:(slot,index)=>{
      requireReady();if(!stacked())throw Error("Çok halkalı harita açık değil.");
      updateProfiles();slot=Number(slot);index=Number(index);
      if(!Number.isInteger(slot)||slot<0||slot>=orders[mode].length||!Number.isInteger(index)||index<0||index>=chartNames.length+ringProfiles.length)throw Error("Geçersiz halka seçimi.");
      replaceRing(orders[mode],slot,index);render();
    },
    swapRing:slot=>{
      requireReady();slot=Number(slot);if(!stacked()||!Number.isInteger(slot)||slot<1||slot>=orders[mode].length)throw Error("Geçersiz halka sırası.");
      replaceRing(orders[mode],slot,orders[mode][slot-1]);render();
    },
    layers:()=>{requireReady();return layerCatalog().groups.map(g=>({title:g.title,entries:g.entries.filter(v=>!["hideHouses","hideAxes"].includes(v.key)).map(v=>({key:v.key,name:v.name,tag:v.tag,checked:layerKeys.includes(v.key)!==v.invert}))}));},
    layer:(key,checked)=>{requireReady();const v=layerCatalog().defs.get(key);if(!v)throw Error("Gösterge bulunamadı.");const keys=new Set(layerKeys);if(checked!==v.invert)keys.add(key);else keys.delete(key);saveLayers(keys);},
    resetLayers:()=>{$("layersReset").click();},
    view:()=>{syncView();return viewGroups.map(([title,values])=>({title,entries:Object.entries(values).map(([key,name])=>({key,name,checked:viewInputs.find(x=>x.dataset.vp===key)?.checked}))}));},
    setView,
    resetChartAppearance,
    dialAppearance:()=>({clockwise:drawOptions.dial?.clockwise===true,entries:Object.entries(dialFields).map(([key,name])=>({key,name,checked:drawOptions.dial?.[key]??!["degree","minute"].includes(key)}))}),
    setDialAppearance,
    resetView:()=>{$("viewReset").click();}, minute:()=> $("minuteRule").value,
    setMinute:value=>{$("minuteRule").value=value;$("minuteRule").dispatchEvent(new Event("change",{bubbles:true}));refreshStudyView();},
    exportChart:()=> $("svgExport").click(),
    inspect:i=>inspectPoint(i),
    chartData:()=>{requireReady();const a=active();return names.slice(0,11).map((name,i)=>({name,glyph:glyph[i],index:i,position:a[i]?pos(a[i][0]):"—",checked:!layerKeys.includes("hide"+i)}));},
    // Read only the original natal chart and checked ephemeris service. No parallel ephemeris or fallback engine.
    technicalData:kind=>{
      requireReady();
      const a=chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus),J=dates[0],valid=Number.isFinite;
      const x=i=>a[i]?.[0],label=i=>(glyph[i]?glyph[i]+" ":"")+names[i];
      const degrees=v=>valid(v)?v.toFixed(6)+"°":"Eksik",speed=v=>valid(v)?v.toFixed(8)+"°/gün":"Eksik";
      const result=(headers,rows,note="")=>({headers,rows,note:[chartTimeNotice(p.birthTimeStatus),note].filter(Boolean).join(" ").trim()});
      if(kind==="coordinates"){
        return result(["Gösterge","Burç","Zodyak boylamı","Tropikal boylam","Ekliptik enlem","Sağ açıklık (°)","Deklinasyon"],range(11).map(i=>{
          let ecl=null,eq=null;
          if(valid(x(i))){try{ecl=at(J,i);}catch{}try{eq=at(J,i,2048);}catch{}}
          return [label(i),valid(x(i))?signNames[sign(x(i))]:"Eksik",degrees(x(i)),degrees(ecl?.[0]),degrees(ecl?.[1]),degrees(eq?.[0]),degrees(eq?.[1])];
        }),"Zodyak boylamı seçili zodyağa göredir. Fiziksel ekliptik ve ekvatoryal koordinatlar tropikaldir. Sağ açıklık derece olarak verilir; eksik veri başka motorla tamamlanmaz.");
      }
      if(kind==="speeds")return result(["Gösterge","Boylam hızı","Yön"],range(11).map(i=>{const v=valid(x(i))?a[i]?.[1]:null;return [label(i),speed(v),!valid(v)?"Eksik":v<0?"Retrograd":v>0?"İleri":"Sıfır hız"];}),"Seçili zodyaktaki anlık günlük boylam hareketi. Kesin durağanlık zamanı için ayrı Durağanlıklar taramasını kullanın.");
      if(kind==="houses")return result(["Nokta","Zodyak boylamı","Burç"],range(14,17).map(i=>[names[i],degrees(x(i)),valid(x(i))?signNames[sign(x(i))]:"Eksik"]),"Ev sistemi: "+p.h+". Doğum saati bilinmiyorsa ev ve eksenler eksik gösterilir.");
      if(kind==="distances"||kind==="midpoints"){
        const rows=[];
        for(let i=0;i<11;i++)for(let k=i+1;k<11;k++){
          const v=x(i),w=x(k),ok=valid(v)&&valid(w);
          if(kind==="distances")rows.push([label(i),label(k),degrees(ok?Math.abs(diff(v,w)):null)]);
          else{const m=ok?shortArcMidpoint(v,w):null;rows.push([label(i),label(k),degrees(m),degrees(valid(m)?mod2(m+180):null)]);}
        }
        return kind==="distances"?result(["Gösterge A","Gösterge B","Kısa yay uzaklığı"],rows,"Orb filtresi uygulanmaz; 0–180° arasında tüm çiftler."):result(["Gösterge A","Gösterge B","Kısa yay orta noktası","Karşıt nokta"],rows,"Tam karşıtlıkta tekil kısa yay orta noktası bulunmaz; belirsiz değerler eksik olarak işaretlenir.");
      }
      if(kind==="dignities"){
        let sect=null;if(birthTimeStatus(p.birthTimeStatus)!=="Bilinmiyor")try{sect=lotSect(J,E2,+p.lon,+p.lat);}catch{}if(sect!==0&&sect!==1)sect=null;
        const model=[0,1,2,3].includes(cfg.tripMode)?cfg.tripMode:0;
        const modelNames=["Dorotheus · sekt ana yöneticisi","Dorotheus · üç yönetici","Ptolemaios · ana yönetici","Ptolemaios · su: Mars + sekt ortağı"];
        return result(["Gezegen","Yönetici","Yücelim","Üçlü","Sınır","Yüz"],range(7).map(i=>{
          const d=sect===null||!valid(x(i))?null:classicalDignities(x(i),sect,model);
          return [label(i),...(d?d.map(ks=>ks.map(k=>names[k]).join(" / ")||"—"):Array(5).fill("Eksik"))];
        }),sect===null?"Gündüz/gece belirlenemedi; asaletler hesaplanmadı.":(sect===1?"Gündüz":"Gece")+" haritası · "+modelNames[model]+". Mısır sınırları ve Kalde yüzleri. Hücreler gezegen konumunun asalet yöneticilerini gösterir.");
      }
      throw Error("Bilinmeyen teknik tablo.");
    },
    snapshot:()=>{requireReady();return currentSnap();},
    loadSnapshot:s=>{requireReady();restore({...clone(s),studio:null,mode:0,group:0,tab:0},true);activePersonId=s.personId||null;},
    list:()=>{ensurePeopleIds();return cases.map((c,i)=>({index:i,personId:c.personId,name:c.name,p:clone(c.p),at:c.at,studio:!!c.studio,personGroup:c.personGroup||"",notes:c.notes||"",atlasTimeZone:c.atlasTimeZone||"",timeAccuracy:c.timeAccuracy})).filter(c=>!c.studio)},
    loadRecord:i=>{if(!cases[i]||cases[i].studio)throw Error("Kişi bulunamadı.");ensurePeopleIds();restore({...clone(cases[i]),mode:0,group:0,tab:0},true);activePersonId=cases[i].personId;},
    // Route to the original medical view and keep the native selected panel state.
    openMedical:i=>{
      requireReady();i=Number(i);if(!Number.isInteger(i)||i<0||i>6)throw Error("Geçersiz medikal bölüm.");
      try{sessionStorage.setItem("anMedTab",String(i));}catch(_){}
      if($("studio").hidden||page!==75)openPage(75);
      const b=$("out").querySelector('[data-med-tab="'+i+'"]');if(!b)throw Error("Medikal bölüm bulunamadı.");
      b.click();
    },
    medicalPanel:()=>{const panel=$("out")?.querySelector("[data-med-panel]:not([hidden])");return panel?Number(panel.dataset.medPanel):-1;},
    relocationState:()=>({name:cfg.rel??"Ankara",lat:cfg.rla??39.9334,lon:cfg.rlo??32.8597}),
    relocate:input=>{
      requireReady();if(page!==53||$("studio").hidden)throw Error("Yer değiştirme ekranını açın.");
      const name=String(input.name??"").trim(),lat=r33InputCoord(input.lat),lon=r33InputCoord(input.lon);
      if(!name||name.length>160||!r33Location(lat,lon))throw Error("Geçerli yer adı, enlem ve boylam girin.");
      Object.assign(cfg,{rel:name,rla:lat,rlo:lon});study();
    },
    recordSnapshot:i=>{requireReady();ensurePeopleIds();const r=cases[Number(i)];if(!r||r.studio)throw Error("Kişi bulunamadı.");return clone(r);},
    openRelationship:(i,a,b)=>{
      requireReady();if(![26,50,51].includes(i))throw Error("Geçersiz ilişki haritası.");
      for(const r of [a,b]){
        const q=r?.p;if(!q||!r.name||r.name==="Adsız kişi")throw Error("İki kişi de seçilmeli.");
        jd(q.date,q.time,q.zone);
        if(q.lat==null||q.lon==null||String(q.lat).trim()===""||String(q.lon).trim()===""||!(Math.abs(+q.lat)<90&&Math.abs(+q.lon)<=180))throw Error("Kişinin koordinatları geçersiz.");
      }
      const before=clone(snap()),oldCfg=clone(cfg),oldPage=page;
      try{
        restore({...clone(a),studio:null,mode:0,group:0,tab:0},true);
        const q=b.p;
        Object.assign(cfg,{person:b.name,bd:q.date,bt:q.time,bz:q.zone,bl:q.lat,bo:q.lon,partnerSource:partnerID(b),partnerPlace:q.place,partnerBirthTimeStatus:birthTimeStatus(q.birthTimeStatus),contactUnknownA:birthTimeUncertain(a.p.birthTimeStatus)?1:0,contactUnknownB:birthTimeUncertain(q.birthTimeStatus)?1:0});
        activePersonId=a.personId||null;page=i;openStudio(true);
        if($("studio").hidden)throw Error("İlişki haritası açılamadı.");
      }catch(e){cfg=oldCfg;page=oldPage;restore(before,true);throw e;}
    },
    relationshipState:()=>({page,A:{name:caseName,...clone(p)},B:{name:cfg.person,date:cfg.bd,time:cfg.bt,zone:cfg.bz,lat:cfg.bl,lon:cfg.bo,place:cfg.partnerPlace,birthTimeStatus:cfg.partnerBirthTimeStatus},uncertain:relationshipTimeFlags()}),
    // Same record structure and persistence path as the original Analizi kaydet.
    saveStudy:name=>{
      requireReady();name=String(name).trim();if($("studio").hidden||!name||name.length>160)throw Error("Geçerli analiz adı girin.");
      cases.unshift({...snap(),name,personName:caseName,studio:{page,orb,cfg:clone(page===69?cfg:Object.fromEntries(Object.entries(cfg).filter(([k])=>k!=="life"&&k!=="lifeOwner"))),weights:[...weights],sz,formulas:JSON.stringify(custom)}});
      if(!persist()){cases.shift();throw Error("Analiz kaydedilemedi.");}
    },
    studyRecords:()=>cases.map((c,i)=>({index:i,name:c.name,at:c.at,page:c.studio?.page,title:c.studio?titles[c.studio.page-1]:""})).filter(c=>c.page),
    loadStudy:i=>{requireReady();if(!cases[i]?.studio)throw Error("Analiz bulunamadı.");const c=clone(cases[i]);restore({...c,name:c.personName||c.name},true);activePersonId=null;},
    searchCities: async query => {
      const {default:list} = await Promise.resolve().then(() => (init_atlas(),atlas_exports));
      const q=personSearchKey(query);if(q.length<2)return [];
      return list.filter(a=>personSearchKey([...a.slice(0,3),a[5]].join(" ")).includes(q))
       .sort((a,b)=>Number(personSearchKey(b[0])===q)-Number(personSearchKey(a[0])===q)||Number(personSearchKey(b[0]).startsWith(q))-Number(personSearchKey(a[0]).startsWith(q))||Number(b[1]==="TR")-Number(a[1]==="TR")).slice(0,40);
    },
    offsets:(date,time,zone)=>timezoneChoices(date,time,zone),
    groups:groupsList, editGroup,
    deletePerson:key=>{requireReady();const r=recordById(key);if(!r)throw Error("Kişi bulunamadı.");transaction(cases.filter(x=>x!==r),groupsList());if(activePersonId===key)activePersonId=null;},
    personById:key=>{const r=recordById(key);if(!r)throw Error("Kişi bulunamadı.");return clone(r);},
    commitPerson:(input,save,editId=null)=> {
      requireReady();const prev=clone(snap()),prevId=activePersonId;try{
        const old=editId?recordById(editId):null;if(editId&&!old)throw Error("Düzenlenecek kişi bulunamadı.");
        const name=textField(String(input.name??"").trim(),100,"Kişi adı"),notes=textField(input.notes??"",3000,"Not",true),personGroup=textField(input.group??"",60,"Grup",true);
        if(personGroup&&!groupsList().includes(personGroup))throw Error("Kişi grubu bulunamadı.");
        if(old)restore({...clone(old),mode:0,group:0,tab:0},true);
        else {const defaults=readJSON("anDesignCalc",null);if(defaults){validatePrefs(defaults);for(const [k,v] of Object.entries(defaults))fields[k].value=v;}}
        clearAtlas();const {date,time,place,lat,lon,zone,offset,timeAccuracy}=input;
        const values={date,time,place,lat,lon,zone:offset,birthTimeStatus:({exact:"Biliniyor",approx:"Yaklaşık",unknown:"Bilinmiyor",rectified:"Biliniyor"})[timeAccuracy]||"Belirtilmemiş"};
        for(const [k,v] of Object.entries(values))fields[k].value=v;
        if(zone){const ss=timezoneChoices(date,time,zone);if(!ss.includes(offset))throw Error("Doğum UTC farkını seçin.");atlasZone=zone;zoneSelections.set(JSON.stringify([zone,"date",date,time]),offset);let tz=timezoneChoices(fields.transit.value,fields.tt.value,zone);const transitOffset=tz.length===1?tz[0]:tz.includes(fields.tz.value)?fields.tz.value:null;if(!transitOffset)throw Error("Transit için UTC farkı belirsiz.");zoneSelections.set(JSON.stringify([zone,"transit",fields.transit.value,fields.tt.value]),transitOffset);fields.tz.value=transitOffset;}
        if(!run(false))throw Error("Doğum haritası hesaplanamadı.");caseName=name;mode=0;render();
        const personId=old?.personId||id(),next={...snap(),personId,personGroup,notes,timeAccuracy,at:old?.at||snap().at};
        if(save){transaction(old?cases.map(c=>c===old?next:c):[next,...cases],groupsList());activePersonId=personId;log();}
        return clone(next);
      }catch(e){restore(prev,true);activePersonId=prevId;throw e}
    },
    exportPeople,
    exportWorkspace:()=>({...exportPeople(),format:"AstroNovaDL06C1",analyses:cases.filter(r=>r.studio).map(r=>clone(r)),settings:settingsBackup()}),
    previewImport:(data,full)=>{
      const x=importPlan(data,full),changes=[];
      if(x.settings){
        const add=(label,before,after)=>{if(before!==after)changes.push({label,before:String(before),after:String(after)})};
        for(const [key,label] of [["engine","Motor"],["z","Zodyak"],["h","Ev sistemi"],["node","Ay düğümü"]])add(label,p[key],x.settings.calc[key]);
        add("Harita orbu",drawOptions.orb,x.settings.orbs.chart);add("Analiz orbu",orb,x.settings.orbs.study);
        if(x.theme)add("Tema",localStorage.getItem("anDesignTheme")==="light"?"Açık":"Koyu",x.theme==="light"?"Açık":"Koyu");
      }
      return {people:x.people.length,analyses:x.analyses.length,skipped:x.skipped,groupsAdded:x.groupsAdded,changes};
    },
    importArchive:applyImport,
    orbPrefs:()=>({chart:drawOptions.orb,study:orb}),
    setOrbPrefs:(chart,study)=>{requireReady();applyOrbPrefs(Number(chart),Number(study));},
    openSF:()=> $("sfOpen").click(),
    openCL:()=> $("cl").click(),
    reportAction:key=>{if(!["reportAdd","reportOpen","pdf","xls","csvReport"].includes(key)||!$(key)||$("studio").hidden)throw Error("Analiz ekranı açık değil.");$(key).click();},
    personRecords:()=>records(false),
    history:()=>records(true),
    nativeForm:()=>{openStudio(false);return $("f");},
    setPreferences:patch=>{requireReady();validatePrefs(patch);const before=clone(snap());for(const [k,v] of Object.entries(patch))fields[k].value=v;if(!run(false)){restore(before,true);return false;}localStorage.setItem("anDesignCalc",JSON.stringify(Object.fromEntries(calcKeys.map(k=>[k,p[k]]))));return true;},
    savePerson:()=> $("save").click(),
    fileMenu:()=> $("fileMenu"),
    calculate:()=>run(),
    closeModal:()=>{if($("minorCard")?.open)$("minorCard").close();if(modal.open)close();},
    home:()=>openStudio(false),
    titles:()=>titles.slice()
  });
  try{const saved=readJSON("anDesignCalc",null);if(saved){validatePrefs(saved);for(const [k,v] of Object.entries(saved))fields[k].value=v;run(false);}const o=readJSON("anDesignOrbs",null);if(o)applyOrbPrefs(o.chart,o.study,false);}catch(e){console.warn("Kayıtlı ayarlar uygulanamadı:",e.message)}
})();
