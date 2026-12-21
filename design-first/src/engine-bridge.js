// Appended AFTER the original R48 module. No native calculation/rendering function is rewritten.
(() => {
  const requireReady = () => { if (!sw || !charts || !p) throw Error("Efemeris henüz hazırlanmadı."); };
  const clone = value => structuredClone(value);
  let previousStation=null;
  const choose = (m) => { requireReady(); openStudio(false); mode=m; zoom=1; render(); };
  const openPage = i => { requireReady(); if ($("studio").hidden) { page=i; openStudio(true); } else go(i); };
  const setView = (key, checked) => {
    const el = viewInputs.find(x=>x.dataset.vp===key);
    if (!el) throw Error("Görünüm seçeneği bulunamadı.");
    el.checked=checked; el.dispatchEvent(new Event("change",{bubbles:true}));
  };
  window.AstroNative = Object.freeze({
    ready:()=>Boolean(sw&&charts&&p&&$("wheel").querySelector("svg")),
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
        if(!run(false))throw Error("Transit hesaplanamadı.");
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
    resetView:()=>{$("viewReset").click();}, minute:()=> $("minuteRule").value,
    setMinute:value=>{$("minuteRule").value=value;$("minuteRule").dispatchEvent(new Event("change",{bubbles:true}));},
    exportChart:()=> $("svgExport").click(),
    inspect:i=>inspectPoint(i),
    chartData:()=>{requireReady();const a=active();return names.slice(0,11).map((name,i)=>({name,glyph:glyph[i],index:i,position:a[i]?pos(a[i][0]):"—",checked:!layerKeys.includes("hide"+i)}));},
    snapshot:()=>{requireReady();return clone(snap());},
    loadSnapshot:s=>{requireReady();restore({...clone(s),studio:null,mode:0,group:0,tab:0},true);},
    list:()=>cases.map((c,i)=>({index:i,name:c.name,p:clone(c.p),at:c.at,studio:!!c.studio})).filter(c=>!c.studio),
    loadRecord:i=>{if(!cases[i]||cases[i].studio)throw Error("Kişi bulunamadı.");restore({...clone(cases[i]),mode:0,group:0,tab:0},true);},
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
    recordSnapshot:i=>{requireReady();const r=cases[Number(i)];if(!r||r.studio)throw Error("Kişi bulunamadı.");return clone(r);},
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
        page=i;openStudio(true);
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
    loadStudy:i=>{requireReady();if(!cases[i]?.studio)throw Error("Analiz bulunamadı.");const c=clone(cases[i]);restore({...c,name:c.personName||c.name},true);},
    searchCities: async query => {
      const {default:list} = await Promise.resolve().then(() => (init_atlas(),atlas_exports));
      const q=personSearchKey(query);if(q.length<2)return [];
      return list.filter(a=>personSearchKey([...a.slice(0,3),a[5]].join(" ")).includes(q))
       .sort((a,b)=>Number(personSearchKey(b[0])===q)-Number(personSearchKey(a[0])===q)||Number(personSearchKey(b[0]).startsWith(q))-Number(personSearchKey(a[0]).startsWith(q))||Number(b[1]==="TR")-Number(a[1]==="TR")).slice(0,40);
    },
    offsets:(date,time,zone)=>timezoneChoices(date,time,zone),
    commitPerson:(input,save)=> {
      requireReady();const prev=clone(snap());try{
        clearAtlas(); const {name,date,time,place,lat,lon,zone,offset,timeAccuracy}=input;
        const values={date,time,place,lat,lon,zone:offset,birthTimeStatus:({exact:"Biliniyor",approx:"Yaklaşık",unknown:"Bilinmiyor",rectified:"Biliniyor"})[timeAccuracy]||"Belirtilmemiş"};
        for(const [k,v] of Object.entries(values))fields[k].value=v;
        if(zone){const ss=timezoneChoices(date,time,zone);if(!ss.includes(offset))throw Error("Doğum UTC farkını seçin.");atlasZone=zone;zoneSelections.set(JSON.stringify([zone,"date",date,time]),offset);let tz=timezoneChoices(fields.transit.value,fields.tt.value,zone);if(tz.length!==1)throw Error("Transit için UTC farkı belirsiz.");zoneSelections.set(JSON.stringify([zone,"transit",fields.transit.value,fields.tt.value]),tz[0]);fields.tz.value=tz[0];}
        if(!run(false))throw Error("Doğum haritası hesaplanamadı.");caseName=name;mode=0;render();
        if(save){cases.unshift(snap());if(!persist()){cases.shift();throw Error("Kişi kaydedilemedi.");}updateProfiles();}
        return clone(snap());
      }catch(e){restore(prev,true);throw e}
    },
    personRecords:()=>records(false),
    history:()=>records(true),
    nativeForm:()=>{openStudio(false);return $("f");},
    setPreferences: (patch)=>{requireReady();for(const [k,v] of Object.entries(patch))if(fields[k])fields[k].value=v;return run(false);},
    savePerson:()=> $("save").click(),
    fileMenu:()=> $("fileMenu"),
    calculate:()=>run(),
    closeModal:()=>{if(modal.open)close();},
    home:()=>openStudio(false),
    titles:()=>titles.slice()
  });
})();
