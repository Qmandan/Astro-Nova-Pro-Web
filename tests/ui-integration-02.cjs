const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const template=fs.readFileSync(path.join(root,'src/index.template.html'),'utf8');
const app=fs.readFileSync(path.join(root,'src/ui/app.js'),'utf8');
const shell=fs.readFileSync(path.join(root,'src/ui/dl06c-shell.js'),'utf8');
const theme=fs.readFileSync(path.join(root,'src/ui/dl06c-shell.html'),'utf8');
const titleLiteral=app.match(/var titles = ("[^"]+")\.split\s*\(/)?.[1];
assert(titleLiteral,'Original title registry is missing');
const titles=JSON.parse(titleLiteral).split('|');assert.equal(titles.length,75);
assert(template.includes('<!-- ANP-INCLUDE:src/ui/dl06c-shell.html -->'));
assert(template.includes('<!-- ANP-INCLUDE:src/ui/dl06c-shell.js -->'));
const dock=template.match(/<div id=phoneDock>(.*?)<\/div>/s)[1];
assert.deepEqual([...dock.matchAll(/data-mobile=(\w+)[^>]*>([^<]+)<\/button>/g)].map(m=>[m[1],m[2]]),[['chart','Harita'],['compare','Haritalar'],['dial','Uranyen'],['tools','Modüller']]);
assert(theme.includes('grid-template-columns:repeat(4,minmax(0,1fr))'));
assert(theme.includes('body>main[hidden],#studio[hidden]{display:none!important}'));
class E{constructor(){this.children=[];this.attrs={};this.value='';this.dataset={};this.innerHTML='';this.open=false;this.handlers={};this.classes=new Set();this.classList={add:x=>this.classes.add(x),remove:x=>this.classes.delete(x)};}
 setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}append(x){this.children.push(x)}
 addEventListener(k,fn){this.handlers[k]=fn}querySelector(q){if(q==='[data-mobile="compare"]')return this.mapButton;return null}
 click(){this.onclick?.()}scrollIntoView(){}focus(){}}
const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new E());return els.get(id);};
get('nav').children=Array.from({length:6},()=>new E());const calls=[];
get('nav').children[2].onclick=()=>calls.push('compare');get('phoneDock').mapButton=new E();
get('modes').children=Array.from({length:5},(_,i)=>{let b=new E();b.onclick=()=>calls.push('mode:'+i);return b;});
get('settings').parentElement=new E();get('sfOpen').onclick=()=>calls.push('sf');
const doc={body:new E(),listeners:[],createElement:()=>new E(),addEventListener(type,fn,capture){this.listeners.push({type,fn,capture})}};
const prefs=new Map(),ctx=vm.createContext({console,titles,analysisEnglish:titles.map((x,i)=>i===20?'Solar Return':x),$:get,icon:k=>'<svg></svg>',esc:x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),document:doc,localStorage:{getItem:k=>prefs.get(k),setItem:(k,v)=>prefs.set(k,v)},window:{scrollTo(){}},charts:[1],openStudio:x=>calls.push('studio:'+x),launchTools:id=>calls.push('page:'+id),records:x=>calls.push('records:'+x),openDictionary:()=>calls.push('dictionary'),menuState(){},msg:x=>calls.push('msg:'+x),show:(t,h)=>{get('modal').open=true;get('modal').title=t;get('modal').innerHTML=h;get('dl06cQuery').value='';},close:()=>{get('modal').open=false;}});
const run=q=>vm.runInContext(q,ctx);
run(shell);
const all=JSON.parse(run('JSON.stringify([...dl06cP2Catalog,...dl06cP2Tables].flatMap(g=>g[1]).filter(x=>x.id).map(x=>x.id).sort((a,b)=>a-b))'));
assert.deepEqual(all,Array.from({length:75},(_,i)=>i+1));
assert.equal(run('dl06cP2Catalog.length'),13);
assert.equal(run('dl06cP2Catalog[1][1].length'),26);
assert.equal(run('dl06cP2Catalog[1][1][dl06cP2Catalog[1][1].findIndex(x=>x.key==="native:mode-1")+1].id'),61);
assert.equal(run('dl06cP2Filter(dl06cP2Catalog,"Haritalar","solar return")[0][1][0].id'),21);
assert.equal(run('dl06cP2Filter(dl06cP2Catalog,"Haritalar","dortlu")[0][1][0].id'),66);
assert.equal(run('dl06cP2Catalog[1][1][0].key'),'native:mode-0');
assert.equal(run('dl06cP2Filter(dl06cP2Catalog,"Haritalar","natal chart")[0][1][0].key'),'native:mode-0');
assert.equal(run('dl06cP2Filter(dl06cP2Catalog,"Haritalar","dogum haritasi")[0][1][0].key'),'native:mode-0');
assert.equal(run('dl06cP2Catalog.some(g=>g[0]==="İlişkiler")'),false);
for(const [name,id] of [['sinastri',26],['kompozit',50],['davison',51],['horary',42],['transit animasyonu',61],['coklu harita',37],['relokasyon',53],['varga',28]])assert.equal(run('dl06cP2Filter(dl06cP2Catalog,"Haritalar",'+JSON.stringify(name)+')[0][1][0].id'),id);
for(const n of all)run('dl06cP2Activate(dl06cP2Entry('+n+'))');
assert.deepEqual(calls.splice(0),all.map(id=>'page:'+id));
run('dl06cP2Activate(dl06cP2Native("mode-0","Doğum Haritası"));dl06cP2Activate(dl06cP2Native("mode-2","Çift Harita"));dl06cP2Activate(dl06cP2Native("mode-1","Transit"));dl06cP2Activate(dl06cP2Native("mode-4","Üçlü Harita"));');
assert.deepEqual(calls.filter(x=>x.startsWith('mode:')),['mode:0','mode:3','mode:1','mode:4']);calls.length=0;
run('dl06cP2Activate(dl06cP2Native("people","Kişiler"));dl06cP2Activate(dl06cP2Native("history","Geçmiş"));dl06cP2Activate(dl06cP2Native("sf","İçe aktar"));dl06cP2Activate(dl06cP2Native("dictionary","Sözlük"));dl06cP2Activate(dl06cP2Native("compare","Karşılaştırma"));');
assert.deepEqual(calls,['records:false','records:true','sf','dictionary','compare']);calls.length=0;
run('dl06cP2Open("Haritalar")');
assert.equal(get('modal').title,'Haritalar');assert.equal((get('dl06cModuleGroups').innerHTML.match(/data-dlroute=/g)||[]).length,26);assert(!get('dl06cModuleGroups').innerHTML.includes('Öngörüler'));
get('dl06cTables').onclick();assert.equal(get('modal').title,'Harita Tabloları');assert.equal((get('dl06cModuleGroups').innerHTML.match(/data-dlroute=/g)||[]).length,9);
const interceptor=doc.listeners.find(x=>x.type==='click'&&x.capture);assert(interceptor);
for(const type of ['compare','tools']){let stopped=false;interceptor.fn({target:{closest:()=>({dataset:{mobile:type}})},preventDefault(){},stopImmediatePropagation(){stopped=true}});assert(stopped);assert.equal(get('modal').title,type==='compare'?'Haritalar':'Modüller');}
get('dl06cTheme').onclick();assert.equal(doc.body.dataset.anpShellTheme,'light');assert.equal(prefs.get('anpShellTheme'),'light');
get('dl06cTheme').onclick();assert.equal(doc.body.dataset.anpShellTheme,'dark');
console.log('PASS UI phase 2: four shortcuts, 13 categories, 26 real chart models, all 75 unique existing analysis routes, Turkish/English search, native routing and theme persistence.');
