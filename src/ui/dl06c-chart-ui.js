// DL-06C phase 3. Native chart DOM/renderer, layer catalogue, view inputs and
// record loader stay authoritative. Only UI composition and session routing here.
const dl06cP3Pref=$("dl06cPreferences"),dl06cP3View=$("drawPrefs"),dl06cP3Indicator=$("dl06cIndicators");
const dl06cP3ViewFields=[...$("vpFields").children];
const dl06cP3ViewBar=dl06cP3View.querySelector(".bar");
const dl06cP3Full=()=>$("chart").classList.contains("max");
function dl06cP3SetFull(on){
 if(dl06cP3Full()===on)return;
 const native=$("controls").children[2];
 if(!native){msg("Harita henüz hazır değil.");return;}
 native.click(); // Original chart fullscreen + draw; never clone/rebuild the SVG.
 if(on)$("dl06cExitFull").focus({preventScroll:true});
 else $("viewOpen").focus({preventScroll:true});
}
function dl06cP3ClosePrefs(){
 if(dl06cP3Pref.open)dl06cP3Pref.close();
 viewPanel(false);$("layersBtn").setAttribute("aria-expanded","false");
}
function dl06cP3OpenPrefs(kind,title){
 dl06cP3Indicator.hidden=kind!=="indicator";
 $("dl06cViewMount").hidden=kind!=="view";
 viewPanel(kind==="view");$("layersBtn").setAttribute("aria-expanded",String(kind==="indicator"));
 $("dl06cPrefTitle").textContent=title;
 if(!dl06cP3Pref.open)dl06cP3Pref.showModal();
 dl06cP3Pref.scrollTop=0;
}
dl06cP3Pref.addEventListener("close",()=>{if(!dl06cP3Pref.open){viewPanel(false);$("layersBtn").setAttribute("aria-expanded","false");}});
$("dl06cPrefClose").onclick=dl06cP3ClosePrefs;
$("dl06cViewMount").append(dl06cP3View);
$("viewSavePersonal").hidden=true;$("viewLoadPersonal").hidden=true;
$("viewReset").textContent="Varsayılan Ayarlara Dön";
$("viewClose").hidden=true;
$("svgExport").textContent="Harita Görselini Dışa Aktar (SVG)";
$("dl06cViewFull").onclick=()=>{dl06cP3ClosePrefs();dl06cP3SetFull(true);};
$("dl06cExitFull").onclick=()=>dl06cP3SetFull(false);
const dl06cP3TabNames=["Görünüm",...dl06cP3ViewFields.map(el=>el.querySelector("summary").textContent)];
function dl06cP3ViewTab(index){
 for(const [i,el] of dl06cP3ViewFields.entries()){el.hidden=index!==i+1;el.open=true;}
 dl06cP3ViewBar.hidden=index!==0;$("dl06cViewFull").hidden=index!==0;
 for(const [i,b] of [...$("dl06cViewTabs").children].entries())b.setAttribute("aria-pressed",String(i===index));
 dl06cP3Pref.scrollTop=0;
}
$("dl06cViewTabs").innerHTML=dl06cP3TabNames.map((label,i)=>'<button type="button" data-dlviewtab="'+i+'">'+esc(label)+'</button>').join("");
$("dl06cViewTabs").onclick=e=>{const b=e.target.closest("[data-dlviewtab]");if(b)dl06cP3ViewTab(+b.dataset.dlviewtab);};
$("viewOpen").onclick=()=>{
 if(dl06cP3Full())return dl06cP3SetFull(false);
 if(!charts)return msg("Harita henüz hazır değil.");
 syncView();dl06cP3OpenPrefs("view","Harita Görünümü");dl06cP3ViewTab(0);
};
$("viewOpen").setAttribute("aria-controls","dl06cPreferences");
$("viewOpen").setAttribute("aria-haspopup","dialog");
$("layersBtn").setAttribute("aria-controls","dl06cPreferences");
$("layersBtn").setAttribute("aria-haspopup","dialog");
$("layersBtn").setAttribute("aria-expanded","false");
let dl06cP3LayerGroup="";
function dl06cP3LayerSections(){
 const {groups}=layerCatalog();
 return groups.map((g,i)=>({title:i===0?"Gezegenler ve Ay düğümü":g.title,entries:g.entries.filter(v=>!["hideHouses","hideAxes"].includes(v.key))})).filter(g=>g.entries.length);
}
function dl06cP3Filtered(entries,query){const words=dl06cP2SearchKey(query).split(/\s+/).filter(Boolean);return entries.filter(v=>words.every(w=>dl06cP2SearchKey(v.name+" "+v.key).includes(w)));}
function dl06cP3LayerRows(entries,keys){
 return entries.map((v,i)=>'<div class="dl06c-indicator-row"><label><input type="checkbox" data-dllayer="'+i+'" '+(keys.has(v.key)!==v.invert?"checked":"")+'><span class="dl06c-layer-symbol">'+esc(v.tag)+'</span><span>'+esc(v.name)+'</span></label>'+(v.key.startsWith("minor:")?infoButton(keyIndex(v.key)):"")+'</div>').join("");
}
function dl06cP3OpenLayers(){
 if(!charts)return msg("Harita henüz hazır değil.");
 if(mode!==0)return msg("Ek göstergeler doğum haritasında seçilebilir.");
 const groups=dl06cP3LayerSections();
 if(!groups.length)return;
 let index=Math.max(0,groups.findIndex(g=>g.title===dl06cP3LayerGroup)),shownEntries=[];
 let keys=new Set(layerKeys);
 $("dl06cLayerTabs").innerHTML=groups.map((g,i)=>'<button type="button" data-dllayertab="'+i+'">'+esc(g.title)+'</button>').join("");
 $("dl06cLayerSearch").value="";
 function renderList(resetScroll=false){
  const group=groups[index];dl06cP3LayerGroup=group.title;
  shownEntries=dl06cP3Filtered(group.entries,$("dl06cLayerSearch").value);
  $("dl06cLayerRows").innerHTML=shownEntries.length?dl06cP3LayerRows(shownEntries,keys):'<p>Bu grupta sonuç bulunamadı.</p>';
  for(const [i,b] of [...$("dl06cLayerTabs").children].entries())b.setAttribute("aria-pressed",String(i===index));
  $("dl06cLayerMaster").checked=drawOptions.extras!==false;
  if(resetScroll)dl06cP3Pref.scrollTop=0;
 }
 function commit(next){
  layerPage=0;drawOptions.extras=true;saveLayers(next);applyView();
  keys=new Set(layerKeys);renderList();
 }
 $("dl06cLayerTabs").onclick=e=>{const b=e.target.closest("[data-dllayertab]");if(!b)return;index=+b.dataset.dllayertab;$("dl06cLayerSearch").value="";renderList(true);};
 $("dl06cLayerSearch").oninput=()=>renderList(true);
 $("dl06cLayerRows").onchange=e=>{
  const i=e.target.dataset.dllayer;if(i==null||!shownEntries[+i])return;
  toggleKey(keys,shownEntries[+i],e.target.checked);commit(keys);
 };
 $("dl06cLayerAll").onclick=()=>{for(const v of groups[index].entries)toggleKey(keys,v,true);commit(keys);};
 $("dl06cLayerNone").onclick=()=>{for(const v of groups[index].entries)toggleKey(keys,v,false);commit(keys);};
 $("dl06cLayerReset").onclick=()=>{if(confirm("Astrolojik göstergeler varsayılan ayarlara dönsün mü?"))commit(new Set(layerKeys.filter(k=>k==="hideHouses"||k==="hideAxes")));};
 $("dl06cLayerMaster").onchange=e=>{drawOptions.extras=e.target.checked;applyView();};
 dl06cP3OpenPrefs("indicator","Astrolojik Göstergeler");renderList(true);
}
$("layersBtn").onclick=dl06cP3OpenLayers;$("extraBtn").onclick=dl06cP3OpenLayers;

// Person slots are session views of native profiles, not another birth-record
// store. Existing saved records and backup workflows remain untouched.
let dl06cP3ActivePerson="A";
const dl06cP3Slots={A:null,B:null};
function dl06cP3Capture(){
 if(!charts||dirty)return null;
 return {...snap(),mode:0,group:0,tab:0};
}
function dl06cP3UpdatePerson(){
 const btn=$("dl06cPersonInfo");
 for(const slot of ["A","B"])$("dl06cPerson"+slot).setAttribute("aria-pressed",String(slot===dl06cP3ActivePerson));
 const name=charts?(caseName||"Adsız kişi"):"Bilgiler";
 btn.textContent="Kişi "+dl06cP3ActivePerson+" · "+name;btn.title="Kişi bilgileri ve profil seçimi";
}
function dl06cP3ValidRecord(record){
 if(!record?.p)return false;const q=record.p;
 try{jd(q.date,q.time,q.zone);return q.lat!=null&&q.lon!=null&&String(q.lat).trim()!==""&&String(q.lon).trim()!==""&&Math.abs(+q.lat)<90&&Math.abs(+q.lon)<=180;}catch{return false;}
}
function dl06cP3RestoreSlot(slot,record){
 if(!dl06cP3ValidRecord(record)){msg("Kişi bilgileri geçersiz.");return false;}
 if(dirty){msg("Önce değişen bilgileri Hesapla ile uygulayın.");return false;}
 dl06cP3Slots[dl06cP3ActivePerson]=dl06cP3Capture();
 if($("modal").open)close();
 // Native restore runs selected engine and renders the original chart. Use
 // an independent natal snapshot and avoid adding automatic history records.
 const target={...record,mode:0,group:0,tab:0};delete target.studio;
 const previousCharts=charts;restore(target,true);
 if(!charts||charts===previousCharts||dirty)return false;
 dl06cP3ActivePerson=slot;dl06cP3Slots[slot]=dl06cP3Capture();
 dl06cP3UpdatePerson();window.scrollTo(0,0);return true;
}
function dl06cP3EditPerson(slot,copy){
 if(!charts)return msg("Harita henüz hazır değil.");
 if(dirty&&slot!==dl06cP3ActivePerson)return msg("Önce değişen bilgileri Hesapla ile uygulayın.");
 if(copy&&slot!==dl06cP3ActivePerson){dl06cP3Slots[dl06cP3ActivePerson]=dl06cP3Capture();dl06cP3ActivePerson=slot;dl06cP3Slots[slot]=dl06cP3Capture();}
 if($("modal").open)close();dl06cP2Home();
 $("settings").parentElement.classList.add("open");document.body.dataset.screen="settings";
 $("settings").scrollIntoView({block:"start"});dl06cP3UpdatePerson();
}
function dl06cP3PickPerson(slot){
 if(!charts)return msg("Harita henüz hazır değil.");
 const current=slot===dl06cP3ActivePerson?dl06cP3Capture():dl06cP3Slots[slot];
 const details=current?.p?'<p><strong>'+esc(current.name||"Adsız kişi")+'</strong><br>'+esc([current.p.date,current.p.time,current.p.place].join(" · "))+'</p>':'<p>Kişi '+slot+' için henüz profil seçilmedi.</p>';
 const choices=cases.map((r,i)=>dl06cP3ValidRecord(r)?'<option value="'+i+'">'+esc([r.name,r.p.date,r.p.place].join(" · "))+'</option>':"").join("");
 show("Kişi "+slot+" · Bilgiler",details+
  '<label>İsim ara<input id="dl06cPersonSearch" type="search" placeholder="Ad veya soyad" autocomplete="off"></label>'+
  '<label>Kayıtlı kişi<select id="dl06cPersonSelect"><option value="">Kişi seçin</option>'+choices+'</select></label>'+
  '<div class="row"><button id="dl06cPersonApply" type="button">Haritayı aç</button><button id="dl06cPersonEdit" type="button">'+(slot===dl06cP3ActivePerson?"Bilgileri düzenle":current?"Bu kişiyi aç ve düzenle":"Mevcut bilgileri "+slot+"’ye kopyala ve düzenle")+'</button></div>');
 bindPersonSelectSearch($("dl06cPersonSearch"),$("dl06cPersonSelect"));
 $("dl06cPersonApply").onclick=()=>{const v=$("dl06cPersonSelect").value;if(v==="")return msg("Önce kayıtlı bir kişi seçin.");dl06cP3RestoreSlot(slot,cases[+v]);};
 $("dl06cPersonEdit").onclick=()=>{if(slot!==dl06cP3ActivePerson&&current&&!dl06cP3RestoreSlot(slot,current))return;dl06cP3EditPerson(slot,!current);};
}
function dl06cP3SelectPerson(slot){
 if(slot===dl06cP3ActivePerson||!dl06cP3Slots[slot])return dl06cP3PickPerson(slot);
 dl06cP3RestoreSlot(slot,dl06cP3Slots[slot]);
}
$("dl06cPersonA").onclick=()=>dl06cP3SelectPerson("A");
$("dl06cPersonB").onclick=()=>dl06cP3SelectPerson("B");
$("dl06cPersonInfo").onclick=()=>dl06cP3PickPerson(dl06cP3ActivePerson);
dl06cP3Slots.A=dl06cP3Capture();dl06cP3UpdatePerson();
new MutationObserver(dl06cP3UpdatePerson).observe($("chartOwner"),{childList:true,characterData:true,subtree:true});
