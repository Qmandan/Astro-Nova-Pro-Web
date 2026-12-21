// DL-06C phase 4. The native anCases archive and native ephemeris form are
// authoritative. People metadata is attached to those same records.
const dl06cP4NativeRecords=records,dl06cP4NativeActivate=dl06cP2Activate;
const dl06cP4GroupKey="anpPeopleGroupsV1",dl06cP4SlotKey="anpPeopleSlotsV1",dl06cP4CalcKey="anpCalcPrefsV1",dl06cP4OrbKey="anpOrbPrefsV1";
const dl06cP4Read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||"null")??fallback;}catch{return fallback;}};
const dl06cP4NameKey=v=>dl06cP2SearchKey(v);
const dl06cP4Profile=r=>!!r?.p&&!r.studio;
const dl06cP4Meta=r=>({id:typeof r?.dl06cMeta?.id==="string"?r.dl06cMeta.id:"",group:typeof r?.dl06cMeta?.group==="string"?r.dl06cMeta.group:"",notes:typeof r?.dl06cMeta?.notes==="string"?r.dl06cMeta.notes:""});
function dl06cP4GroupNames(value){return [...new Map((Array.isArray(value)?value:[]).filter(v=>typeof v==="string"&&v.trim()&&v.trim()!=="*"&&v.trim().length<=60).map(v=>[dl06cP4NameKey(v.trim()),v.trim()])).values()].sort((a,b)=>a.localeCompare(b,"tr"));}
let dl06cP4Groups=dl06cP4GroupNames(dl06cP4Read(dl06cP4GroupKey,[]));
function dl06cP4AllGroups(rows=cases){return dl06cP4GroupNames([...dl06cP4Groups,...rows.filter(dl06cP4Profile).map(r=>dl06cP4Meta(r).group)]);}
const dl06cP4SlotLoad=dl06cP4Read(dl06cP4SlotKey,{});
let dl06cP4SlotRefs={A:typeof dl06cP4SlotLoad?.A==="string"?dl06cP4SlotLoad.A:"",B:typeof dl06cP4SlotLoad?.B==="string"?dl06cP4SlotLoad.B:"",active:dl06cP4SlotLoad?.active==="B"?"B":"A"};
const dl06cP4Find=id=>id?cases.find(r=>dl06cP4Profile(r)&&dl06cP4Meta(r).id===id):undefined;
const dl06cP4Id=()=>typeof crypto?.randomUUID==="function"?crypto.randomUUID():"person-"+Date.now()+"-"+Math.random().toString(36).slice(2);
function dl06cP4SaveSlots(){try{localStorage.setItem(dl06cP4SlotKey,JSON.stringify(dl06cP4SlotRefs));return true;}catch{msg("Kişi seçimi bu oturumda kullanılacak.");return false;}}
function dl06cP4PartnerKey(r){return JSON.stringify([r?.name,r?.p?.date,r?.p?.time,r?.p?.zone,r?.p?.lat,r?.p?.lon,r?.p?.place,birthTimeStatus(r?.p?.birthTimeStatus)]);}
function dl06cP4ArchiveChanged(){
 // Rebuild only the native UI profile cache; preserve unaffected ring
 // selections, and fall back to native ring order if a profile disappeared.
 const old=ringProfiles.slice();ringProfiles.length=0;updateProfiles();
 for(const m of [2,4]){
  const next=orders[m].map(i=>i<5?i:5+ringProfiles.findIndex(q=>old[i-5]&&Object.keys(q).every(k=>q[k]===old[i-5][k])));
  orders[m]=next.some((v,i)=>v===4&&orders[m][i]>=5)||new Set(next).size!==next.length?(m===2?[0,1]:[0,2,1]):next;
 }
 if(cfg.partnerSource&&!cases.some(r=>r.p&&partnerID(r)===cfg.partnerSource)){
  for(const k of ["person","bd","bt","bz","bl","bo","partnerSource","partnerPlace","partnerBirthTimeStatus"])delete cfg[k];
  cfg.contactUnknownB=1;
 }
 if(stacked()&&charts)render();
}
function dl06cP4PruneSlots(){
 let changed=false;
 for(const slot of ["A","B"]){
  const id=dl06cP4SlotRefs[slot];if(id&&!dl06cP4Find(id)){dl06cP4SlotRefs[slot]="";dl06cP3Slots[slot]=null;changed=true;}
 }
 if(changed)dl06cP4SaveSlots();
}
function dl06cP4WriteArchive(next,groups=dl06cP4Groups){
 const normalized=dl06cP4GroupNames(groups);
 let oldGroups=null;
 try{
  oldGroups=localStorage.getItem(dl06cP4GroupKey);
  // Preserve native archive key and native history; no second copy of cases.
  localStorage.setItem(dl06cP4GroupKey,JSON.stringify(normalized));
  try{localStorage.setItem("anCases",JSON.stringify(next));}
  catch(err){if(oldGroups==null)localStorage.removeItem(dl06cP4GroupKey);else localStorage.setItem(dl06cP4GroupKey,oldGroups);throw err;}
 }catch{msg("Kişi arşivi kaydedilemedi; mevcut kayıtlar korundu.");return false;}
 cases=next;dl06cP4Groups=normalized;dl06cP4PruneSlots();dl06cP4ArchiveChanged();return true;
}
function dl06cP4EnsureId(r){
 if(dl06cP4Meta(r).id)return r;
 const replacement={...r,dl06cMeta:{...dl06cP4Meta(r),id:dl06cP4Id()}};
 return dl06cP4WriteArchive(cases.map(v=>v===r?replacement:v))?replacement:null;
}
const dl06cP4CalcFields=["engine","z","h","node"];
function dl06cP4CalcValid(obj){
 return !!obj&&typeof obj==="object"&&dl06cP4CalcFields.every(k=>[...fields[k].options].some(o=>o.value===obj[k]));
}
let dl06cP4CalcPrefs=dl06cP4Read(dl06cP4CalcKey,null);
if(!dl06cP4CalcValid(dl06cP4CalcPrefs))dl06cP4CalcPrefs=null;
else dl06cP4CalcPrefs=Object.fromEntries(dl06cP4CalcFields.map(k=>[k,dl06cP4CalcPrefs[k]]));
function dl06cP4ConfiguredRecord(r){
 if(!dl06cP4CalcPrefs)return r;
 const changed=dl06cP4CalcFields.some(k=>r.p[k]!==dl06cP4CalcPrefs[k]);
 return changed?{...r,p:{...r.p,...dl06cP4CalcPrefs},refs:[{},{},{},{}]}:r;
}
function dl06cP4RememberActive(){
 const slot=dl06cP3ActivePerson,r=dl06cP4Find(dl06cP4SlotRefs[slot]);
 if(r&&charts&&!dirty&&dl06cP4PartnerKey(r)!==dl06cP4PartnerKey({name:caseName,p})){
  dl06cP4SlotRefs[slot]="";dl06cP4SaveSlots();
 }
}
function dl06cP4OpenRecord(slot,r){
 if(!r||!charts)return msg("Kişi veya harita hazır değil."),false;
 if(dirty)return msg("Önce değişen bilgileri Hesapla ile uygulayın."),false;
 dl06cP4RememberActive();
 if(!dl06cP3RestoreSlot(slot,dl06cP4ConfiguredRecord(r)))return false;
 dl06cP4SlotRefs[slot]=dl06cP4Meta(r).id;dl06cP4SlotRefs.active=slot;dl06cP4SaveSlots();return true;
}
function dl06cP4Assign(slot,r,open=false){
 if(!dl06cP4Profile(r)||!dl06cP3ValidRecord(r))return msg("Geçerli kişi kaydı seçin."),false;
 if((open||slot===dl06cP3ActivePerson)&&dirty)return msg("Önce değişen bilgileri Hesapla ile uygulayın."),false;
 const saved=dl06cP4EnsureId(r);if(!saved)return false;
 if(open||slot===dl06cP3ActivePerson)return dl06cP4OpenRecord(slot,saved);
 dl06cP3Slots[slot]=structuredClone(saved);dl06cP4SlotRefs[slot]=dl06cP4Meta(saved).id;dl06cP4SaveSlots();
 return true;
}
function dl06cP4GroupOptions(selected="",filter=false){return (filter?'<option value="*">Tüm gruplar</option><option value="">Grupsuz</option>':'<option value="">Grup yok</option>')+dl06cP4AllGroups().map(v=>'<option value="'+esc(v)+'" '+(v===selected?"selected":"")+'>'+esc(v)+'</option>').join("");}
function dl06cP4PersonList(query,groupFilter,sort){
 const q=dl06cP4NameKey(query).split(/\s+/).filter(Boolean);
 const list=cases.filter(dl06cP4Profile).filter(r=>(groupFilter==="*"||dl06cP4Meta(r).group===groupFilter)&&q.every(word=>dl06cP4NameKey([r.name,r.p.date,r.p.place,dl06cP4Meta(r).group,dl06cP4Meta(r).notes].join(" ")).includes(word)));
 if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name,"tr"));
 if(sort==="date")list.sort((a,b)=>a.p.date.split(".").reverse().join("").localeCompare(b.p.date.split(".").reverse().join("")));
 return list;
}
function dl06cP4SlotLabel(slot){
 if(slot===dl06cP3ActivePerson&&charts)return caseName||"Adsız kişi";
 return dl06cP4Find(dl06cP4SlotRefs[slot])?.name||dl06cP3Slots[slot]?.name||"Kişi seçilmedi";
}
let dl06cP4Target="A",dl06cP4ListState={query:"",group:"*",sort:"recent"},dl06cP4Page=0;
function dl06cP4PeopleShell(tab,content){
 show("Kişiler",'<div class=dl06c-person-slots><button id=dl06cSlotA type=button aria-pressed="'+(dl06cP4Target==="A")+'">A · '+esc(dl06cP4SlotLabel("A"))+'</button><button id=dl06cSlotB type=button aria-pressed="'+(dl06cP4Target==="B")+'">B · '+esc(dl06cP4SlotLabel("B"))+'</button><button id=dl06cSwap type=button aria-label="A ve B kişilerini değiştir">⇄</button></div><div class=dl06c-person-tabs><button type=button id=dl06cPeopleList aria-pressed="'+(tab==="list")+'">Kişi Kütüphanesi</button><button type=button id=dl06cPeopleNew aria-pressed="'+(tab==="edit")+'">Yeni Kişi</button><button type=button id=dl06cPeopleGroups aria-pressed="'+(tab==="groups")+'">Gruplar</button></div><div id=dl06cPeopleBody>'+content+'</div>');
 $("modal").classList.add("dl06c-people");
 $("dl06cSlotA").onclick=()=>dl06cP4OpenPeople("A");$("dl06cSlotB").onclick=()=>dl06cP4OpenPeople("B");
 $("dl06cPeopleList").onclick=()=>dl06cP4OpenPeople(dl06cP4Target);
 $("dl06cPeopleNew").onclick=()=>dl06cP4EditPerson();
 $("dl06cPeopleGroups").onclick=dl06cP4OpenGroups;
 $("dl06cSwap").onclick=()=>{
  if(dirty)return msg("Önce değişen bilgileri Hesapla ile uygulayın.");
  dl06cP4RememberActive();
  const a=dl06cP4Find(dl06cP4SlotRefs.A)||(dl06cP3ActivePerson==="A"?dl06cP3Capture():dl06cP3Slots.A);
  const b=dl06cP4Find(dl06cP4SlotRefs.B)||(dl06cP3ActivePerson==="B"?dl06cP3Capture():dl06cP3Slots.B);
  if(!a||!b)return msg("Önce A ve B kişilerini seçin.");
  const slot=dl06cP3ActivePerson,other=slot==="A"?"B":"A",current=slot==="A"?a:b,opposite=slot==="A"?b:a;
  if(!dl06cP4OpenRecord(slot,opposite))return;
  dl06cP3Slots[other]=structuredClone(current);dl06cP4SlotRefs[other]=dl06cP4Meta(current).id;dl06cP4SaveSlots();dl06cP4OpenPeople(slot);
 };
}
function dl06cP4OpenPeople(slot=dl06cP3ActivePerson){
 dl06cP4Target=slot;dl06cP4PruneSlots();
 dl06cP4PeopleShell("list",'<div class=dl06c-person-filter><input type=search id=dl06cPeopleQuery aria-label="Kişi ara" placeholder="İsim, tarih, yer veya grup ara"><select id=dl06cPeopleFilter aria-label="Gruba göre filtrele">'+dl06cP4GroupOptions(dl06cP4ListState.group,true)+'</select><select id=dl06cPeopleSort aria-label="Sırala"><option value=recent>Son eklenen</option><option value=name>İsme göre</option><option value=date>Doğum tarihine göre</option></select></div><div class=dl06c-person-tools><button id=dl06cTransfer type=button>Kişi içe/dışa aktar</button><small id=dl06cPeopleCount role=status></small></div><div id=dl06cPeopleRows></div><div class=dl06c-person-tools><button type=button id=dl06cPeoplePrev>Önceki</button><span id=dl06cPeoplePage></span><button type=button id=dl06cPeopleNext>Sonraki</button></div>');
 $("dl06cPeopleQuery").value=dl06cP4ListState.query;$("dl06cPeopleFilter").value=dl06cP4ListState.group;
 if($("dl06cPeopleFilter").selectedIndex<0)$("dl06cPeopleFilter").value="*";
 $("dl06cPeopleSort").value=dl06cP4ListState.sort;
 function renderList(){
  dl06cP4ListState={query:$("dl06cPeopleQuery").value,group:$("dl06cPeopleFilter").value,sort:$("dl06cPeopleSort").value};
  const rows=dl06cP4PersonList(dl06cP4ListState.query,dl06cP4ListState.group,dl06cP4ListState.sort),pages=Math.max(1,Math.ceil(rows.length/40));
  dl06cP4Page=Math.max(0,Math.min(pages-1,dl06cP4Page));const visible=rows.slice(dl06cP4Page*40,dl06cP4Page*40+40);
  $("dl06cPeopleCount").textContent=rows.length+" / "+cases.filter(dl06cP4Profile).length+" kişi";
  $("dl06cPeoplePage").textContent=(dl06cP4Page+1)+" / "+pages;$("dl06cPeoplePrev").disabled=dl06cP4Page===0;$("dl06cPeopleNext").disabled=dl06cP4Page>=pages-1;
  $("dl06cPeopleRows").innerHTML=visible.length?visible.map((r,i)=>{
   const m=dl06cP4Meta(r),slots=["A","B"].filter(s=>m.id&&dl06cP4SlotRefs[s]===m.id);
   const info=[r.p.date,birthTimeStatus(r.p.birthTimeStatus)==="Bilinmiyor"?"Saat bilinmiyor":r.p.time,r.p.place,m.group,slots.length?"Kişi "+slots.join(" / "):"",m.notes?"Not var":""].filter(Boolean).join(" · ");
   return '<article class=dl06c-person-card><strong>'+esc(r.name)+'</strong><small>'+esc(info)+'</small><div class=dl06c-person-actions>'+[["open","Haritayı Aç"],["A","A’ya ata"],["B","B’ye ata"],["edit","Düzenle"],["note","Not"],["group","Grup"],["delete","Sil"]].map(([k,label])=>'<button type=button data-dlperson="'+i+'" data-dlact="'+k+'">'+label+'</button>').join("")+'</div></article>';
  }).join(""):'<p>Aramaya uygun kişi kaydı yok. Yeni kişi ekleyebilirsiniz.</p>';
  $("dl06cPeopleRows").onclick=e=>{
   const b=e.target.closest("[data-dlperson]");if(!b)return;const r=visible[+b.dataset.dlperson],act=b.dataset.dlact;if(!r)return;
   if(act==="open")return dl06cP4Assign(dl06cP4Target,r,true);
   if(act==="A"||act==="B"){if(dl06cP4Assign(act,r,false)&&$("modal").open){dl06cP4OpenPeople(act);msg(r.name+" · Kişi "+act+" olarak atandı.");}return;}
   if(act==="delete"){if(confirm(r.name+" silinsin mi? Kayıt arşivden kaldırılacak.")){if(dl06cP4WriteArchive(cases.filter(v=>v!==r)))dl06cP4OpenPeople(dl06cP4Target);}return;}
   dl06cP4EditPerson(r,false,act==="note"?"notes":act==="group"?"group":"");
  };
 }
 for(const id of ["dl06cPeopleQuery","dl06cPeopleFilter","dl06cPeopleSort"])$(id).addEventListener(id==="dl06cPeopleQuery"?"input":"change",()=>{dl06cP4Page=0;renderList();});
 $("dl06cPeoplePrev").onclick=()=>{dl06cP4Page--;renderList();};$("dl06cPeopleNext").onclick=()=>{dl06cP4Page++;renderList();};
 $("dl06cTransfer").onclick=dl06cP4Transfer;renderList();
}
function dl06cP4OpenGroups(){
 dl06cP4PeopleShell("groups",'<label>Yeni grup adı<input id=dl06cGroupName maxlength=60 placeholder="Örn. Aile"></label><button type=button id=dl06cGroupAdd>Grup Ekle</button><div id=dl06cGroupRows></div>');
 const groups=dl06cP4AllGroups();
 $("dl06cGroupRows").innerHTML=groups.length?groups.map((g,i)=>'<article class=dl06c-person-card><strong>'+esc(g)+'</strong><small>'+cases.filter(r=>dl06cP4Profile(r)&&dl06cP4Meta(r).group===g).length+' kişi</small><div class=dl06c-person-actions><button type=button data-dlgroup="'+i+'" data-dlga="show">Kişileri göster</button><button type=button data-dlgroup="'+i+'" data-dlga="rename">Adını değiştir</button><button type=button data-dlgroup="'+i+'" data-dlga="delete">Grubu sil</button></div></article>').join(""):"<p>Henüz grup yok.</p>";
 const allowed=(v,exclude="")=>v&&v!=="*"&&v.length<=60&&!groups.some(g=>g!==exclude&&dl06cP4NameKey(g)===dl06cP4NameKey(v));
 $("dl06cGroupAdd").onclick=()=>{const v=$("dl06cGroupName").value.trim();if(!allowed(v))return msg("Geçerli, benzersiz bir grup adı girin.");if(dl06cP4WriteArchive(cases,[...groups,v]))dl06cP4OpenGroups();};
 $("dl06cGroupRows").onclick=e=>{
  const b=e.target.closest("[data-dlgroup]");if(!b)return;const g=groups[+b.dataset.dlgroup];if(!g)return;
  if(b.dataset.dlga==="show"){dl06cP4ListState.group=g;dl06cP4ListState.query="";dl06cP4Page=0;return dl06cP4OpenPeople(dl06cP4Target);}
  let name="";
  if(b.dataset.dlga==="rename"){const v=prompt("Yeni grup adı",g);if(v===null)return;name=v.trim();if(!allowed(name,g))return msg("Geçerli, benzersiz bir grup adı girin.");}
  else if(!confirm(g+" grubu silinsin mi? Kişi kayıtları korunacak."))return;
  const next=cases.map(r=>dl06cP4Profile(r)&&dl06cP4Meta(r).group===g?{...r,dl06cMeta:{...dl06cP4Meta(r),group:name}}:r);
  if(dl06cP4WriteArchive(next,groups.filter(x=>x!==g).concat(name||[])))dl06cP4OpenGroups();
 };
}
function dl06cP4ValidateP(q){
 const keys=["date","time","place","lat","lon","zone","transit","tt","tz","z","h","node","engine","birthTimeStatus"];
 if(keys.some(k=>typeof q[k]!=="string"||q[k].length>160)||!q.place.trim()||!q.lat.trim()||!q.lon.trim()||!(Math.abs(+q.lat)<90&&Math.abs(+q.lon)<=180)||!dl06cP4CalcValid(q))throw Error("Doğum yeri, koordinatlar ve hesaplama ayarlarını kontrol edin.");
 jd(q.date,q.time,q.zone);jd(q.transit,q.tt,q.tz);
 return Object.fromEntries(keys.map(k=>[k,k==="birthTimeStatus"?birthTimeStatus(q[k]):q[k]]));
}
function dl06cP4EditPerson(record=null,fromCurrent=false,focusField=""){
 if(!charts)return msg("Hesaplama motoru henüz hazır değil.");
 const template=record||snap(),base=template.p,m=dl06cP4Meta(record);
 let selectedZone=record?.atlasTimeZone||(fromCurrent?calculatedZone:"")||"",draftDirty=false;
 const value=k=>record||fromCurrent?String(base[k]??""):"";
 const input=(key,label,placeholder="",type="text")=>'<label>'+label+'<input id="dl06cEdit_'+key+'" type="'+type+'" value="'+esc(value(key))+'" placeholder="'+esc(placeholder)+'" autocomplete="off"></label>';
 dl06cP4PeopleShell("edit",'<h3>'+esc(record?"Kişiyi Düzenle":"Yeni Kişi")+'</h3><div class=dl06c-edit-grid><label class=dl06c-full>Adı ve soyadı<input id=dl06cEdit_name maxlength=160 value="'+esc(record?.name||(fromCurrent&&caseName!=="Adsız kişi"?caseName:""))+'"></label>'+input("date","Doğum tarihi","gg.aa.yyyy")+input("time","Saat / referans saat","ss:dd:ss")+'<label class=dl06c-full>Doğum saati güvenilirliği<select id=dl06cEdit_birthTimeStatus>'+["Belirtilmemiş","Biliniyor","Yaklaşık","Bilinmiyor"].map(v=>'<option '+(birthTimeStatus(base.birthTimeStatus)===v?"selected":"")+'>'+v+'</option>').join("")+'</select></label><div id=dl06cUnknownHint hidden class=dl06c-person-note>Saat bilinmiyorsa referans saat ve UTC farkı gerekir. Bu gerçek doğum saati sayılmaz; ev ve eksenler gizlenir. <button type=button id=dl06cNoon>12:00 referans saati</button></div><div class=dl06c-full>'+input("place","Doğum yeri","Şehir, ülke")+'<button type=button id=dl06cPeopleAtlas>Şehir ve saat dilimi bul</button><div id=dl06cPeopleAtlasPanel hidden><input type=search id=dl06cAtlasQuery placeholder="Şehir, ülke veya saat dilimi"><div id=dl06cAtlasResults></div></div></div>'+input("lat","Enlem (°)","38.42")+input("lon","Boylam (°)","27.14")+input("zone","Doğum UTC farkı","+03:00")+'<div id=dl06cEditZone class=dl06c-person-note></div><label class=dl06c-full>Grup<select id=dl06cEdit_group>'+dl06cP4GroupOptions(m.group)+'</select></label><label class=dl06c-full>Not<textarea id=dl06cEdit_notes maxlength=4000 rows=4>'+esc(m.notes)+'</textarea></label></div><p id=dl06cEditStatus role=status></p><div class=dl06c-person-actions><button type=button id=dl06cEditSave>Kaydet</button><button type=button id=dl06cEditOpen>Kaydet ve Haritayı Aç</button><button type=button id=dl06cEditCancel>Vazgeç</button></div>');
 if(!record&&!fromCurrent)$("dl06cEdit_birthTimeStatus").value="Belirtilmemiş";
 const get=k=>$("dl06cEdit_"+k);
 get("group").value=m.group;
 const updateUnknown=()=>{$("dl06cUnknownHint").hidden=get("birthTimeStatus").value!=="Bilinmiyor";};
 const updateZoneDraft=()=>{
  const root=$("dl06cEditZone");root.replaceChildren();if(!selectedZone)return;
  try{
   const options=timezoneChoices(get("date").value,get("time").value,selectedZone);
   root.textContent=selectedZone+" · ";
   if(options.length===1){get("zone").value=options[0];root.append("UTC "+options[0]);}
   else if(options.length>1){if(!options.includes(get("zone").value))get("zone").value="";root.append("Çift yaşanan saat; UTC seçin. ");for(const v of options){const b=document.createElement("button");b.type="button";b.textContent=v;b.onclick=()=>{get("zone").value=v;draftDirty=true;};root.append(b);}}
   else{get("zone").value="";root.append("Atlanan yerel saat; başka saat seçin.");}
  }catch{root.textContent=selectedZone+" · Tarih ve saati kontrol edin.";}
 };
 $("dl06cPeopleBody").addEventListener("input",e=>{draftDirty=true;if([get("zone"),get("lat"),get("lon"),get("place")].includes(e.target)){selectedZone="";$("dl06cEditZone").textContent="UTC farkı elle giriliyor.";}});
 for(const k of ["date","time"])get(k).onchange=updateZoneDraft;
 get("birthTimeStatus").onchange=updateUnknown;updateUnknown();updateZoneDraft();
 $("dl06cNoon").onclick=()=>{get("time").value="12:00:00";draftDirty=true;updateZoneDraft();};
 $("dl06cPeopleAtlas").onclick=async()=>{
  const area=$("dl06cPeopleAtlasPanel");area.hidden=!area.hidden;if(area.hidden)return;
  const {default:list}=await Promise.resolve().then(()=>{init_atlas();return atlas_exports;});
  function search(){
   const q=dl06cP4NameKey($("dl06cAtlasQuery").value);
   const matches=q?list.filter(v=>dl06cP4NameKey([v[0],v[1],v[2],v[5]].join(" ")).includes(q)).sort((a,b)=>Number(dl06cP4NameKey(b[0])===q)-Number(dl06cP4NameKey(a[0])===q)||Number(b[1]==="TR")-Number(a[1]==="TR")).slice(0,40):[];
   $("dl06cAtlasResults").innerHTML=matches.length?matches.map((v,i)=>'<button type=button data-dlatlas="'+i+'">'+esc(v[0]+" · "+v[2]+" / "+v[1]+" · "+v[5])+'</button>').join(""):"<small>Şehir adı girin veya koordinatları elle yazın.</small>";
   $("dl06cAtlasResults").onclick=e=>{const b=e.target.closest("[data-dlatlas]");if(!b)return;const v=matches[+b.dataset.dlatlas];get("place").value=v[0]+", "+v[1];get("lat").value=String(v[3]);get("lon").value=String(v[4]);selectedZone=v[5];draftDirty=true;updateZoneDraft();area.hidden=true;};
  }
  $("dl06cAtlasQuery").oninput=search;search();$("dl06cAtlasQuery").focus();
 };
 function canLeave(){return !draftDirty||confirm("Kaydedilmemiş kişi değişiklikleri var. Vazgeçilsin mi?");}
 const exits=[["close",()=>close()],["dl06cSlotA",()=>dl06cP4OpenPeople("A")],["dl06cSlotB",()=>dl06cP4OpenPeople("B")],["dl06cPeopleList",()=>dl06cP4OpenPeople(dl06cP4Target)],["dl06cPeopleNew",()=>dl06cP4EditPerson()],["dl06cPeopleGroups",dl06cP4OpenGroups],["dl06cEditCancel",()=>dl06cP4OpenPeople(dl06cP4Target)]];
 for(const [id,fn] of exits)$(id).onclick=()=>{if(canLeave())fn();};
 $("dl06cSwap").disabled=true; $("modal").oncancel=e=>{if(!canLeave())e.preventDefault();};
 function save(open){
  try{
   if(open&&dirty)throw Error("Önce ana haritadaki değişen bilgileri Hesapla ile uygulayın.");
   const name=get("name").value.trim(),notes=get("notes").value.trim(),groupName=get("group").value;
   if(!name||name.length>160||notes.length>4000)throw Error("Kişi adı gerekli; not en çok 4000 karakter olabilir.");
   let q={...base};for(const k of ["date","time","place","lat","lon","zone","birthTimeStatus"])q[k]=get(k).value.trim();
   q.lat=q.lat.replace(",",".");q.lon=q.lon.replace(",",".");
   if(selectedZone){const choices=timezoneChoices(q.date,q.time,selectedZone);if(!choices.includes(q.zone))throw Error("Geçerli doğum UTC farkını seçin.");const ts=timezoneChoices(q.transit,q.tt,selectedZone);if(ts.length===1)q.tz=ts[0];else if(!ts.includes(q.tz))selectedZone="";}
   q=dl06cP4ValidateP(q);
   const sameBirth=["date","time","place","lat","lon","zone","birthTimeStatus"].every(k=>q[k]===base[k]);
   const r={...template,name,p:q,atlasTimeZone:selectedZone,refs:sameBirth&&(record||fromCurrent)?template.refs:[{},{},{},{}],mode:0,group:0,tab:0,at:new Date().toLocaleString("tr-TR"),dl06cMeta:{id:m.id||dl06cP4Id(),group:groupName,notes}};
   delete r.studio;
   if(cases.some(v=>v!==record&&dl06cP4Profile(v)&&dl06cP4PartnerKey(v)===dl06cP4PartnerKey(r)))throw Error("Bu kişi zaten arşivde bulunuyor.");
   const next=record?cases.map(v=>v===record?r:v):[r,...cases];
   if(record&&!cases.includes(record))throw Error("Kayıt değişmiş; listeyi yeniden açın.");
   if(!dl06cP4WriteArchive(next))return;
   draftDirty=false;
   if(open){dl06cP4OpenRecord(dl06cP4Target,r);return;}
   dl06cP4OpenPeople(dl06cP4Target);msg("Kişi kaydedildi.");
  }catch(err){$("dl06cEditStatus").textContent=err.message;}
 }
 $("dl06cEditSave").onclick=()=>save(false);$("dl06cEditOpen").onclick=()=>save(true);
 if(focusField)get(focusField)?.focus();
}
function dl06cP4ExportData(){
 return {format:"AstroNova1",dl06cVersion:1,groups:dl06cP4AllGroups(),profiles:cases.filter(dl06cP4Profile).map(r=>({name:r.name,p:r.p,refs:r.refs,threshold:r.threshold,eventStep:r.eventStep,atlasTimeZone:r.atlasTimeZone||"",dl06cMeta:dl06cP4Meta(r)}))};
}
function dl06cP4ImportData(data){
 if(data?.format!=="AstroNova1"||!Array.isArray(data.profiles)||data.profiles.length>5000)throw Error("Geçerli Astro Nova profil yedeği seçin.");
 const key=r=>JSON.stringify([dl06cP4NameKey(r.name),r.p.date,r.p.time,r.p.zone,+r.p.lat,+r.p.lon,birthTimeStatus(r.p.birthTimeStatus)]);
 const seen=new Set(cases.filter(dl06cP4Profile).map(key)),used=new Set(cases.map(r=>dl06cP4Meta(r).id)),incoming=[];let skipped=0;
 const groups=dl06cP4GroupNames([...dl06cP4AllGroups(),...(Array.isArray(data.groups)?data.groups:[])]);
 for(const v of data.profiles){
  if(typeof v?.name!=="string"||!v.name.trim()||v.name.length>160||!v.p)throw Error("Yedekte geçersiz kişi adı veya doğum bilgisi var.");
  const q=dl06cP4ValidateP({...v.p,birthTimeStatus:birthTimeStatus(v.p.birthTimeStatus)});
  const refs=Array.from({length:4},(_,i)=>{
   const obj=v.refs?.[i]??{};if(!obj||typeof obj!=="object"||Array.isArray(obj))throw Error("Geçersiz referans verisi.");
   return Object.fromEntries(Object.entries(obj).map(([k,n])=>{if(!/^(?:[0-9]|[12][0-9]|30)$/.test(k)||!Number.isFinite(n)||n<0||n>=360)throw Error("Geçersiz referans verisi.");return [k,n];}));
  });
  const m=dl06cP4Meta(v);if(m.notes.length>4000||m.group.length>60||m.group==="*")throw Error("Geçersiz grup veya not verisi.");
  let groupName=m.group.trim();if(groupName){const existing=groups.find(g=>dl06cP4NameKey(g)===dl06cP4NameKey(groupName));if(existing)groupName=existing;else groups.push(groupName);}
  let id=/^[A-Za-z0-9_-]{1,100}$/.test(m.id)&&!used.has(m.id)?m.id:dl06cP4Id();used.add(id);
  let atlasTimeZone="";if(typeof v.atlasTimeZone==="string"&&v.atlasTimeZone.length<=100)try{if(timezoneChoices(q.date,q.time,v.atlasTimeZone).includes(q.zone)&&timezoneChoices(q.transit,q.tt,v.atlasTimeZone).includes(q.tz))atlasTimeZone=v.atlasTimeZone;}catch{}
  const r={name:v.name.trim(),p:q,refs,threshold:[.01,.1,1,10,30,60].includes(v.threshold)?v.threshold:60,eventStep:[8,24,48,96].includes(v.eventStep)?v.eventStep:8,atlasTimeZone,mode:0,group:0,tab:0,focus:0,moving:2,angle:0,target:0,days:30,filterMode:0,at:new Date().toLocaleString("tr-TR"),dl06cMeta:{id,group:groupName,notes:m.notes}};
  if(seen.has(key(r))){skipped++;continue;}seen.add(key(r));incoming.push(r);
 }
 return {incoming,skipped,groups:dl06cP4GroupNames(groups)};
}
function dl06cP4Transfer(){
 show("Kişi içe/dışa aktar",'<div class=dl06c-person-card><strong>Astro Nova kişi yedeği</strong><small>'+cases.filter(dl06cP4Profile).length+' kişi · JSON · kişi, grup ve not bilgileri</small><div class=dl06c-person-actions><button type=button id=dl06cExportPeople>JSON dışa aktar</button><button type=button id=dl06cImportPeople>JSON içe aktar</button><input id=dl06cImportFile type=file accept=".json,application/json" hidden></div><p class=dl06c-person-note>Mevcut kayıtlar korunur. Aynı doğum kaydı tekrar eklenmez.</p></div><div class=dl06c-person-card><strong>Solar Fire</strong><small>SFcht v3 veya ZIP arşivi</small><button type=button id=dl06cImportSF>Solar Fire kişi içe aktar</button></div><div class=dl06c-person-actions><button type=button id=dl06cTransferBack>Kişi Kütüphanesi</button><button type=button id=dl06cClearPeople>Tüm kişileri sil</button></div><p id=dl06cImportStatus role=status></p>');
 $("modal").classList.add("dl06c-people");
 $("dl06cExportPeople").onclick=()=>download("AstroNova-kisiler.json",JSON.stringify(dl06cP4ExportData(),null,2));
 $("dl06cImportPeople").onclick=()=>$("dl06cImportFile").click();
 $("dl06cImportSF").onclick=()=>$("sfOpen").click();
 $("dl06cTransferBack").onclick=()=>dl06cP4OpenPeople(dl06cP4Target);
 $("dl06cClearPeople").onclick=()=>{if(confirm("Tüm kişi kayıtları silinsin mi? Kayıtlı analizler korunur. Önce JSON yedeği alabilirsiniz.")){if(dl06cP4WriteArchive(cases.filter(r=>!dl06cP4Profile(r))))dl06cP4Transfer();}};
 $("dl06cImportFile").onchange=async e=>{
  const out=$("dl06cImportStatus"),file=e.target.files[0];if(!file)return;
  try{
   if(file.size>10e6)throw Error("Kişi yedeği en çok 10 MB olabilir.");
   const result=dl06cP4ImportData(JSON.parse(await file.text()));
   if(!confirm(result.incoming.length+" yeni kişi ve ilgili gruplar eklensin mi? "+result.skipped+" tekrar atlanacak. Mevcut kayıtlar korunur."))return;
   if(dl06cP4WriteArchive([...result.incoming,...cases],result.groups)){out.textContent=result.incoming.length+" kişi aktarıldı · "+result.skipped+" tekrar atlandı.";msg(out.textContent);}
  }catch(err){out.textContent=err.message||"Geçerli bir JSON yedeği seçin.";}
  finally{e.target.value="";}
 };
}
const dl06cP4SettingsGroups={
 "engine":{title:"Hesaplama Motoru",fields:[["engine","Hesaplama motoru"]]},
 "zodiac":{title:"Zodyak ve Ayanamsa",fields:[["z","Zodyak ve ayanamsa"]]},
 "houses":{title:"Ev Sistemleri",fields:[["h","Ev sistemi"]]},
 "calculation":{title:"Astrolojik Hesaplama Tercihleri",fields:[["node","Ay düğümü"]]}
};
function dl06cP4Persist(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{msg("Tercih bu oturumda uygulanacak; tarayıcıya kaydedilemedi.");return false;}}
function dl06cP4OpenSettings(kind){
 const section=dl06cP4SettingsGroups[kind];if(!section||!charts)return msg("Hesaplama motoru hazır değil.");
 const labels={engine:{"Swiss Eph.":"Swiss Ephemeris"},z:{"Tropikal":"Tropikal","Lahiri":"Sidereal · Lahiri","Fagan-Bradley":"Sidereal · Fagan–Bradley","Raman":"Sidereal · Raman","Krishnamurti":"Sidereal · Krishnamurti"},h:{"Eşit":"Eşit Ev","Tam burç":"Tam Burç (Whole Sign)"},node:{"Gerçek":"Gerçek Ay Düğümü (True Node)","Ortalama":"Ortalama Ay Düğümü (Mean Node)"}};
 const rows=section.fields.map(([key,label])=>'<label>'+esc(label)+'<select id="dl06cSetting_'+key+'">'+[...fields[key].options].map(o=>'<option value="'+esc(o.value)+'" '+(fields[key].value===o.value?"selected":"")+'>'+esc(labels[key]?.[o.value]||o.textContent)+'</option>').join("")+'</select></label>').join("");
 const note=kind==="engine"?'<p class=dl06c-person-note>JPL/Swiss karşılaştırması ayrı teknik araçtır; bu sürümün doğrudan harita motorları yukarıdaki seçeneklerdir.</p>':kind==="calculation"?'<p class=dl06c-person-note>Referans sistemi: Jeosantrik (mevcut motor).</p>':"";
 show(section.title,rows+note+'<div class=dl06c-person-actions><button id=dl06cSettingsApply type=button>Uygula</button><button id=dl06cSettingsDefault type=button>Varsayılan</button><button id=dl06cSettingsBack type=button>Ayarlar</button></div><p id=dl06cSettingsStatus role=status></p>');
 $("modal").classList.add("dl06c-people");
 $("dl06cSettingsDefault").onclick=()=>{for(const [k] of section.fields)$("dl06cSetting_"+k).value=fields[k].options[0].value;};
 $("dl06cSettingsBack").onclick=()=>dl06cP2Open("Ayarlar");
 $("dl06cSettingsApply").onclick=()=>{
  if(dirty)return $("dl06cSettingsStatus").textContent="Önce ana haritadaki değişen bilgileri Hesapla ile uygulayın.";
  const old=Object.fromEntries(dl06cP4CalcFields.map(k=>[k,fields[k].value])),next={...old};
  for(const [k] of section.fields)next[k]=$("dl06cSetting_"+k).value;
  if(!dl06cP4CalcValid(next))return;
  for(const k of dl06cP4CalcFields)fields[k].value=next[k]; 
  if(!run(false)){for(const k of dl06cP4CalcFields)fields[k].value=old[k];run(false);return $("dl06cSettingsStatus").textContent="Tercih uygulanamadı; önceki ayarlar geri yüklendi.";}
  dl06cP4CalcPrefs=next;const stored=dl06cP4Persist(dl06cP4CalcKey,next);
  if(!$("studio").hidden)openStudio(false);
  $("dl06cSettingsStatus").textContent=stored?"Harita mevcut motorla yeniden hesaplandı; ayarlar kaydedildi.":"Harita hesaplandı; ayar bu oturumda geçerli.";
 };
}
function dl06cP4OpenOrbs(){
 show("Orb Ayarları",'<label>Analiz orbu (°)<input id=dl06cAnalysisOrb type=number min=0 max=15 step=.1 value="'+orb+'"></label><label>Harita açı çizgisi orbu (°)<input id=dl06cChartOrb type=number min=0 max=15 step=.5 value="'+drawOptions.orb+'"></label><p class=dl06c-person-note>İlgili analizlerin kendi orb ayarları korunur.</p><div class=dl06c-person-actions><button id=dl06cOrbsApply type=button>Uygula</button><button id=dl06cOrbsDefault type=button>Varsayılan</button><button id=dl06cOrbsBack type=button>Ayarlar</button></div><p id=dl06cOrbsStatus role=status></p>');
 $("modal").classList.add("dl06c-people");
 $("dl06cOrbsDefault").onclick=()=>{$("dl06cAnalysisOrb").value=1;$("dl06cChartOrb").value=6;};
 $("dl06cOrbsBack").onclick=()=>dl06cP2Open("Ayarlar");
 $("dl06cOrbsApply").onclick=()=>{
  const a=$("dl06cAnalysisOrb").value,b=$("dl06cChartOrb").value;
  if(!a.trim()||!b.trim()||![+a,+b].every(v=>Number.isFinite(v)&&v>=0&&v<=15))return $("dl06cOrbsStatus").textContent="0–15° arasında geçerli orb girin.";
  orb=+a;drawOptions.orb=+b;applyView();if(!$("studio").hidden&&$("orbs")){$("orbs").value=orb;study();}
  $("dl06cOrbsStatus").textContent=dl06cP4Persist(dl06cP4OrbKey,{analysis:orb,chart:drawOptions.orb})?"Orb ayarları kaydedildi.":"Orb ayarları bu oturumda geçerli.";
 };
}
// Native dialogs remain usable, but a draft handler never leaks into a
// later modal. Native archive history/analysis navigation is not replaced.
const dl06cP4NativeShow=show;
show=function(title,body){$("modal").oncancel=null;$("modal").classList.remove("dl06c-people","dl06c-catalog");return dl06cP4NativeShow(title,body);};
$("modal").addEventListener("close",()=>{if(!$("modal").open){$("modal").oncancel=null;$("modal").classList.remove("dl06c-people");}});
const peopleGroup=dl06cP2Catalog.find(g=>g[0]==="Kişiler");
peopleGroup[1]=[dl06cP2Native("people","Kişi Kütüphanesi","People Saved Charts"),dl06cP2Native("person-new","Yeni Kişi","New Person"),dl06cP2Native("person-groups","Gruplar","People Groups"),dl06cP2Native("person-transfer","Kişi içe/dışa aktar","Import Export Backup Solar Fire"),dl06cP2Native("saved-analysis","Kayıtlı analizler","Saved analyses"),...peopleGroup[1].filter(v=>v.id||v.key==="native:history")];
const settingsGroup=dl06cP2Catalog.find(g=>g[0]==="Ayarlar");
settingsGroup[1]=[...Object.entries(dl06cP4SettingsGroups).map(([k,v])=>dl06cP2Native("p4-settings-"+k,v.title,({engine:"Calculation Engine",zodiac:"Zodiac Ayanamsa",houses:"House Systems",calculation:"Calculation Preferences Node"})[k])),dl06cP2Native("p4-orbs","Orb Ayarları","Orbs"),dl06cP2Native("appearance","Uygulama Görünümü","Appearance theme")];
dl06cP2Activate=function(item){
 if(!item)return;const key=item.key;
 if(key==="native:people")return dl06cP4OpenPeople();
 if(key==="native:person-new"){dl06cP4Target=dl06cP3ActivePerson;return dl06cP4EditPerson();}
 if(key==="native:person-groups")return dl06cP4OpenGroups();
 if(key==="native:person-transfer")return dl06cP4Transfer();
 if(key==="native:saved-analysis"){
  const list=cases.filter(r=>r.studio);
  show("Kayıtlı analizler",list.length?list.map((r,i)=>'<article class=dl06c-person-card><strong>'+esc(r.name)+'</strong><small>'+esc(r.at||"")+'</small><div class=dl06c-person-actions><button type=button data-dlanalysis="'+i+'">Analizi aç</button><button type=button data-dlanalysisdel="'+i+'">Sil</button></div></article>').join(""):"<p>Henüz kayıtlı analiz yok.</p>");
  $("modal").classList.add("dl06c-people");$("modal").querySelectorAll("[data-dlanalysis]").forEach(b=>b.onclick=()=>restore(list[+b.dataset.dlanalysis]));
  $("modal").querySelectorAll("[data-dlanalysisdel]").forEach(b=>b.onclick=()=>{const r=list[+b.dataset.dlanalysisdel];if(r&&confirm(r.name+" kaydı silinsin mi?")&&dl06cP4WriteArchive(cases.filter(v=>v!==r)))dl06cP2Activate(item);});
  return;
 }
 if(key.startsWith("native:p4-settings-"))return dl06cP4OpenSettings(key.slice("native:p4-settings-".length));
 if(key==="native:p4-orbs")return dl06cP4OpenOrbs();
 return dl06cP4NativeActivate(item);
};
$("nav").children[3].onclick=()=>dl06cP4OpenPeople();
$("save").onclick=()=>{if((!charts||dirty)&&!run(false))return;dl06cP4Target=dl06cP3ActivePerson;dl06cP4EditPerson(null,true);};
function dl06cP4SelectSlot(slot){
 if(slot===dl06cP3ActivePerson)return dl06cP4OpenPeople(slot);
 const saved=dl06cP4Find(dl06cP4SlotRefs[slot]);
 if(saved)return dl06cP4OpenRecord(slot,saved);
 if(dl06cP3Slots[slot])return dl06cP4OpenRecord(slot,dl06cP3Slots[slot]);
 dl06cP4OpenPeople(slot);
}
$("dl06cPersonA").onclick=()=>dl06cP4SelectSlot("A");
$("dl06cPersonB").onclick=()=>dl06cP4SelectSlot("B");
$("dl06cPersonInfo").onclick=()=>dl06cP4OpenPeople(dl06cP3ActivePerson);
$("dl06cGeneralSettings").onclick=()=>dl06cP2Open("Ayarlar");
dl06cP4PruneSlots();
const dl06cP4SavedOrbs=dl06cP4Read(dl06cP4OrbKey,null);
if(dl06cP4SavedOrbs&&[dl06cP4SavedOrbs.analysis,dl06cP4SavedOrbs.chart].every(v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=15)){orb=dl06cP4SavedOrbs.analysis;drawOptions.orb=dl06cP4SavedOrbs.chart;applyView();}
if(charts&&!location.hash){
 const active=dl06cP4Find(dl06cP4SlotRefs[dl06cP4SlotRefs.active]);
 if(active)dl06cP3RestoreSlot(dl06cP4SlotRefs.active,dl06cP4ConfiguredRecord(active));
 else if(dl06cP4CalcPrefs){for(const k of dl06cP4CalcFields)fields[k].value=dl06cP4CalcPrefs[k];run(false);}
}
