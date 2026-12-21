// DL-06C integration phase 2: navigation and shell only. All calculation and chart-renderer calls use original routes.
const dl06cP2Entry = (id,label) => ({key:"analysis:"+id, id, label:label||titles[id-1], english:typeof analysisEnglish==="undefined"?"":analysisEnglish[id-1]||""});
const dl06cP2Native = (key,label,english="") => ({key:"native:"+key,label,english});
const dl06cP2Pages = (ids)=>ids.map(id=>dl06cP2Entry(id));
const dl06cP2Catalog = [
 ["Kişiler",[dl06cP2Native("people","Kişi Kütüphanesi","People Saved Charts"),dl06cP2Native("sf","Solar Fire kişi içe aktar","SFcht import"),dl06cP2Entry(45,"Analiz Arşivi / Raporlar"),dl06cP2Entry(68),dl06cP2Native("history","Harita Geçmişi","History")]],
 ["Haritalar",[dl06cP2Native("mode-0","Doğum Haritası","Natal Chart"),dl06cP2Native("mode-1","Transit","Transit"),dl06cP2Entry(61,"Transit Animasyonu"),dl06cP2Native("mode-2","Çift Harita","Biwheel"),dl06cP2Native("mode-4","Üçlü Harita","Triwheel"),dl06cP2Entry(66,"Dörtlü Harita"),dl06cP2Entry(37,"Çoklu Harita Karşılaştırması"),dl06cP2Entry(24,"Sekonder Progresyon"),dl06cP2Entry(25),dl06cP2Entry(64),dl06cP2Entry(22,"Solar Arc"),dl06cP2Entry(71),dl06cP2Entry(65),dl06cP2Entry(21,"Solar Return"),dl06cP2Entry(23,"Lunar Return"),dl06cP2Entry(54),dl06cP2Entry(55),dl06cP2Entry(26,"Sinastri"),dl06cP2Entry(50,"Kompozit"),dl06cP2Entry(51,"Davison"),dl06cP2Entry(42,"Horary · Soru Haritası"),dl06cP2Entry(53,"Relokasyon Haritası"),dl06cP2Entry(28,"Vedik Varga Haritaları (D1–D12)"),dl06cP2Entry(27),dl06cP2Entry(52),dl06cP2Entry(56)]],
 ["Öngörüler",[dl06cP2Entry(19,"Kesin Temaslar · Transit–Transit"),dl06cP2Entry(20,"Kesin Temaslar · Transit–Natal"),...dl06cP2Pages([38,39,48,67,62,18,47,16])]],
 ["Rektifikasyon",dl06cP2Pages([63,69])],
 ["Uranyen",[dl06cP2Entry(17,"Uranyen Kadranlar"),dl06cP2Entry(7,"Formül Atölyesi"),dl06cP2Entry(40,"Asteroitler ve küçük cisimler")]],
 ["Geleneksel",dl06cP2Pages([13,14,6,49,43,15,58])],
 ["Vedik Astroloji",dl06cP2Pages([29,30,31,32,33,34,35,36])],
 ["Medikal",[dl06cP2Entry(75,"Medikal Astroloji")]],
 ["Element ve Mizaç",dl06cP2Pages([11,12])],
 ["Astrocoğrafya",dl06cP2Pages([44,72,57])],
 ["Araçlar",[...dl06cP2Pages([46,70,8,9,73]),dl06cP2Native("compare","Karşılaştırma ve test sonuçları")]],
 ["Kütüphane",[dl06cP2Native("dictionary","Anahtar Kelimeler ve Sözlük","Dictionary"),dl06cP2Entry(74,"Kaynaklar")]],
 ["Ayarlar",[dl06cP2Native("settings","Hesaplama Ayarları","Calculation settings"),dl06cP2Native("appearance","Uygulama Görünümü","Appearance theme")]]
];
const dl06cP2Tables = [["Harita Tabloları",dl06cP2Pages([1,2,3,4,5,10,41,59,60])]];
function dl06cP2SearchKey(value){return String(value??"").toLocaleLowerCase("tr-TR").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").trim();}
function dl06cP2Filter(groups,category,query){
 const words=dl06cP2SearchKey(query).split(/\s+/).filter(Boolean);
 return groups.flatMap(([name,items])=>{
  if(category&&name!==category)return [];
  const entries=items.filter(item=>words.every(word=>dl06cP2SearchKey(name+" "+item.label+" "+item.english).includes(word)));
  return entries.length?[[name,entries]]:[];
 });
}
function dl06cP2Theme(theme){
 const value=theme==="light"?"light":"dark";
 document.body.dataset.anpShellTheme=value;
 const btn=$("dl06cTheme");
 if(btn){btn.textContent=value==="dark"?"☀":"☾";btn.setAttribute("aria-label",value==="dark"?"Açık tema":"Koyu tema");btn.title=btn.getAttribute("aria-label");}
 try{localStorage.setItem("anpShellTheme",value);}catch{}
}
function dl06cP2Home(){
 openStudio(false);
 $("settings").parentElement.classList.remove("open");
 document.body.dataset.screen="chart";window.scrollTo(0,0);
}
const dl06cP2OriginalCompare=$("nav").children[2]?.onclick;
function dl06cP2Activate(item){
 if(!item)return;
 // Native modal gets closed before opening any existing target.
 if($("modal").open)close();
 $("modal").classList.remove("dl06c-catalog");
 if(item.id){launchTools(item.id);return;}
 switch(item.key){
 case "native:mode-0":
 case "native:mode-1":
 case "native:mode-2":
 case "native:mode-4":{
  if(!charts)return msg("Hesaplama motoru henüz hazır değil.");
  dl06cP2Home();
  const index={"native:mode-0":0,"native:mode-1":1,"native:mode-2":3,"native:mode-4":4}[item.key];
  const target=$("modes").children[index];
  if(!target)return msg("Harita modeli yüklenemedi.");
  target.click();return;
 }
 case "native:people":records(false);return;
 case "native:history":records(true);return;
 case "native:sf":$("sfOpen").click();return;
 case "native:dictionary":openDictionary();return;
 case "native:compare":if(dl06cP2OriginalCompare)dl06cP2OriginalCompare();return;
 case "native:settings":
  openStudio(false);$("settings").parentElement.classList.add("open");document.body.dataset.screen="settings";$("settings").scrollIntoView({block:"start"});return;
 case "native:appearance":
  show("Uygulama Görünümü",'<div class="row"><button id="dl06cDark" type="button">Koyu</button><button id="dl06cLight" type="button">Açık</button></div>');
  $("dl06cDark").onclick=()=>dl06cP2Theme("dark");
  $("dl06cLight").onclick=()=>dl06cP2Theme("light");return;
 }
}
function dl06cP2Open(initial="",tableOnly=false){
 const groups=tableOnly?dl06cP2Tables:dl06cP2Catalog;
 const title=tableOnly?"Harita Tabloları":initial==="Haritalar"?"Haritalar":"Modüller";
 let category=initial;
 const chips=tableOnly?"":'<div id="dl06cChips" aria-label="Modül kategorileri">'+["",...groups.map(g=>g[0])].map(name=>'<button type="button" data-dlcategory="'+esc(name)+'" aria-pressed="'+String(name===category)+'">'+esc(name||"Tümü")+"</button>").join("")+"</div>";
 show(title,'<input id="dl06cQuery" type="search" placeholder="Modül veya teknik ara…" aria-label="Modül ara">'+chips+'<div id="dl06cModuleGroups"></div>');
 const m=$("modal"),query=$("dl06cQuery"),result=$("dl06cModuleGroups");
 m.classList.add("dl06c-catalog");
 const lookup=new Map(groups.flatMap(g=>g[1].map(item=>[item.key,item])));
 function renderList(){
  const filtered=dl06cP2Filter(groups,category,query.value);
  result.innerHTML=filtered.length?filtered.map(([name,items])=>'<section><h4>'+esc(name)+'</h4><div class="dl06c-grid">'+items.map(item=>'<button type="button" class="dl06c-tile" data-dlroute="'+esc(item.key)+'"><span>'+esc(item.label)+'</span><span aria-hidden="true" class="dl06c-arrow">›</span></button>').join("")+"</div></section>").join(""):'<p class="dl06c-subtitle">Sonuç bulunamadı.</p>';
 }
 $("dl06cChips")?.addEventListener("click",e=>{
  const button=e.target.closest("[data-dlcategory]");if(!button)return;category=button.dataset.dlcategory;
  for(const b of $("dl06cChips").children)b.setAttribute("aria-pressed",String(b===button));
  query.value="";renderList();result.scrollIntoView({block:"nearest"});
 });
 query.addEventListener("input",renderList);
 query.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();result.querySelector("[data-dlroute]")?.click();}});
 result.addEventListener("click",e=>{const b=e.target.closest("[data-dlroute]");if(b)dl06cP2Activate(lookup.get(b.dataset.dlroute));});
 renderList();m.scrollTop=0;
}
// Maintain original header child ordering because go()/openStudio() rely on original index 1.
const dl06cP2Nav=$("nav");
dl06cP2Nav.children[1].innerHTML=icon("grid")+" Modüller";
dl06cP2Nav.children[1].onclick=()=>dl06cP2Open();
dl06cP2Nav.children[3].innerHTML=icon("folder")+" Kişiler";
const dl06cMapsButton=document.createElement("button");dl06cMapsButton.type="button";dl06cMapsButton.innerHTML=icon("compare")+" Haritalar";dl06cMapsButton.onclick=()=>dl06cP2Open("Haritalar");dl06cP2Nav.append(dl06cMapsButton);
const dl06cDockMaps=$("phoneDock").querySelector('[data-mobile="compare"]');
if(dl06cDockMaps)dl06cDockMaps.innerHTML=icon("compare")+"<span>Haritalar</span>";
// Intercept the two new shell routes before the existing delegated mobile handler.
// Its untouched chart/dial actions still run normally.
document.addEventListener("click",event=>{
 const b=event.target.closest("#phoneDock [data-mobile]");
 if(!b)return;
 if(b.dataset.mobile==="compare"||b.dataset.mobile==="tools"){
  event.preventDefault();event.stopImmediatePropagation();menuState(false);dl06cP2Open(b.dataset.mobile==="compare"?"Haritalar":"");
 }
},true);
$("dl06cTables").onclick=()=>dl06cP2Open("",true);
$("dl06cTheme").onclick=()=>dl06cP2Theme(document.body.dataset.anpShellTheme==="dark"?"light":"dark");
$("modal").addEventListener("close",()=>{$("modal").classList.remove("dl06c-catalog");});
let dl06cP2SavedTheme="dark";try{dl06cP2SavedTheme=localStorage.getItem("anpShellTheme")||"dark";}catch{}
dl06cP2Theme(dl06cP2SavedTheme);
