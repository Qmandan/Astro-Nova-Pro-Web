// Appended AFTER the original R48 module. No native calculation/rendering function is rewritten.
(() => {
  const requireReady = () => { if (!sw || !charts || !p) throw Error("Efemeris henüz hazırlanmadı."); };
  const clone = value => structuredClone(value);
  const choose = (m) => { requireReady(); openStudio(false); mode=m; zoom=1; render(); };
  const openPage = i => { requireReady(); if ($("studio").hidden) openStudio(true); go(i); };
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
    dial:i=>{requireReady();showDial(i);},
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
