const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const template=read('src/index.template.html'),js=read('src/ui/dl06c-chart-ui.js'),css=read('src/ui/dl06c-chart-ui.html');
for(const id of ['dl06cPreferences','dl06cPersonA','dl06cPersonB','dl06cExitFull','dl06cLayerRows','dl06cViewTabs'])assert(template.includes('id='+id),id);
for(const ext of ['html','js'])assert(template.includes('ANP-INCLUDE:src/ui/dl06c-chart-ui.'+ext));
assert(template.indexOf('id=wheel')<template.indexOf('id=viewBar'),'place view controls below original wheel');
assert(css.includes('#dl06cPreferences [hidden]{display:none!important}'));
assert(css.includes('overscroll-behavior:contain'));
assert(css.includes('#chart.max #dl06cExitFull'));
assert(!js.includes('swe_calc')&&!js.includes('svgLayers(')&&!js.includes('createElementNS('),'UI must use native renderer');
class E {
 constructor(){this.children=[];this.attrs={};this.dataset={};this.hidden=false;this.open=false;this.value='';this.checked=false;this.scrollTop=10;this._innerHTML='';this._text='';this.classList={contains:x=>this.classes.has(x)};this.classes=new Set();this.handlers={};}
 set innerHTML(v){this._innerHTML=v;this.children=[...v.matchAll(/data-(?:dlviewtab|dllayertab)="(\d+)"/g)].map(()=>new E())}
 get innerHTML(){return this._innerHTML}
 set textContent(v){this._text=v}get textContent(){return this._text}
 append(v){this.children.push(v)}querySelector(q){return q==='summary'?{textContent:this.summary}:this.bar}
 setAttribute(k,v){this.attrs[k]=v}getAttribute(k){return this.attrs[k]}
 addEventListener(k,cb){this.handlers[k]=cb}
 showModal(){this.open=true}close(){this.open=false;this.handlers.close?.()}
 focus(){}scrollIntoView(){}click(){this.onclick?.()}
}
const els=new Map(),$=id=>{if(!els.has(id))els.set(id,new E());return els.get(id)};
$('vpFields').children=['Gezegen etiketleri','Ek gösterge etiketleri','Evler ve eksenler','Açı çizgileri'].map(summary=>Object.assign(new E(),{summary}));
$('drawPrefs').bar=new E();$('settings').parentElement=new E();$('settings').parentElement.classList.add=()=>{};
$('controls').children=[new E(),new E(),new E()];$('controls').children[2].onclick=()=>{const cl=$('chart').classes;cl.has('max')?cl.delete('max'):cl.add('max')};
const stars=['Fomalhaut','Regulus','Aldebaran','Antares'].map(name=>({name,key:'star:'+name,tag:'✦',invert:false}));
const g=[{title:'Gezegenler ve harita çizgileri',entries:[{key:'hide0',name:'Güneş',tag:'☉',invert:true},{key:'hideHouses',name:'Evler',tag:'E',invert:true}]},{title:'Kraliyet yıldızları',entries:stars},{title:'Behennyan yıldızları',entries:[{name:'Algol',key:'star:Algol',tag:'✦',invert:false}]}];
const makeRecord=(name,date)=>({name,p:{date,time:'12:00',place:'İzmir',zone:'3',lat:'38',lon:'27'},mode:0,group:0,tab:0});
const A=makeRecord('A','2000-01-01'),B=makeRecord('B','2001-01-01');
let ctx;const calls=[];ctx=vm.createContext({$,charts:[1],dirty:false,mode:0,layerKeys:[],drawOptions:{extras:true},layerPage:0,caseName:A.name,p:A.p,cases:[A,B],document:{body:{dataset:{}}},window:{scrollTo(){}},MutationObserver:class{observe(){}},confirm:()=>true,msg:t=>calls.push('msg:'+t),esc:String,
 viewPanel(v){$('drawPrefs').hidden=!v;$('viewOpen').setAttribute('aria-expanded',String(v))},syncView(){},applyView(){calls.push('applyView')},layerCatalog:()=>({groups:g}),dl06cP2SearchKey:v=>String(v).toLowerCase(),infoButton:()=>'<button>info</button>',keyIndex:()=>0,
 toggleKey:(set,v,on)=>{on!==v.invert?set.add(v.key):set.delete(v.key)},saveLayers:set=>{ctx.layerKeys=[...set];calls.push('saveLayers')},jd:()=>2451545,snap:()=>makeRecord(ctx.caseName,ctx.p.date),restore(r,old){assert(old);ctx.charts=[2];ctx.caseName=r.name;ctx.p=r.p;calls.push('restore:'+r.name)},close(){ $('modal').open=false},show(t,h){$('modal').open=true;$('modal').innerHTML=h},bindPersonSelectSearch(){},dl06cP2Home(){calls.push('home')}});
const run=s=>vm.runInContext(s,ctx);run(js);
assert($('viewSavePersonal').hidden&&$('viewLoadPersonal').hidden);
$('viewOpen').click();assert($('dl06cPreferences').open);assert($('dl06cIndicators').hidden);assert(!$('dl06cViewMount').hidden);
run('dl06cP3ViewTab(2)');assert.deepEqual($('vpFields').children.map(x=>x.hidden),[true,false,true,true]);assert($('drawPrefs').bar.hidden);
$('dl06cPrefClose').click();assert(!$('dl06cPreferences').open);assert($('drawPrefs').hidden);
$('layersBtn').click();assert(!$('dl06cIndicators').hidden);assert($('dl06cViewMount').hidden);
const evt=(attr,i)=>({target:{closest:()=>({dataset:{[attr]:String(i)}})}});
$('dl06cLayerTabs').onclick(evt('dllayertab',1));
assert.equal(($('dl06cLayerRows').innerHTML.match(/data-dllayer=/g)||[]).length,4);
assert(!$('dl06cLayerRows').innerHTML.includes('Algol'));
$('dl06cLayerRows').onchange({target:{dataset:{dllayer:'0'},checked:true}});assert(ctx.layerKeys.includes('star:Fomalhaut'));
$('dl06cLayerSearch').value='reg';$('dl06cLayerSearch').oninput();assert.equal(($('dl06cLayerRows').innerHTML.match(/data-dllayer=/g)||[]).length,1);
$('dl06cPrefClose').click();$('layersBtn').click();assert.equal(($('dl06cLayerRows').innerHTML.match(/data-dllayer=/g)||[]).length,4);$('dl06cPrefClose').click();
$('viewOpen').click();$('dl06cViewFull').click();assert($('chart').classes.has('max'));assert(!$('dl06cPreferences').open);
$('viewOpen').click();assert(!$('chart').classes.has('max'));assert(!$('dl06cPreferences').open);
run('dl06cP3SetFull(true)');$('dl06cExitFull').click();assert(!$('chart').classes.has('max'));
$('dl06cPersonB').click();assert($('modal').open);$('dl06cPersonSelect').value='1';$('dl06cPersonApply').click();assert.equal(ctx.caseName,'B');assert.equal($('dl06cPersonB').attrs['aria-pressed'],'true');
$('dl06cPersonA').click();assert.equal(ctx.caseName,'A');assert.equal($('dl06cPersonA').attrs['aria-pressed'],'true');
ctx.dirty=true;$('dl06cPersonB').click();assert.equal(ctx.caseName,'A');assert(calls.some(x=>x.startsWith('msg:Önce değişen')));
console.log('PASS UI phase 3: native view settings, isolated indicator tabs, four royal stars, native toggle, search, reset visibility, fullscreen exit, A/B native snapshot restore and dirty-form protection.');
