const medLillyR=(()=>{
/* MED51Q: provisional historical rule primitives, not a complete Lilly chart engine. */
'use strict';
const norm=x=>((x%360)+360)%360;
const pairs=[[1,-1],[-1,-1],[1,1],[-1,1]];
function longitude(x){if(!Number.isFinite(x))throw new TypeError('Missing longitude');return norm(x);}
function signQuality(x){return pairs[Math.floor(longitude(x)/30)%4].slice();}
function quarterQuality(x){return [[1,1],[1,-1],[-1,-1],[-1,1]][Math.floor(longitude(x)/90)].slice();}
function moonPhase(sun,moon){return quarterQuality(longitude(moon)-longitude(sun));}
function combine(a,b){return a.map((v,i)=>Math.sign(v+b[i]));}
function score(rows){
 const totals=[0,0,0,0];let missing=false,active=0;
 for(const r of rows){const w=r.weight??1;if(!Number.isInteger(w)||w<0||w>1000)throw new RangeError('Invalid weight');if(!w)continue;
 if(!Array.isArray(r.quality)||r.quality.length!==2||r.quality.some(x=>![-1,0,1].includes(x))){missing=true;continue;}
 const [h,m]=r.quality;active+=w*(Math.abs(h)+Math.abs(m));totals[0]+=Math.max(h,0)*w;totals[1]+=Math.max(-h,0)*w;totals[2]+=Math.max(m,0)*w;totals[3]+=Math.max(-m,0)*w;
 }
 const [hot,cold,wet,dry]=totals;const heat=hot-cold,moisture=wet-dry;
 return {hot,cold,wet,dry,heat,moisture,missing,result:missing||!active?'Yetersiz veri':[['Sevdavî','Soğuk','Balgamî'],['Kuru','Mutedil','Nemli'],['Safravî','Sıcak','Demevî']][Math.sign(heat)+1][Math.sign(moisture)+1]};
}
function orientation(sun,planet){const d=norm(longitude(sun)-longitude(planet));return d===0||d===180?null:d<180?'oriental':'occidental';}
function orbLimit(a,b,profile='A'){const profiles={A:[17,12.5,7,8,7.5,12,10],B:[15,12,7,7,7,9,9]};const p=profiles[profile];if(!p||!Number.isInteger(a)||!Number.isInteger(b)||p[a]===undefined||p[b]===undefined)throw new RangeError('Invalid orb input');return (p[a]+p[b])/2;}
function addLordContributors(rows,pos,primary,ids){
 const out=rows.slice();const seen=new Set();
 for(const i of ids){if(!Number.isInteger(i)||i<0||i>6||i===primary||seen.has(i))continue;seen.add(i);
 const row=chartRows(pos,-1,i,'A').find(r=>r.id==='lord');
 out.push({...row,id:`co-lord-${i}`,label:["Güneş","Ay","Merkür","Venüs","Mars","Jüpiter","Satürn"][i]+" / ek hâkim gezegen (manuel)",weight:0});}
 return out;
}
function chartRows(pos,ruler, lord=-1, profile="A", houses=null, ascOrb=1){
 if(!Number.isFinite(ascOrb)||ascOrb<0||ascOrb>15)throw new RangeError("Invalid ASC orb");
 const q=i=>Number.isFinite(pos[i])?signQuality(pos[i]):null;
 const pq=i=>{if(!q(i)||!q(0))return null;if(i===0)return quarterQuality(pos[0]);if(i===1)return moonPhase(pos[0],pos[1]);const o=orientation(pos[0],pos[i]);return o?({2:[[1,0],[0,-1]],3:[[1,1],[0,1]],4:[[1,-1],[0,-1]],5:[[1,1],[0,1]],6:[[-1,1],[0,-1]]}[i]||[])[o==="oriental"?0:1]||null:null;};
 const combined=i=>q(i)&&pq(i)?combine(q(i),pq(i)):null;
 const rows=[{id:"asc",label:"Yükselen",quality:q(29)},{id:"ruler",label:"ASC yöneticisi",quality:combined(ruler),weight:ruler===lord&&lord>=0?3:1},{id:"moon",label:"Ay ve fazı",quality:combined(1),weight:houses?.[1]===1?2:1},{id:"sun",label:"Güneş / mevsim",quality:pq(0)},{id:"lord",label:"Hâkim gezegen",quality:lord===ruler&&lord>=0?[0,0]:combined(lord),weight:lord===ruler&&lord>=0?0:1}];
 if(houses!==null){
 const labels=["Güneş","Ay","Merkür","Venüs","Mars","Jüpiter","Satürn"];
 for(let i=0;i<7;i++){
 if(!Number.isInteger(houses[i])||houses[i]<1||houses[i]>12){rows.push({id:`house-missing-${i}`,label:labels[i]+" / ev eksik",quality:null});continue;}
 if(houses[i]===1&&i!==1)rows.push({id:`house1-${i}`,label:labels[i]+" / 1. ev",quality:combined(i)});
 }
 for(const [i,label,nature] of [[7,"Kuzey Ay Düğümü",[1,1]],[8,"Güney Ay Düğümü",[0,-1]]]){
 if(!Number.isInteger(houses[i])||houses[i]<1||houses[i]>12)rows.push({id:`node-missing-${i}`,label:label+" / ev eksik",quality:null});
 else if(houses[i]===1){const nodeLongitude=Number.isFinite(pos[10])?norm(pos[10]+(i===8?180:0)):null;rows.push({id:`house1-node-${i}`,label:label+" / 1. ev"+(i===8?" (Satürn–Mars ortak kuruluk; deneysel)":" (deneysel)"),longitude:nodeLongitude,signQuality:nodeLongitude===null?null:signQuality(nodeLongitude),quality:nature&&nodeLongitude!==null?combine(signQuality(nodeLongitude),nature):null});}
 }
 }
 for(let i=0;i<7;i++)if(!q(i))rows.push({id:`planet-missing-${i}`,label:`Gezegen ${i} / konum eksik`,quality:null});
 const distance=(a,b)=>Math.abs(norm(a-b+180)-180);
 for(let i=0;i<7;i++){if(!q(i))continue;for(const target of [29,1]){if(i===target||!q(target))continue;const d=distance(pos[i],pos[target]);const angle=[0,60,90,120,180].find(a=>Math.abs(d-a)<=(target===29?ascOrb:orbLimit(i,1,profile)));if(angle===undefined)continue;rows.push({id:`aspect-${target}-${i}`,label:`${["Güneş","Ay","Merkür","Venüs","Mars","Jüpiter","Satürn"][i]} / ${target===29?"ASC":"Ay"} ${angle}°${[4,6].includes(i)&&[90,180].includes(angle)?" / olumsuz açı":""}`,quality:i===0?pq(0):combined(i),malefic:[4,6].includes(i)&&[90,180].includes(angle)});}}
 // The worked example includes the Moon's sign ruler; the general list does not.
 const moonRuler=Number.isFinite(pos[1])?[4,3,2,1,0,2,3,4,5,6,6,5][Math.floor(norm(pos[1])/30)]:-1;
 rows.push({id:"moon-ruler-example",label:"Ay burcu yöneticisi (örnek harita; isteğe bağlı)",quality:combined(moonRuler),weight:0});
 return rows;
}
// Explicit worked-example convention, not the general phase-based method.
function workedExampleRows(pos,ruler,lord,profile="A",houses=null,ascOrb=3.1){
 const rows=chartRows(pos,ruler,lord,profile,houses,ascOrb);
 const saturn=Number.isFinite(pos[6])?combine(signQuality(pos[6]),[-1,-1]):null;
 return rows.map(r=>r.id==="moon-ruler-example"?{...r,weight:1}:((r.id==="ruler"&&ruler===6)||r.id==="aspect-29-6")?{...r,quality:saturn}:r);
}
function balanceReview(r){
 if(r.missing||r.result==='Yetersiz veri')return null;
 const axis=(a,b)=>a+b?100*(a-b)/(a+b):null;
 return {heat:axis(r.hot,r.cold),moisture:axis(r.wet,r.dry)};
}
function historicalClass(result){if(result.missing||result.result==='Yetersiz veri')return 'Yetersiz veri';if(!result.heat||!result.moisture)return 'Dört klasik sınıftan biri belirlenemedi';return result.result;}
return {balanceReview,workedExampleRows,historicalClass,addLordContributors,chartRows,signQuality,quarterQuality,moonPhase,combine,score,orientation,orbLimit};

})();
const elementIdsF=[0,1,2,3,4,5,6,7,8,9,29,30,10];
const elementWeightsF=[3,3,2,2,2,1,1,1,1,1,3,3,0];
function elementTallyF(rows){const e=[0,0,0,0],m=[0,0,0];let missing=false;for(const [k,w] of rows){if(!Number.isFinite(w)||w<0){missing=true;continue;}if(!w)continue;if(!Number.isInteger(k)||k<0||k>11){missing=true;continue;}e[k%4]+=w;m[k%3]+=w;}return {e,m,missing,total:e.reduce((a,b)=>a+b,0)};}
function elementPieG(title,labels,values,colors){
 const total=values.reduce((a,b)=>a+b,0);let angle=-Math.PI/2;const point=a=>[80+70*Math.cos(a),80+70*Math.sin(a)].map(x=>x.toFixed(5)).join(' ');
 const slices=total?values.map((v,i)=>{if(!v)return '';const start=angle;angle+=2*Math.PI*v/total;return v===total?'<circle cx="80" cy="80" r="70" fill="'+colors[i]+'"/>':'<path fill="'+colors[i]+'" d="M80 80 L'+point(start)+' A70 70 0 '+(v/total>0.5?1:0)+' 1 '+point(angle)+' Z"/>';}).join(''):'<circle cx="80" cy="80" r="70" fill="none" stroke="#888" stroke-width="2"/>';
 return '<section style="flex:1 1 220px;min-width:0;padding:12px;border:1px solid #8885;border-radius:12px"><h3>'+title+'</h3><svg role="img" aria-label="'+title+'" viewBox="0 0 160 160" style="display:block;width:100%;max-width:220px;margin:auto">'+slices+'</svg>'+labels.map((n,i)=>'<div style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="width:12px;height:12px;background:'+colors[i]+';border-radius:3px"></span><span style="flex:1">'+n+'</span><b>'+values[i]+' · '+(total?(100*values[i]/total).toFixed(1)+'%':'—')+'</b></div>').join('')+(total?'':'<p>Geçerli puan yok.</p>')+'</section>';
}
let elementSessionH=null;
function elementStateH(positions){
 const auto=elementIdsF.map(i=>Number.isFinite(positions[i])?sign(positions[i]):-1);
 const key=JSON.stringify(elementIdsF.map(i=>Number.isFinite(positions[i])?positions[i]:null));
 if(elementSessionH?.key===key)return elementSessionH;
 let weights=elementWeightsF.slice();try{const v=JSON.parse(localStorage.getItem('anElementF'));if(Array.isArray(v)&&v.length===weights.length&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=1000))weights=v;}catch(_){}
 return elementSessionH={key,auto,signs:auto.slice(),weights};
}
function elementResultH(state){return elementTallyF(state.signs.map((k,i)=>[k,state.weights[i]]));}
function mountElementF(root,positions,showPies=false){
 const els=['Ateş','Toprak','Hava','Su'], modes=['Öncü','Sabit','Değişken'];const state=elementStateH(positions),auto=state.auto,weights=state.weights;
 root.innerHTML=note('Solar Fire 9 User Guide (2014), §10.5.3 Weightings: Güneş, Ay, ASC, MC = 3; Merkür, Venüs, Mars = 2; Jüpiter–Plüton = 1; diğerleri = 0. William Lilly, Christian Astrology (1647), Kitap I, Bölüm XVI: burç sınıfları. Bu puanlama tıbbi mizaç hesabı değildir.')+'<p><a href="https://alabe.com/ProgramDocs/SolarFire_v9.pdf#page=422" target="_blank" rel="noopener">Solar Fire kaynak kılavuzu</a></p><button type="button" data-reset>Solar Fire varsayılanı</button> <button type="button" data-auto>Harita konumlarına dön</button> <button type="button" data-save>Ağırlıkları kaydet</button><p data-status></p>'+elementIdsF.map((id,j)=>'<div style="padding:8px 0;border-bottom:1px solid #8885"><b>'+esc(names[id])+'</b><div style="display:flex;flex-wrap:wrap;gap:8px"><select data-sign="'+j+'"><option value="-1">Eksik</option>'+signNames.map((n,k)=>'<option value="'+k+'" '+(state.signs[j]===k?'selected':'')+'>'+n+'</option>').join('')+'</select><label>Puan <input style="width:75px" type="number" min="0" max="1000" step="1" data-weight="'+j+'" value="'+weights[j]+'"></label><span data-class="'+j+'"></span></div></div>').join('')+'<div data-result></div>'+note('Element / nitelik puanı = ilgili burçlardaki gösterge ağırlıklarının toplamı. Yüzde = puan / toplam × 100. Sıcak = Ateş + Hava; Soğuk = Toprak + Su; Nemli = Hava + Su; Kuru = Ateş + Toprak. Son dört eşitlik uygulamanın türetilmiş araştırma modelidir.');
 const signs=[...root.querySelectorAll('[data-sign]')], ws=[...root.querySelectorAll('[data-weight]')];const read=()=>ws.map(x=>Number.isInteger(x.valueAsNumber)&&x.valueAsNumber>=0&&x.valueAsNumber<=1000?x.valueAsNumber:NaN);
 const refresh=()=>{const w=read(),rows=signs.map((x,j)=>[Number(x.value),w[j]]);rows.forEach(([k],j)=>root.querySelector('[data-class="'+j+'"]').textContent=k<0?'Eksik':els[k%4]+' · '+modes[k%3]);state.signs=rows.map(x=>x[0]);state.weights=w.slice();const r=elementResultH(state);const out=root.querySelector('[data-result]');out.innerHTML=r.missing?note('Eksik konum veya geçersiz puan: sonuç hesaplanmadı. Eksik göstergenin puanını 0 yapabilir veya konumunu girebilirsiniz.'):table(['Element','Puan','Yüzde'],els.map((n,i)=>[n,r.e[i],r.total?(100*r.e[i]/r.total).toFixed(1)+'%':'—']))+table(['Nitelik','Puan','Yüzde'],modes.map((n,i)=>[n,r.m[i],r.total?(100*r.m[i]/r.total).toFixed(1)+'%':'—']))+(showPies?'<div style="display:flex;flex-wrap:wrap;gap:12px;margin:12px 0">'+elementPieG('Element dağılımı',els,r.e,['#DF5949','#94734E','#D8AF42','#4688C9'])+elementPieG('Nitelik dağılımı',modes,r.m,['#9165C2','#438AC4','#3BA58C'])+'</div>':'')+para('Toplam: '+r.total+' · Sıcak '+(r.e[0]+r.e[2])+' · Soğuk '+(r.e[1]+r.e[3])+' · Nemli '+(r.e[2]+r.e[3])+' · Kuru '+(r.e[0]+r.e[1]));};
 root.addEventListener('input',refresh);root.addEventListener('change',refresh);root.querySelector('[data-reset]').onclick=()=>{ws.forEach((x,j)=>x.value=elementWeightsF[j]);refresh();};root.querySelector('[data-auto]').onclick=()=>{signs.forEach((x,j)=>x.value=auto[j]);refresh();};root.querySelector('[data-save]').onclick=()=>{const v=read();try{if(v.some(x=>!Number.isFinite(x)))throw Error();localStorage.setItem('anElementF',JSON.stringify(v));root.querySelector('[data-status]').textContent='Kaydedildi.';}catch(_){root.querySelector('[data-status]').textContent='Kaydedilemedi.';}};refresh();
}
const medTransfer20=(()=>{
'use strict';
// Versioned calculation-to-interpretation boundary; no medical inference.
const {score,balanceReview}=medLillyR;
function transfer({method,rows,birthTime='unspecified',lord=null,lordMode='unselected',ascOrb=null,example=false}){
 if(!['A','B','C'].includes(method)||!Array.isArray(rows))throw new TypeError('Invalid method or rows');
 if(!['exact','approximate','unknown','unspecified'].includes(birthTime))throw new TypeError('Invalid birth time status');
 if(lord!==null&&(!Number.isInteger(lord)||lord<0||lord>6))throw new RangeError('Invalid lord');
 if(!['manual','numeric-candidate','unselected'].includes(lordMode)||((lord===null)!==(lordMode==='unselected')))throw new TypeError('Invalid lord mode');
 if(ascOrb!==null&&(!Number.isFinite(ascOrb)||ascOrb<0||ascOrb>15))throw new RangeError('Invalid orb');
 if(example&&method==='C')throw new TypeError('Example requires A/B');
 const r=score(rows), warnings=[];
 if(birthTime!=='exact')warnings.push('birth-time-'+birthTime);
 if(r.missing)warnings.push('missing-contributions');
 if(method!=='C')warnings.push('historical-generalization-unverified');
 if(method!=='C'&&lord===null)warnings.push('lord-unselected');
 if(lordMode==='numeric-candidate')warnings.push('lord-not-historical-verdict');
 if(example)warnings.push('worked-example-convention');
 const blocked=birthTime==='unknown'||r.result==='Yetersiz veri';
 return {schema:'astro-nova.temperament/1',method,example,birthTime,lord,lordMode,ascOrb,status:blocked?'unavailable':warnings.length?'provisional':'calculated',scores:{hot:r.hot,cold:r.cold,wet:r.wet,dry:r.dry},balance:blocked?null:balanceReview(r),mathematicalClass:blocked?null:r.result,warnings,medicalInterpretation:null,contributions:rows.map(x=>({id:x.id,weight:x.weight??1,quality:Array.isArray(x.quality)?x.quality.slice():null}))};
}
return {transfer};

})();
function medTemperScore(v){
 if(!Array.isArray(v)||v.length!==4||v.some(x=>!Number.isFinite(x)||x<0))return null;
 const [a,t,h,s]=v,total=a+t+h+s,hot=a+h,cold=t+s,wet=h+s,dry=a+t;
 const x=Math.sign(hot-cold),y=Math.sign(wet-dry);
 const result=!total?'Yetersiz veri':[['Sevdavî','Soğuk','Balgamî'],['Kuru','Mutedil','Nemli'],['Safravî','Sıcak','Demevî']][x+1][y+1];
 return {total,hot,cold,wet,dry,result};
}
const medInterpret52=(()=>{
function interpret(data){
 const {scores:s,balance:b,status,mathematicalClass}=data;
 if(status==='unavailable'||!b||b.heat===null||b.moisture===null)return {available:false,text:'Her iki nitelik ekseninde yeterli veri olmadan yorum yapılamaz.'};
 const axis=(a,c,x,y)=>a===c?x+' ve '+y+' puanları eşit.':(a>c?x:y)+' karşıt niteliğinden '+Math.abs(a-c)+' puan fazla.';
 const heat=Math.abs(b.heat),moist=Math.abs(b.moisture);
 const dominant=heat===moist?(heat===0?'Belirgin matematiksel fark yok.':'İki eksenin oransal farkı eşit.'):(heat>moist?(b.heat>0?'Sıcaklık':'Soğukluk'):(b.moisture>0?'Nemlilik':'Kuruluk'))+' en belirgin matematiksel eğilimdir.';
 const library={Demevî:'Sıcak ve nemli nitelikler birlikte öne çıkıyor; geleneksel hava benzetmesi.',Safravî:'Sıcak ve kuru nitelikler birlikte öne çıkıyor; geleneksel ateş benzetmesi.',Balgamî:'Soğuk ve nemli nitelikler birlikte öne çıkıyor; geleneksel su benzetmesi.',Sevdavî:'Soğuk ve kuru nitelikler birlikte öne çıkıyor; geleneksel toprak benzetmesi.',Sıcak:'Yalnız ısı ekseninde sıcaklık üstün; nem ekseni eşit.',Soğuk:'Yalnız ısı ekseninde soğukluk üstün; nem ekseni eşit.',Nemli:'Yalnız nem ekseninde nemlilik üstün; ısı ekseni eşit.',Kuru:'Yalnız nem ekseninde kuruluk üstün; ısı ekseni eşit.',Mutedil:'Her iki eksende puanlar eşit; bu doğal sağlık dengesi anlamına gelmez.'};
 const hd=b.heat>0?'sıcaklık':'soğukluk',md=b.moisture>0?'nemlilik':'kuruluk';
 const profile=heat===moist?(heat===0?'İki eksen de eşit.':'İki eğilim aynı oransal farkla destekleniyor.'):(heat>moist?'Isı ekseni daha belirgin: '+hd+(moist?' birincil, '+md+' ikincil nitelik eğilimidir.':' öne çıkıyor; nem ekseni eşit.'):'Nem ekseni daha belirgin: '+md+(heat?' birincil, '+hd+' ikincil nitelik eğilimidir.':' öne çıkıyor; ısı ekseni eşit.'));
 const counter='Karşıt puanlar: '+(b.heat>0?'soğuk '+s.cold:b.heat<0?'sıcak '+s.hot:'ısı ekseni eşit')+'; '+(b.moisture>0?'kuru '+s.dry:b.moisture<0?'nemli '+s.wet:'nem ekseni eşit')+'. Bunlar hesap içindeki karşıt katkılardır; ikinci bir hılt veya tıbbi denge kanıtı değildir.';
 const fmt=x=>Math.abs(x).toFixed(2).replace('.',',');
 return {available:true,description:library[mathematicalClass],profile,counter,title:mathematicalClass+' mizaç eğilimi',text:axis(s.hot,s.cold,'Sıcaklık','Soğukluk')+' '+axis(s.wet,s.dry,'Nemlilik','Kuruluk')+' '+dominant,heat:fmt(b.heat),moisture:fmt(b.moisture),heatDirection:b.heat===0?'Eşit':b.heat>0?'Sıcaklık':'Soğukluk',moistureDirection:b.moisture===0?'Eşit':b.moisture>0?'Nemlilik':'Kuruluk',provisional:status==='provisional',historical:'İbn Sînâ, El-Kânûn fi’t-Tıb, I, s. 58–64: doğal denge, niteliklerin sayısal eşitliği değildir. Bu puanlar doğal veya kazanılmış tıbbi mizacı belirlemez.'};
}
function interpretElements(e,data,scope='shared'){
 if(!Array.isArray(e)||e.length!==4||e.some(v=>!Number.isFinite(v)||v<0)||!e.some(v=>v>0))return {available:false,text:'Element yorumu için yeterli veri yok.'};
 const [f,t,a,w]=e,total=f+t+a+w,names=['Ateş','Toprak','Hava','Su'];
 const max=Math.max(...e),leaders=names.filter((_,i)=>e[i]===max);
 const hot=f+a,cold=t+w,wet=a+w,dry=f+t;
 const axis=(x,y,l,r)=>x===y?l+' ve '+r+' eşit ('+x+' / '+y+').':(x>y?l:r)+' önde ('+x+' / '+y+').';
 const pairs=[[0,1,'ortak kuruluk; ısıda karşıtlık'],[0,2,'ortak sıcaklık; nemde karşıtlık'],[1,3,'ortak soğukluk; nemde karşıtlık'],[2,3,'ortak nemlilik; ısıda karşıtlık'],[0,3,'iki eksende karşıtlık'],[1,2,'iki eksende karşıtlık']];
 const relations=pairs.filter(([i,j])=>e[i]>0&&e[j]>0).sort((x,y)=>Math.min(e[y[0]],e[y[1]])-Math.min(e[x[0]],e[x[1]])).map(([i,j,k])=>names[i]+' ('+e[i]+') ve '+names[j]+' ('+e[j]+'): '+k+'.');
 const compare=(x,y,label)=>Math.sign(x)===Math.sign(y)?label+': yönler aynı.':!x||!y?label+': bir hesapta eşitlik var.':label+': yönler karşıt.';
 const comparison=data?.balance&&Number.isFinite(data.balance.heat)&&Number.isFinite(data.balance.moisture)?[compare(hot-cold,data.balance.heat,'Isı'),compare(wet-dry,data.balance.moisture,'Nem')].join(' '):'Mizaç karşılaştırması için yeterli veri yok.';
 return {available:true,title:scope==='C'?'C yönteminin element yorumu':'Bağımsız Element ve Nitelik modülü yorumu',text:'En yüksek element: '+leaders.join(' / ')+' (%'+(100*max/total).toFixed(1).replace('.',',')+'). '+axis(hot,cold,'Sıcaklık','Soğukluk')+' '+axis(wet,dry,'Nemlilik','Kuruluk'),relations,comparison,limitation:scope==='C'?'Aynı C yöntemi puanları kullanılır; bağımsız doğrulama değildir.':'Farklı ağırlık ve göstergeler kullanılır; sonuçlar birleştirilmez. Element ilişkileri geleneksel nitelik eşlemesidir, tıbbi çıkarım değildir.'};
}
function interpretContributions(data,labels={}){
 if(data.status==='unavailable'||!Array.isArray(data.contributions)||!data.balance)return {available:false,rows:[]};
 const totals=[0,0,0,0], rows=[];
 for(const r of data.contributions){
  if(!r.weight)continue;
  if(!Number.isInteger(r.weight)||r.weight<0||!Array.isArray(r.quality)||r.quality.length!==2||r.quality.some(v=>![-1,0,1].includes(v)))return {available:false,rows:[]};
  const [h,m]=r.quality, points=[Math.max(h,0),Math.max(-h,0),Math.max(m,0),Math.max(-m,0)].map(v=>v*r.weight);
  points.forEach((v,i)=>totals[i]+=v);
  const role=(v,b)=>!v?'katkı yok':!b?'eşit eksene katkı':Math.sign(v)===Math.sign(b)?'destekleyici':'karşıt';
  rows.push({id:r.id,label:labels[r.id]||r.id,points,heatRole:role(h,data.balance.heat),moistureRole:role(m,data.balance.moisture)});
 }
 if(totals.some((v,i)=>v!==data.scores[['hot','cold','wet','dry'][i]]))return {available:false,rows:[]};
 return {available:true,rows,totals};
}
function interpretRoles(data,labels={}){
 const c=interpretContributions(data,labels);if(!c.available)return {available:false,sections:[]};
 const groups=[['asc','Yükselen ve yöneticisi'],['ascAspect','Yükselen açıları'],['moon','Ay'],['moonAspect','Ay açıları'],['sun','Güneş'],['lord','Hâkim gezegen'],['other','Diğer göstergeler']];
 const group=id=>data.method==='C'?(/^C-(0|2)-/.test(id)?'asc':/^C-1-/.test(id)?'moon':/^C-3-/.test(id)?'sun':'other'):id==='asc'||id==='ruler'?'asc':id.startsWith('aspect-29-')?'ascAspect':id.startsWith('aspect-1-')?'moonAspect':id==='moon'||id==='moon-ruler-example'?'moon':id==='sun'?'sun':id==='lord'||id.startsWith('co-lord-')?'lord':'other';
 const sections=groups.map(([key,title])=>{const rows=c.rows.filter(r=>group(r.id)===key);const p=[0,0,0,0];rows.forEach(r=>r.points.forEach((v,i)=>p[i]+=v));const axis=(x,y,b,a,z)=>x===y?'net '+a.toLowerCase()+' / '+z.toLowerCase()+' farkı yok':(x>y?a:z)+' yönünde '+Math.abs(x-y)+' net puan'+(!b?' (genel eksen eşit)':Math.sign(x-y)===Math.sign(b)?' (genel eğilimi destekler)':' (genel eğilime karşıt)');return {key,title,points:p,count:rows.length,text:axis(p[0],p[1],data.balance.heat,'Sıcaklık','Soğukluk')+'; '+axis(p[2],p[3],data.balance.moisture,'Nemlilik','Kuruluk')+'.'};}).filter(s=>s.count);
 const planets=['Güneş','Ay','Merkür','Venüs','Mars','Jüpiter','Satürn'];
 const lordText=data.method==='C'?'C yönteminde ayrı hâkim gezegen katkısı yoktur.':data.lord===null?'Hâkim gezegen seçilmemiştir.':planets[data.lord]+' — '+(data.lordMode==='manual'?'manuel seçim':'sayısal ön aday')+'. Hâkim gezegen, baskın nitelikle aynı kavram değildir. Ayrı satır yoksa katkı ASC yöneticisiyle birleşmiş veya devre dışı olabilir.';
 return {available:true,sections,lordText,limitation:data.method==='C'?'C yönteminde burç nitelikleri kullanılır; Ay fazı ve mevsim ayrı hesaplanmaz.':'Gruplar mevcut hesap satırlarını açıklar; yeni puan eklenmez.'};
}
function interpretMixture(data){
 if(!data||data.status==='unavailable'||!data.scores||!data.balance)return {available:false};
 const {hot,cold,wet,dry}=data.scores;
 if([hot,cold,wet,dry].some(v=>!Number.isSafeInteger(v)||v<0)||!hot&&!cold||!wet&&!dry)return {available:false};
 const axes=[[hot,cold,'Sıcaklık','Soğukluk'],[wet,dry,'Nemlilik','Kuruluk']].map(([a,b,x,y])=>({difference:Math.abs(a-b),total:a+b,opposition:Math.min(a,b),text:a===b?x+' ve '+y+' eşit: '+a+' / '+b+'.':(a>b?x:y)+' önde: '+Math.max(a,b)+' / '+Math.min(a,b)+'; net fark '+Math.abs(a-b)+' puan. Karşıt katkı %'+(100*Math.min(a,b)/(a+b)).toFixed(2).replace('.',',')+'.'}));
 const h=hot-cold,m=wet-dry;
 const compare=BigInt(axes[0].difference)*BigInt(axes[1].total)-BigInt(axes[1].difference)*BigInt(axes[0].total);
 const shared=h&&m?(compare>0?(h>0?'Sıcaklık':'Soğukluk'):compare<0?(m>0?'Nemlilik':'Kuruluk'):null):null;
 const adjacent=shared?({'Sıcaklık':m>0?'Safravî':'Demevî','Soğukluk':m>0?'Sevdavî':'Balgamî','Nemlilik':h>0?'Balgamî':'Demevî','Kuruluk':h>0?'Sevdavî':'Safravî'}[shared]):null;
 const text=!h&&!m?'İki eksen de sayısal olarak eşit.':!h||!m?'Bir eksen eşit; tek nitelik yönü belirgin.':compare===0n?'İki eksenin oransal farkı eşit; birincil eksen seçilemez.':shared+' daha belirgin; diğer eksen daha düşük oransal fark gösteriyor.';
 return {available:true,axes,text,adjacent,adjacentText:adjacent?adjacent+' sınıfı '+shared.toLowerCase()+' niteliğini paylaşır; ancak bu, ikinci bir mizacın tespit edildiği anlamına gelmez.': 'İkincil bileşik mizaç atanmaz.',limitation:'Yakınlık için keyfî eşik kullanılmaz. Karşıt puanlar ortak gezegen veya hılt dağılımını kanıtlamaz. Sayısal eşitlik fizyolojik denge değildir.'};
}
function compareMethods(inputs){
 const rows=['A','B','C'].map(method=>{const d=inputs.find(x=>x.method===method);const valid=d&&['calculated','provisional'].includes(d.status)&&d.balance&&Number.isFinite(d.balance.heat)&&Number.isFinite(d.balance.moisture)&&d.mathematicalClass;return {method,valid:!!valid,status:d?.status||'unavailable',classification:valid?d.mathematicalClass:'Yetersiz veri',heat:valid?d.balance.heat:null,moisture:valid?d.balance.moisture:null};});
 const pairs=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const a=rows[i],b=rows[j];const axis=(x,y)=>Math.sign(x)===Math.sign(y)?'aynı yön':!x||!y?'bir eksen eşit':'karşıt yön';pairs.push({pair:a.method+' / '+b.method,text:!a.valid||!b.valid?'Karşılaştırılamaz.':(a.classification===b.classification?'Sınıf aynı.':'Sınıf farklı.')+' Isı: '+axis(a.heat,b.heat)+'; nem: '+axis(a.moisture,b.moisture)+'.'});}
 const complete=rows.every(r=>r.valid), count=new Set(rows.map(r=>r.classification)).size;
 return {rows,pairs,text:!complete?'Üç yöntem için yeterli veri yok.':count===1?'Üç yöntemde sınıf uyumu var.':count===2?'İki yöntemde sınıf uyumu var.':'Üç yöntem farklı sınıflar gösteriyor.',limitation:'A ve B aynı Lilly temelli motorun farklı orb profilleridir; C burç niteliklerine dayanır. Kayıtlı yöntem ağırlıkları kullanılır. Puanlar birleştirilmez; uyum bağımsız veya tıbbi doğrulama değildir.'};
}
function interpretCanon(data){
 const descriptions={Mutedil:'İki eksende sayısal eşitlik vardır. Tarihsel itidal, kişinin veya organın doğasına uygun dağılımdır; eşit puanla belirlenemez.',Sıcak:'Isı ekseninde sıcaklık üstün; tarihsel benzerlik tek nitelikli sıcak sapmadır.',Soğuk:'Isı ekseninde soğukluk üstün; tarihsel benzerlik tek nitelikli soğuk sapmadır.',Kuru:'Nem ekseninde kuruluk üstün; tarihsel benzerlik tek nitelikli kuru sapmadır.',Nemli:'Nem ekseninde nemlilik üstün; tarihsel benzerlik tek nitelikli nemli sapmadır.',Safravî:'Sıcak ve kuru yönler birlikte öne çıkar.',Sevdavî:'Soğuk ve kuru yönler birlikte öne çıkar.',Demevî:'Sıcak ve nemli yönler birlikte öne çıkar.',Balgamî:'Soğuk ve nemli yönler birlikte öne çıkar.'};
 const b=data?.balance;
 if(!['calculated','provisional'].includes(data?.status)||!Number.isFinite(b?.heat)||!Number.isFinite(b?.moisture)||!Object.hasOwn(descriptions,data.mathematicalClass))return {available:false,text:'Tarihsel sınıf benzetmesi için yeterli astrolojik veri yok.'};
 const kind=!b.heat&&!b.moisture?'Sayısal eşitlik':!b.heat||!b.moisture?'Tek nitelik yönü':'İki nitelik yönü';
 return {available:true,kind,text:descriptions[data.mathematicalClass],context:'İbn Sînâ basit sapmaları bir, bileşik sapmaları iki karşıt nitelik ekseninde doğal dengeye göre tanımlar. Doğal denge bireye ve organa göre değişir.',limit:'Astrolojik puanlar doğal veya kazanılmış mizacı, hastalığı ya da tedavi ihtiyacını belirlemez. Bu bölüm tarihsel benzetmedir.',source:'El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 58 §30–31; s. 63 §38–39.'};
}
function canonObservations(){
 const rows=[
 ['Dokunma','Sıcaklık, sertlik, yumuşaklık ve tırnakların durumu.','§465–466','Kaynak, dış ortam ve başka etkenlerin ayırt edilmesini ister; tek özellik yeterli değildir.'],
 ['Kas, et ve yağ','Kas gelişimi ve yağ dokusunun tarihsel değerlendirilmesi.','§467–469','Vücut kompozisyonu tek başına mizaç veya sağlık göstergesi değildir.'],
 ['Saç','Büyüme hızı, miktar, doku, biçim ve renk.','§470–473','Kaynakta sıcaklık ve kurulukla ilişkiler tartışılır; saçtan sağlık sonucu çıkarılmaz.'],
 ['Ten rengi','Tarihsel renk gözlemleri.','IV. grup','Ten rengi üzerinden kişilik veya sağlık sınıflandırması yapılmaz.'],
 ['Vücut yapısı','Beden biçimi ve oranları.','V. grup','Beden biçimi tıbbi mizaç ölçümü değildir.'],
 ['Etkilenme hızı','Dış etkilere verilen tepkiler.','VI. grup','Tepkiler çevre ve koşullardan etkilenebilir.'],
 ['Uyku ve uyanıklık','Uyku ile uyanıklık arasındaki ilişki.','§487','Tarihsel metin uyku baskınlığını soğuk-nemli, uyanıklığı sıcak-kuru ile ilişkilendirir; bu klinik tanı değildir.'],
 ['Bedensel işlevler','İşlevlerin hızı ve düzeni.','§488–490','Kaynak, sıcaklığın her zaman hızlanma anlamına gelmediğini ve yerel nedenleri de tartışır.'],
 ['Boşaltım','Atıkların ve salgıların tarihsel gözlemi.','§491','Metin ısı ekseniyle ilişkiler kurar; modern laboratuvar değerlendirmesinin yerine geçmez.'],
 ['Ruhsal işlevler','Duygular, zihinsel faaliyetler ve hareketler.','§492','Tarihsel ilişkilendirmeler kişilik veya ruh sağlığı testi değildir.']];
 return {title:'On tarihsel mizaç gözlem ölçütü',rows:rows.map(([title,text,locator,limit],i)=>({id:i+1,title,text,locator,limit})),source:'El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 264–273, §465–492, I–X. gruplar.',limit:'Eğitim amaçlı tarihsel kütüphane. Puanlama, tanı, tedavi önerisi veya astrolojik sonuçla birleştirme yapılmaz.'};
}
function interpretAcquired(data){
 const valid=['calculated','provisional'].includes(data?.status)&&typeof data.mathematicalClass==='string';
 return {title:'Doğuştan ve kazanılmış mizaç',astro:valid?'Astrolojik sınıf: '+data.mathematicalClass+'. Bu, doğuştan gelen tıbbi mizacın ölçümü değildir.':'Astrolojik sonuç mevcut değil; tarihsel bilgi yine okunabilir.',innate:'İbn Sînâ, önceki gözlem ölçütlerinin çoğunu doğuştan gelen mizaca bağlar (s. 273).',acquired:'Sonradan kazanılan itidal dışı durumları ayrı inceler (s. 274, §493).',observations:['Bedensel işlevlerde değişimler','Kişinin hissettiği belirtiler','Fiziksel görünümde sonradan oluşan değişimler','Besin ve ilaçlarla ilişki (tarihsel yaklaşım)','Hava ve mevsimle ilişki'],conclusion:'Doğum haritası, kişinin geçmiş ve güncel fizyolojik durumunu karşılaştırmaz. Kazanılmış mizaç değişimi hesaplanamaz; gözlem başlıkları tanı testi değildir.',source:'El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 273–274, §492–493.'};
}
function compareTemperamentShift(from,to){
 const classes={Mutedil:[0,0],Sıcak:[1,0],Soğuk:[-1,0],Nemli:[0,1],Kuru:[0,-1],Safravî:[1,-1],Sevdavî:[-1,-1],Demevî:[1,1],Balgamî:[-1,1]};
 if(!Object.hasOwn(classes,from)||!Object.hasOwn(classes,to))return {available:false,text:'Geçersiz sınıf.'};
 const a=classes[from],b=classes[to],d=b.map((v,i)=>v-a[i]);
 const axis=(i,positive,negative)=>d[i]===0?'Sınıf yönü korunuyor.':(d[i]>0?positive:negative)+' yönüne geçiş. '+(a[i]===0?'Eşitlikten ayrılma.':b[i]===0?'Sayısal eşitliğe dönüş.':'Karşıt yöne geçiş.');
 const count=d.filter(Boolean).length;
 return {available:true,from,to,count,heat:axis(0,'Sıcaklık','Soğukluk'),moisture:axis(1,'Nemlilik','Kuruluk'),text:['Sınıf yönleri aynı; puanların değişmediği söylenemez.','Tek eksende sınıf yönü değişiyor.','İki eksende sınıf yönü değişiyor.'][count],limit:'Bu, seçilen matematiksel sınıfların karşılaştırmasıdır. Değişimin büyüklüğü, nedeni, zamanı veya fizyolojik mizaç kayması belirlenemez.'};
}
function compareTemperamentScores(from,to){
 const keys=['hot','cold','wet','dry'];
 const valid=s=>s&&keys.every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.hot+s.cold>0&&s.wet+s.dry>0&&Number.isSafeInteger(s.hot+s.cold)&&Number.isSafeInteger(s.wet+s.dry);
 if(!valid(from)||!valid(to))return {available:false,text:'Her iki durumda da dört geçerli, negatif olmayan tam sayı puanı ve her eksende en az bir puan gerekli.'};
 const axis=(p,q,positive,negative)=>{
 const x=(from[p]-from[q])/(from[p]+from[q])*100,y=(to[p]-to[q])/(to[p]+to[q])*100;
 const cross=BigInt(to[p]-to[q])*BigInt(from[p]+from[q])-BigInt(from[p]-from[q])*BigInt(to[p]+to[q]);
 const direction=cross===0n?0:cross>0n?1:-1,delta=direction===0?0:y-x;
 const state=Math.sign(x)!==Math.sign(y)?(y===0?'Sayısal eşitliğe dönüş.':x===0?'Sayısal eşitlikten ayrılma.':'Karşıt sınıf yönüne geçiş.'):direction===0?'Oransal fark aynı.':Math.abs(y)>Math.abs(x)?'Mevcut yön güçleniyor.':'Mevcut yön zayıflıyor.';
 return {before:x,after:y,delta,direction,text:(direction===0?'Oransal değişim yok.':(direction>0?positive:negative)+' yönünde değişim. '+state)};
 };
 const heat=axis('hot','cold','Sıcaklık','Soğukluk'),moisture=axis('wet','dry','Nemlilik','Kuruluk');
 const cls=(h,m)=>[['Sevdavî','Soğuk','Balgamî'],['Kuru','Mutedil','Nemli'],['Safravî','Sıcak','Demevî']][Math.sign(h)+1][Math.sign(m)+1];
 const beforeClass=cls(heat.before,moisture.before),afterClass=cls(heat.after,moisture.after);
 return {available:true,heat,moisture,beforeClass,afterClass,text:beforeClass===afterClass?'Sınıf aynı; eksen farkları ayrıca değerlendirilir.':'Matematiksel sınıf değişti.',limit:'Yalnız aynı yöntem ve ağırlıklarla üretilen puanları karşılaştırın. Yüzde puan farkı klinik şiddet, hastalık veya fizyolojik değişim ölçüsü değildir.'};
}
function canonShiftRelations(){
 const source='El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 63–64, §38–43.';
 return {title:'Mizaç değişimlerinin tarihsel ilişkileri',source,rows:[
 {from:'Sıcak',to:'Safravî',text:'Aşırı sıcaklığın kuruluğu artırdığı anlatılır.',locator:'§39, s. 63'},
 {from:'Soğuk',to:'Balgamî',text:'Aşırı soğukluğun dış kaynaklı nem birikimiyle nemliliğe yol açtığı anlatılır.',locator:'§39, s. 63'},
 {from:'Nemli',to:'Balgamî',text:'Aşırı nemlilikte soğukluğun kuruluğa göre daha çabuk ortaya çıktığı belirtilir.',locator:'§39, s. 63'},
 {from:'Kuru',to:'Sevdavî',text:'Kuruluk çok büyük değilse tek nitelikli durum uzun süre kalabilir; metin sonunda soğukluk gelişebileceğini belirtir.',locator:'§39, s. 63–64'}],
 compound:'§40: Dört bileşik sapma iki ayrı eksende tanımlanır; aynı eksenin iki karşıt yönü eşzamanlı sapma olarak kabul edilmez.',
 causes:'§41–43: Tarihsel kuram, maddeden bağımsız nitelik değişimleri ile bedensel sıvılara bağlanan değişimleri ayırır; sekiz tür böylece on altı alt türe ayrılır. Maddeyle ilişkili biçimlerde dışarıdan giriş ve dokuda tutulma tartışılır.',
 limit:'Bu tarihsel açıklamalar modern fizyolojik mekanizma, tanı, tedavi veya kişisel tahmin değildir. Astrolojik puanlardan neden, süre, hılt miktarı veya gelecekteki mizaç çıkarılmaz.'};
}
function canonOrgans(){
 const rows=[['Kalp','Sıcak','Görece kuru','s. 60, 66 §47'],['Beyin','Görece soğuk','Görece nemli','s. 60'],['Karaciğer','Sıcak','Nemli','s. 60, 66 §47'],['Kemik','Soğuk','Kuru','s. 60, 66 §48'],['Kan','Sıcak','Belirtilmedi','s. 66 §47'],['Et dokusu','Sıcak','Belirtilmedi','s. 66 §47'],['Kas','Etten daha serin','Belirtilmedi','s. 66 §47'],['Dalak','Kastan daha serin','Belirtilmedi','s. 66 §47'],['Böbrek','Dalaktan daha serin','Belirtilmedi','s. 66 §47'],['Atardamar duvarı','Sıcaklık sıralamasında','Belirtilmedi','s. 66 §47'],['Toplardamar duvarı','Sıcaklık sıralamasında','Belirtilmedi','s. 66 §47'],['Sinir','Soğukluk sıralamasında','Belirtilmedi','s. 66 §48'],['Akciğer','Doğrulama bekliyor','Doğrulama bekliyor','Bu pasajlarda belirtilmedi'],['Mide','Doğrulama bekliyor','Doğrulama bekliyor','Bu pasajlarda belirtilmedi']];
 return {rows,source:'İbn Sînâ, El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 60 ve 66.',limit:'Nitelikler tarihsel ve görelidir; organ sıcaklığı ölçümü, hastalık tanısı veya astrolojik organ riski değildir. Belirtilmedi ifadesi denge anlamına gelmez.'};
}
function canonOrganRanks(){
 const groups=[
 {quality:'Sıcaklık',source:'s. 66 §47',status:'verified',items:['Pneuma ve kalp','Kan','Karaciğer','Et dokusu','Kaslar','Dalak','Böbrekler','Atardamar duvarı','Toplardamar duvarı','Avuç ve taban derisi']},
 {quality:'Soğukluk',source:'s. 66 §48',status:'verified',items:['Balgam','Saç','Kemik','Kıkırdak','Bağlar','Tendonlar','Zarlar','Sinirler','Omurilik','Beyin','Yağ dokusu','Yağlı sıvı','Deri']},
 {quality:'Nemlilik',source:'s. 67 §49 (Galen)',status:'verified',items:['Balgam','Kan','Yağlı sıvı','Yağ dokusu','Beyin','Omurilik','Meme ve testisler','Akciğer','Karaciğer','Dalak','Böbrekler','Kaslar','Deri']},
 {quality:'Kuruluk',source:'s. 67–68 §50',status:'verified',items:['Saç','Kemik','Kıkırdak','Bağlar','Tendonlar','Seröz zarlar','Atardamarlar','Toplardamarlar','Motor sinirler','Kalp','Duyu sinirleri','Deri']}];
 return {groups,context:'İbn Sînâ §49: Karaciğer zatî olarak akciğerden daha nemlidir; Galen sıralamasındaki akciğer nemi sonradan kazanılan nemle açıklanır. §50 motor ve duyu sinirlerini ayrı değerlendirir.',limit:'Sıra numarası mizaç derecesi veya klinik ölçüm değildir. Eksik kayıt mutedil değildir.'};
}
function searchOrganRanks(query=''){
 const q=String(query).trim().toLocaleLowerCase('tr');
 return canonOrganRanks().groups.map(g=>({...g,rows:g.items.map((name,i)=>({name,rank:i+1})).filter(r=>r.name.toLocaleLowerCase('tr').includes(q))}));
}
function compareOrganClass(cls,organ){
 const classes={Mutedil:[0,0],Sıcak:[1,0],Soğuk:[-1,0],Nemli:[0,1],Kuru:[0,-1],Safravî:[1,-1],Sevdavî:[-1,-1],Demevî:[1,1],Balgamî:[-1,1]};
 const organs={Kalp:[1,-1],Beyin:[-1,1],Karaciğer:[1,1],Kemik:[-1,-1],Kan:[1,null],'Et dokusu':[1,null],Akciğer:[null,null],Mide:[null,null]};
 if(!Object.hasOwn(classes,cls)||!Object.hasOwn(organs,organ))return {available:false,rows:[]};
 const rows=classes[cls].map((v,i)=>{const o=organs[organ][i],names=i?['Kuru','Nemli']:['Soğuk','Sıcak'];return {axis:i?'Nem':'Isı',general:v===0?'Sayısal eşitlik':names[v>0?1:0],organ:o===null?'Doğrulanmadı':names[o>0?1:0],relation:o===null?'Karşılaştırılamaz':v===0?'Genel eksen eşit':v===o?'Ortak yön':'Karşıt yön'};});
 return {available:true,rows,source:'El-Kânûn fi’t-Tıb I, s. 60, 66 §47–48; s. 67 §49.',limit:'Göreli tarihsel organ niteliği ile astrolojik sınıf karşılaştırılır. Ortak veya karşıt yön organ sağlığı, risk, denge veya tedavi ihtiyacı göstermez.'};
}
function compareOrganTransfer(data,organ){
 if(!data||!['A','B','C'].includes(data.method)||!['calculated','provisional'].includes(data.status)||!Number.isFinite(data.balance?.heat)||!Number.isFinite(data.balance?.moisture)||!data.scores||['hot','cold','wet','dry'].some(k=>!Number.isFinite(data.scores[k])||data.scores[k]<0)||data.warnings?.includes('missing-contributions'))return {available:false,text:'Geçerli ve eksiksiz mizaç hesabı gerekli.'};
 const r=compareOrganClass(data.mathematicalClass,organ);if(!r.available)return {available:false,text:'Organ veya sınıf geçersiz.'};
 const i=interpret(data);
 const ranks=canonOrganRanks().groups.flatMap(g=>g.items.map((name,j)=>({name,rank:j+1,quality:g.quality,source:g.source}))).filter(x=>x.name===organ||(organ==='Kalp'&&x.name==='Pneuma ve kalp'));
 const common=r.rows.filter(x=>x.relation==='Ortak yön').map(x=>x.general),opposite=r.rows.filter(x=>x.relation==='Karşıt yön').map(x=>x.general);
 const explanation=(common.length?'Ortak yön: '+common.join(', ')+'. ':'')+(opposite.length?'Karşıt genel yön: '+opposite.join(', ')+'. ':'')+(r.rows.some(x=>x.relation==='Karşılaştırılamaz')?'Eksik doğal nitelik nedeniyle yorum sınırlıdır. ':'')+'Ortak yön aşırılık, karşıt yön eksiklik anlamına gelmez.';
 const context=organ==='Akciğer'||organ==='Karaciğer'?canonOrganRanks().context:'Organın doğal niteliği genel astrolojik puanlarla değiştirilmez.';
 return {...r,method:data.method,classification:data.mathematicalClass,profile:i.profile,provisional:i.provisional,ranks,explanation,context};
}
return {searchOrganRanks,compareOrganTransfer,compareOrganClass,canonOrganRanks,canonOrgans,canonShiftRelations,compareTemperamentScores,compareTemperamentShift,canonObservations,interpretAcquired,interpretCanon,compareMethods,interpret,interpretElements,interpretContributions,interpretRoles,interpretMixture};})();
// app.js
init_stars();
var builtNames = [
  "Eros",
  "Psyche",
  "Astraea",
  "Hygiea",
  "Lilith",
  "Nessus",
  "Chariklo",
  "Varuna",
  "Ixion",
  "Quaoar",
  "Sedna",
  "Orcus",
  "Haumea",
  "Eris",
  "Makemake",
  "Gonggong"
];
var minorIds = [
  433,
  16,
  5,
  10,
  1181,
  7066,
  10199,
  2e4,
  28978,
  5e4,
  90377,
  90482,
  136108,
  136199,
  136472,
  225088
];
for (const [id, n2] of extension) {
  minorIds.push(id);
  builtNames.push(n2 + " (" + id + ")");
}
function skyPoint(j, i2, engine) {
  if (i2 < 17) return point(j, i2, engine??E2);
  const id = minorIds[i2 - 17] ?? userBodies[i2 - 17 - minorIds.length]?.id;
  if (!Number.isInteger(id) || id < 5 || !Number.isFinite(j)) return null;
  try {
    const a2 = sw.swe_calc_ut(j, 1e4 + id, 258 + sid());
    return Number.isFinite(a2[0]) && a2[0] >= 0 && a2[0] < 360 && Number.isFinite(a2[3]) && (a2[6] & 7) === 2 && (a2[6] & 256) && (a2[6]&65536)===sid() ? [a2[0], a2[3]] : null;
  } catch {
    return null;
  }
}
var orders = { 2: [0, 1], 4: [0, 2, 1] };
var shown = [];
var chartNames = ["Natal", "Transit", "Progres (İkincil İlerletim)", "Solar Arc", "Drakonik"];
var ringProfiles = [];
function birthTimeStatus(value){return ['Belirtilmemiş','Biliniyor','Yaklaşık','Bilinmiyor'].includes(value)?value:'Belirtilmemiş';}
function birthTimeUncertain(value){return birthTimeStatus(value)!=='Biliniyor';}
function chartDisplayTimeFilter(raw,status){return birthTimeStatus(status)==='Bilinmiyor'?chartTimeFilter(raw,status):raw;}
function chartTimeNotice(status){const t=birthTimeStatus(status);return t==='Bilinmiyor'?' | Doğum saati bilinmiyor: evler ve eksenler gizli.':t==='Biliniyor'?'':' | Evler ve eksenler geçici: doğum saati '+t.toLowerCase()+'.';}
function chartTimeFilter(raw,status){if(!birthTimeUncertain(status))return raw;const out=raw.slice();for(let i=17;i<=30;i++)out[i]=null;return out;}
function updateProfiles() {
  for (const { p: q, name } of cases) {
    const profile = { name, date: q.date, time: q.time, zone: q.zone, lat: q.lat, lon: q.lon, birthTimeStatus: birthTimeStatus(q.birthTimeStatus) };
    if (!ringProfiles.some((a2) => Object.keys(profile).every((k) => a2[k] === profile[k]))) ringProfiles.push(profile);
  }
}
function profileLayer(q,displayOnly=false) {
  const before = p;
  try {
    p = { ...p, lat: q.lat, lon: q.lon };
    const raw = (displayOnly?chartDisplayTimeFilter:chartTimeFilter)(calc(jd(q.date, q.time, q.zone), E2),q.birthTimeStatus).slice();
    return extendRing({ name: esc(q.name)+chartTimeNotice(q.birthTimeStatus), raw, v: raw.map((a2) => a2?.[0]), speed: raw.map((a2) => a2?.[1]) },jd(q.date,q.time,q.zone));
  } finally {
    p = before;
  }
}
function mainLayers(displayOnly=false) {
  const a2 = charts[0][E2], b = charts[1][E2];
  const prog = calc(dates[0] + (dates[1] - dates[0]) / 365.2422, E2);
  function shift(delta) {
    return a2.map((q) => uValid(q?.[0]) && Number.isFinite(delta) ? [uNorm(q[0] + delta), null] : null);
  }
  return [a2, b, prog, shift(solarArcSigned(a2[0]?.[0],prog[0]?.[0])), shift(a2[10] ? -a2[10][0] : null)].map((raw,i2)=>i2===1?raw:(displayOnly?chartDisplayTimeFilter:chartTimeFilter)(raw,p.birthTimeStatus)).map((raw, i2) => ({ name: chartNames[i2]+(i2===1?"":chartTimeNotice(p.birthTimeStatus)), raw, v: raw.map((q) => q?.[0]), speed: raw.map((q) => q?.[1]) })).map((v,i)=>extendRing(v,[dates[0],dates[1],dates[0]+(dates[1]-dates[0])/365.2422,dates[0],dates[0]][i],i===3?(prog[0]&&a2[0]?prog[0][0]-a2[0][0]:NaN):i===4?(a2[10]?-a2[10][0]:NaN):null))
}
function controls(order, options) {
  return order.map((k, i2) => {
    const label = i2 === 0 ? "İç" : i2 === order.length - 1 ? "Dış" : "Orta";
    return (i2 ? '<button type=button data-swap="' + i2 + '" title="Halkaları değiştir" aria-label="' + i2 + ". ve " + (i2 + 1) + '. halkayı değiştir">⇄</button>' : "") + '<label style="--inkRing:' + inks[i2] + '">' + label + '<select data-slot="' + i2 + '" aria-label="' + label + ' halka">' + options.map((v, j) => '<option value="' + j + '" ' + (j === k ? "selected" : "") + ">" + esc(v) + "</option>").join("") + "</select></label>";
  }).join("");
}
function replaceRing(order, i2, k) {
  const j = order.indexOf(k);
  if (j >= 0) order[j] = order[i2];
  order[i2] = k;
}
function ringMinorEntries(){
 const seen=new Set();return names.slice(11,17).concat(builtNames,userBodies.map(o=>o.n)).flatMap((n,j)=>{const id=[1,2,3,4,2060,5145][j]??minorIds[j-6]??userBodies[j-6-minorIds.length]?.id;if(!layerKeys.includes('minor:'+n)||!Number.isInteger(id)||seen.has(id))return [];seen.add(id);return [{id,n,j,i:j<6?j+11:j+25}];});
}
function extendRing(view,epoch,delta=null){
 const v=view.v.slice(),speed=(view.speed||[]).slice(),raw=(view.raw||[]).slice();
 for(const e of ringMinorEntries())if(e.j>=6){const q=Number.isFinite(epoch)?skyPoint(epoch,e.j+11):null;const x=q&&Number.isFinite(q[0])&&(delta===null||Number.isFinite(delta))?(delta===null?q[0]:((q[0]+delta)%360+360)%360):null;v[e.i]=x;speed[e.i]=x===null||delta!==null?null:q[1];raw[e.i]=x===null?null:[x,speed[e.i]];}
 return {...view,v,speed,raw};
}
function svgLayers(layers,list,settings){
 const entries=ringMinorEntries(), nn=names.slice(),gg=glyph.slice(),cc=colors.slice();
 for(const e of entries){nn[e.i]=esc(e.n);const st=uranianMinorStyle(e.id);gg[e.i]=st.sym;cc[e.i]=st.col;}
 const sourceGlyph=(i,x,y,size,k)=>{const e=entries.find(e=>e.i===i);if(!e)return '';const img=uranianSourceGlyph(e.id,x,y,size,cc[i],'stack'+k+'-'+i);return '<g data-minor="'+e.j+'" data-minor-ring="'+k+'" role="button" tabindex="0" aria-label="'+esc(e.n)+'"><title>'+esc(e.n)+'</title><rect x="'+(x-size/2)+'" y="'+(y-size/2)+'" width="'+size+'" height="'+size+'" fill="transparent" pointer-events="all"/>'+(img||'<text x="'+x+'" y="'+(y+size*.3)+'" text-anchor="middle" font-size="'+size*.6+'" fill="'+cc[i]+'">'+esc(gg[i])+'</text>')+'</g>';};
 list=[...new Set([...list,...entries.map(e=>e.i)])];
 return ringSvg({layers,list:list.filter(i=>!layerKeys.includes('hide'+i)),glyph:gg,names:nn,signs,element,colors:cc,...settings,...drawOptions,sourceGlyph,view:drawOptions});
}
function stacked() {
  return mode === 2 || mode === 4;
}
function renderLayers(list) {
  const all = mainLayers(), order = orders[mode];
  updateProfiles();
  shown = order.map((i2) => all[i2] || profileLayer(ringProfiles[i2 - 5]));
  html("tracks", controls(order, [...chartNames, ...ringProfiles.map((q) => "Arşiv · " + q.name + " · " + q.date)]));
  html("type", shown.length + " halka");
  html("positions", table(["Cisim", ...shown.map((q) => q.name)], list.map((i2) => [body(i2), ...shown.map((q) => pos(q.v[i2]) + (i2 < 17 ? houseTag(q.v[i2], shown[0].v) : "") + (q.speed[i2] < 0 ? " <span class=red>℞</span>" : ""))])));
  html("status", note((shown[0].v[29]==null?"ASC bilinmiyor; yönelim 0° Koç referanslı. Evler gösterilmez.":"Evler iç halkaya göre hesaplanır.") + (shown.some((q) => list.some((i2) => q.v[i2] == null)) ? "<br>Eksik konumlar çizilmedi." : "")));
  html("info", order.some((i2) => i2 >= 5) ? "Arşivdeki doğum anı ve konum · Ortak motor, zodyak, düğüm ve ev sistemi · Eksenler iç halkaya göre" : esc(p.date + " → " + p.transit) + " · Evler ve eksenler iç halkaya göre");
}
function studioStack(views, order) {
  if (page === 61 && $("animated")?.querySelector(".stack")?.dataset.order === "1,0") order = [1, 0];
  const data2 = encodeURIComponent(JSON.stringify(views));
  return '<section class="stack" data-views="' + data2 + '" data-order="' + order.join(",") + '">' + stackContent(views, order) + "</section>";
}
function stackContent(views, order) {
  let layers = order.map((j) => views[j]);
  return (views.length > 3 ? '<button type=button data-ring-count="1">' + (order.length === 3 ? "İki halkaya geç" : "Üç halkaya geç") + "</button>" : "") + (order.length > 1 ? '<div class="tracks">' + controls(order, views.map((x) => x.name)) + "</div>" : "") + '<div class="stackImg">' + svgLayers(layers, range(11), { aspect: true, orb, labels: true }) + '</div><div class="stackNote">' + (order.length > 1 ? "Evler ve eksenler iç halkaya göre · " : "") + "Ayrıntı için simgeye dokunun</div><div class=r40Panel></div>";
}
function changeTrack(e3) {
  let b = e3.target, bar2 = b.closest?.(".tracks");
  if (!bar2) return;
  let root2 = bar2.closest(".stack"), order = root2 ? root2.dataset.order.split(",").map(Number) : orders[mode];
  if (e3.type === "click" && b.dataset.swap) {
    let i2 = +b.dataset.swap;
    replaceRing(order, i2, order[i2 - 1]);
  } else if (e3.type === "change" && b.dataset.slot != null) replaceRing(order, +b.dataset.slot, +b.value);
  else return;
  if (root2) {
    root2.dataset.order = order.join(",");
    root2.innerHTML = stackContent(JSON.parse(decodeURIComponent(root2.dataset.views)), order);r40MountStack(root2);
  } else render();
}
document.addEventListener("change", changeTrack);
document.addEventListener("click", (e3) => {
  if (e3.target.dataset?.ringCount === "1" && e3.target.closest(".stack")) {
    let root2 = e3.target.closest(".stack"), views = JSON.parse(decodeURIComponent(root2.dataset.views)), order = root2.dataset.order.split(",").map(Number);
    if (order.length === 3) root2.dataset.middle = order.splice(1, 1)[0];
    else order.splice(1, 0, [+root2.dataset.middle, ...views.map((v, i3) => i3)].find((j) => views[j] && !order.includes(j)));
    root2.dataset.order = order.join(",");
    root2.innerHTML = stackContent(views, order);r40MountStack(root2);
    return;
  }
  changeTrack(e3);
  let node = e3.target.closest?.(".stack"), i2 = e3.target.dataset?.i;
  if (node && i2 != null) {
    let views = JSON.parse(decodeURIComponent(node.dataset.views));
    node.querySelector(".stackNote").innerHTML = body(+i2) + " · " + node.dataset.order.split(",").map((j) => esc(views[j].name) + " " + pos(views[j].v[i2]) + houseTag(views[j].v[i2], views[node.dataset.order.split(",")[0]].v)).join(" · ");
  }
});
var natalReady = false;
var layerKeys = [];
var overlayPoints = [];
var drawOptions = { cusps: true, aspect: true, labels: true, orb: 6 };
var kernel = null;
var kernelLabel = "";
var userBodies = [];
var $ = (id) => document.getElementById(id);
var html = (id, t2) => $(id).innerHTML = t2;
var esc = (x) => String(x).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
var icons = {
  menu: "M4 6h16M4 12h16M4 18h16",
  settings: "M3 6h5m4 0h9M3 18h11m4 0h3M8 3v6m8 6v6M3 12h9m4 0h5m-7-3v6",
  save: "M4 3h13l4 4v14H3V3h1M8 3v6h8V3M8 21v-7h8v7",
  ref: "M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  full: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  run: "M20 11a8 8 0 1 0-2 6M20 4v7h-7",
  clock: "M4 6a10 10 0 1 1-1 10M4 2v5h5m3 0v6l4 2",
  folder: "M2 5h8l2 3h10v12H2Z",
  grid: "M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z",
  compare: "M4 20V9h4v11zm6 0V3h4v17zm6 0V6h4v14z"
};
var icon = (k) => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="' + icons[k] + '"/></svg>';
for (let k of ["save", "settings"])
  $(k).insertAdjacentHTML("afterbegin", icon(k));
$("settings").onclick = () => $("settings").parentElement.classList.toggle("open");
var buttons = (id, items, idx, fn) => {
  html(
    id,
    items.map(
      (n2, i2) => '<button class="' + (idx === i2 ? "on" : "") + '">' + n2 + "</button>"
    ).join("")
  );
  [...$(id).children].forEach((b, i2) => b.onclick = () => fn(i2));
};
var timer;
function msg(t2) {
  $("msg").textContent = t2;
  clearTimeout(timer);
  timer = setTimeout(() => html("msg", ""), 4500);
}
var names = [
  "Güneş",
  "Ay",
  "Merkür",
  "Venüs",
  "Mars",
  "Jüpiter",
  "Satürn",
  "Uranüs",
  "Neptün",
  "Plüton",
  "Kuzey Düğümü",
  "Ceres",
  "Pallas",
  "Juno",
  "Vesta",
  "Chiron",
  "Pholus",
  ...Array.from({ length: 12 }, (_2, i2) => i2 + 1 + ". Ev"),
  "ASC",
  "MC"
];
var glyph = [..."☉☽☿♀♂♃♄♅♆♇☊⚳⚴⚵⚶⚷", "Ph"];
var colors = [
  "#ce8613",
  "#465d9e",
  "#9360b5",
  "#118965",
  "#ce403d",
  "#3757ae",
  "#966333",
  "#058694",
  "#4259bb",
  "#8b4193",
  "#416272"
];
var signs = [..."♈♉♊♋♌♍♎♏♐♑♒♓"];
var signNames = "Koç Boğa İkizler Yengeç Aslan Başak Terazi Akrep Yay Oğlak Kova Balık".split(
  " "
);
var element = ["#cc493b", "#258563", "#3663b8", "#8653b5"];
var mod2 = (x, m = 360) => (x % m + m) % m;
var diff = (x, y) => mod2(x - y + 180) - 180;
var pad = (n2) => String(n2).padStart(2, "0");
var deg = (x) => {
  let n2 = Math.round(Math.abs(x) * 3600);
  return Math.floor(n2 / 3600) + "° " + pad(Math.floor(n2 / 60) % 60) + "′ " + pad(n2 % 60) + "″";
};
var pos = (x) => {
    if (!Number.isFinite(x)) return "Eksik";
    const n = ((Math.round(x * 60) % 21600) + 21600) % 21600, j = Math.floor(n / 1800);
    return '<span title="'+signNames[j]+'" style="color:'+element[j % 4]+';font:18px DejaVu Sans">'+signs[j]+'︎</span> '+Math.floor(n / 60) % 30+'° '+pad(n % 60)+'′ <small>'+signNames[j]+'</small>';
};
var body = (i2) => i2>=31?esc(ringMinorEntries().find(e=>e.i===i2)?.n||"—"):(glyph[i2] ? '<b style="color:' + (colors[i2] || "#596c96") + '">' + glyph[i2] + "︎</b>" : "") + names[i2];
var table = (h2, r2) => "<div class=scroll><table><thead><tr>" + h2.map((x) => "<th>" + x + "</th>").join("") + "</tr></thead><tbody>" + r2.map(
  (a2) => "<tr>" + a2.map((x) => "<td>" + x + "</td>").join("") + "</tr>"
).join("") + "</tbody></table></div>";
var note = (t2) => '<div class="note warn">' + t2 + "</div>";
var field = (n2, l2, v) => "<label>" + l2 + (Array.isArray(v) ? '<select name="' + n2 + '">' + v.map((x) => "<option>" + x + "</option>").join("") + "</select>" : '<input required name="' + n2 + '" value="' + v + '">') + "</label>";
var pair = (a2, b) => "<div class=pair>" + a2 + b + "</div>";
var eng = ["Swiss Eph.", "Moshier"];
var houses = ["Placidus", "Koch", "Eşit", "Tam burç", "Regiomontanus", "Campanus"];
html(
  "f",
  pair(
    field("date", "Doğum tarihi", "01.01.2000"),
    field("time", "Saat", "12:00:00")
  ) + field("birthTimeStatus", "Doğum saati güvenilirliği", ["Belirtilmemiş","Biliniyor","Yaklaşık","Bilinmiyor"]) + field("place", "Doğum yeri", "Greenwich, UK") + "<button type=button id=atlas>Şehir ve saat dilimi bul</button><small id=tzinfo></small><datalist id=cities></datalist>" + pair(
    field("lat", "Enlem (°)", "51.48333333"),
    field("lon", "Boylam (°)", "0")
  ) + pair(
    field("zone", "Doğum UTC", "+00:00"),
    field("tz", "Transit UTC", "+00:00")
  ) + "<hr>" + pair(
    field("transit", "Transit tarihi", "16.12.2026"),
    field("tt", "Saat", "12:00:00")
  ) + pair(
    field("z", "Zodyak", [
      "Tropikal",
      "Lahiri",
      "Fagan-Bradley",
      "Raman",
      "Krishnamurti"
    ]),
    field("h", "Ev sistemi", houses)
  ) + pair(
    field("node", "Ay düğümü", ["Gerçek", "Ortalama"]),
    field("engine", "Motor", eng)
  ) + '<button class="wide primary">' + icon("run") + " Hesapla</button><div id=dirty></div>"
);
var cities = {
  "Greenwich, UK": [51.48333333, 0, "+00:00"],
  İstanbul: [41.0082, 28.9784, "+03:00"],
  Ankara: [39.9334, 32.8597, "+03:00"],
  İzmir: [38.4237, 27.1428, "+03:00"]
};
var f = $("f");
var fields = f.elements;
// Keep the original form controls and their form ownership; move only the UI.
var transitControls = document.createElement("div");
transitControls.id = "transitDateControls";
transitControls.hidden = true;
transitControls.style.padding = "8px 12px";
transitControls.setAttribute("aria-label", "Transit tarih ve saat ayarları");
$("modes").parentElement.after(transitControls);
for (const key of ["transit", "tt", "tz"]) {
  const input = fields[key];
  const originalPair = input.closest(".pair");
  input.setAttribute("form", "f");
  transitControls.append(input.closest("label"));
  if (originalPair && !originalPair.children.length) originalPair.remove();
}
const transitApply = document.createElement("button");
transitApply.type = "button";
transitApply.textContent = "Transit hesapla";
transitApply.onclick = () => run();
transitControls.append(transitApply);
transitControls.addEventListener("input", () => f.oninput());

html(
  "cities",
  Object.keys(cities).map((x) => "<option>" + x + "</option>").join("")
);
fields.place.setAttribute("list", "cities");
fields.place.onchange = () => {
  clearAtlas();
  let a2 = cities[fields.place.value];
  if (a2) ["lat", "lon", "zone"].forEach((k, i2) => fields[k].value = a2[i2]);
  if (a2) {
    fields.tz.value = a2[2];
    atlasZone = fields.place.value.startsWith("Greenwich") ? "Europe/London" : "Europe/Istanbul";
    updateZone();
  }
  msg("Koordinatları ve tarihlere göre UTC farklarını kontrol edin.");
};
var dirty = false;
f.oninput = () => {
  dirty = true;
  html("dirty", note("Sonuçlar önceki girdilere ait. Hesapla düğmesine basın."));
};
function jd(d, t2, z) {
  let a2 = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(d), b = /^(\d\d):(\d\d)(?::(\d\d))?$/.exec(t2), c = /^([+-])(\d\d):(\d\d)(?::(\d\d))?$/.exec(z);
  if (!a2 || !b || !c || b[1] > 23 || b[2] > 59 || b[3] > 59 || c[2] > 14 || c[3] > 59 || +c[4] > 59 || +c[2] === 14 && (+c[3] || +c[4]))
    throw Error("gg.aa.yyyy, ss:dd:ss ve ±ss:dd[:ss] biçimlerini kontrol edin.");
  let u = Date.UTC(+a2[3], a2[2] - 1, +a2[1], +b[1], +b[2], +(b[3] || 0));
  if (new Date(u).toISOString().slice(0, 10) !== [a2[3], a2[2], a2[1]].join("-") || a2[3] < 1801 || a2[3] > 2398)
    throw Error("Geçerli tarih aralığı 1801–2398.");
  return 24405875e-1 + (u / 6e4 - (c[1] == "-" ? -1 : 1) * (60 * c[2] + +c[3] + Number(c[4] || 0) / 60)) / 1440;
}
var atlasZone = "";
var sw;
var p;
var charts;
var mode = 0;
var group = 0;
var tab = 0;
var threshold = 60;
var filterMode = 0;
var eventStep = 8;
var zoom = 1;
var refs = [{}, {}, {}, {}];
var cases = [];
var logs = [];
var focus = 0;
var days = 30;
var target = 0;
var angle = 0;
var moving = 2;
try {
  cases = JSON.parse(localStorage.anCases || "[]");
  logs = JSON.parse(localStorage.anRuns || "[]");
} catch {
}
function persist() {
  try {
    localStorage.anCases = JSON.stringify(cases);
    localStorage.anRuns = JSON.stringify(logs);
    return true;
  } catch {
    msg("Tarayıcı kaydı başarısız.");
    return false;
  }
}
var ids = () => [
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  p.node === "Gerçek" ? 11 : 10,
  17,
  18,
  19,
  20,
  15,
  16
];
var sid = () => p.z === "Tropikal" ? 0 : 65536;
function point(j, i, e) {
  const flag = e ? 4 : 2;
  try {
    const a = sw.swe_calc_ut(j, ids()[i], flag + 256 + sid());
    if ((a[6] & 7) !== flag || !(a[6] & 256) || (a[6]&65536)!==sid() || !Number.isFinite(a[0]) || a[0] < 0 || a[0] >= 360 || !Number.isFinite(a[3])) return null;
    return [a[0], a[3]];
  } catch { return null; }
}
// R24 precision contract. Moshier true node is not accepted as a precision-event
// input. Preserve raw chart positions and selected engine; never silently use Swiss.
function precisionNodeBlocked(i,e=E2){return e===1&&i===10&&p.node==="Gerçek";}
function precisionNodeWarning(e=E2){return precisionNodeBlocked(10,e)?
  "Moshier gerçek Ay Düğümü: konum yaklaşık (Astrodienst'in JPL karşılaştırmasında en çok ~70″ fark); hassas temas/dönüş taramalarında gerçek düğüm kullanılmaz. Swiss Ephemeris seçilmesi önerilir.":"";}
function precisionPoint(j,i,e=E2){return precisionNodeBlocked(i,e)?null:point(j,i,e);}
function precisionSkyPoint(j,i,e=E2){return precisionNodeBlocked(i,e)?null:skyPoint(j,i,e);}
function precisionNatal(base,e=E2){const out=base.slice();if(precisionNodeBlocked(10,e))out[10]=null;return out;}
// For the documented R23 Pluto speed-root instability, keep the strict residual,
// but report a numerical transition window bounded by stable opposite speed signs.
// This is a local numerical window, NOT a physical/statistical confidence interval.
function stationNumericalWindow(read,hit,from,to){
  const band=1e-7,sign=hit.retro?1:-1;
  const safe=t=>{try{const v=read(t);return Number.isFinite(v)?v:null;}catch{return null;}};
  const v=safe(hit.t);
  if(v===null||Math.abs(v)>band)return null;
  const edge=(side,wanted)=>{
    for(const sec of [1,2,4,8,16,32,64,128,256]){
      const t=hit.t+side*sec/86400,checks=[0,2,4].map(k=>t+side*k/86400);
      // Do not infer a direction from missing samples or outside the requested interval.
      if(checks.some(x=>x<from||x>=to))continue;
      const values=checks.map(safe);
      if(values.some(x=>x===null))return null;
      if(values.every(x=>wanted*x>band))return t;
    }
    return null;
  };
  const lower=edge(-1,sign),upper=edge(1,-sign);
  if(lower===null||upper===null||!(lower<hit.t&&hit.t<upper))return null;
  return {lower,upper,kind:"numerical-window"};
}
function qualifiedMotionStations(read,from,to,step=.25,i=null,e=E2){
  if(precisionNodeBlocked(i,e))return {events:[],missing:true,reason:"Moshier gerçek düğüm hassas durağan taramasına uygun değil."};
  const scan=motionStations(read,from,to,step);
  if(e!==1||i!==9)return scan;
  const events=[];
  let missing=scan.missing;
  for(const h of scan.events){
    const window=stationNumericalWindow(read,h,from,to);
    if(!window){missing=true;continue;}
    events.push({...h,window});
  }
  return {events,missing,reason:missing?"Durağan geçiş aralığı doğrulanamadı.":""};
}
function stationWindowText(window){
  if(!window||window.kind!=="numerical-window")return "";
  return "Yaklaşık geçiş: "+stampUTC(window.lower)+" – "+stampUTC(window.upper)+" UTC";
}

function calc(j, e) {
  const a = ids().map((_, i) => point(j, i, e));
  try {
    const system = "PKEWRC"[houses.indexOf(p.h)];
    if (!system || !Number.isFinite(j) || !Number.isFinite(+p.lat) || Math.abs(+p.lat) >= 90 || !Number.isFinite(+p.lon) || Math.abs(+p.lon) > 180) throw Error("Geçersiz ev hesaplama girdisi");
    const h = sw.swe_houses_ex(j, sid(), +p.lat, +p.lon, system);
    const values = [...h.cusps.slice(1), ...h.ascmc.slice(0, 2)];
    if (values.length !== 14 || values.some(x => !Number.isFinite(x) || x < 0 || x >= 360)) throw Error("Geçersiz ev sonucu");
    a.push(...values.map(x => [x, 0]));
  } catch { while (a.length < 31) a.push(null); }
  return a;
}
var dates;
var E2;
var caseName = "Adsız kişi";
function run(record = true) {
  try {
    if (!sw) throw Error("Efemeris henüz hazır değil.");
    if (atlasZone && !updateZone())
      throw Error("Yerel saat belirsiz veya geçersiz. UTC farkını elle girin.");
    let q = Object.fromEntries(new FormData(f));
    for (let k of ["lat", "lon"]) {
      q[k] = q[k].replace(",", ".");
      if (!q[k].trim() || !Number.isFinite(+q[k]) || (k === "lat" ? Math.abs(q[k]) >= 90 : Math.abs(q[k]) > 180))
        throw Error("Koordinatları kontrol edin.");
    }
    dates = [jd(q.date, q.time, q.zone), jd(q.transit, q.tt, q.tz)];
    if (p && Object.keys(q).some((k) => k !== "engine" && q[k] !== p[k])) {
      refs = Object.keys(q).every(
        (k) => ["engine", "transit", "tt", "tz"].includes(k) || q[k] === p[k]
      ) ? [refs[0], {}, refs[2], {}] : [{}, {}, {}, {}];
      if (["date","time","zone","lat","lon","place"].some(k=>String(q[k])!==String(p[k]))) caseName = "Adsız kişi";
    }
    p = q
    calculatedZone = atlasZone;;
    E2 = eng.indexOf(p.engine);
    sw.swe_set_sid_mode(
      { Lahiri: 1, Raman: 3, Krishnamurti: 5 }[p.z] || 0,
      0,
      0
    );
    charts = dates.map((j) => [calc(j, 0), calc(j, 1)]);
    dirty = false;
    html("dirty", (charts.some(pair => pair[E2].some(x => x === null)) ? note("Seçilen motorda bazı gezegen veya ev verileri hesaplanamadı. Eksik sonuçları kullanmayın; kutup bölgelerinde ev sistemini değiştirin.") : "") + note("Zaman standardı: TT ve kaynağa göre UT1. "+dates.map((j,i)=>(i?"Transit: ":"Natal: ")+sw.timeScales(j).mode).join(" · ")+". IERS anlık değil, 17.12.2026 veri paketi kullanılıyor."));
    render();
    if (record) log();
    return true;
  } catch (e3) {
    msg(e3.message);
    console.error(e3);
  }
}
f.onsubmit = (e3) => {
  e3.preventDefault();
  run();
};
var layer = () => mode === 1 ? 1 : 0;
var active = () => layer() ? charts[layer()][E2] : chartTimeFilter(charts[layer()][E2],p.birthTimeStatus);
var modes = ["Natal", "Transit", "Çift harita", "Üçlü harita"];
var range = (n2, a2 = 0) => Array.from({ length: n2 }, (_2, i2) => i2 + a2);
function chartIdentity(name, q){
 return [name || "Adsız kişi", "Doğum: " + q.date + " · " + q.time, q.place, "UTC" + q.zone].join(" | ");
}
function refreshChartIdentity(){
 if(!p || !charts)return;
 const identity=chartIdentity(caseName,p);
 $("sub").textContent=identity+chartTimeNotice(p.birthTimeStatus);
 const label=$("chartOwner");
 if(label)label.textContent=identity+chartTimeNotice(p.birthTimeStatus)+(mode===0?"":" | Transit: "+p.transit+" · "+p.tt+" · UTC"+p.tz)+(stacked()?" | Halka sırası: "+orders[mode].map((k,i)=>(i+1)+". "+(k<5?chartNames[k]+" · "+caseName:chartIdentity(ringProfiles[k-5]?.name,ringProfiles[k-5]||p))).join(" / "):"");
}
function render() {
  transitControls.hidden = ![1, 2, 4].includes(mode);
  if (!charts) return;
  
  const current = active(), frame = L(current);
  html("signature", [[0, "Güneş"], [1, "Ay"], [29, "Yükselen"], [30, "Tepe noktası"]].map(([i2, n2]) => "<div><small>" + n2 + "</small><b>" + pos(frame[i2]) + "</b></div>").join("") + "<div><small>" + (layer() ? "Transit" : "Natal") + " · UTC</small><b>" + stampUTC(dates[layer()]) + "</b></div>");
  refreshChartIdentity();
  if (mode === 3) mode = 0;
  if (tab === 3) tab = 0;
  const modesMap = [0, 1, 2, 4];
  buttons("modes", [...modes.slice(0, 2), "Uranyen", ...modes.slice(2)], [0, 1, -1, 2, 4].indexOf(mode), (i2) => {
    if (i2 === 2) return showDial(cfg.dial || 0);
    mode = [0, 1, -1, 2, 4][i2];
    zoom = 1;
    render();
  });
  buttons("controls", ["minus", "plus", "full"].map(icon), -1, (i2) => {
    if (i2 === 2) $("chart").classList.toggle("max");
    else zoom = Math.max(0.7, Math.min(3, zoom + (i2 ? 0.25 : -0.25)));
    draw();
  });
  [...$("controls").children].forEach((b, i2) => {
    b.className = "icon";
    b.title = ["Küçült", "Büyüt", "Tam ekran"][i2];
  });
  buttons("groups", ["Gezegenler", "Asteroitler", "Evler"], group, (i2) => {
    group = i2;
    render();
  });
  let a2 = active(), r2 = refs[layer() + 2], list = [range(11), range(6, 11), range(14, 17)][group];
  html("type", mode === 4 ? "Üçlü harita" : mode === 2 ? "Natal + transit" : layer() ? "Transit" : "Natal");
  html(
    "meta",
    "<small>" + p.z + " &nbsp; · &nbsp; " + p.h + " &nbsp; · &nbsp; " + p.engine + "</small>" + (precisionNodeWarning()?note(precisionNodeWarning()):"")
  );
  $("inspector").hidden = true;
  html(
    "positions",
    table(
      [
        "Gök cismi Ev".split(" Ev")[0],
        mode === 2 ? "Natal" : "Konum",
        mode === 2 ? "Transit" : "Hız °/g"
      ],
      list.map((i2) => [
        body(i2),
        pos(a2[i2]?.[0]) + (i2 < 17 && mode !== 3 ? houseTag(a2[i2]?.[0], a2.map((v) => v?.[0])) : "") + (a2[i2]?.[1] < 0 ? " <span class=red>℞</span>" : ""),
        mode === 2 ? pos(charts[1][E2][i2]?.[0]) : i2 >= 17 ? "—" : a2[i2]?.[1].toFixed(3) ?? "—"
      ])
    ).replace("Gök cismi", group === 2 ? "Ev / açı" : "Gök cismi")
  );
  html(
    "status",
    note(
      "CL · " + Object.keys(r2).length + "/31 referans girildi" + (Object.keys(r2).length < 31 ? " · Eksik satırlar doğrulanmadı." : "") + (a2.some((x) => !x) ? "<br>Motor verisi eksik veya doğum saati nedeniyle filtrelendi." : "") + (group === 1 ? "<br>Chiron ve Pholus sentorlardır." : "")
    )
  );
  html(
    "info",
    mode === 1 ? p.transit + " " + p.tt : mode === 2 ? "Natal " + p.date + " · Transit " + p.transit : "ASC " + pos(a2[29]?.[0]) + " &nbsp; MC " + pos(a2[30]?.[0])
  );
  $("tracks").hidden = !stacked();
  $("chart").classList.toggle("multi", stacked());
  $("result").classList.toggle("multi", stacked());
  if (stacked()) renderLayers(list);
  $("positions").querySelectorAll("tbody tr").forEach((tr, j) => {
    tr.dataset.body = list[j];
    tr.tabIndex = 0;
    tr.onclick = () => inspectPoint(list[j]);
    tr.onkeydown = (e3) => {
      if (e3.key === "Enter") tr.click();
    };
  });
  draw();
  detail();
}
$("wheel").onclick = (e3) => {
  const item = e3.target.closest("[data-overlay]");
  if (item) return showLayerPoint(+item.dataset.overlay);
  let i2 = e3.target.dataset.i;
  if (i2) {
    inspectPoint(+i2);
    if (stacked() || +i2 >= 11) return;
    msg(
      names[i2] + " · " + [active(), ...mode === 2 ? [charts[1][E2]] : []].map((a2) => a2[i2] ? deg(a2[i2][0]) : "Eksik").join(" / ")
    );
    if (mode === 3) {
      draw();
      detail();
    }
  }
};
document.onkeydown = (e3) => {
  if (e3.key === "Escape") $("chart").classList.remove("max");
};
var sel = (id, items, val) => '<select style="width:auto;margin:0" id="' + id + '">' + items.map(
  (x, i2) => '<option value="' + i2 + '" ' + (i2 === val ? "selected" : "") + ">" + x + "</option>"
).join("") + "</select>";
var bar = (n2, c = "#487acb") => '<span class=line style="width:' + Math.max(1, n2) + "%;background:" + c + '"></span>';
function detail() {
  buttons(
    "tabs",
    ["Motor farkları", "Retro dönüşleri", "Kesin temaslar"],
    tab,
    (i2) => {
      tab = i2;
      detail();
    }
  );
  let a2 = active(), r2 = refs[layer() + 2], both = charts[layer()], title = "<div class=note>" + (layer() ? "Transit " + p.transit : "Natal " + p.date) + " · " + p.engine + " · UTC" + (layer() ? p.tz : p.zone) + "</div>";
  if (!tab) {
    const test = auditChart(a2, both[1 - E2], refs[layer() + 2], threshold);
    const selected = test.rows.filter((v) => !filterMode || (filterMode === 1 ? v.over : filterMode === 2 ? v.missing : !v.missing && !v.over));
    const menu = (id, items, idx) => '<select id="' + id + '">' + items.map((x, i2) => '<option value="' + i2 + '" ' + (i2 === idx ? "selected" : "") + ">" + x + "</option>").join("") + "</select>";
    const tools = '<div class="auditControls"><label>Fark eşiği ' + menu("tol", ["0,01″", "0,1″", "1″", "10″", "30″", "1′"], [0.01, 0.1, 1, 10, 30, 60].indexOf(threshold)) + "</label><label>Satırlar " + menu("filterRows", ["Tümü", "Eşik üstü", "Eksik veri", "Tam ve eşik içinde"], filterMode) + '</label><button id="exportDiff">Farkları indir · CSV</button></div>';
    const metrics = '<div class="quality">' + [["Ev geometrisi", test.valid ? "12 / 12" : "İncele"], ["CL", Object.keys(refs[layer() + 2]).length + " / 31"], ["Eşik üstü", test.flagged], ["Eksik satır", test.missing]].map(([n2, v]) => "<div><small>" + n2 + "</small><b>" + v + "</b></div>").join("") + "</div>";
    let delta = (x, y) => {
      if (x == null || y == null) return "—";
      let d = diff(x, y);
      return '<span class="' + (Math.abs(d) * 3600 > threshold ? "red" : "green") + '">' + (d < 0 ? "−" : "+") + (Math.abs(d) < 1 / 60 ? "0° 00′ " + (Math.abs(d) * 3600).toFixed(3) + "″" : deg(d)) + "</span>" + bar(
        Math.min(Math.abs(d) * 36e4 / threshold, 100),
        Math.abs(d) * 3600 > threshold ? "#ca5361" : "#40a797"
      );
    };
    html(
      "detail",
      title + metrics + tools + note(
        "Kırmızı fark seçili eşiği aşar. Ev kontrolü sıralama, 360° toplamı ve karşıt çiftleri sınar. Evler ve açılar ortak Swiss hesabını kullanır. Moshier için bağımsız asteroit verisi yok. JPL geometrik karşılaştırması 70. ekranda. CL kodu doğrudan bağlı değil. CL değerleri kullanıcı girişidir."
      ) + table(
        [
          "Nokta",
          ...eng,
          "Swiss − Moshier",
          "CL çıktısı",
          "CL − seçili"
        ],
        selected.map(({ i: i2 }) => [
          body(i2),
          ...both.map((v) => pos(v[i2]?.[0])),
          i2 >= 17 ? "Ortak hesap" : delta(both[0][i2]?.[0], both[1][i2]?.[0]),
          pos(refs[layer() + 2]?.[i2]),
          delta(refs[layer() + 2]?.[i2], a2[i2]?.[0])
        ])
      )
    );
    $("tol").onchange = (e3) => {
      threshold = [0.01, 0.1, 1, 10, 30, 60][+e3.target.value];
      detail();
    };
    $("filterRows").onchange = (e3) => {
      filterMode = +e3.target.value;
      detail();
    };
    $("exportDiff").onclick = () => {
      const csv = [["Nokta", "Motor", "UTC", "Boylam", "İkinci motor", "CL", "Seçili − diğer ″", "CL − seçili ″", "Eşik ″", "Aşım", "Eksik"], ...selected.map(({ i: i2, d, over, missing }) => [names[i2], p.engine, stampUTC(dates[layer()]), a2[i2]?.[0], both[1 - E2][i2]?.[0], refs[layer() + 2][i2], ...d, threshold, over ? "Evet" : "Hayır", missing ? "Evet" : "Hayır"])];
      download("AstroNova-farklar.csv", "\uFEFF" + csv.map((row) => row.map((v) => typeof v === "number" ? String(v).replace(".", ",") : v ?? "").join(";")).join("\r\n"), "text/csv;charset=utf-8");
    };
    return;
  }
  let retro = tab === 1, opts = [7, 30, 90, 180, 365], angles = [0, 22.5, 30, 45, 60, 67.5, 72, 90, 112.5, 120, 135, 144, 150, 157.5, 180], rows = [], miss = /* @__PURE__ */ new Set(), start = dates[1], end = start + days;
  function stamp(j) {
    let t2 = new Date(Math.round((j - 24405875e-1) * 86400) * 1e3).toISOString();
    return t2.slice(0, 10).split("-").reverse().join(".") + " " + t2.slice(11, 19);
  }
  if (!retro) {
    let natal = precisionNodeBlocked(target)?null:chartTimeFilter(charts[0][E2],p.birthTimeStatus)[target]?.[0];
    if (natal == null) miss.add(names[target]);
    else
      try {
        let events = crossings(
          (t2) => {
            let v = precisionPoint(t2, moving, E2);
            return v ? [v[0] - natal, v[1]] : null;
          },
          [0, 180].includes(angle) ? [angle] : [angle, -angle],
          start,
          end,
          1 / eventStep
        );
        for (let { t: t2 } of events)
          rows.push([
            t2,
            body(moving),
            angle + "° · " + names[target],
            pos(point(t2, moving, E2)[0]),
            stamp(t2) + bar((t2 - start) / days * 100)
          ]);
      } catch {
        miss.add(names[moving]);
      }
  } else
    for (let i2 of range(15,2)) {
      const get=t=>precisionPoint(t,i2,E2),scan=qualifiedMotionStations(t=>get(t)?.[1],start,end,1/eventStep,i2,E2);
      if(scan.missing)miss.add(names[i2]);
      for(const hit of scan.events){
        const w=get(hit.t);
        if(!w){miss.add(names[i2]);continue;}
        rows.push([hit.t,body(i2),hit.retro?"Retro başlıyor":"İleri hareket",pos(w[0]),(hit.window?stationWindowText(hit.window):stamp(hit.t))+bar((hit.t-start)/days*100)]);
      }
    }
  html(
    "detail",
    "<div class=bar>Transit başlangıcı · " + p.transit + sel(
      "days",
      opts.map((x) => x + " gün"),
      opts.indexOf(days)
    ) + sel("eventStep", ["3 saat", "1 saat", "30 dakika", "15 dakika"], [8, 24, 48, 96].indexOf(eventStep)) + (retro ? "" : "Transit " + sel("mov", names.slice(0, 17), moving) + sel(
      "angle",
      angles.map((x) => x + "°"),
      angles.indexOf(angle)
    ) + " Natal " + sel("tar", names, target)) + "</div>" + note(
      "UTC · " + p.engine + " · Başlangıç dahil, bitiş hariç. Seçilen adımın 1/64 alt örneklemesi (en çok 22,5 dk); doğrulanmış kök. Çok yakın alt örnek aralığı olayları ve sayısal teğetler belirsiz kalabilir." + (p.engine==="Moshier"?" Moshier: Plüton durağan anı için sayısal geçiş aralığı gösterilir (fiziksel güven aralığı değildir). Gerçek Ay Düğümü hassas taramada dışlanır. Swiss Ephemeris önerilir.":"") + (miss.size ? " Eksik: " + [...miss].join(", ") : "")
    ) + (rows.length ? table(
      ["Transit", "Olay", "Konum", "UTC / dönem içindeki yeri"],
      rows.sort((a3, b) => a3[0] - b[0]).map((x) => x.slice(1))
    ) : miss.size ? "<p class=note>Tarama eksik; olay yok sonucu çıkarılamaz.</p>" : "<p class=note>Bu aralıkta olay bulunamadı.</p>")
  );
  $("eventStep").onchange = (e3) => {
    eventStep = [8, 24, 48, 96][+e3.target.value];
    detail();
  };
  $("days").onchange = (e3) => {
    days = opts[e3.target.value];
    detail();
  };
  if (!retro) {
    $("mov").onchange = (e3) => {
      moving = +e3.target.value;
      detail();
    };
    $("tar").onchange = (e3) => {
      target = +e3.target.value;
      detail();
    };
    $("angle").onchange = (e3) => {
      angle = angles[e3.target.value];
      detail();
    };
  }
}
var modal = $("modal");
var close = () => modal.close();
function show(title, t2) {
  html(
    "modal",
    "<div class=row><h3>" + title + "</h3><button id=close class=push>Kapat</button></div><hr>" + t2
  );
  $("close").onclick = close;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function snap() {
  return structuredClone({
    p,
    refs,
    mode,
    orders,
    layerKeys,
    ringLinks: Object.fromEntries([...orders[2], ...orders[4]].filter((i2) => i2 >= 5).map((i2) => [i2, ringProfiles[i2 - 5]])),
    group,
    tab,
    focus,
    moving,
    angle,
    target,
    days,
    threshold,
    eventStep,
    filterMode,
    atlasTimeZone: calculatedZone,
    name: caseName,
    at: (/* @__PURE__ */ new Date()).toLocaleString("tr-TR")
  });
}
function log() {
  logs.unshift({ ...snap(), charts, report: $("detail").innerHTML });
  logs = logs.slice(0, 30);
  persist();
}
function restore(x, old) {
  threshold = x.threshold ?? 60;
  eventStep = x.eventStep ?? 8;
  filterMode = x.filterMode ?? 0;
  // R18: chart visibility is a global user preference, not a saved birth-record property.
  orders = { 2: [0, 1], 4: [0, 2, 1] };
  updateProfiles();
  for (const m of [2, 4]) {
    const raw = x.orders?.[m];
    if (!Array.isArray(raw)) continue;
    const o2 = raw.map((i2) => {
      if (i2 < 5) return i2;
      const j = ringProfiles.findIndex((q) => Object.keys(q).every((k) => q[k] === (k==='birthTimeStatus'?birthTimeStatus(x.ringLinks?.[i2]?.[k]):x.ringLinks?.[i2]?.[k])));
      return j < 0 ? -1 : j + 5;
    });
    if (o2.length === orders[m].length && new Set(o2).size === o2.length && o2.every((i2) => Number.isInteger(i2) && i2 >= 0)) orders[m] = o2;
  }
  clearAtlas();
  for (let k of Object.keys(x.p)) if(fields[k]) fields[k].value = x.p[k];
  fields.birthTimeStatus.value=birthTimeStatus(x.p.birthTimeStatus);
  restoreAtlasZone(x.atlasTimeZone,x.p);
  ({
    p,
    refs,
    mode,
    group,
    tab,
    focus,
    moving,
    angle,
    target,
    days,
    name: caseName
  } = structuredClone(x));
  p.birthTimeStatus=birthTimeStatus(p.birthTimeStatus);
  close();
  openStudio(false);
  run(!old);
  if (x.studio) {
    ;
    ({ page, orb, cfg, weights, sz } = structuredClone(x.studio));
    
    openStudio(true);
    if (x.studio.formulas !== JSON.stringify(custom))
      msg("Formüller değişti. Güncel formüller kullanıldı.");
  }
}
$("save").onclick = () => {
  if ((!charts || dirty) && !run(false)) return;
  show(
    "Kişi Ekle",
    field("title", "Kişinin adı ve soyadı", esc(caseName)) + '<button id=ok class="primary wide">Kaydet</button>'
  );
  $("ok").onclick = () => {
    caseName = modal.querySelector("input").value.trim() || p.place;
    cases.unshift(snap());
    if (stacked()) render();
    refreshChartIdentity();
    log();
    close();
    msg("Kişi bu tarayıcıya kaydedildi.");
  };
};
function personSearchKey(value){return String(value??'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim();}
function personSearchMatch(value,query){const key=personSearchKey(value);return personSearchKey(query).split(/\s+/).every(word=>key.includes(word));}
function bindPersonSelectSearch(input,select){if(!input||!select)return;const options=Array.from(select.options).map(o=>o.cloneNode(true));input.addEventListener('input',()=>{const selected=select.value;select.replaceChildren(...options.filter(o=>o.value===''||personSearchMatch(o.textContent,input.value)).map(o=>o.cloneNode(true)));select.value=Array.from(select.options).some(o=>o.value===selected)?selected:'';});}
function clearBirthArchive(){
  if(!confirm("Tüm kayıtlı doğum haritaları silinsin mi? Bu işlem geri alınamaz."))return false;
  try{localStorage.anCases="[]";}catch{msg("Arşiv silinemedi: tarayıcı depolama hatası.");return false;}
  cases.length=0;ringProfiles.length=0;
  orders[2]=[0,1];orders[4]=[0,2,1];
  for(const k of ['person','bd','bt','bz','bl','bo','partnerSource','partnerPlace','partnerBirthTimeStatus'])delete cfg[k];
  cfg.contactUnknownB=1;
  if(stacked())render();
  records(false);msg("Kayıtlı doğum haritaları temizlendi.");return true;
}
function records(history2) {
  let arr = history2 ? logs : cases;
  show(
    history2 ? "Harita geçmişi" : "Kişi Doğum Haritaları",
    (history2 && arr.length ? '<button id="historyExport">Tüm sonuçları indir · JSON</button> ' : "") + (!history2 ? '<button id="clearBirthArchive">Tüm kayıtları sil</button> ' : "") + "<small>Bu tarayıcıda saklanır. Geçmişte son 30 çalıştırma tutulur.</small>" + '<label>İsim ara<input id="recordPersonSearch" type="search" placeholder="Ad veya soyad yazın" autocomplete="off"></label><small id="recordPersonCount" aria-live="polite"></small>'  + (arr.length ? arr.map(
      (x, i2) => '<section data-person-record="' + i2 + '"><hr><b>' + esc(x.name) + "</b><p class=note>" + esc(
        x.at + " · " + x.p.engine + " · " + x.p.date + " · " + x.p.h
      ) + "</p><div class=row>" + (history2 ? '<button data-show="' + i2 + '">Sonuç</button>' : "") + '<button data-run="' + i2 + '">Doğum haritasını aç</button><button data-del="' + i2 + '">Sil</button></div></section>'
    ).join("") : "<p>Henüz kayıt yok.</p>")
  );
  if($("clearBirthArchive")) $("clearBirthArchive").onclick=clearBirthArchive;
  const search=$('recordPersonSearch');
  const filter=()=>{let count=0;modal.querySelectorAll('[data-person-record]').forEach(row=>{const x=arr[Number(row.dataset.personRecord)];const match=personSearchMatch(x?.name,search.value);row.style.display=match?'':'none';if(match)count++;});$('recordPersonCount').textContent=count+' / '+arr.length+' kişi';};
  search.addEventListener('input',filter);filter();
  if ($("historyExport")) $("historyExport").onclick = () => download("AstroNova-gecmis.json", JSON.stringify({ format: "AstroNovaResults1", history: arr.map(({ report, ...entry }) => entry) }));
  modal.querySelectorAll("[data-run]").forEach((b) => b.onclick = () => restore(history2 || arr[b.dataset.run].studio ? arr[b.dataset.run] : {...arr[b.dataset.run],mode:0,tab:0,group:0}));
  modal.querySelectorAll("[data-del]").forEach(
    (b) => b.onclick = () => {
      if (b.textContent === "Sil") {
        b.textContent = "Silmeyi onayla";
        return;
      }
      arr.splice(+b.dataset.del, 1);
      if (!history2) {
        const prev = ringProfiles.splice(0);
        updateProfiles();
        for (const m of [2, 4]) {
          const next = orders[m].map((i2) => i2 < 5 ? i2 : 5 + ringProfiles.findIndex((q) => Object.keys(q).every((k) => q[k] === prev[i2 - 5]?.[k])));
          orders[m] = next.some((v, j) => v === 4 && orders[m][j] >= 5) ? m === 2 ? [0, 1] : [0, 2, 1] : next;
        }
        if (stacked()) render();
      }
      persist();
      records(history2);
    }
  );
  modal.querySelectorAll("[data-show]").forEach(
    (b) => b.onclick = () => {
      let x = arr[b.dataset.show];
      show(
        esc(x.name),
        "<p>" + esc(Object.values(x.p).join(" · ")) + "</p><div id=past></div>" + table(
          [
            "Nokta",
            "Natal Swiss",
            "Natal Moshier",
            "Transit Swiss",
            "Transit Moshier"
          ],
          names.map((_2, i2) => [
            body(i2),
            ...x.charts.flat().map((a2) => pos(a2[i2]?.[0]))
          ])
        )
      );
      let doc = new DOMParser().parseFromString(x.report, "text/html");
      doc.querySelectorAll("select,script").forEach((n2) => n2.remove());
      $("past").append(...doc.body.children);
    }
  );
}
function reference() {
  if (!charts || dirty) return msg("Önce hesaplayın.");
  let l2 = layer() + 2;
  show(
    "Astro Nova CL · " + (layer() ? "Transit" : "Natal"),
    '<p class=note>Her satıra bir mutlak boylam girin (0–360°). Ondalık derece veya derece dakika saniye kullanın. Örnek: Güneş;280 22 08</p><input type=file id=file accept=".txt,.csv"><textarea id=csv rows=14></textarea><div id=err class=red></div><button class="primary wide" id=apply>Referansı uygula</button>'
  );
  $("csv").value = names.map((n2, i2) => n2 + ";" + (refs[l2][i2] ?? "")).join("\n");
  $("file").onchange = async (e3) => {
    $("csv").value = await e3.target.files[0].text();
  };
  $("apply").onclick = () => {
    let r2 = {}, j = 0;
    for (let line of $("csv").value.split("\n")) {
      j++;
      if (!line.trim()) continue;
      let [n2, t2, ...extra] = line.split(/[;\t]/), i2 = names.indexOf(n2.trim()), a2 = t2?.trim().replace(",", ".").replace(/[°′″'"]/g, " ").trim().split(/\s+/).map(Number);
      if (i2 < 0 || !a2 || extra.length || a2.length > 3 || a2.some((x, k) => !Number.isFinite(x) || x < 0 || x >= (k ? 60 : 360)) || r2[i2] != null) {
        $("err").textContent = "Satırı kontrol edin: " + j;
        return;
      }
      if (t2.trim() && !/[0-9]/.test(t2))
        return $("err").textContent = "Geçersiz değer";
      if (t2.trim()) {
        r2[i2] = a2[0] + (a2[1] || 0) / 60 + (a2[2] || 0) / 3600;
        if (r2[i2] >= 360) return $("err").textContent = "360° sınırı aşıldı.";
      }
    }
    refs[l2] = r2;
    tab = 0;
    close();
    render();
    log();
    $("panel").scrollIntoView();
  };
}
$("cl").onclick = () => reference();
buttons(
  "nav",
  ["Harita", "Astroloji Kategorileri", "Karşılaştırma", "Kişi Doğum Haritaları", "Geçmiş"].map(
    (x, i2) => icon(["grid", "settings", "compare", "folder", "clock"][i2]) + x
  ),
  0,
  (i2) => {
    if (i2 > 2) return records(i2 === 4);
    if (!charts) return;
    if (i2 === 1) return finder(true);
    openStudio(i2 === 1);
    if (i2 === 1) return;
    if (i2) {
      tab = 0;
      detail();
      $("panel").scrollIntoView();
    } else window.scrollTo(0, 0);
  }
);
try {
  const engine = await A.init();
console.log(engine.swe_version());
  for (const [id, flag] of [
    [0, 2],
    [1, 2],
    [17, 2],
    [0, 4]
  ]) {
    const a2 = engine.swe_calc_ut(2451545, id, flag + 256);
    if ((a2[6]&7)!==flag || !(a2[6]&256) || !Number.isFinite(a2[0]) || !Number.isFinite(a2[3]))
      throw Error("Efemeris kontrolü başarısız (" + id + ", " + flag + ")");
  }
/* EOP_DATA_BEGIN */
const ANP_EOP_DATA=Object.freeze({
startMjd:41317,
finalEndMjd:61360,
rapidEndMjd:61390,
endMjd:61762,
dut1:Object.freeze([-454859,-481008,-509077,-538936,-570195,-602134,-634283,-665972,-696791,-726460,-754839,-782088,-808457,-834756,-861595,-889954,-920563,-953802,-989651,-1027570,-1066459,-1104778,-1141587,-1176086,-1208075,-1238134,-1267113,-1296192,-1326401,-1358340,-1392209,-1427668,-1464147,-1501106,-1537675,-1573194,-1607483,-1640172,-1671311,-1701220,-1730219,-1759038,-1788787,-1820136,-1853935,-1890314,-1929123,-1969072,-2008901,-2047060,-2082679,-2115408,-2145778,-2174737,-2203586,-2233065,-2264074,-2296923,-2331582,-2367521,-2403950,-2440249,-2475898,-2510217,-2543156,-2574615,-2604714,-2633983,-2662972,-2692491,-2723520,-2756800,-2792889,-2831778,-2872767,-2914486,-2955415,-2993964,-3029563,-3062392,-3093421,-3123650,-3154329,-3186218,-3219687,-3254717,-3290956,-3327855,-3364864,-3401333,-3436732,-3470731,-3503250,-3534539,-3564968,-3595117,-3625677,-3657436,-3691205,-3727434,-3766533,-3808232,-3851471,-3894780,-3936569,-3975619,-4011628,-4045077,-4077136,-4109075,-4141874,-4175983,-4211392,-4247781,-4284641,-4321390,-4357519,-4392418,-4425917,-4457746,-4488115,-4517355,-4545874,-4574613,-4604112,-4635241,-4668640,-4704579,-4743259,-4783888,-4825487,-4866536,-4905835,-4942744,-4977083,-5009773,-5042002,-5074951,-5109020,-5144409,-5180888,-5217768,-5254537,-5290426,-5325015,-5357864,-5388853,-5418043,-5445712,-5472231,-5498350,-5524879,-5552298,-5581348,-5612377,-5645296,-5679805,-5714994,-5749814,-5783093,-5813852,-5842071,-5868070,-5893159,-5918409,-5944888,-5972967,-6002416,-6032425,-6062565,-6091954,-6120173,-6146922,-6171812,-6194931,-6216600,-6237279,-6257598,-6278378,-6300337,-6324066,-6349935,3621956,3592006,3561097,3530268,3500439,3472639,3447110,3423751,3401592,3379592,3356723,3332844,3307405,3280816,3253726,3226967,3201008,3176409,3153199,3131630,3111441,3092012,3072862,3053273,3032384,3009495,2984135,2956176,2925977,2894227,2862148,2830859,2801290,2773810,2748301,2723912,2700003,2675373,2649414,2621645,2592475,2562806,2533167,2504588,2477338,2452079,2428730,2407260,2387111,2367862,2348643,2328693,2307274,2283655,2257515,2228886,2198547,2167317,2136628,2107649,2080740,2055960,2032421,2009152,1985182,1959473,1931764,1901914,1870595,1838536,1806376,1775007,1744928,1716338,1688999,1662820,1637230,1611721,1585382,1557772,1527943,1495584,1460474,1423065,1384286,1345356,1307847,1272448,1239578,1208569,1178350,1147850,1116131,1082811,1047742,1011273,974223,937204,901025,866235,833036,801607,771827,743188,715018,686849,657940,627610,595471,560992,524442,486223,447563,409634,373825,340675,310106,281106,252537,223188,192408,160329,126969,93150,59321,26121,-5848,-36308,-65167,-92726,-119246,-145245,-171555,-198624,-227224,-257643,-290322,-325392,-362481,-400841,-439390,-476940,-512579,-546098,-578008,-609437,-641647,-675406,-711126,-748375,-786364,-824264,-861503,-897383,-931682,-964192,-994761,-1023891,-1052090,-1079840,-1107919,-1136778,-1166898,-1198767,-1232337,-1267456,-1303706,-1340125,-1375735,-1409774,-1441854,-1472073,-1501363,-1530952,-1561932,-1594781,-1629631,-1665510,-1701840,-1737559,-1771979,-1804908,-1836158,-1865687,8105944,8078584,8051525,8024015,7995416,7965306,7933287,7899097,7863177,7826208,7788958,7752289,7717109,7683970,7653050,7623651,7594751,7565292,7534322,7501683,7467603,7432924,7398474,7365095,7333215,7303046,7274526,7247257,7220887,7194757,7168188,7140608,7111109,7079499,7045700,7009800,6972361,6934291,6896492,6859972,6825032,6792013,6760223,6728844,6696794,6663255,6627585,6590055,6551316,6512426,6474257,6437687,6403188,6370878,6340458,6311749,6284009,6256820,6229080,6200251,6169801,6137421,6103022,6067022,6030073,5993143,5957253,5922824,5890194,5858875,5828015,5796535,5763516,5728156,5690297,5650497,5609337,5568028,5527518,5488569,5451369,5415929,5382250,5349760,5317740,5285651,5252851,5218782,5182932,5145222,5105833,5065233,5024243,4984214,4945984,4910034,4876275,4844035,4812026,4779246,4745136,4709417,4672347,4634527,4596818,4559808,4524208,4490389,4458319,4427969,4398850,4370380,4341930,4312921,4282781,4251011,4217562,4182122,4145122,4107153,4069183,4032163,3996674,3962954,3930764,3898895,3866395,3832445,3796995,3760196,3722876,3685706,3649667,3615247,3582797,3552538,3524238,3497638,3472129,3447089,3421939,3395929,3368690,3339860,3309410,3277531,3244481,3211101,3178141,3146612,3116972,3088922,3061542,3033863,3004843,2973873,2941294,2907594,2873864,2841024,2809475,2779655,2751855,2725865,2701476,2678286,2655536,2632776,2609497,2585257,2559937,2533407,2505848,2477848,2449728,2422308,2396369,2372319,2349999,2328999,2308099,2286230,2262580,2236880,2209650,2181871,2154591,2128531,2104131,2081511,2060532,2040902,2022032,2003262,1984063,1963743,1941833,1918163,1892473,1865164,1836504,1807224,1777604,1748724,1721265,1695385,1670945,1647325,1623235,1597815,1570406,1541386,1511876,1482516,1454456,1428337,1404357,1382427,1362127,1343097,1324477,1305748,1286168,1265108,1242328,1217448,1190738,1162539,1133479,1104209,1075549,1048049,1021959,996949,972420,947310,920820,892270,861540,828940,795610,762701,731071,701501,673921,648301,624181,600981,578212,555122,531152,505842,478872,450222,420062,389052,357853,327283,297933,270033,243603,217843,191813,164683,135693,104413,71054,36264,1144,-33406,-66416,-97736,-127216,-155186,-182206,-208776,-235626,-262955,-291615,-321735,-353425,-386575,-420775,-455475,-489655,-522815,-554185,-583805,-612165,-640255,-669075,-699394,-731494,-765554,-800764,-836604,-872024,-906454,-939234,-970334,-999864,-1028374,-1056244,-1084214,-1112934,-1142804,-1174254,-1207274,-1242104,-1278434,-1315774,-1353444,-1390764,-1426943,-1461533,-1494883,-1527733,-1560923,-1595283,-1631173,-1668623,-1706893,-1745073,-1782333,-1818003,-1851653,-1883233,-1912653,-1940353,-1966903,-1993063,-2019243,-2046013,-2073823,-2102863,-2133323,-2164933,-2197423,-2230213,-2262823,-2294513,-2324903,-2353963,-2382213,-2410503,-2439953,-2471313,-2504603,-2539163,-2574283,-2608694,-2641794,-2672954,-2701864,-2728754,-2753864,-2777674,-2800674,-2823434,-2846674,-2870884,-2896134,-2922654,-2950164,-2978324,6992996,6964546,6936686,6909966,6884556,6860146,6836126,6811506,6785365,6757235,6727395,6696825,6666705,6638005,6611475,6587335,6565245,6544935,6525595,6506765,6487825,6468045,6446894,6424204,6399744,6373754,6346374,6317774,6288794,6260054,6232074,6205064,6178754,6153063,6126973,6099583,6070043,6038293,6004823,5970833,5937513,5905853,5876392,5849132,5823852,5799802,5776482,5753322,5729602,5704952,5678932,5651601,5622751,5592991,5562451,5531931,5501911,5472851,5444930,5418140,5391900,5365450,5337820,5308100,5275810,5241239,5204959,5168239,5132389,5098049,5065759,5035369,5006488,4978518,4950828,4923028,4894498,4865028,4834317,4802427,4769567,4736037,4702557,4669587,4637886,4607716,4579106,4551686,4524856,4497516,4469075,4438905,4407115,4373895,4340105,4306734,4274674,4244394,4216014,4189124,4162993,4137043,4110093,4082213,4052663,4021472,3988352,3953302,3916922,3879752,3842271,3805301,3769211,3734491,3700831,3667790,3634510,3600470,3564940,3527799,3489619,3450979,3412889,3376118,3341398,3309008,3278758,3250278,3222797,3195767,3168647,3140887,3112306,3082576,3051746,3020226,2988155,2955945,2924235,2893645,2864374,2836404,2809174,2782024,2753953,2724443,2693293,2660873,2628032,2595572,2564382,2535041,2507921,2482901,2459831,2438000,2416970,2396180,2375059,2353279,2330809,2307459,2283538,2259228,2234948,2211077,2188057,2166087,2145437,2125746,2106296,2086146,2064465,2040845,2015525,1989214,1963144,1938204,1914954,1893763,1874433,1856753,1840222,1824082,1807812,1790921,1772941,1753791,1733370,1712050,1689940,1667629,1645529,1624069,1603698,1584568,1566548,1549207,1531587,1512627,1491866,1469086,1445006,1420525,1396895,1374875,1354914,1336894,1320374,1304983,1289843,1274463,1258212,1240662,1221691,1201121,1179211,1156060,1132360,1108320,1084499,1061209,1038849,1017428,996378,975187,952837,928577,901956,873206,843186,813185,784555,757954,733834,711914,691553,672103,653002,633632,613692,592811,570851,547800,523900,499540,475079,451049,427638,404998,383178,361907,340367,317856,293446,266595,237165,205535,172814,140394,109303,80373,53663,28842,5042,-18249,-41619,-65560,-90430,-116520,-143611,-171851,-200792,-230102,-259203,-287783,-315524,-342454,-368794,-395055,-421955,-450186,-480596,-513377,-548127,-584388,-620988,-656749,-690799,-722760,-752600,-780840,-808081,-835001,-862032,-889742,-918073,-947193,-977084,-1007384,-1038015,-1068355,-1098146,-1127036,-1154847,-1181767,-1208208,-1235068,-1263019,-1292669,-1324360,-1357960,-1392951,-1428491,-1463692,-1497512,-1529563,-1559773,-1588394,-1616104,-1643505,-1671155,-1699486,-1728766,-1758967,-1790237,-1822158,-1854418,-1886739,-1918609,-1949570,-1979490,-2008341,-2036301,-2063892,-2092102,-2121423,-2152243,-2184684,-2217974,-2251495,-2284266,-2315746,-2345297,-2373027,-2399048,-2423758,-2447979,-2472219,-2496960,-2522410,-2548761,-2575871,-2603752,-2631833,-2660033,-2687794,-2714904,-2740985,-2766195,-2790476,-2814426,-2838697,-2864298,-2891688,7078931,7048071,7016570,6985700,6956009,6928118,6902078,6877557,6854077,6831036,6807936,6784155,6759234,6733104,6705873,6677733,6648852,6619791,6590711,6562140,6534220,6507059,6480649,6454728,6428557,6401287,6372266,6341176,6308075,6273794,6239354,6206013,6174183,6144482,6116611,6089931,6063930,6037769,6011129,5983668,5955048,5925307,5894696,5863366,5831875,5800485,5769774,5739993,5711293,5683632,5656821,5630341,5603550,5575489,5545629,5513728,5480238,5446127,5412646,5381126,5351785,5324964,5299814,5275853,5252212,5228372,5203731,5178050,5151120,5122879,5093759,5063748,5033357,5003037,4973026,4943575,4914845,4886424,4858193,4829383,4799352,4767401,4733281,4697100,4659439,4621619,4584918,4550297,4518277,4488576,4460695,4433814,4407284,4380493,4353232,4325122,4296341,4267030,4237270,4207509,4177818,4148638,4119867,4091936,4064586,4037495,4010094,3981803,3951873,3919832,3885781,3849781,3812920,3776269,3740778,3707218,3675657,3645926,3617346,3589235,3561094,3532573,3503573,3473952,3444001,3413951,3383920,3354359,3325488,3297578,3270837,3245006,3219935,3195105,3169784,3143443,3115423,3085812,3054681,3022640,2990760,2959809,2930398,2902967,2877467,2853216,2829715,2806234,2782514,2758113,2733182,2707721,2682001,2656130,2630649,2605778,2581698,2558617,2536456,2515005,2493825,2472284,2449613,2425302,2399191,2371561,2343150,2314619,2286868,2260758,2236377,2213806,2192645,2172524,2152684,2132683,2112302,2091351,2069981,2048410,2026909,2005818,1985457,1965907,1947436,1930075,1913674,1897663,1881473,1864592,1846181,1825900,1804119,1781169,1758128,1736007,1715406,1696785,1679885,1664314,1649633,1635202,1620271,1604541,1587700,1569889,1551188,1531867,1512366,1492846,1473745,1455114,1437173,1419662,1402571,1385121,1366810,1347139,1325248,1300997,1274856,1247766,1220715,1194934,1170993,1148952,1128431,1108741,1089310,1069669,1049258,1028127,1006016,983136,959745,936194,912833,890042,867981,846940,826660,807039,787648,767817,746836,723925,698794,671334,642403,612952,584231,557280,532199,509078,487137,465757,444286,422135,399194,375143,350022,324131,297780,271240,244809,218748,193207,168176,143605,118964,93943,67912,40132,10151,-22200,-56741,-92432,-128333,-163184,-196205,-227256,-256597,-284947,-313018,-341399,-370430,-400161,-430692,-461693,-493124,-524555,-555536,-585897,-615377,-644038,-671859,-699240,-726581,-754362,-783273,-813904,-846465,-880886,-916877,-953478,-989519,-1024339,-1057220,-1088331,-1118182,-1147503,-1176754,-1206575,-1237036,-1268167,-1299738,-1331649,-1363610,-1395121,-1426072,-1456283,-1485484,-1513734,-1541465,-1568826,-1596367,-1624708,-1654259,-1685390,-1718071,-1751752,-1786063,-1819994,-1852935,-1884006,-1913287,-1940948,-1967589,-1994000,-2020501,-2047592,-2075083,-2103064,-2131205,-2159436,-2187556,-2215097,-2242138,-2268559,-2294230,-2319521,-2344782,-2370283,-2396594,-2424235,-2453416,-2484117,-2515988,-2548229,-2580170,-2611001,-2640112,-2667423,-2693124,-2717695,7258224,7233963,7209292,7183831,7157740,7131179,7104348,7077667,7051216,7025425,7000254,6975683,6951652,6927751,6903350,6877959,6850998,6822017,6790806,6757775,6723654,6689343,6655612,6623221,6592360,6562849,6534228,6506107,6477876,6449255,6419804,6389723,6359212,6328471,6297960,6267819,6238478,6210037,6182526,6155855,6129773,6103852,6077681,6050400,6021659,5991008,5958627,5925106,5891295,5858384,5827123,5797892,5770501,5744390,5718939,5693428,5667447,5640576,5612685,5583884,5554223,5524262,5494011,5464020,5434559,5405537,5377126,5349025,5320894,5292463,5263042,5232021,5199000,5163739,5126528,5088207,5049686,5012245,4976554,4942783,4910722,4879550,4848779,4817668,4785847,4753376,4719945,4685924,4651513,4617122,4583081,4549620,4516779,4484658,4453107,4422085,4390984,4359603,4327152,4293221,4257340,4219749,4180688,4140997,4101926,4064285,4028803,3995382,3963531,3932540,3901699,3870788,3839317,3807486,3775145,3742604,3710243,3678071,3646550,3615709,3585688,3556297,3527196,3498155,3468824,3438503,3406901,3373660,3338529,3301858,3264027,3226036,3188745,3152964,3118903,3086521,3055240,3024259,2993168,2961827,2930106,2898275,2866564,2835142,2804581,2774830,2746189,2718788,2692547,2667066,2642225,2617413,2592152,2566191,2538980,2510469,2480808,2450287,2419756,2389874,2361213,2334382,2309181,2285410,2262319,2239398,2216076,2192445,2168584,2144753,2121162,2098221,2076060,2054808,2034517,2015176,1996475,1978204,1959863,1940961,1920850,1899319,1875928,1850987,1824836,1798115,1771613,1745752,1720991,1697390,1674679,1652418,1629966,1606935,1583024,1558463,1533442,1508421,1483649,1459528,1436077,1413616,1392145,1371314,1351032,1330721,1309980,1288319,1265168,1240266,1213825,1185974,1157603,1129422,1102241,1076469,1052168,1029087,1006906,984935,962863,940212,916921,893270,869499,846018,823086,800955,779814,759583,740162,721220,702319,683058,662857,640986,617254,591283,563432,534111,504420,475178,447017,420046,394245,369004,343632,317761,290880,262909,233717,203646,173095,142434,112083,82061,52650,23809,-4562,-32853,-61265,-90316,-120597,-152578,-186400,-222151,-259592,-297713,-335634,-372376,-407487,-440998,-473209,-504771,-536302,-568343,-600904,-634105,-667777,-701538,-735139,-768240,-800482,-831943,-862404,-892135,-921367,-950658,-980239,-1010690,-1042362,-1075863,-1111074,-1148185,-1186497,-1225198,-1263529,-1300540,-1335871,-1369813,-1402724,-1435265,-1468146,-1501348,-1534989,-1568820,-1602691,-1636143,-1668944,-1700765,-1731516,-1761078,-1789559,-1817260,-1844302,-1871273,-1898584,-1926465,-1955487,-1985998,-2017899,-2051050,-2084982,-2118953,-2152134,-2184005,-2214477,-2243948,-2273079,-2302440,-2332312,-2362843,-2393994,-2425256,-2456437,-2487168,-2517309,-2546611,-2574982,-2602513,-2629314,-2655656,-2681927,-2708398,-2735600,-2763751,-2793082,-2823333,-2854705,-2886586,-2918387,-2949678,-2979610,-3008261,-3035542,-3062154,-3088705,-3115666,-3143167,-3171259,-3199610,-3227861,-3255753,-3282924,-3309315,-3334846,6640352,6616291,6592480,6568658,6544407,6519226,6492834,6465003,6435602,6405021,6373489,6341788,6310277,6279635,6250104,6221523,6193602,6165790,6137639,6108678,6078976,6048795,6018584,5988762,5959701,5931640,5904778,5878927,5854146,5829965,5806223,5782372,5757991,5732659,5706048,5678047,5648885,5618814,5588563,5558831,5530070,5502639,5476487,5451186,5426215,5400904,5374792,5347681,5319660,5290978,5262117,5233516,5205614,5178393,5152112,5126590,5101619,5076868,5052026,5026605,5000074,4972222,4942701,4911490,4878888,4845607,4812376,4779884,4748543,4718602,4689480,4660659,4631568,4601616,4570435,4538154,4504472,4470271,4435880,4401718,4368237,4335376,4303494,4272443,4242062,4211980,4181859,4151228,4119776,4087055,4052984,4017732,3981631,3945510,3910098,3876107,3843966,3813254,3783423,3753792,3724020,3693299,3661757,3629276,3596345,3563023,3529772,3496791,3464569,3433028,3402147,3371705,3341514,3311153,3280321,3248700,3215919,3181937,3146576,3109924,3072673,3035552,2999150,2964229,2930838,2898796,2867445,2836324,2804842,2773091,2740999,2709038,2677417,2646545,2616514,2587703,2560071,2533560,2508149,2483347,2458916,2434464,2409613,2384002,2357500,2329889,2301248,2271736,2242005,2212593,2184252,2157001,2131109,2105848,2080907,2055515,2029674,2003492,1977301,1951570,1926448,1902397,1879506,1857934,1837543,1818351,1799870,1781749,1763817,1745486,1726545,1706743,1685962,1664170,1641699,1618958,1596236,1574295,1553383,1533612,1514621,1495879,1476938,1457227,1436925,1416254,1395562,1375351,1356020,1337718,1320497,1304165,1288634,1273543,1258641,1243430,1227308,1210257,1191886,1172074,1150873,1128631,1105750,1082829,1060357,1038636,1017914,997993,978572,959070,938919,918097,896656,874965,853653,833322,814000,796029,779328,763646,748755,734103,719482,704171,687999,670448,651316,630715,608624,585622,562231,538919,515968,493717,471815,449964,427552,404051,379020,352608,325087,296675,268344,240352,213191,186920,161378,136557,111935,87314,62273,36291,9200,-19162,-48973,-80084,-112206,-144687,-176849,-208150,-238402,-267373,-295754,-323946,-352377,-381439,-411530,-442321,-473533,-504684,-535286,-564817,-593189,-620520,-646931,-672623,-698134,-723796,-750197,-777549,-806270,-836851,-869123,-902884,-937736,-972997,-1008089,-1042320,-1075741,-1108333,-1140864,-1173586,-1207027,-1241309,-1276270,-1311691,-1347063,-1381964,-1415896,-1448677,-1480149,-1510290,-1539521,-1567963,-1596034,-1624306,-1653027,-1682729,-1713450,-1745521,-1778783,-1813194,-1848046,-1882837,-1916959,-1950050,-1982091,-2013493,-2044794,-2076516,-2108767,-2141629,-2174640,-2207572,-2239883,-2271404,-2301746,-2330817,-2358629,-2385380,-2411352,-2437093,-2462824,-2488956,-2515897,-2543879,-2572970,-2603252,-2634793,-2667095,-2699986,-2732927,-2765679,-2797760,-2829652,-2861733,-2894775,-2928796,-2964058,-2999979,-3036210,-3072182,-3107373,-3141505,-3174416,-3206028,-3236489,-3265971,-3295002,-3323783,-3352605,-3381936,-3411978,-3442809,-3474531,6492998,6459906,6426775,6393814,6361472,6329911,6298989,6268418,6237586,6205895,6173233,6139692,6105830,6072239,6039358,6007496,5976695,5947233,5918642,5891000,5863729,5836677,5809336,5781365,5752633,5722862,5692010,5660219,5627657,5594696,5561644,5528953,5496701,5464890,5433149,5401087,5367946,5333264,5296943,5259551,5221490,5183328,5145787,5109255,5073584,5038952,5004831,4971110,4937468,4903477,4868775,4833234,4797062,4760161,4722489,4684548,4646716,4609295,4572814,4537292,4502961,4469499,4436448,4403166,4369185,4334333,4298412,4261880,4225339,4189387,4154566,4121095,4088783,4057622,4027210,3997279,3967217,3936706,3905354,3872923,3839231,3804380,3768408,3731727,3694896,3658494,3622893,3588361,3554600,3521228,3487807,3453855,3418944,3383022,3346281,3309219,3272448,3236417,3201575,3168054,3135832,3104491,3073879,3043518,3013086,2982085,2950213,2917442,2883590,2848809,2813337,2777516,2742145,2707583,2674132,2641900,2610569,2579517,2548256,2516524,2484253,2451361,2418130,2384998,2352397,2320805,2290244,2260883,2232431,2204610,2177058,2149387,2121325,2092534,2062742,2031771,1999789,1966798,1933326,1899555,1866223,1833622,1802001,1771229,1740938,1710426,1679425,1647893,1616022,1584150,1552859,1522577,1493756,1466504,1440873,1416781,1393900,1371988,1350457,1329166,1307554,1285593,1263051,1239760,1215908,1191717,1167275,1143154,1119502,1096791,1074899,1053518,1032056,1009985,987053,963492,939421,915379,892108,869796,848755,828973,810352,792540,775379,758527,741696,724564,706783,688361,669190,649418,629137,608616,588254,568393,549291,530820,513008,495287,477015,457694,437332,416131,394699,373758,353826,335155,317713,301502,286041,271009,256088,240816,224835,207753,189502,170000,149229,127447,104936,81834,58783,35871,13290,-9172,-31723,-55064,-79396,-105157,-132319,-160190,-188192,-215373,-241325,-266026,-289228,-311449,-332871,-353982,-375204,-396925,-419286,-442568,-466919,-492171,-518222,-544564,-571035,-597107,-622538,-647010,-670751,-694053,-717524,-741676,-766857,-793409,-821360,-849891,-878433,-906464,-933536,-959517,-984589,-1009140,-1033552,-1058203,-1083495,-1109706,-1137198,-1166129,-1196471,-1227972,-1260323,-1293295,-1326106,-1358468,-1390089,-1420931,-1451242,-1481434,-1511945,-1543447,-1575968,-1609440,-1643631,-1677763,-1711224,-1743475,-1774157,-1803268,-1831050,-1858041,-1884463,-1910824,-1937556,-1964947,-1993259,-2022550,-2052682,-2083723,-2115385,-2147056,-2178537,-2209349,-2239440,-2268882,-2298163,-2327755,-2358166,-2389628,-2422199,-2455541,-2489352,-2522994,-2555765,-2587516,-2617988,-2647419,-2675971,-2704032,-2732074,-2760415,-2789407,-2819258,-2850030,-2881761,-2914233,-2947264,-2980565,-3013647,-3046348,-3078100,-3109181,-3139673,-3170074,-3201016,-3232717,-3265209,-3298280,-3331352,-3364043,-3395724,-3426146,-3455077,-3482659,-3509030,-3534612,-3559803,-3584985,-3610356,-3636308,-3663079,-3690641,-3718902,-3748043,-3777635,-3807476,-3837288,-3866879,-3896031,-3925102,-3954394,-3984455,5984263,5951622,5918001,5883829,5849888,5816736,5784855,5754283,5725162,5697150,5670139,5643717,5617396,5590965,5564233,5536742,5508620,5479819,5450467,5420616,5390594,5360443,5330532,5300820,5271489,5242107,5211946,5180644,5148003,5113961,5079010,5044128,5010037,4977356,4946474,4917293,4889641,4863160,4837458,4812007,4786625,4760814,4734463,4707521,4679880,4651758,4623327,4594745,4566424,4538572,4511191,4484250,4457468,4430207,4402005,4372324,4340862,4307961,4274319,4240708,4208067,4176905,4147414,4119392,4092521,4066359,4040348,4014276,3987685,3960324,3932032,3902821,3872689,3841948,3810876,3779725,3748934,3718622,3688811,3659369,3629808,3599646,3568385,3535613,3501152,3465651,3429729,3394278,3359986,3327445,3296543,3267072,3238571,3210639,3182738,3154566,3125715,3096073,3065412,3033951,3001669,2968818,2935866,2903145,2870843,2839172,2807971,2777079,2745898,2713986,2680945,2646663,2611182,2575231,2539339,2504418,2471146,2439785,2410043,2381802,2354451,2327589,2300708,2273566,2245825,2217363,2188202,2158541,2128279,2097948,2067846,2038135,2009103,1980842,1952971,1925219,1896938,1867946,1837805,1806884,1775412,1744101,1713559,1684358,1656986,1631375,1607544,1584872,1562941,1541529,1520078,1498397,1476235,1453594,1430512,1407201,1383860,1360518,1337537,1315165,1293314,1271922,1250511,1228610,1205618,1181307,1155685,1129294,1102653,1076441,1051020,1026928,1004267,982776,962264,942163,922181,901940,881379,860197,838356,816164,793623,771012,748520,726349,704827,684006,664025,644293,624592,604150,582589,560078,536706,513345,490643,469312,449531,431459,415008,399696,385145,370804,356382,341491,325949,309578,292367,274485,256134,237382,218541,199700,180868,162237,143425,124074,103613,81381,57360,31729,5067,-21664,-47596,-72187,-95028,-116140,-135841,-154743,-173164,-191465,-209957,-228968,-248489,-268531,-288972,-309514,-330065,-350286,-370168,-389479,-408430,-427092,-446043,-465685,-486826,-509827,-534889,-561580,-589101,-616393,-642544,-667156,-689987,-711428,-731970,-751901,-771932,-792264,-813125,-834837,-857348,-880699,-904591,-928972,-953563,-977975,-1002226,-1026177,-1049979,-1074050,-1098792,-1124633,-1152234,-1181816,-1213397,-1246198,-1279320,-1311931,-1343112,-1372514,-1400185,-1426566,-1452078,-1477339,-1502721,-1528442,-1554943,-1581995,-1609706,-1637867,-1666199,-1694130,-1721551,-1748223,-1774014,-1798975,-1823267,-1847558,-1872299,-1897981,-1925102,-1953784,-1983705,-2014256,-2044558,-2073829,-2101320,-2127112,-2151193,-2174344,-2196866,-2219497,-2242328,-2265940,-2290291,-2315232,-2340844,-2366845,-2392866,-2418818,-2444159,-2468960,-2492952,-2516363,-2539624,-2563306,-2587997,-2614018,-2641470,-2670301,-2699922,-2729864,-2759295,-2787596,-2814428,-2839849,-2864190,-2887822,-2911353,-2935174,-2959496,-2984327,-3009998,-3036140,-3062551,-3089152,-3115504,-3141475,-3166746,-3191318,-3215149,-3238650,-3262171,-3286413,-3311794,-3338485,-3366387,-3394808,-3423349,-3451201,-3477952,-3503143,-3526975,6450414,6428473,6406841,6384880,6362489,6339388,6315316,6290515,6265034,6239112,6213091,6187000,6161208,6135817,6110716,6085694,6060563,6034802,6007981,5979729,5950198,5919927,5889685,5860064,5831983,5805671,5781250,5758479,5736818,5715946,5695265,5674584,5653602,5631961,5609840,5587229,5564517,5541976,5519955,5498833,5478242,5458231,5438250,5417948,5396317,5372916,5347254,5319073,5288722,5257211,5225509,5194428,5164487,5136095,5109424,5084233,5060082,5036660,5013529,4990458,4967296,4943945,4920534,4897273,4874211,4851660,4829639,4807998,4786916,4766125,4745264,4723893,4701431,4677030,4650469,4621707,4591076,4559655,4528554,4498732,4470511,4443910,4418309,4393467,4368586,4343385,4317434,4290712,4263231,4235130,4206639,4178067,4149706,4121945,4095004,4069052,4044211,4020120,3996249,3972197,3947126,3920625,3892234,3862142,3831091,3799870,3769469,3740427,3713256,3687575,3663044,3638942,3614641,3589800,3564309,3538157,3511376,3484235,3457044,3430293,3404381,3379320,3355279,3332068,3309556,3287305,3264904,3241703,3217271,3191210,3163369,3134248,3104507,3075135,3047014,3020653,2995992,2972680,2950249,2928178,2905937,2883276,2860004,2836203,2812102,2788181,2764659,2741968,2720267,2699636,2680115,2661613,2643932,2626371,2608490,2589699,2569677,2548296,2525695,2502544,2479223,2456431,2434860,2414869,2396238,2378437,2360965,2343224,2325023,2306232,2286781,2266979,2246928,2226997,2207436,2188595,2170443,2153262,2137101,2121650,2106569,2091317,2075326,2058245,2039804,2020393,2000492,1980640,1961599,1943838,1927437,1912296,1898264,1884583,1870792,1856631,1841650,1825999,1809647,1792796,1775665,1758584,1741753,1725482,1709830,1694679,1679888,1665267,1650136,1634065,1616533,1597562,1577421,1556700,1536259,1516898,1499126,1483125,1468674,1455553,1442792,1430091,1416760,1402698,1387757,1371856,1355185,1337874,1320323,1302701,1285440,1268409,1251718,1235007,1218276,1200975,1182533,1162522,1140391,1116410,1091049,1065238,1040107,1016295,994354,974073,955172,937001,918830,900159,880538,859906,838155,815584,792403,768822,745191,721720,698829,676547,654636,633165,611604,589613,566482,541871,515240,486928,457547,428006,399405,372624,347853,324722,302861,281620,260268,238407,215976,192635,168594,143953,119042,94141,69510,45499,21967,-1054,-23645,-46236,-69107,-93008,-118519,-145990,-175661,-207212,-239754,-271985,-302976,-331997,-358988,-384339,-408540,-432471,-456562,-481093,-506104,-531525,-557397,-583118,-608529,-633290,-657111,-680042,-701933,-723084,-743815,-764576,-785807,-808328,-832609,-858910,-887222,-917103,-947874,-978095,-1007126,-1034467,-1060158,-1084429,-1107880,-1131301,-1154812,-1178743,-1202874,-1227065,-1251286,-1275107,-1298498,-1321379,-1343501,-1364992,-1385873,-1406564,-1427405,-1448916,-1471637,-1495988,-1522099,-1549940,-1579061,-1608672,-1637773,-1665554,-1691585,-1715446,-1737807,-1759178,-1780399,-1801930,-1823911,-1846662,-1869903,-1893524,-1917225,-1941006,-1964497,-1987358,-2009620,-2031241,-2052312,-2073213,-2094434,-2116565,-2140046,-2165177,-2191768,-2219649,-2248060,-2276201,-2303522,-2329463,-2353934,-2377095,-2399446,-2421727,-2444388,-2467739,-2491940,-2516401,-2540912,-2565103,-2588614,-2611195,-2632416,-2652217,-2670718,-2688349,-2705390,-2722341,-2739722,-2758783,-2780274,-2804145,-2830126,-2857387,-2885138,-2912729,-2939090,-2964181,-2988092,-3011143,-3033554,-3056024,-3078685,-3101576,-3124537,-3147348,-3170149,-3192710,-3214981,-3236942,-3258893,-3280904,-3303205,-3325926,-3349447,-3374038,-3400339,-3428670,-3459241,-3491752,-3525693,-3560014,-3593595,-3625676,-3656017,-3684808,-3712119,-3738220,-3763880,-3789601,-3815412,-3841673,-3867994,-3894175,-3919946,-3945047,-3969178,-3992119,-4014040,-4035031,-4055332,-4075603,-4096464,-4118355,-4142086,-4167926,-4196227,-4226618,-4258339,-4290220,-4321191,-4350502,-4378183,-4404494,-4430285,-4455936,-4482257,-4509278,-4537188,-4565899,-4595040,-4624281,-4653262,-4681683,-4709154,-4735555,-4760956,-4785517,-4809528,-4833429,-4857869,-4883240,-4910021,-4938592,-4968823,-5000184,-5031785,-5062456,-5091167,-5117328,-5141308,-5163879,-5185840,-5207871,-5230682,-5254243,-5278494,-5303385,-5328526,-5353686,-5378307,-5402468,-5425569,-5447800,-5469211,-5490002,-5510603,-5531333,-5552524,-5574755,-5598366,-5623417,-5649858,-5677009,-5704230,-5730380,-5754961,-5777522,-5798593,-5819074,-5839635,-5860686,-5882526,-5905167,-5928198,-5951519,-5974380,-5996431,-6017532,-6037202,-6055373,-6072274,-6087845,-6102476,-6116477,-6130477,-6144948,-6160229,-6176620,-6193951,-6211862,-6229823,-6247153,-6263314,-6277815,3709024,3696753,3684492,3671722,3658111,3643760,3628899,3613858,3599317,3585557,3573046,3561855,3552214,3543883,3536653,3529872,3522871,3514990,3505609,3494169,3480738,3465307,3448506,3430865,3413274,3396374,3380493,3365682,3351461,3337350,3322650,3306819,3289818,3271957,3253746,3235486,3217815,3200894,3184913,3170073,3156152,3143121,3130530,3118049,3105049,3090828,3074947,3057546,3038655,3018905,2999194,2980443,2963272,2948192,2934981,2923210,2912219,2901009,2888868,2875397,2860806,2845315,2829375,2813454,2797853,2782902,2768742,2755251,2742400,2729709,2716869,2703278,2688447,2671566,2652476,2630935,2607284,2582333,2557193,2532692,2509461,2487681,2467020,2446799,2426318,2404988,2382307,2358466,2333645,2308345,2282874,2257983,2233912,2211122,2189581,2169090,2149570,2130449,2111408,2091727,2071107,2048716,2024175,1997645,1969584,1940903,1912802,1886202,1861451,1838380,1816550,1794949,1773048,1750348,1726657,1702096,1676935,1651635,1626644,1602363,1579193,1557162,1536271,1516481,1497240,1478149,1458689,1438348,1416597,1392857,1367176,1339585,1310884,1281994,1253863,1227442,1203042,1180411,1158810,1137360,1115749,1093618,1071038,1048367,1026026,1004216,983335,963784,945144,927343,910253,893652,876931,859661,841310,821399,799779,776138,750677,723737,696036,668695,642535,618164,595474,573893,552522,530722,507881,484200,459990,435649,411758,388608,366377,345467,325716,307005,289205,271834,254454,236553,217482,197032,174851,151090,125990,100039,74079,48848,25047,2927,-17894,-38054,-58605,-79956,-102366,-125537,-148927,-172048,-194349,-215359,-235000,-253210,-269951,-285601,-300452,-315143,-330223,-346314,-363704,-382935,-403855,-426286,-449497,-472897,-495878,-517778,-538389,-557749,-576650,-595651,-615771,-637102,-659652,-683183,-706923,-730324,-753174,-774895,-795536,-815226,-833967,-852437,-871028,-890338,-910849,-933359,-957970,-984740,-1013631,-1043622,-1074132,-1103923,-1132053,-1157884,-1181794,-1204265,-1225955,-1247646,-1270196,-1293647,-1317697,-1341908,-1365778,-1389319,-1411869,-1433460,-1453930,-1473511,-1492391,-1510922,-1529882,-1549763,-1571004,-1594224,-1619545,-1646855,-1675696,-1705206,-1734397,-1762457,-1789047,-1814228,-1838558,-1862709,-1887589,-1913630,-1941180,-1970091,-1999821,-2029822,-2059062,-2086953,-2113233,-2137784,-2160694,-2182265,-2203035,-2223746,-2244726,-2266767,-2290307,-2315598,-2343148,-2372478,-2402959,-2433869,-2464010,-2492860,-2520091,-2546311,-2572022,-2597902,-2624513,-2652033,-2680524,-2709484,-2738374,-2766425,-2793075,-2817966,-2840786,-2861527,-2880517,-2898107,-2914918,-2931518,-2948639,-2966729,-2986480,-3008280,-3032390,-3058191,-3084971,-3111612,-3137232,-3161293,-3183813,-3205243,-3226574,-3248504,-3271475,-3295425,-3319845,-3344306,-3368176,-3390907,-3412347,-3432258,-3450618,-3467738,-3483779,-3499249,-3514710,-3530600,-3547390,-3565431,-3584941,-3605931,-3628302,-3651272,-3674143,-3696083,-3716193,-3734254,-3750824,-3766745,-3782875,-3799785,-3817836,-3836516,-3855456,-3873897,-3891197,6092862,6078552,6065772,6054231,6043801,6033951,6024070,6013590,6002040,5988939,5974219,5957739,5939718,5920888,5901657,5882997,5865787,5850306,5836596,5824016,5811485,5798135,5783565,5767804,5751354,5735084,5719503,5705233,5692423,5681022,5670832,5661832,5653301,5644991,5636211,5626571,5615440,5602760,5588250,5572429,5555469,5538029,5520848,5504358,5488978,5474747,5460817,5446717,5431137,5413606,5394086,5372786,5350695,5328695,5307505,5287544,5269144,5251924,5235974,5220473,5205013,5188923,5171682,5152742,5131522,5107952,5082631,5055811,5028391,5001321,4975060,4950760,4928540,4908070,4888509,4868859,4848339,4826068,4801988,4776718,4751238,4726217,4702487,4680247,4659637,4640326,4621996,4604006,4585796,4566955,4546815,4524985,4501445,4476105,4449244,4421654,4394264,4367864,4343163,4320153,4298693,4278053,4257223,4235612,4212602,4188222,4162802,4137041,4111691,4087511,4064881,4044101,4024940,4006790,3989230,3971590,3953340,3933879,3912819,3890029,3865669,3839829,3812958,3785808,3759418,3734498,3711118,3689187,3667837,3646217,3623557,3599317,3573327,3545966,3517816,3489726,3462226,3436156,3411785,3388955,3367545,3347235,3327175,3306955,3286035,3263914,3240304,3215004,3188184,3159994,3130994,3102203,3074373,3048183,3023773,3000533,2977793,2954343,2929492,2903172,2875402,2846932,2818502,2790682,2764102,2738961,2715421,2693201,2672101,2651621,2631171,2610111,2588171,2564851,2539940,2513570,2485770,2457090,2428000,2399350,2371910,2346080,2321700,2298089,2274139,2248920,2221998,2193742,2164497,2135318,2106995,2079900,2054331,2030334,2007747,1986043,1964667,1942883,1920135,1895914,1869842,1841722,1811458,1779643,1746630,1712927,1679259,1646172,1614335,1583904,1554486,1525037,1494700,1462532,1428617,1393290,1357705,1322885,1289596,1258336,1229055,1201407,1175005,1149700,1125113,1100726,1075981,1050423,1023750,995907,967034,937352,907174,876923,847063,818097,790093,762733,735310,706779,676288,643376,608254,571754,535217,500042,467206,436929,409113,383385,359107,335549,311825,287226,261271,233586,204153,173195,141076,108470,76067,44712,14743,-13681,-40875,-67561,-94672,-123155,-153706,-186451,-220837,-256019,-290900,-324519,-356268,-385999,-413914,-440363,-465923,-491202,-516738,-542924,-569893,-597917,-627125,-657270,-688113,-719069,-749399,-778466,-806106,-832528,-858050,-883266,-908989,-936029,-964682,-994786,-1025721,-1056543,-1086421,-1114512,-1140275,-1163480,-1184737,-1204711,-1224207,-1244086,-1264583,-1285981,-1308660,-1332768,-1358366,-1385196,-1412763,-1440478,-1467500,-1493171,-1517448,-1540603,-1563364,-1586395,-1610444,-1635937,-1662661,-1690196,-1717842,-1744822,-1770601,-1794382,-1815952,-1835600,-1853901,-1871457,-1888850,-1906756,-1925776,-1946124,-1967801,-1990622,-2014437,-2038866,-2063268,-2087029,-2109519,-2130523,-2150155,-2169154,-2188550,-2209165,-2231365,-2255070,-2279622,-2304195,-2327899,-2350016,-2370091,-2387940,-2403662,-2417704,-2430647,-2443083,-2455579,-2468588,-2482162,7503454,7487712,7471018,7453772,7436557,7420043,7404733,7391148,7379310,7368699,7358474,7347332,7334473,7319515,7302855,7285160,7267334,7250372,7234833,7220719,7208153,7196876,7186684,7176849,7166795,7155956,7143883,7130414,7115604,7099479,7082291,7064435,7046435,7028792,7012119,6996820,6982671,6968878,6954366,6938059,6919539,6898931,6877026,6854847,6833738,6814504,6797436,6782142,6768354,6755786,6743567,6731052,6717679,6703001,6686976,6669660,6651203,6632026,6612571,6593256,6574539,6556452,6539592,6523992,6509125,6494102,6477877,6459505,6438944,6416356,6392589,6369144,6346932,6326824,6309019,6293371,6279028,6265332,6251761,6237629,6222464,6205975,6187916,6168443,6147933,6126866,6105879,6085536,6066332,6048375,6031320,6014558,5997207,5978235,5956803,5932548,5905749,5877388,5848843,5821668,5796833,5774653,5754933,5737200,5720344,5703185,5685858,5668136,5649593,5630045,5609264,5587332,5564531,5541459,5518743,5496828,5475987,5456149,5436772,5417047,5396060,5372935,5347012,5318293,5287424,5255558,5223974,5193714,5165776,5140458,5117632,5096739,5076621,5056380,5035506,5013634,4990392,4965799,4940048,4913533,4886823,4860595,4835504,4812060,4790402,4770381,4751150,4731607,4710852,4688292,4663778,4637758,4611109,4584829,4559977,4537068,4516330,4497635,4480520,4464437,4448884,4433036,4416367,4398579,4379403,4358837,4337070,4314572,4291936,4269803,4248931,4229682,4211981,4195154,4178220,4160144,4140157,4118017,4094005,4068896,4043797,4019680,3997242,3976841,3975740,3961614,3948463,3935525,3922103,3907620,3891681,3874126,3855041,3834730,3813660,3792406,3771623,3751985,3734045,3718031,3703677,3690078,3675972,3660170,3642049,3621790,3600249,3578641,3558172,3539729,3523745,3510288,3499039,3489359,3480503,3471628,3461980,3450975,3438240,3423677,3407495,3390097,3372023,3353874,3336258,3319698,3304473,3290398,3276879,3263104,3248162,3231085,3211412,3189605,3166863,3144534,3123729,3105064,3088707,3074451,3061648,3049293,3036682,3023379,3008959,2993130,2975804,2957111,2937370,2917048,2896697,2876802,2857762,2839818,2822954,2806759,2790423,2772843,2752946,2730141,2704629,2677361,2649872,2623633,2599599,2578197,2559161,2541807,2525375,2509170,2492577,2475145,2456622,2436948,2416276,2394958,2373496,2352475,2332442,2313814,2296799,2281229,2266604,2252092,2236588,2218942,2198286,2174357,2147754,2119877,2092330,2066580,2043513,2023304,2005507,1989125,1973361,1957466,1940839,1923092,1904041,1883711,1862358,1840525,1818759,1797717,1777984,1759925,1743623,1728789,1714763,1700616,1685325,1668005,1648229,1626215,1602772,1579204,1556905,1536947,1519791,1505239,1492621,1481069,1469762,1458054,1445500,1431882,1417195,1401626,1385529,1369368,1353675,1338988,1325745,1314102,1303875,1294488,1285061,1274628,1262465,1248245,1232170,1214956,1197719,1181579,1167467,1155858,1146655,1139231,1132760,1126416,1119440,1111405,1102086,1091452,1079654,1067019,1054008,1041123,1028923,1017941,1008576,1000886,994604,988999,983038,975779,966753,956030,944267,932507,921847,913135,906917,903132,901208,900257,899279,897392,893954,888646,881503,872919,863122,853203,844025,836152,829824,824397,819730,815395,810665,804585,796232,785080,771497,755933,739697,724123,710457,699455,691345,685466,680855,676566,671662,665359,657247,647076,634862,620987,606037,590707,575711,561700,549158,538329,529154,521085,513054,503707,491760,476449,457897,437237,415960,395641,377498,361925,348747,337412,327190,317339,307285,296486,284570,271380,256988,241622,225726,209835,194466,180036,166815,154791,143647,132705,120926,107120,90319,70202,47342,23116,-826,-22998,-42564,-59491,-74372,-88089,-101524,-115400,-130209,-146199,-163425,-181794,-201010,-220608,-240032,-258733,-276199,-292121,-306469,-319528,-331899,-344579,-358753,-375538,-395636,-419001,-444635,-470897,-495999,-518583,-538054,-554712,-569443,-583326,-597329,-612183,-628279,-645722,-664381,-683918,-703802,-723397,-742051,-759206,-774510,-787892,-799680,-810554,-821473,-833540,-847806,-865018,-885368,-908326,-932687,-956871,-979350,-999144,-1016067,-1030650,-1043850,-1056721,-1070109,-1084546,-1100287,-1117275,-1135243,-1153803,-1172454,-1190620,-1207766,-1223494,-1237615,-1250238,-1261816,-1273114,-1285048,-1298474,-1313954,-1331611,-1350953,-1371052,-1390717,-1408755,-1424329,-1437231,-1447915,-1457363,-1466765,-1477103,-1489033,-1502846,-1518497,-1535684,-1553918,-1572636,-1591277,-1609300,-1626239,-1641795,-1655951,-1669017,-1681708,-1695010,-1709932,-1727199,-1747000,-1768843,-1791699,-1814258,-1835246,-1853722,-1869295,-1882184,-1893129,-1903163,-1913353,-1924547,-1937238,-1951549,-1967285,-1984022,-2001141,-2017954,-2033805,-2048162,-2060712,-2071356,-2080323,-2088252,-2096177,-2105350,-2116852,-2131282,-2148535,-2167763,-2187538,-2206423,-2223396,-2238025,-2250520,-2261618,-2272280,-2283489,-2296049,-2310441,-2326750,-2344759,-2363986,-2383767,-2403373,-2422165,-2439590,-2455305,-2469218,-2481507,-2492667,-2503616,-2515598,-2529896,-2547495,-2568660,-2592784,-2618490,-2644076,-2668075,-2689669,-2708823,-2726107,-2742419,-2758702,-2775723,-2793986,-2813701,-2834795,-2856959,-2879715,-2902467,-2924599,-2945576,-2965021,-2982756,-2998859,-3013663,-3027770,-3042066,-3057636,-3075507,-3096282,-3119801,-3145033,-3170327,-3193982,-3214816,-3232526,-3247677,-3261406,-3274967,-3289412,-3305428,-3323315,-3343011,-3364173,-3386250,-3408588,-3430462,-3451097,-3470114,-3487355,-3502891,-3517095,-3530547,-3544044,-3558581,-3575098,-3594240,-3616411,-3641088,-3666991,-3692503,-3716049,-3736408,-3753529,-3768228,-3781753,-3795177,-3809317,-3824538,-3840823,-3858141,-3876378,-3894529,-3912076,-3928658,-3943854,-3957327,-3968994,-3979149,-3988392,-3997540,-4007550,-4019432,-4033943,-4051447,-4071719,-4093838,-4116283,-4137444,-4156066,-4171650,-4184574,-4195884,-4206800,-4218325,-4231015,-4244983,-4259902,-4275288,-4290593,-4305261,-4318750,-4330909,-4341632,-4350670,-4359066,-4365967,-4372913,-4380512,-4389609,-4400858,-4414488,-4430274,-4447488,-4464964,-4481362,-4495467,-4506530,5485462,5479839,5475460,5471277,5466536,5460872,5454396,5447333,5439929,5432621,5425822,5419873,5415313,5412138,5410082,5408796,5407677,5405869,5402515,5396898,5388658,5378010,5365726,5352947,5340971,5330918,5323440,5318554,5315667,5313691,5311389,5307752,5302220,5294726,5285688,5275790,5265817,5256411,5248366,5242066,5237532,5234632,5232887,5231624,5229988,5226933,5221448,5212965,5201395,5187379,5172210,5157430,5144368,5133857,5126027,5120357,5115835,5111318,5105724,5098322,5088847,5077448,5064595,5050981,5037357,5024439,5012686,5002481,4994072,4987149,4981199,4975469,4968854,4960308,4948877,4934055,4916102,4896122,4875701,4856553,4839906,4826163,4814851,4805067,4795496,4784929,4772537,4757936,4741011,4722583,4703587,4684906,4667148,4650429,4634906,4620649,4607467,4595054,4583033,4570583,4556767,4540672,4521587,4499379,4474682,4448865,4423667,4400622,4380514,4363193,4347704,4332730,4316999,4299701,4280526,4259619,4237413,4214586,4191929,4170219,4150115,4132069,4116278,4102544,4090368,4079031,4067660,4055262,4040947,4023952,4003859,3980872,3955993,3930771,3906919,3885743,3867689,3852142,3837950,3823759,3808451,3791425,3772677,3752332,3731155,3710011,3689473,3670112,3652378,3636469,3622346,3609694,3597936,3586332,3574061,3560308,3544394,3525875,3504923,3482135,3458586,3435724,3414985,3396968,3381706,3368609,3356336,3343555,3329466,3313833,3296907,3279235,3261441,3244180,3228054,3213558,3201040,3190627,3182179,3175275,3169231,3163178,3156091,3147305,3135794,3122400,3106892,3089982,3072562,3055172,3039162,3025302,3013527,3003355,2993899,2983084,2969824,2954128,2936629,2918203,2900093,2883038,2867453,2853683,2841625,2831130,2821683,2812550,2802862,2791735,2778385,2762349,2743631,2722783,2700679,2678679,2658029,2639633,2623768,2610086,2597720,2585463,2572159,2557089,2540066,2521489,2502075,2482666,2464014,2446793,2431438,2418165,2406903,2397331,2388950,2380957,2372403,2362319,2349909,2334792,2317193,2297965,2278386,2259789,2243246,2229195,2217396,2207054,2197060,2186270,2173883,2159601,2143673,2126779,2109783,2093599,2078978,2066450,2056020,2047634,2041000,2035472,2030320,2024500,2016510,2005541,1991006,1972842,1951727,1929155,1906982,1886880,1869777,1855561,1843351,1831957,1820061,1806622,1791077,1773440,1754221,1734199,1714141,1694720,1676715,1660534,1646135,1633335,1621691,1610642,1599456,1587338,1573505,1557310,1538387,1517012,1494146,1471281,1450005,1431502,1416086,1403134,1391364,1379368,1366024,1350552,1332854,1313266,1292390,1271093,1250126,1230050,1211842,1196570,1183287,1171663,1161401,1151972,1142707,1132839,1121469,1107900,1091978,1074164,1055481,1037422,1021456,1008506,998491,990386,982795,974468,964674,953342,940970,928265,915989,904821,895302,887741,882249,878701,876749,875777,875114,874120,872132,868535,862888,855198,845223,833416,820875,808934,798826,791227,785727,781209,776274,769820,761401,751252,740014,728519,717643,708030,700088,694075,689792,686923,685038,683499,681395,677872,672407,664796,655170,644052,632334,620980,611064,603437,598393,595488,593566,591100,586740,579722,570183,559054,547572,536944,528006,521226,516722,514235,513261,513164,513050,512456,510758,507258,501486,493089,482393,470196,457572,445699,435616,427928,422600,418916,415654,411413,405098,396268,385224,372814,360159,348274,337885,329397,322880,318182,314928,312541,310285,307341,302888,296214,286914,275042,261174,246364,231859,218748,207670,198625,191005,183699,175432,165125,152262,136660,119257,101086,83185,66222,50783,37179,25282,14701,4941,-4806,-15306,-27285,-41376,-58012,-77188,-98473,-120907,-143138,-163806,-181969,-197317,-210334,-222097,-233892,-246842,-261790,-278952,-297995,-318150,-338507,-358020,-375898,-391855,-405906,-418407,-430075,-441668,-453906,-467125,-481283,-496818,-514171,-533439,-553451,-574349,-594409,-612002,-626592,-638413,-648387,-657818,-668120,-680365,-694901,-711578,-729671,-748217,-766250,-782971,-797742,-810370,-821019,-830151,-838436,-846732,-855820,-866351,-878807,-893460,-910239,-928691,-947921,-966667,-983593,-997779,-1009138,-1018477,-1027249,-1037026,-1048942,-1063314,-1079690,-1097085,-1114385,-1130661,-1145210,-1157574,-1167641,-1175611,-1182004,-1187613,-1193339,-1200081,-1208606,-1219466,-1232894,-1248804,-1266759,-1285962,-1305303,-1323497,-1339428,-1352549,-1363313,-1372645,-1381360,-1393438,-1408237,-1425524,-1444222,-1463084,-1480908,-1496816,-1510344,-1521342,-1530231,-1537449,-1543696,-1549808,-1556629,-1564095,-1572775,-1583854,-1597990,-1615719,-1631885,-1647490,-1663552,-1678533,-1690886,-1700800,-1709136,-1717274,-1726798,-1738786,-1753778,-1771421,-1790685,-1810258,-1829097,-1845884,-1859924,-1871685,-1882124,-1892130,-1901487,-1911121,-1921837,-1934118,-1948406,-1964863,-1983376,-2003488,-2024235,-2044389,-2062686,-2078843,-2093116,-2106259,-2119610,-2134240,-2151490,-2172045,-2195800,-2221924,-2248771,-2274685,-2298400,-2319196,-2336812,-2351709,-2364544,-2376135,-2387398,-2399320,-2412577,-2427847,-2445346,-2465024,-2486386,-2508426,-2530141,-2550563,-2569008,-2585396,-2600082,-2613849,-2627888,-2643478,-2661325,-2681590,-2703799,-2726866,-2749428,-2770261,-2788704,-2804658,-2818447,-2830678,-2842170,-2853639,-2865766,-2879133,-2894136,-2910986,-2929621,-2949740,-2970778,-2991810,-3011771,-3029679,-3045001,-3058033,-3069767,-3081463,-3094242,-3108920,-3125726,-3144682,-3165469,-3186952,-3207826,-3227085,-3244130,-3258649,-3270538,-3281130,-3291313,-3301285,-3311454,-3322906,-3336060,-3350468,-3366591,-3384662,-3403453,-3421676,-3438563,-3453255,-3465325,-3475049,-3484037,-3493881,-3505804,-3520366,-3537160,-3555550,-3574611,-3593312,-3610866,-3626483,-3639827,-3650930,-3660119,-3667882,-3675314,-3683366,-3692356,-3702507,-3713599,-3725934,-3739684,-3754733,-3770304,-3785120,-3798036,-3808239,-3816093,-3822793,-3829970,-3838893,-3850248,-3863901,-3879050,-3894503,-3909124,-3921953,-3932432,-3940339,-3945883,-3949473,-3951871,-3953956,-3956424,-3959665,-3964412,-3971032,-3979684,-3989991,-4000995,-4011860,-4021719,-4029741,-4035452,-4039027,-4041292,-4043692,-4047756,-4054606,-4064232,-4075877,-4088242,-4099832,-4109601,-4116900,-4121647,-4124209,-4125095,-4124557,-4123769,-4124446,-4126292,-4129113,-4132635,-4136467,-4143063,-4152417,-4162752,-4172155,-4178241,-4182238,-4185170,-4187189,-4189280,-4192444,-4198137,-4207083,-4218912,-4232433,-4245864,-4257799,-4267341,-4274605,-4279880,-4283355,-4286026,-4288871,-4292736,-4298399,-4306562,-4316925,-4329186,-4342905,-4357809,-4373212,-4388065,-4401529,-4412985,-4422128,-4429325,-4435584,-4442323,-4451064,-4462944,-4478258,-4496334,-4515745,-4534794,-4552024,-4566778,-4578825,-4588430,-4596245,-4603042,-4610015,-4618221,-4628361,-4640891,-4656044,-4673634,-4692971,-4713109,-4732855,-4751340,-4767998,-4782320,-4794435,-4805213,-4815880,-4827921,-4842593,-4860545,-4881576,-4904669,-4928331,-4950915,-4971176,-4988521,-5003039,-5015264,-5026160,-5036745,-5047936,-5060481,-5074915,-5091243,-5109156,-5128797,-5148881,-5169052,-5188925,-5207460,-5223831,-5237932,-5250206,-5261986,-5274833,-5289743,-5307366,-5327908,-5350254,-5373094,-5395325,-5415929,-5434551,-5450722,-5464524,-5476808,-5488568,-5501039,-5514844,-5530297,-5547515,-5566444,-5586566,-5607443,-5628500,-5648996,-5668049,-5685304,-5700506,-5713960,-5726669,-5739885,-5754617,-5771766,-5791485,-5813226,-5836006,-5858458,-5879213,-5897509,-5913238,-5926693,-5939020,-5950374,-5960867,-5970901,-5982271,-5995559,-6010749,-6027711,-6045985,-6064897,-6083319,-6100726,-6116681,-6130945,-6143901,-6156104,-6168790,-6183299,-6200507,-6220526,-6242641,-6265599,-6288029,-6308804,-6327299,-6343282,3643032,3631186,3620435,3609958,3599093,3586974,3573085,3557365,3540051,3521249,3501403,3481913,3464653,3449980,3436182,3423475,3411823,3400785,3389199,3375907,3360319,3342608,3323835,3305512,3289077,3275137,3263713,3254394,3246551,3239627,3232694,3224926,3215570,3204092,3190241,3174183,3156343,3137264,3117590,3097890,3079120,3061856,3046471,3032737,3019934,3006370,2990155,2969957,2945855,2919181,2891559,2864618,2839762,2818174,2799953,2785588,2773140,2759125,2743557,2727158,2709484,2690147,2669247,2647038,2623886,2600669,2578153,2557075,2538084,2521371,2507117,2495065,2484276,2473252,2460463,2444569,2425214,2403337,2380599,2358288,2338287,2322135,2309640,2300008,2292078,2282486,2270187,2254887,2236862,2217768,2197518,2176140,2154215,2132006,2110365,2090139,2071556,2054611,2038859,2023408,2007152,1989128,1968421,1944636,1918211,1890585,1863903,1839772,1819142,1802237,1788840,1777422,1766420,1754966,1742687,1729179,1714086,1697270,1678920,1659407,1639591,1620335,1602543,1587134,1574366,1562332,1550834,1538114,1523099,1505838,1485975,1463897,1440638,1417556,1396068,1377024,1360646,1346597,1334106,1323372,1313170,1302455,1290732,1277645,1262639,1246381,1229137,1211404,1193981,1177618,1162999,1150497,1139920,1130604,1121341,1111092,1099224,1085574,1070281,1053722,1037103,1021749,1008612,998218,990769,985434,981213,977308,972507,967012,960188,952359,943980,935072,926014,917556,910283,904803,901367,900112,900459,901200,900860,898125,892477,884171,874064,863751,854580,847549,843218,841400,841386,842301,842642,842149,840129,836277,830741,824003,816459,808443,800393,792769,786148,781052,777466,775267,773694,771193,766288,758584,748081,735771,723061,711329,701828,695233,691360,689491,688524,687820,687233,686215,684538,680868,673685,663636,652265,641656,632255,624521,619069,615405,613088,611560,609643,605916,599282,588999,575773,561253,547365,535999,527154,520690,516183,512749,509550,505946,501340,495370,487914,478901,468724,457783,446558,435630,425481,416379,408558,401888,396003,390116,382776,372519,358620,341228,321368,301265,282256,265308,250870,238668,226387,215139,205859,198816,192357,186233,177722,164111,145266,124374,101737,78166,57010,40525,30686,21599,11076,-686,-14343,-29277,-47553,-69280,-92749,-116030,-137250,-155539,-170640,-182938,-193629,-204048,-215355,-228312,-243163,-259921,-278315,-298053,-318751,-339412,-358589,-375803,-391656,-406326,-419477,-431686,-444118,-458072,-474483,-493800,-515861,-539818,-564287,-587722,-608822,-626900,-642079,-655143,-667241,-679503,-692790,-707588,-724104,-742144,-761291,-780976,-800475,-819031,-836035,-851075,-863989,-874891,-884594,-894166,-904603,-916870,-931516,-948489,-967103,-986126,-1004032,-1019472,-1031793,-1041896,-1050035,-1056525,-1062736,-1069871,-1078595,-1089205,-1101645,-1115569,-1130582,-1145903,-1160556,-1174123,-1186026,-1195756,-1203989,-1211648,-1220039,-1229570,-1240275,-1252988,-1268135,-1285241,-1303305,-1321096,-1337279,-1351102,-1362297,-1371275,-1378760,-1385960,-1394140,-1404102,-1416373,-1430709,-1450270,-1473750,-1494331,-1505493,-1511521,-1519604,-1530787,-1544608,-1560341,-1576729,-1590575,-1603916,-1618459,-1635608,-1655335,-1677186,-1699907,-1721135,-1738859,-1752560,-1762821,-1771013,-1778519,-1786684,-1796353,-1808207,-1821663,-1835770,-1851386,-1867628,-1883736,-1899241,-1913778,-1927109,-1939201,-1949977,-1959839,-1969792,-1981267,-1995139,-2011784,-2032140,-2055832,-2081185,-2106159,-2128743,-2148020,-2164017,-2177442,-2189265,-2200714,-2212825,-2226337,-2241674,-2259059,-2278049,-2297980,-2318047,-2337415,-2355310,-2371535,-2385939,-2398642,-2409936,-2420370,-2430796,-2442768,-2457364,-2475013,-2495537,-2517719,-2539866,-2560217,-2577599,-2591772,-2603506,-2614049,-2624700,-2636486,-2650052,-2665475,-2682687,-2701439,-2721313,-2741770,-2762419,-2782734,-2802213,-2820478,-2837642,-2853666,-2868920,-2884425,-2900954,-2919351,-2940293,-2963832,-2989118,-3014646,-3039128,-3060821,-3078932,-3093850,-3106715,-3118857,-3131406,-3145212,-3160577,-3177409,-3195353,-3213885,-3232654,-3251135,-3268693,-3284927,-3299695,-3313094,-3325482,-3337658,-3350416,-3364195,-3380067,-3398568,-3419728,-3443037,-3467170,-3490706,-3512089,-3530252,-3544985,-3556615,-3566196,-3575151,-3584793,-3595992,-3608946,-3623363,-3638766,-3654477,-3669852,-3684119,-3696678,-3707212,-3715581,-3722253,-3727683,-3733240,-3739948,-3748825,-3760355,-3774222,-3789862,-3806180,-3821780,-3835166,-3845512,-3852669,-3857166,-3860218,-3862808,-3866165,-3871260,-3878411,-3887666,-3898524,-3910108,-3921705,-3932612,-3942564,-3951488,-3959294,-3966238,-3972538,-3978842,-3986035,-3994869,-4005772,-4019576,-4036564,-4056073,-4075456,-4091631,-4104078,-4113151,-4120012,-4125947,-4131556,-4136834,-4142931,-4151034,-4160969,-4172320,-4184399,-4196504,-4208422,-4219536,-4229018,-4237128,-4244010,-4250099,-4256033,-4262609,-4270793,-4281679,-4295423,-4312225,-4331781,-4352379,-4372008,-4388675,-4401893,-4412026,-4419624,-4426008,-4432610,-4440254,-4449549,-4460711,-4473773,-4487586,-4501996,-4516599,-4530396,-4542654,-4552584,-4560526,-4567176,-4573651,-4580550,-4588540,-4598203,-4610621,-4626513,-4645665,-4667094,-4688813,-4708828,-4725879,-4739674,-4750852,-4760864,-4771031,-4782296,-4795131,-4809726,-4826132,-4843916,-4862383,-4881027,-4898809,-4915081,-4929655,-4942644,-4954393,-4965763,-4977297,-4989705,-5003794,-5020342,-5040067,-5062956,-5088249,-5114504,-5139922,-5162850,-5183296,-5201699,-5218914,-5236050,-5254072,-5273676,-5294904,-5317851,-5341987,-5365976,-5389406,-5412487,-5434552,-5455127,-5474284,-5492108,-5508855,-5524447,-5539985,-5556650,-5575281,-5596387,-5620296,-5646735,-5674601,-5702378,-5728520,-5752024,-5772494,-5790553,-5807660,-5825255,-5844250,-5865134,-5887936,-5912271,-5937531,-5963172,-5988609,-6013137,-6036158,-6057459,-6077108,-6095464,-6113182,-6130915,-6149341,-6169091,-6190572,-6213803,-6238605,-6264307,-6289846,-6314002,-6335761,-6354689,-6371124,-6386046,-6400898,-6416551,-6433602,-6452362,-6472651,-6494179,-6516322,-6538089,-6558886,-6578230,-6595781,-6611548,-6625701,-6638671,-6651139,-6663905,-6677876,-6693785,3287825,3267199,3244923,3221976,3199685,3179276,3161514,3146482,3133542,3121626,3109442,3095937,3080566,3063107,3044101,3024443,3005037,2986648,2969877,2954379,2940020,2926779,2914345,2902504,2889840,2874632,2856176,2834592,2810627,2784514,2756813,2729061,2702646,2678710,2657078,2636983,2617341,2596950,2574693,2550599,2525185,2498627,2471341,2443774,2416725,2390913,2366908,2344855,2324435,2305379,2287810,2271165,2254263,2235789,2214913,2191300,2165283,2137896,2110664,2085241,2062494,2042577,2024935,2008499,1992087,1974433,1954697,1932608,1908205,1882391,1856317,1830964,1807061,1785132,1764755,1745243,1726064,1706842,1687128,1666215,1643479,1618393,1590707,1560273,1527906,1495189,1463875,1435434,1410625,1388926,1369187,1349965,1329967,1308340,1285110,1260336,1234454,1208057,1181861,1156647,1132835,1110633,1090006,1070641,1052503,1034975,1017201,998215,977002,953443,927142,898535,868761,839520,812453,788514,768257,751029,735433,720020,703691,685880,666536,645946,624592,603117,582201,562363,543886,527252,512084,498057,484404,470110,454207,435895,415725,393629,369299,343313,316731,290907,267089,246193,228232,212240,196832,180684,162840,143335,122736,101708,80909,60863,42264,25532,10921,-1914,-13718,-25144,-36780,-49237,-63164,-78872,-96553,-116159,-137263,-159001,-180353,-200140,-217503,-232139,-244835,-256797,-269354,-283507,-299506,-316988,-335062,-352939,-370064,-386182,-400761,-413988,-425843,-436262,-445430,-454053,-462641,-472142,-483365,-496674,-512041,-528562,-545299,-561336,-575740,-588100,-597828,-605239,-611527,-618343,-626613,-637407,-650689,-665620,-680719,-695442,-709789,-723381,-735911,-747282,-757110,-765925,-774351,-783080,-792903,-804562,-818590,-835124,-853874,-873990,-894234,-913617,-931242,-946502,-959793,-971908,-984093,-997625,-1013339,-1031502,-1051729,-1073310,-1095357,-1116687,-1136396,-1154099,-1170140,-1184499,-1197459,-1209308,-1220552,-1232301,-1245669,-1261528,-1280360,-1301950,-1325946,-1350327,-1373192,-1393958,-1411835,-1427123,-1440710,-1454060,-1468767,-1485923,-1505581,-1527412,-1550714,-1574538,-1597950,-1620052,-1640541,-1659379,-1676751,-1693079,-1709022,-1724971,-1741539,-1759746,-1780190,-1803147,-1828501,-1855694,-1883578,-1910791,-1936267,-1959221,-1979523,-1997832,-2015293,-2033065,-2052206,-2073165,-2095752,-2119358,-2143306,-2166922,-2189513,-2210724,-2230532,-2248774,-2265774,-2282294,-2299189,-2316973,-2335976,-2356796,-2380062,-2405924,-2434215,-2464046,-2494111,-2522983,-2549332,-2572516,-2592630,-2611055,-2629512,-2649503,-2671657,-2695874,-2721605,-2748034,-2774253,-2799404,-2822855,-2844330,-2863820,-2881625,-2898349,-2914708,-2931537,-2949660,-2969587,-2991424,-3015331,-3041243,-3068697,-3096688,-3124375,-3150845,-3175277,-3197571,-3218401,-3238821,-3260353,-3283464,-3307760,-3332939,-3358369,-3383427,-3407065,-3428619,-3447882,-3464835,-3480556,-3495345,-3509449,-3523396,-3537878,-3554735,-3574027,-3594607,-3616546,-3640083,-3664880,-3689921,-3714198,-3736849,-3757485,-3776344,-3794423,6186828,6166358,6143529,6118525,6092063,6065210,6038957,6013865,5990345,5968758,5948926,5930603,5913187,5895586,5877295,5857980,5837089,5814337,5790998,5766933,5742257,5717707,5694065,5671860,5651497,5632775,5614994,5597039,5577712,5556201,5532432,5506971,5480567,5454018,5428460,5404712,5383204,5363466,5344995,5327397,5309904,5291821,5272462,5251397,5228724,5204171,5178068,5151244,5124814,5099601,5076129,5054554,5034522,5015138,4995409,4974251,4950851,4924996,4897210,4868192,4838477,4809393,4782364,4758378,4737268,4718568,4701584,4685398,4668701,4650928,4631491,4609962,4586166,4560333,4532569,4503590,4474650,4447007,4421624,4398639,4377613,4357642,4337566,4316298,4293076,4267123,4239020,4209879,4181310,4154244,4129100,4105954,4084546,4064189,4044501,4025079,4005454,3985145,3963882,3941176,3916716,3890616,3863393,3835827,3809199,3784542,3762268,3742193,3723438,3704372,3683572,3660369,3634802,3607457,3579201,3550950,3523716,3498156,3474550,3452894,3432757,3413469,3394779,3376106,3356558,3335490,3312504,3287322,3260301,3232384,3204157,3176272,3149640,3124892,3102255,3081520,3061414,3040852,3019104,2996009,2971983,2947895,2924909,2903610,2884341,2867138,2851709,2837504,2823806,2810249,2796324,2781541,2765521,2748000,2728812,2707957,2685514,2661900,2637775,2614004,2591405,2570434,2550942,2532356,2513719,2494167,2473326,2451492,2429409,2407938,2387967,2370052,2354445,2341145,2329935,2320413,2312019,2304087,2295876,2286853,2276569,2264704,2251317,2236461,2220820,2205155,2190317,2177165,2166091,2156596,2148384,2139773,2129322,2116271,2100439,2082489,2063639,2045557,2028943,2014300,2001946,1991664,1982993,1974728,1966514,1958033,1948427,1937383,1924909,1910558,1895042,1879538,1864609,1850555,1838086,1827375,1818082,1809602,1801010,1791323,1779497,1765030,1748124,1729605,1710580,1692051,1674954,1659599,1645958,1633780,1622642,1612006,1601352,1590115,1577506,1563113,1546913,1529017,1509601,1489534,1469433,1449999,1431743,1414779,1398752,1382942,1366287,1347708,1326338,1302362,1276598,1249913,1223744,1199064,1176326,1155696,1136990,1119842,1103772,1088301,1072833,1056566,1038900,1019395,997877,974501,949789,924707,899829,876225,854544,834550,815681,797016,777449,756196,733309,708945,683430,657661,632746,609558,588541,569587,552485,536864,522175,507861,493313,477738,460465,441424,420713,398650,375932,353091,331124,310638,291463,272866,253899,233653,211336,186906,160657,133230,105460,78388,52891,29647,8586,-10705,-28947,-46954,-65299,-84463,-104827,-126547,-149781,-174476,-200402,-226769,-252657,-277520,-300965,-322662,-342946,-363054,-384248,-407424,-432896,-460554,-489610,-518961,-547654,-574772,-600036,-623314,-644626,-664580,-683795,-702904,-722502,-743026,-764840,-788164,-812718,-838177,-864157,-890122,-915463,-939622,-962164,-982545,-1001632,-1020815,-1041167,-1063435,-1087724,-1113444,-1139592,-1165132,-1189297,-1211694,-1232306,-1251370,-1269353,-1286866,-1304559,-1323039,-1342809,-1364179,-1387255,-1411941,-1437789,-1464196,-1490689,-1516804,-1542027,-1565856,-1588208,-1609854,-1631738,-1654994,-1680773,-1709468,-1740540,-1772614,-1804024,-1833594,-1860761,-1885486,-1908199,-1929607,-1950576,-1971609,-1993169,-2015601,-2039106,-2063727,-2089429,-2116290,-2143854,-2171529,-2198655,-2224606,-2248894,-2271352,-2292317,-2312677,-2333530,-2356044,-2380662,-2407943,-2437407,-2467331,-2496635,-2524260,-2549568,-2572829,-2594661,-2615694,-2635930,-2655737,-2675801,-2696843,-2719401,-2743804,-2770053,-2797604,-2825878,-2854237,-2882045,-2908665,-2933836,-2957880,-2981929,-3006812,-3033632,-3062981,-3095111,-3129590,-3165195,-3200626,-3234685,-3266564,-3296039,-3323377,-3349133,-3373903,-3398352,-3423056,-3448494,-3475016,-3502788,-3531769,-3561725,-3592071,-3622195,-3651477,-3679321,-3705411,-3729926,-3753670,-3777726,-3802737,-3829384,-3858513,-3890216,-3924031,-3959059,-3994435,-4028158,-4058908,-4086504,-4111433,-4134596,-4157008,-4179314,-4202067,-4225819,-4250945,-4277474,-4305140,-4333355,-4361237,-4388163,-4413500,-4436848,-4458324,-4478483,-4498251,-4518933,-4541181,-4565354,-4591393,-4618743,-4646510,-4673753,-4699968,-4724516,-4747038,-4767491,-4786576,-4805209,-4824192,-4843948,-4864681,-4885896,-4908119,-4931330,-4955062,-4978718,-5001598,-5023025,-5042703,-5060449,-5076730,-5092133,-5107148,-5123426,-5141748,-5162005,-5183773,-5206074,-5227777,-5247891,-5266226,-5282634,-5297400,-5310998,-5324100,-5337484,-5351453,-5365978,-5381520,-5398333,-5416079,-5434408,-5453120,-5471704,-5489372,-5505616,-5520212,-5533243,-5545201,-5556970,4430464,4416496,4400842,4383747,4365999,4348580,4332361,4318042,4305668,4294981,4285654,4277127,4268799,4260099,4250588,4239903,4227827,4214385,4199805,4184508,4169089,4153653,4138716,4124704,4111537,4098908,4086499,4073634,4059475,4043177,4024551,4003940,3982514,3961655,3942305,3924721,3909038,3895184,3882432,3870311,3858543,3846288,3832220,3816180,3798612,3780041,3760951,3741890,3723344,3705613,3688522,3672082,3656130,3640220,3623602,3605571,3585659,3562575,3536857,3509674,3482579,3457271,3434759,3415309,3398547,3383715,3369878,3356151,3341780,3326197,3309014,3290223,3269989,3248790,3227255,3206012,3185640,3166561,3148812,3132160,3116039,3099901,3082913,3064256,3043339,3020004,2994599,2968079,2941814,2916991,2894288,2873879,2855139,2837290,2819538,2801246,2781944,2761319,2739227,2715839,2691474,2666620,2641825,2617618,2594416,2572378,2551333,2530939,2510712,2489615,2466688,2441225,2412841,2381892,2349986,2318833,2288850,2260734,2235011,2211816,2190217,2169299,2147995,2126174,2103733,2080723,2057342,2033091,2007991,1982715,1957908,1933989,1911240,1889635,1868835,1848176,1827025,1804516,1779844,1752738,1723495,1693120,1662779,1633436,1605860,1580438,1556993,1535039,1513950,1493002,1471629,1449454,1426339,1402072,1376250,1349874,1323164,1296213,1269539,1243698,1218931,1195118,1171944,1148708,1124546,1098753,1071019,1041534,1011091,980796,951637,924317,899419,876993,856397,836655,816970,796624,775113,752194,727859,702311,675839,649125,622007,595118,568747,543120,518310,494088,470115,445922,420661,393690,365004,335105,304881,275473,247713,222020,198378,176422,155581,135204,114684,93428,71002,47243,22156,-4085,-31243,-58817,-85918,-112421,-138025,-162613,-186414,-209980,-234045,-259464,-287136,-317432,-349978,-383756,-417330,-449187,-478576,-505309,-529595,-552197,-574102,-596321,-619448,-643816,-669585,-696660,-724670,-753087,-781271,-808798,-835303,-860544,-884484,-907292,-929396,-951462,-974258,-998674,-1025541,-1055016,-1086570,-1119164,-1151663,-1183214,-1212684,-1240109,-1266035,-1291139,-1316053,-1341495,-1367593,-1393674,-1421359,-1449878,-1478689,-1507545,-1536128,-1564048,-1590743,-1616208,-1640443,-1663698,-1686518,-1709641,-1733907,-1760156,-1788868,-1819985,-1852829,-1886266,-1919093,-1950396,-1979819,-2007596,-2034355,-2060790,-2087457,-2114753,-2142813,-2171367,-2200760,-2230418,-2259925,-2288947,-2317211,-2344784,-2371877,-2398430,-2424404,-2450019,-2475708,-2502100,-2530250,-2560818,-2593771,-2628304,-2663186,-2697057,-2728737,-2757932,-2784764,-2809782,-2833727,-2857310,-2881020,-2905097,-2929619,-2954744,-2980292,-3006132,-3032017,-3057572,-3082441,-3106284,-3129043,-3150842,-3171987,-3193134,-3215069,-3238547,-3263741,-3290538,-3318613,-3347243,-3375467,-3402357,-3427242,-3449931,-3470601,-3489655,-3508028,-3526662,-3546225,-3566801,-3587989,-3610042,-3632809,-3655339,-3677277,-3698237,-3718014,-3736765,-3754418,-3771397,-3788203,-3805520,-3823974,-3844057,-3865791,-3888616,-3911719,-3934697,-3956544,-3976428,-3993935,5990390,5975918,5961995,5947996,5933494,5918333,5902569,5886653,5870605,5854524,5838673,5823261,5808601,5794483,5781334,5768521,5755642,5742683,5728875,5713250,5695380,5675000,5652992,5630648,5609099,5589191,5571295,5555276,5540724,5526350,5511629,5496325,5480010,5462513,5443881,5424330,5404247,5384289,5365085,5346947,5330276,5314340,5299689,5285585,5270714,5254358,5235972,5215293,5192458,5167833,5142294,5116880,5092786,5070763,5051013,5033171,5016718,5000895,4984924,4968277,4950633,4931865,4912132,4891548,4870545,4849771,4829616,4810248,4791704,4773861,4756459,4739008,4720825,4701146,4679297,4654939,4628281,4600147,4571835,4544674,4519567,4496681,4475555,4455426,4435129,4414395,4392962,4370646,4347445,4323390,4299286,4275397,4251901,4229060,4207008,4185610,4164547,4143426,4121732,4099481,4076307,4051501,4024513,3995148,3963615,3930802,3898106,3866944,3838104,3811644,3787020,3763463,3739846,3715587,3690496,3664484,3637632,3610203,3582429,3554876,3527974,3502004,3477161,3453467,3430739,3408721,3386907,3364739,3341530,3316641,3289722,3260689,3230178,3199264,3169071,3140535,3114117,3089685,3066634,3044192,3021645,2998619,2975003,2950823,2926215,2901396,2876680,2852369,2828883,2806561,2785581,2765929,2747387,2729462,2711532,2692859,2672721,2650635,2626478,2600524,2573544,2546197,2519620,2494623,2471004,2448562,2426722,2404477,2380917,2355941,2330234,2304260,2278066,2251840,2225647,2200093,2175577,2152246,2130041,2108693,2087731,2066576,2044402,2020842,1995153,1967683,1939385,1911667,1885064,1859631,1835744,1813482,1792567,1772578,1752762,1732306,1710554,1687434,1663702,1640211,1617302,1594768,1572939,1552213,1532297,1512845,1493558,1474232,1454509,1433725,1410978,1385997,1359050,1331009,1302850,1275491,1249668,1225715,1203683,1183264,1163830,1144661,1124983,1104236,1082243,1059384,1036044,1012510,989122,966151,943812,922232,901401,881040,860949,840425,818736,795389,769642,741189,710116,677074,643268,609881,577901,547716,519597,493431,468355,443570,418770,393537,367633,341259,314878,288880,263384,238982,215907,193256,171655,150766,129603,107808,84931,60321,33432,4078,-27419,-60028,-92222,-122790,-151197,-177517,-202269,-226161,-249885,-273970,-298665,-323922,-349622,-375622,-401806,-427935,-453621,-478466,-502190,-524785,-546436,-567599,-588859,-610712,-633672,-658317,-685057,-713891,-744472,-775864,-806805,-836308,-863947,-889814,-914601,-939059,-963758,-989010,-1014868,-1041188,-1067703,-1094023,-1119743,-1144660,-1168683,-1191808,-1214149,-1236027,-1257698,-1279284,-1301164,-1323769,-1347475,-1372547,-1398995,-1426420,-1454228,-1481637,-1507761,-1531791,-1553427,-1573588,-1592892,-1611890,-1630949,-1650417,-1670242,-1690285,-1710380,-1730135,-1749060,-1766815,-1783248,-1798448,-1812851,-1827016,-1841272,-1855901,-1871402,-1888181,-1906476,-1926302,-1947253,-1968635,-1989733,-2009679,-2027926,-2044033,-2058127,-2070864,-2082959,-2095163,-2107974,-2121254,-2134684,-2147871,-2160243,7828225,7817329,7806922,7797054,7787804,7779087,7770533,7761356,7750746,7738239,7723733,7707505,7689687,7670777,7651477,7632477,7614356,7597441,7582003,7567886,7554948,7542191,7528613,7514024,7498737,7483268,7468151,7453669,7439525,7425548,7412110,7399629,7388245,7377386,7366065,7353654,7339844,7324719,7308645,7291840,7274623,7257023,7239678,7223688,7209557,7196885,7184795,7172508,7159650,7145966,7131271,7115483,7098663,7081132,7063380,7045965,7029378,7013556,6998203,6983286,6968850,6954617,6939796,6923600,6905458,6885088,6862700,6838828,6814071,6788827,6763392,6738628,6715153,6692760,6670811,6648606,6625785,6601899,6576649,6550700,6524656,6498758,6473584,6449318,6425971,6403871,6383063,6363256,6343946,6324656,6304943,6284318,6262255,6238314,6212351,6184683,6156057,6127405,6099956,6074280,6050180,6027097,6004246,5980984,5957111,5932455,5907076,5881491,5856458,5832502,5809967,5788659,5768329,5748723,5729415,5710045,5690281,5669588,5647747,5624655,5599944,5573378,5545091,5515702,5486102,5457071,5429458,5403772,5379640,5356259,5333185,5309954,5286136,5261626,5236399,5210957,5185898,5161624,5138327,5115882,5094189,5073218,5052831,5032621,5012016,4990610,4967826,4943332,4917269,4890079,4862368,4834777,4807804,4781599,4756374,4732312,4709116,4685994,4662505,4638387,4613774,4588967,4564115,4539296,4514578,4490211,4466596,4443812,4421792,4399970,4377545,4353980,4328988,4302570,4274910,4246183,4216567,4186250,4155526,4124916,4095131,4066715,4039620,4013315,3986990,3959977,3931533,3901878,3871675,3841639,3812449,3784543,3758314,3733835,3710896,3689054,3667929,3647152,3626235,3604795,3582546,3559248,3534605,3508561,3481254,3453053,3424488,3396113,3368315,3341166,3314483,3287879,3260955,3233431,3205216,3176621,3147688,3119400,3091882,3065283,3039278,3013721,2988247,2963868,2940949,2919269,2898159,2876627,2853834,2829265,2802712,2774792,2746300,2717915,2690244,2663622,2638065,2613299,2588887,2564117,2538349,2511316,2483047,2453760,2423664,2393089,2362461,2332305,2303064,2275126,2248433,2222314,2195948,2168876,2140976,2112293,2082837,2052501,2021109,1988682,1955625,1922792,1891249,1861812,1834665,1809264,1784516,1759384,1733274,1706091,1677985,1649292,1620379,1591670,1563481,1536012,1509477,1483988,1459374,1435127,1410650,1385584,1359769,1333027,1305047,1275645,1244540,1213031,1181601,1150551,1120520,1091878,1064541,1037975,1011392,984196,956235,927958,899418,870240,840677,811874,784896,759969,736413,713337,690042,666272,641890,616832,591140,564799,537564,509179,479661,449354,419154,389736,361489,334409,308307,282727,257174,231441,205608,180052,155200,131424,108849,87293,66495,46390,26812,7603,-11360,-30322,-49819,-70309,-92009,-114852,-138567,-162849,-187392,-211816,-235545,-258070,-279397,-300000,-320563,-341576,-363038,-385011,-407410,-429859,-451934,-473091,-492939,-511165,-527254,-541371,-553922,-565496,-576517,-587999,-600324,-613683,-628360,-644462,-661694,-679439,-696969,-713885,-729991,-745266,-759867,-774163,-788713,-803994,-820295,-837468,-854995,-872271,-888733,-904070,-917917,-930223,-940932,-950248,-958653,-966754,-975018,-983783,-993147,-1003260,-1014439,-1026941,-1040712,-1055330,-1070087,-1084371,-1097897,-1110847,-1123668,-1136889,-1150986,-1166424,-1183286,-1201113,-1219099,-1236518,-1252993,-1268519,-1283168,-1297089,-1310454,-1323544,-1336705,-1350300,-1364598,-1379884,-1396321,-1414340,-1433854,-1454474,-1475801,-1496947,-1517494,-1537450,-1557029,-1576624,-1596551,-1617011,-1638203,-1660080,-1682785,-1706123,-1729552,-1752326,-1773911,-1794244,-1813510,-1832187,-1850603,-1868936,-1887358,-1906164,-1925838,-1947006,-1969917,-1994446,-2020250,-2046867,-2073720,-2100191,-2125652,-2149944,-2173322,-2196308,-2219569,-2243661,-2268739,-2294535,-2320888,-2347780,-2374604,-2400616,-2425227,-2448176,-2469678,-2490165,-2509781,-2528965,-2548224,-2567971,-2588648,-2610283,-2632813,-2656289,-2680507,-2705063,-2729575,-2753902,-2777686,-2800753,-2823307,-2845968,-2869397,-2894118,-2920382,-2947743,-2975439,-3002660,-3028872,-3053885,-3077676,-3100329,-3121891,-3142495,-3162471,-3182311,-3202557,-3223782,-3246611,-3271453,-3297971,-3325548,-3353859,-3382615,-3411205,-3439314,-3466635,-3493327,-3519848,-3546519,-3573523,-3600937,-3628800,-3656700,-3684141,-3710777,-3736433,-3761006,-3784398,-3806621,-3827975,-3848779,-3869630,-3891009,-3913318,-3936699,-3961266,-3986886,-4013053,-4039379,-4065763,-4092266,-4118664,-4144647,-4169659,-4193840,-4218294,-4243748,-4270502,-4298180,-4325958,-4353055,-4378903,-4403093,-4425527,5553985,5535327,5518238,5502234,5486732,5471153,5454886,5437532,5419002,5399546,5379583,5359479,5339414,5319550,5299997,5280892,5262353,5244313,5226566,5208311,5188802,5168141,5146875,5125827,5105340,5086054,5068115,5051554,5036222,5021890,5008117,4994259,4979753,4964271,4947672,4929866,4911069,4891336,4870559,4849195,4827638,4806760,4786418,4766680,4747234,4727877,4707899,4686631,4663668,4639090,4613415,4587448,4562216,4538593,4517026,4497293,4478784,4461000,4443510,4425717,4407077,4387090,4365783,4342957,4318781,4293595,4267813,4241789,4215818,4190080,4164863,4140529,4117335,4095279,4073711,4051883,4029178,4005385,3980666,3955709,3931443,3908391,3886746,3866376,3847021,3828271,3809693,3790853,3771423,3751120,3729806,3707347,3683737,3659219,3634268,3609337,3584729,3560615,3537104,3514108,3491353,3468352,3444551,3419679,3393979,3368026,3342438,3317674,3294051,3272036,3251431,3231755,3212577,3193599,3174493,3154882,3134534,3113142,3090616,3066995,3042337,3016777,2990635,2964458,2938821,2914066,2890235,2866944,2843636,2819823,2795108,2769291,2742665,2715816,2689431,2664112,2640291,2618219,2597912,2579079,2561324,2544343,2527879,2511319,2494345,2476646,2458118,2438834,2419139,2399393,2379934,2361169,2343289,2326319,2309842,2293196,2275780,2257424,2238168,2218242,2197900,2177345,2157253,2138270,2120777,2104854,2090378,2077130,2064826,2052914,2041004,2028547,2015157,2000733,1985424,1969593,1953745,1938192,1923151,1908799,1895402,1883003,1871266,1859548,1847025,1833470,1819115,1804516,1790365,1777093,1764887,1753793,1743777,1734646,1726154,1717987,1709785,1701119,1691730,1681613,1670741,1659021,1646552,1633528,1620234,1606870,1593557,1580400,1567724,1555342,1542647,1528964,1513837,1497250,1479768,1462446,1446450,1432401,1420347,1410129,1401542,1393968,1387269,1380702,1373644,1365880,1357336,1348024,1337891,1327006,1315618,1304047,1292577,1281243,1269977,1258736,1247464,1235975,1223926,1210693,1195808,1179045,1160985,1142803,1125675,1110348,1096946,1085206,1074763,1065242,1055892,1046434,1036540,1025446,1012461,997233,980207,962163,943987,926244,909085,892517,876551,860870,844928,828159,809900,789848,767882,744595,720954,698023,676550,656619,637840,619964,603338,587641,572044,555995,539322,522016,503917,484503,464024,443110,422032,400997,380274,360191,340802,321918,302772,282668,261300,238670,215049,190851,166681,143142,120833,100099,80999,63369,46708,30527,14271,-2622,-20620,-39977,-60600,-81931,-103729,-125514,-146845,-167636,-188118,-208339,-228018,-246824,-265289,-284298,-304400,-325537,-347240,-368917,-389924,-409789,-428287,-445608,-462032,-478000,-493812,-509682,-525777,-542229,-559011,-576052,-593344,-611154,-629391,-647533,-665080,-681869,-698321,-714492,-730950,-748101,-766341,-785914,-806753,-828370,-850257,-871910,-892784,-912504,-931087,-948835,-966030,-982867,-999614,-1016635,-1034183,-1052295,-1071035,-1090436,-1110800,-1131184,-1151106,-1170319,-1189200,-1208160,-1226792,-1245140,-1263945,-1283692,-1304381,-1325661,-1347554,-1370021,-1392320,-1413182,-1432898,-1451441,-1467974,-1483627,-1497879,-1511874,-1526652,-1541164,-1555699,-1570835,-1586521,-1602984,-1620013,-1635950,-1650978,-1666039,-1679900,-1693031,-1705737,-1718866,-1733377,-1749366,-1767399,-1787761,-1808038,-1828536,-1849236,-1868703,-1886450,-1903254,-1919558,-1934486,-1949773,-1965538,-1981521,-1998278,-2015881,-2034494,-2054110,-2074445,-2094963,-2115227,-2135184,-2155041,-2175051,-2195398,-2216124,-2237459,-2259865,-2283996,-2310256,-2338267,-2366888,-2395298,-2422824,-2448833,-2473332,-2496890,-2520290,-2543999,-2567739,-2591476,-2615780,-2640329,-2665337,-2691058,-2716694,-2742350,-2767917,-2793198,-2817800,-2841623,-2865556,-2889431,-2913813,-2939018,-2965310,-2992940,-3021425,-3050661,-3080288,-3109528,-3136675,-3161746,-3185924,-3208818,-3231197,-3253305,-3275429,-3297131,-3319448,-3342828,-3366330,-3390004,-3413853,-3437168,-3459316,-3480368,-3501158,-3521853,-3541834,-3561164,-3580769,-3601361,-3623087,-3645880,-3669700,-3694465,-3719695,-3744511,-3768286,-3790832,-3812367,-3833014,-3852717,-3872340,-3891819,-3911144,-3930794,-3950822,-3971073,-3991530,-4012155,-4032895,-4053640,-4074135,-4094380,-4114309,-4133862,-4153654,-4174689,-4197047,-4220691,-4245625,-4270758,-4295670,-4320329,-4343194,-4363637,-4382151,-4398910,-4414486,-4429378,-4443937,-4458880,-4473984,-4489689,-4505882,-4521700,-4537435,-4552773,-4567316,-4580630,-4592409,-4603320,-4613588,-4623235,-4633775,-4645027,-4657342,-4670683,-4684270,-4697755,-4710390,-4721549,5269061,5261452,5254863,5249626,5244588,5238766,5232109,5224776,5216803,5207872,5197901,5187277,5176496,5165563,5154615,5143893,5133583,5122648,5110801,5098171,5082776,5065672,5047653,5028108,5007835,4988031,4969418,4952317,4936919,4923258,4910471,4898016,4885646,4872813,4860450,4847207,4832912,4819149,4804388,4789266,4774486,4760648,4747813,4735464,4723399,4711585,4699550,4686736,4671648,4655396,4637499,4618124,4599718,4581941,4564893,4550165,4536761,4524254,4511069,4497693,4484775,4471276,4456585,4441219,4425634,4409479,4393441,4377708,4362218,4347082,4332692,4319164,4305420,4290755,4274955,4257658,4238404,4216823,4193222,4168657,4144477,4121915,4101363,4082361,4064262,4046576,4029129,4011414,3992884,3973487,3953744,3933960,3913789,3893195,3872763,3852434,3832476,3813556,3795383,3777052,3757970,3738299,3717602,3695342,3671327,3646153,3620283,3594396,3569425,3546017,3524401,3504300,3485293,3467157,3449690,3432379,3414567,3395730,3375986,3356257,3336274,3315450,3294632,3273556,3252418,3231413,3210791,3190296,3168738,3146429,3123371,3098518,3072548,3045709,3018888,2993618,2970451,2949574,2931055,2914153,2898065,2882201,2866422,2850535,2834510,2818529,2802060,2785339,2768808,2752774,2737426,2722770,2708626,2694684,2680731,2666573,2651963,2636523,2619512,2600073,2578108,2555308,2532822,2510864,2490589,2471812,2454700,2438843,2424020,2409067,2393929,2379072,2363304,2346678,2329727,2312927,2295665,2278256,2262411,2248362,2235395,2222508,2209343,2195693,2181232,2165438,2147865,2128727,2108288,2087547,2067470,2048961,2032330,2017327,2003294,1989223,1974736,1959617,1943762,1927214,1910224,1893015,1875529,1857884,1840504,1823677,1806916,1789780,1772536,1755390,1737759,1718628,1697355,1673855,1648787,1623273,1597880,1572860,1548398,1524783,1502223,1480773,1460089,1439720,1419852,1400596,1381315,1361693,1341891,1322039,1302123,1282370,1263189,1245014,1227393,1209569,1191423,1172827,1153150,1131840,1109083,1085088,1059719,1033323,1006978,981638,958030,936434,916272,897008,878348,860118,841328,821573,800986,779940,758720,737496,716526,696208,676842,658625,641003,623466,605691,587413,568289,547667,524684,499751,473847,447920,422759,399398,378182,358478,339764,321595,303397,284979,266212,246975,227406,207839,188372,168835,149382,130560,112614,95274,78604,62115,45070,27051,7783,-12988,-35686,-60437,-86230,-111565,-135152,-156726,-176499,-195118,-213242,-231260,-249116,-266732,-284244,-302016,-320412,-338844,-356828,-374374,-391499,-407969,-423585,-438236,-452372,-466721,-482111,-499103,-518145,-539353,-562006,-585503,-609301,-632431,-654011,-673432,-690626,-705749,-719439,-732522,-745714,-759256,-772664,-785769,-798752,-811483,-823554,-834507,-844181,-852672,-860270,-867315,-874024,-880944,-888735,-897339,-906628,-916262,-926272,-936152,-945425,-953767,-960784,-966115,-970156,-973916,-978003,-982253,-986826,-991868,-997535,-1003882,-1010220,-1015622,-1020348,-1024408,-1027397,-1029163,-1029877,-1030101,-1030529,-1032133,-1035376,-1040396,-1046852,-1054174,-1061687,-1068673,-1074499,-1078853,-1081718,-1083279,-1084146,-1085086,-1086597,-1089081,-1092683,-1097193,-1102088,-1107072,-1111865,-1116598,-1121314,-1125532,-1129225,-1132477,-1135562,-1138856,-1142888,-1148145,-1155004,-1163517,-1173084,-1183126,-1192559,-1200863,-1207718,-1212628,-1215687,-1218083,-1220296,-1222720,-1225631,-1229369,-1233795,-1238730,-1244224,-1250544,-1257290,-1263578,-1269130,-1274533,-1280162,-1286029,-1292373,-1299403,-1307483,-1317145,-1328673,-1341820,-1355934,-1370352,-1384171,-1396685,-1407467,-1416492,-1423876,-1430567,-1437570,-1445220,-1453654,-1463164,-1473820,-1485203,-1496707,-1507739,-1518126,-1527994,-1537460,-1546563,-1555031,-1563133,-1571674,-1581583,-1593410,-1607380,-1623676,-1641898,-1660958,-1679700,-1697626,-1714205,-1729447,-1743481,-1756591,-1768921,-1781237,-1794268,-1807958,-1821987,-1836462,-1851145,-1865851,-1880512,-1894686,-1908017,-1920698,-1933204,-1945440,-1957283,-1969010,-1981334,-1995378,-2011783,-2030764,-2051762,-2073293,-2094032,-2113513,-2131297,-2147423,-2162376,-2176814,-2191245,-2205845,-2220709,-2235839,-2251079,-2266122,-2280938,-2295322,-2309238,-2322546,-2335342,-2347843,-2360160,-2372529,-2385094,-2397993,-2411659,-2426867,-2443927,-2462378,-2481084,-2499065,-2515851,-2531137,-2544773,-2556987,-2568331,-2579446,-2590283,-2600974,-2612288,-2624084,-2635827,-2647213,-2658075,-2668343,-2677690,-2686006,-2693564,-2700571,-2707097,-2713430,-2719982,-2727409,-2736424,-2747282,-2759713,-2772989,-2786469,-2799620,-2811970,-2823296,7166654,7157668,7149166,7140876,7132353,7123010,7112711,7101830,7091033,7080550,7070228,7060702,7052419,7045082,7038328,7032141,7026616,7021282,7015133,7007482,6998273,6987102,6974139,6960187,6946210,6932811,6920234,6908475,6897121,6885526,6873572,6861285,6848578,6835493,6822108,6808783,6795705,6783003,6770939,6759597,6749130,6739459,6730476,6721584,6712053,6701232,6689132,6675685,6660417,6643829,6626970,6610540,6594680,6580355,6568111,6557611,6548081,6538975,6529745,6520338,6511042,6501787,6492194,6481821,6471494,6462726,6454460,6446705,6439624,6432733,6425679,6417924,6408875,6398135,6385608,6371584,6356579,6340506,6323604,6306607,6290622,6276130,6263211,6251266,6239537,6227586,6215223,6202398,6188874,6174769,6160424,6146236,6132587,6119713,6107452,6095671,6084149,6073055,6062074,6050660,6038306,6024443,6008415,5990420,5971320,5951941,5932828,5915075,5899187,5884835,5871363,5858792,5846571,5834091,5821068,5807338,5792986,5778169,5763318,5748810,5735073,5722537,5711384,5701561,5692849,5685315,5678141,5670331,5661286,5650721,5638441,5624436,5608880,5592866,5577638,5563986,5551960,5541200,5530856,5520243,5509105,5497275,5484712,5471809,5458871,5446228,5434842,5424969,5416315,5408614,5401785,5395644,5389915,5384341,5378179,5370795,5362149,5352380,5341026,5328001,5313986,5300140,5287605,5277140,5268691,5261692,5255386,5249219,5242512,5235353,5227846,5220364,5213321,5207012,5201993,5198299,5195843,5194691,5194889,5195910,5197113,5198277,5198523,5198278,5197145,5194013,5188833,5182174,5175410,5169447,5164607,5160673,5157444,5154758,5152098,5148664,5144114,5138845,5133402,5128260,5123593,5119350,5115930,5113577,5112220,5111812,5112187,5112665,5112529,5111668,5109511,5105692,5100337,5093719,5085872,5077273,5069537,5063355,5058757,5055507,5053370,5051467,5048796,5045035,5040423,5034971,5028560,5021555,5014713,5008718,5003797,4999894,4996780,4994065,4991321,4988285,4984412,4978793,4971000,4961201,4950098,4937984,4925628,4914025,4903965,4895283,4887669,4880656,4873878,4867049,4860025,4852616,4844824,4836926,4829486,4822657,4816735,4811891,4808075,4805061,4802312,4799339,4795595,4790470,4783436,4774402,4763906,4752593,4741004,4729446,4718604,4709003,4700405,4692956,4686567,4680178,4672324,4662616,4651447,4639119,4625985,4612423,4598927,4586221,4574836,4564769,4555476,4546840,4539076,4531735,4524243,4515968,4506038,4493650,4478824,4461842,4443300,4424180,4405401,4388092,4372968,4359766,4347544,4335214,4322314,4308671,4294164,4279153,4263947,4248987,4234660,4221189,4208141,4195324,4183143,4171926,4161113,4149615,4137010,4123327,4108647,4092635,4075386,4057377,4039160,4021707,4005915,3992147,3980553,3970417,3960727,3950599,3939519,3926919,3912941,3898716,3885304,3872962,3861665,3851253,3841686,3832990,3824976,3817049,3808635,3799697,3790226,3779534,3767285,3754004,3739726,3724579,3709156,3694332,3680904,3669128,3658495,3648200,3637562,3626159,3613869,3600975,3588109,3575936,3564742,3554724,3546007,3538658,3532612,3527694,3523602,3519474,3515229,3511208,3505856,3498973,3490673,3480911,3469710,3457713,3445965,3435190,3425318,3416146,3407731,3399422,3390254,3379808,3368263,3355766,3342734,3329856,3317760,3306913,3297611,3289938,3283290,3277119,3271754,3266815,3261392,3254984,3247202,3237529,3225989,3213593,3201653,3191061,3181806,3173630,3166455,3159992,3153146,3145642,3137545,3128282,3117197,3104585,3091400,3079109,3068798,3060515,3053537,3047053,3041332,3036123,3030057,3023851,3017084,3007617,2996538,2984103,2970843,2957143,2943356,2930405,2919236,2909291,2900650,2892930,2884774,2875991,2867056,2857867,2847777,2837152,2826524,2816304,2807100,2799424,2793413,2788784,2784896,2780996,2776552,2771111,2764225,2755515,2744845,2732549,2719396,2706365,2694223,2683381,2673888,2665522,2657721,2649588,2640104,2629036,2616670,2603107,2588453,2573913,2560355,2547726,2536019,2525464,2516335,2508712,2502263,2496210,2489431,2481367,2471831,2460596,2447487,2432874,2417580,2402679,2389001,2377010,2366773,2357844,2349406,2340525,2330329,2319081,2307090,2294454,2281604,2269591,2258945,2249338,2240492,2232570,2225973,2220883,2216368,2211215,2205477,2199371,2192737,2185214,2176628,2167365,2158053,2149242,2141622,2135624,2130958,2126754,2122044,2115947,2108053,2099145,2090306,2081958,2074041,2067331,2062627,2060387,2060102,2060929,2062277,2064173,2066036,2067130,2067107,2065984,2063944,2061141,2057678,2053382,2048634,2044586,2042110,2041218,2041252,2041160,2039889,2036818,2031926,2025750,2019147,2012854,2007288,2002668,1999171,1997111,1996217,1996342,1997583,1999494,2001549,2003223,2004303,2005137,2005773,2005686,2004895,2003804,2002984,2002324,2003099,2005461,2007697,2008690,2007671,2004887,2001211,1997111,1993259,1990463,1988963,1988622,1989146,1990488,1993060,1996344,1999144,2000754,2000766,1999249,1996610,1992423,1987024,1980704,1973838,1966896,1960623,1955154,1950697,1946842,1942572,1937037,1929765,1920967,1911377,1901857,1893173,1885889,1880277,1876352,1874002,1873035,1873206,1873999,1874639,1874540,1873271,1870546,1866307,1860624,1853832,1846596,1839692,1833740,1828948,1825041,1821312,1817252,1812534,1806500,1798616,1788836,1777851,1766620,1756017,1746715,1739269,1733949,1730543,1728324,1726156,1723164,1718867,1712983,1705339,1695878,1684722,1672245,1659073,1645926,1633497,1622105,1611774,1602204,1593195,1583889,1573100,1560381,1545938,1530474,1514965,1499353,1484152,1470766,1459339,1449474,1440430,1432068,1424130,1416064,1407352,1397626,1386678,1374502,1361349,1347754,1334502,1322448,1312206,1303865,1296955,1290589,1284311,1277550,1269477,1259851,1248858,1237087,1225454,1214709,1205312,1197427,1190939,1185474,1180502,1175310,1169611,1163074,1154904,1145117,1134101,1122248,1109214,1095968,1083583,1072085,1061883,1053193,1045897,1039422,1032602,1024838,1016274,1007045,997449,987964,979376,972124,966213,961505,957791,954761,952021,949102,945616,941330,936487,932256,925308,916773,907845,898718,889980,882741,877084,872455,868121,863927,859023,852531,844223,834711,825104,816571,809896,804998,801656,799940,799641,800269,801087,801153,800038,797547,793644,788541,782806,777068,771899,767728,764835,763397,763044,762933,761827,758372,752166,743573,733299,722017,710432,699298,689764,681346,673896,667689,662004,656155,649678,642741,634787,625263,614037,601149,586976,572188,557603,544402,532975,522624,513008,503567,493451,481307,467090,451410,435100,419155,404577,392234,383056,375974,369810,364905,360713,356525,351620,345736,338933,331045,321788,311377,300382,289554,279488,270498,262633,255668,249060,241985,233534,222945,210333,196199,181348,167232,155112,145614,138237,132913,129367,126376,123017,118484,112297,104325,95241,85728,76084,66588,57368,48574,40552,33833,28192,22480,15702,7181,-3328,-15858,-30461,-46145,-61332,-75147,-87179,-97359,-105355,-111848,-117623,-123219,-129456,-136911,-145734,-155392,-165951,-177241,-188588,-199393,-208995,-216809,-222419,-225985,-228264,-230219,-232747,-236434,-241440,-247502,-254032,-260222,-265213,-268299,-269088,-267563,-264078,-259312,-254232,-249895,-246885,-245333,-245032,-245822,-247166,-248851,-250943,-252979,-254298,-254362,-253176,-251632,-250171,-248993,-249134,-251460,-256170,-262316,-268319,-273165,-276506,-278039,-277747,-275886,-273124,-270091,-267210,-264895,-263427,-262848,-262974,-263405,-264243,-265353,-266233,-266543,-265839,-263740,-259909,-254897,-249812,-245846,-243942,-244266,-246191,-248481,-250194,-250584,-249091,-245511,-240023,-233191,-225903,-219200,-213712,-209659,-207112,-206065,-206489,-208270,-211230,-214928,-218685,-221822,-223860,-224723,-224881,-225313,-227142,-231214,-237852,-246601,-256348,-265678,-273400,-278794,-281695,-282416,-281593,-279858,-277689,-275964,-275321,-275985,-278185,-281883,-286771,-292206,-297274,-301300,-304010,-305380,-305571,-304916,-303926,-303781,-305721,-310469,-317960,-327231,-336922,-345787,-353135,-358587,-362075,-364018,-365013,-365715,-366612,-368567,-371921,-376588,-382683,-390221,-398860,-407652,-416588,-425196,-432510,-438381,-443231,-447948,-453562,-460444,-469232,-480818,-494969,-510779,-526783,-541430,-553676,-563112,-570151,-575751,-580848,-586064,-591507,-597988,-606129,-615867,-626685,-637893,-648928,-659635,-669090,-676845,-683196,-688515,-693292,-698193,-703940,-712230,-723495,-736800,-751875,-767846,-783511,-796795,-807185,-815254,-821680,-827313,-832807,-838609,-845015,-852214,-860284,-869169,-878647,-888361,-897888,-906794,-914671,-921020,-925545,-928615,-931090,-934058,-938432,-944826,-953426,-963956,-975652,-987405,-998144,-1007100,-1014021,-1019165,-1023056,-1026335,-1029670,-1033785,-1039452,-1047398,-1057480,-1068822,-1080708,-1092606,-1104167,-1115125,-1125281,-1134525,-1142835,-1150502,-1158175,-1166843,-1177071,-1188991,-1202157,-1215673,-1228471,-1239548,-1248233,-1254316,-1258004,-1259801,-1260361,-1260382,-1260510,-1261265,-1262984,-1265841,-1269881,-1274969,-1280798,-1286956,-1292979,-1298405,-1302887,-1306413,-1309544,-1313334,-1318969,-1327290,-1338417,-1351821,-1366519,-1381322,-1395120,-1407120,-1416979,-1424589,-1430151,-1434552,-1438512,-1442796,-1447899,-1454057,-1461341,-1469742,-1479168,-1489362,-1499891,-1510242,-1519951,-1528703,-1536437,-1543372,-1550120,-1557711,-1567163,-1579165,-1593712,-1610013,-1626775,-1642609,-1656451,-1667833,-1676889,-1684127,-1690238,-1695694,-1701086,-1707218,-1714709,-1723654,-1733448,-1743436,-1753184,-1762331,-1770572,-1777688,-1783578,-1788322,-1792223,-1795873,-1800189,-1806266,-1815024,-1826795,-1841022,-1856397,-1871292,-1884359,-1894914,-1902840,-1908574,-1912908,-1916706,-1920743,-1925547,-1931370,-1938307,-1946356,-1955428,-1965055,-1974457,-1982913,-1989988,-1995526,-1999600,-2002468,-2004609,-2006739,-2009806,-2014828,-2022552,-2033139,-2046020,-2059979,-2073490,-2085115,-2093955,-2099882,-2103459,-2105648,-2107505,-2109955,-2113677,-2119042,-2126062,-2134439,-2143603,-2153289,-2162957,-2172023,-2180160,-2187252,-2193337,-2198630,-2203500,-2208831,-2215656,-2224722,-2236236,-2249721,-2264113,-2277995,-2289977,-2299097,-2305086,-2308356,-2309759,-2310246,-2310590,-2311262,-2312451,-2314128,-2316069,-2317914,-2319229,-2319597,-2318677,-2316282,-2312406,-2307191,-2300927,-2293972,-2287133,-2281758,-2278894,-2278741,-2280705,-2283773,-2287080,-2289970,-2291976,-2292787,-2292380,-2291106,-2289553,-2288348,-2287854,-2288188,-2289508,-2291992,-2295625,-2300004,-2304342,-2307932,-2310316,-2311278,-2310831,-2309139,-2306594,-2303853,-2301855,-2301711,-2304071,-2308715,-2314681,-2320643,-2325406,-2328078,-2328170,-2325587,-2320651,-2314059,-2306748,-2299807,-2294070,-2289794,-2286819,-2284722,-2282952,-2281002,-2278481,-2275134,-2270799,-2265344,-2258804,-2251561,-2244436,-2238605,-2235164,-2234738,-2237297,-2242103,-2247896,-2253271,-2257043,-2258544,-2257715,-2255054,-2251391,-2247662,-2244684,-2242967,-2242670,-2243678,-2245738,-2248515,-2251601,-2254515,-2256783,-2258036,-2258076,-2256892,-2254702,-2252046,-2249851,-2249306,-2251561,-2257223,-2265856,-2276035,-2285906,-2293913,-2299495,-2302855,-2304361,-2304530,-2304096,-2303717,-2303940,-2305138,-2307474,-2310874,-2315058,-2319576,-2323880,-2327455,-2329926,-2331150,-2331221,-2330383,-2329040,-2327845,-2327704,-2329656,-2334533,-2342540,-2353003,-2364495,-2375319,-2384089,-2390125,-2393620,-2395496,-2396835,-2398473,-2400967,-2404731,-2410122,-2416956,-2424309,-2431892,-2439433,-2446783,-2453486,-2459102,-2463344,-2466306,-2468461,-2470275,-2472041,-2475162,-2480806,-2489245,-2500197,-2512658,-2525063,-2535877,-2544132,-2549801,-2553364,-2555318,-2556330,-2557306,-2559159,-2562492,-2567724,-2573499,-2579676,-2586242,-2592479,-2597658,-2601383,-2603931,-2605757,-2607235,-2608864,-2611382,-2615584,-2622122,-2631265,-2642854,-2656250,-2670366,-2683880,-2695555,-2704561,-2710575,-2714228,-2717079,-2720694,-2726006,-2733239,-2742059,-2751880,-2762103,-2772253,-2781940,-2790790,-2798388,-2804310,-2808235,-2810399,-2811656,-2813123,-2815870,-2820701,-2828043,-2837708,-2848941,-2860674,-2871811,-2881396,-2888960,-2894430,-2898217,-2901065,-2903841,-2907516,-2912833,-2920054,-2928911,-2937992,-2946518,-2954890,-2963452,-2971718,-2978872,-2984158,-2987619,-2989908,-2992120,-2995135,-2999356,-3004863,-3011611,-3019695,-3028565,-3037312,-3044845,-3050220,-3053119,-3053961,-3054056,-3053598,-3053296,-3054123,-3056822,-3061757,-3068629,-3076459,-3084275,-3091478,-3097624,-3102426,-3105903,-3108423,-3110804,-3113762,-3117554,-3122512,-3129240,-3138221,-3149376,-3161886,-3174285,-3185096,-3193484,-3199406,-3203410,-3206279,-3208473,-3210669,-3213515,-3217554,-3222932,-3229288,-3236124,-3243100,-3249926,-3256333,-3262078,-3267004,-3271092,-3274509,-3277664,-3281244,-3286181,-3293473,-3303788,-3317039,-3332217,-3347619,-3361557,-3372894,-3381163,-3386591,-3389989,-3392492,-3395314,-3399332,-3404845,-3411807,-3420022,-3429170,-3438855,-3448580,-3457816,-3466093,-3473178,-3479000,-3483562,-3487142,-3490247,-3494077,-3499697,-3507812,-3518786,-3532243,-3546967,-3561237,-3573334,-3581630,-3586122,-3588093,-3588770,-3589170,-3590327,-3592858,-3596880,-3602301,-3608933,-3616389,-3624016,-3630962,-3636352,-3639758,-3641336,-3641339,-3640297,-3638913,-3638224,-3639111,-3642002,-3647244,-3655132,-3665515,-3677471,-3689240,-3698971,-3705523,-3709071,-3710809,-3712196,-3714309,-3717468,-3721979,-3727649,-3733975,-3740420,-3746447,-3751575,-3755426,-3757720,-3758219,-3756915,-3753981,-3749783,-3744991,-3740539,-3737456,-3736595,-3738330,-3742355,-3747656,-3752714,-3755886,-3756112,-3753038,-3747404,-3740623,-3734245,-3728952,-3724823,-3722316,-3721285,-3720674,-3719782,-3718090,-3715336,-3711232,-3705621,-3698527,-3690227,-3681245,-3672248,-3663934,-3656878,-3651430,-3647681,-3645407,-3644012,-3642567,-3639988,-3635279,-3628108,-3619122,-3609433,-3600150,-3592184,-3586117,-3582349,-3580227,-3578964,-3577869,-3576339,-3573961,-3570498,-3565910,-3560341,-3554105,-3547623,-3541404,-3536049,-3532211,-3530432,-3530908,-3533352,-3536968,-3540624,-3543129,-3543569,-3541559,-3537338,-3531720,-3525857,-3520896,-3517671,-3516544,-3517420,-3519826,-3523050,-3526223,-3528443,-3528962,-3527369,-3523710,-3518415,-3512151,-3505647,-3499707,-3495240,-3493179,-3494279,-3498593,-3505235,-3512715,-3519441,-3524173,-3526310,-3525931,-3523652,-3520453,-3517441,-3515598,-3515527,-3517312,-3520574,-3524560,-3528368,-3531373,-3533410,-3534501,-3534582,-3533362,-3530946,-3527894,-3525226,-3523924,-3524742,-3528121,-3534165,-3542391,-3551690,-3560613,-3567846,-3572621,-3574914,-3575414,-3575252,-3575597,-3577336,-3580895,-3586233,-3592921,-3600281,-3607580,-3614149,-3619527,-3623486,-3625964,-3627024,-3626851,-3626002,-3625382,-3625954,-3628577,-3633896,-3642202,-3653249,-3666092,-3679172,-3690710,-3699268,-3704223,-3705927,-3705480,-3704274,-3703559,-3704246,-3706767,-3711032,-3716489,-3722214,-3727423,-3731816,-3735184,-3737264,-3737984,-3737652,-3737055,-3736871,-3737505,-3739384,-3743027,-3748784,-3756621,-3766045,-3776575,-3787361,-3796670,-3803287,-3806902,-3807754,-3807029,-3806391,-3807233,-3809855,-3814071,-3819250,-3824580,-3829645,-3833507,-3836071,-3837397,-3837219,-3835360,-3832008,-3827826,-3824246,-3821570,-3819994,-3820139,-3822571,-3827544,-3834478,-3842313,-3849908,-3856191,-3860461,-3862741,-3863811,-3864773,-3866613,-3869830,-3874347,-3879687,-3885248,-3890598,-3895821,-3900677,-3904356,-3906050,-3906042,-3905186,-3904555,-3904726,-3906209,-3909656,-3915696,-3924524,-3935743,-3948359,-3961013,-3972543,-3982189,-3989405,-3994067,-3996691,-3998423,-4000650,-4004365,-4009910,-4017035,-4025058,-4033123,-4040411,-4046259,-4050207,-4052073,-4051913,-4050070,-4047152,-4043969,-4041650,-4041091,-4042711,-4046643,-4052928,-4061188,-4070580,-4079884,-4087583,-4093093,-4096542,-4098385,-4099468,-4100811,-4103485,-4108254,-4115428,-4124715,-4135270,-4145973,-4155746,-4163811,-4169721,-4173346,-4174812,-4174562,-4173331,-4172051,-4171792,-4173434,-4177378,-4183661,-4191904,-4201182,-4210142,-4217317,-4221963,-4224262,-4224859,-4224621,-4224569,-4225734,-4229038,-4234973,-4243450,-4253879,-4265390,-4277071,-4288121,-4297889,-4305973,-4312284,-4317101,-4321050,-4324972,-4329750,-4336148,-4344737,-4355799,-4369181,-4384171,-4399552,-4413902,-4426079,-4435440,-4442024,-4446366,-4449584,-4453462,-4459401,-4467396,-4476916,-4487328,-4497800,-4507446,-4515509,-4521439,-4524973,-4526182,-4525462,-4523522,-4521284,-4519735,-4519751,-4521976,-4526800,-4534305,-4544142,-4555460,-4567028,-4577539,-4586078,-4592355,-4596706,-4600106,-4603807,-4608799,-4615521,-4623684,-4633348,-4643880,-4654273,-4663688,-4671532,-4677510,-4681541,-4683759,-4684481,-4684142,-4683328,-4682754,-4683152,-4685035,-4688572,-4693470,-4699082,-4704562,-4708969,-4711495,-4711775,-4710068,-4707273,-4704630,-4703245,-4703711,-4706028,-4709772,-4714325,-4718986,-4723004,-4725620,-4726181,-4724353,-4720255,-4714622,-4708535,-4702781,-4697800,-4693838,-4691147,-4690268,-4691331,-4693534,-4695766,-4697084,-4696789,-4694475,-4689974,-4683665,-4676511,-4669802,-4664600,-4661301,-4659572,-4658613,-4657485,-4655373,-4651703,-4646167,-4638701,-4629545,-4619284,-4608695,-4598567,-4589561,-4582157,-4576678,-4573281,-4571913,-4572106,-4572995,-4573552,-4572782,-4569943,-4564826,-4557895,-4550373,-4543823,-4539574,-4538136,-4539104,-4541440,-4543949,-4545686,-4546076,-4544918,-4542226,-4538108,-4532797,-4526407,-4519698,-4513969,-4509497,-4506967,-4506846,-4509234,-4513533,-4518782,-4523892,-4527844,-4529916,-4529833,-4527802,-4524498,-4520968,-4518384,-4518018,-4520646,-4525712,-4531666,-4537053,-4540888,-4542586,-4541628,-4537870,-4531790,-4524235,-4516218,-4508912,-4503431,-4500652,-4501027,-4504270,-4509647,-4516354,-4523108,-4528417,-4531381,-4531858,-4530241,-4527343,-4524379,-4522655,-4523183,-4526400,-4532075,-4539383,-4547109,-4554127,-4559658,-4563387,-4565425,-4566230,-4566437,-4566670,-4567459,-4569039,-4571756,-4576085,-4582453,-4591022,-4601437,-4612768,-4623638,-4632624,-4638688,-4641639,-4642329,-4642290,-4642945,-4645244,-4649586,-4655994,-4664108,-4673171,-4682265,-4690476,-4696942,-4700956,-4702693,-4703076,-4702878,-4702619,-4702951,-4704650,-4708474,-4714952,-4724180,-4735617,-4748299,-4761288,-4773351,-4783262,-4790353,-4794940,-4798312,-4802021,-4806967,-4813870,-4823083,-4833965,-4845335,-4856238,-4865922,-4873595,-4879027,-4882145,-4883487,-4883742,-4883519,-4883558,-4884596,-4887341,-4892015,-4898625,-4907077,-4917199,-4928312,-4938684,-4946902,-4952568,-4956109,-4958476,-4960967,-4964797,-4970772,-4978999,-4988924,-4999642,-5010117,-5019269,-5026271,-5030870,-5033279,-5033877,-5033152,-5031684,-5030128,-5029207,-5029647,-5031978,-5036316,-5042536,-5050230,-5058687,-5066862,-5073739,-5078652,-5081579,-5083221,-5084840,-5087842,-5093317,-5101725,-5112626,-5124701,-5136690,-5147775,-5157139,-5164174,-5168874,-5172134,-5174199,-5175162,-5175507,-5175860,-5177007,-5179776,-5184446,-5190347,-5196997,-5204288,-5211865,-5218895,-5224248,-5227584,-5229770,-5232024,-5235346,-5240660,-5248770,-5260300,-5274555,-5290195,-5305539,-5318989,-5329727,-5337708,-5343194,-5347068,-5351145,-5356473,-5363086,-5371124,-5380951,-5392868,-5407001,-5423063,-5440220,-5457348,-5473513,-5488121,-5500932,-5512091,-5522078,-5531601,-5541469,-5552417,-5564833,-5578759,-5593769,-5608897,-5622723,-5633897,-5641614,-5645889,-5647632,-5648137,-5648572,-5649514,-5651221,-5654446,-5660189,-5668679,-5679326,-5691205,-5703228,-5714262,-5723323,-5729797,-5733564,-5735330,-5736602,-5738981,-5743593,-5750891,-5760713,-5772365,-5785140,-5797512,-5807931,-5815632,-5820697,-5823875,-5826160,-5828545,-5831854,-5836608,-5843100,-5851532,-5861979,-5874142,-5887559,-5901785,-5916086,-5929379,-5940560,-5948981,-5954958,-5959652,-5964576,-5971069,-5979914,-5991163,-6004236,-6018172,-6031852,-6044244,-6054575,-6062482,-6068058,-6071784,-6074406,-6076750,-6079578,-6083489,-6088860,-6095823,-6104253,-6113789,-6123874,-6133734,-6142331,-6148522,-6151441,-6151056,-6148532,-6145671,-6144282,-6145172,-6148273,-6153811,-6161001,-6168079,-6173613,-6176796,-6177550,-6176221,-6173097,-6168434,-6162923,-6157548,-6153203,-6150303,-6148926,-6149142,-6150939,-6154040,-6157782,-6161159,-6163027,-6162515,-6159484,-6154712,-6149661,-6145878,-6144361,-6145250,-6147893,-6151241,-6154152,-6155546,-6154486,-6150722,-6144294,-6135451,-6125127,-6114591,-6104915,-6096306,-6088881,-6083397,-6080076,-6078438,-6077746,-6077668,-6076757,-6074618,-6070934,-6064968,-6056968,-6048140,-6039992,-6034022,-6031365,-6032318,-6036138,-6041251,-6045873,-6048551,-6048589,-6046062,-6041658,-6036197,-6030165,-6023817,-6017686,-6012602,-6009411,-6008662,-6010371,-6013923,-6018311,-6022492,-6025507,-6026639,-6025524,-6022277,-6017702,-6013116,-6009809,-6008950,-6011476,-6017091,-6024185,-6030714,-6035019,-6036490,-6035156,-6030939,-6024165,-6015689,-6006551,-5997864,-5990831,-5986422,-5985003,-5986084,-5988796,-5992462,-5996717,-6001146,-6005035,-6007274,-6007311,-6005723,-6003995,-6003806,-6005972,-6011472,-6020742,-6032801,-6045757,-6057834,-6067500,-6073949,-6077264,-6077830,-6076545,-6074680,-6073151,-6072447,-6073184,-6075985,-6080935,-6087578,-6095048,-6102347,-6108651,-6113553,-6117037,-6119111,-6120001,-6120177,-6120540,-6122237,-6126395,-6133636,-6143709,-6155410,-6167093,-6177464,-6185772,-6191611,-6195158,-6197116,-6198476,-6200117,-6202475,-6205730,-6210238,-6216483,-6224771,-6234811,-6245748,-6256446,-6265787,-6273050,-6277924,-6280693,-6282235,-6283935,-6287287,-6293467,-6302929,-6315527,-6329905,-6344472,-6357984,-6369120,-6377071,-6382614,-6385932,-6387882,-6389948,-6393305,-6398152,-6404142,-6411428,-6420126,-6429997,-6440438,-6450618,-6459565,-6466394,-6470905,-6473502,-6474944,-6475951,-6477320,-6480181,-6485489,-6493272,-6502684,-6512376,-6521319,-6528955,-6534653,-6537980,-6539444,-6539990,-6540263,-6540988,-6542969,-6546654,-6552178,-6559495,-6568239,-6577764,-6587297,-6596019,-6603123,-6608000,-6610514,-6611248,-6611412,3387931,3385564,3380926,3374012,3365389,3355914,3346828,3339485,3334748,3332847,3333358,3335374,3337848,3339892,3341036,3341111,3339711,3336426,3331310,3325406,3319005,3312267,3305735,3299960,3295281,3291249,3287227,3282848,3277143,3268743,3257205,3243099,3227364,3211801,3197767,3186245,3177827,3172192,3168304,3164699,3160740,3155946,3149847,3142205,3133391,3123898,3113595,3102613,3091541,3080989,3071538,3063792,3058078,3054014,3050381,3045430,3037404,3025233,3009009,2990075,2970404,2951937,2936072,2923521,2914254,2907667,2902876,2899104,2895666,2891860,2886807,2879877,2871109,2861183,2850767,2840432,2830738,2822086,2814796,2808892,2803997,2799229,2793356,2785040,2773374,2758079,2739607,2719150,2698664,2680186,2665081,2653745,2645641,2639585,2634239,2628580,2621956,2613971,2604282,2592862,2580319,2567570,2555295,2543908,2533804,2525298,2518452,2512972,2508188,2503120,2496648,2487725,2475585,2460198,2442521,2424136,2406463,2390416,2377329,2367490,2359670,2352453,2344781,2336110,2326182,2314898,2302305,2288526,2273870,2258757,2243759,2229500,2216538,2205170,2195408,2187025,2179485,2171793,2162772,2151524,2137983,2122806,2106988,2091648,2077866,2066819,2059344,2055108,2052856,2051210,2049086,2045837,2041149,2035013,2027723,2019801,2011887,2004710,1999039,1995607,1994819,1996488,1999843,2003641,2006563,2007823,2006400,2001540,1993836,1984979,1976843,1969956,1964909,1962142,1961540,1962263,1963156,1963126,1961480,1958274,1952753,1945129,1936147,1926450,1916599,1907227,1899091,1893000,1889367,1887887,1887648,1887620,1886716,1883827,1877951,1868871,1857894,1847062,1837866,1830946,1826674,1825113,1825852,1828031,1830525,1832262,1832539,1831329,1828933,1825668,1821518,1816636,1811754,1807891,1805637,1804959,1805741,1807522,1809346,1809958,1808123,1803083,1794878,1784463,1773433,1763550,1756202,1751993,1750529,1750974,1752629,1754347,1754798,1753350,1750065,1745101,1738762,1731706,1724488,1717473,1711178,1706196,1703040,1701769,1701710,1701726,1700499,1696745,1689534,1678631,1664663,1649115,1633983,1620940,1610809,1603455,1598328,1594744,1591860,1588613,1583893,1577276,1568905,1558923,1547708,1535916,1524278,1513449,1503887,1495729,1488697,1482296,1475857,1468667,1459929,1448710,1434217,1415941,1394470,1371850,1350341,1331499,1315959,1303424,1293090,1284026,1275388,1266399,1256401,1244956,1231957,1217789,1203092,1188461,1174199,1160542,1147989,1137125,1128073,1120371,1113101,1105137,1095341,1082822,1067212,1048861,1028937,1009198,991528,977213,966414,958286,951318,944713,937323,928251,917426,905456,893198,880859,868460,856691,845960,836235,827720,820661,814819,809440,803347,795285,784246,770158,753784,736071,718065,701570,687731,676492,667441,659923,653010,645045,635717,624807,611844,597543,583051,569173,556371,544809,534582,525803,518518,512581,507418,501958,494940,485441,473166,458481,442292,425800,410181,396327,384847,376053,369389,364032,358847,352722,344886,335077,323494,310617,297145,283750,270895,258901,248047,238510,230137,222355,214222,204590,192418,177090,158741,138166,116681,96092,77851,62270,49186,38174,28296,18331,7340,-5216,-19446,-35179,-52020,-69225,-86034,-102101,-116630,-129386,-140478,-149987,-158058,-165157,-172762,-181281,-191243,-203510,-218411,-234659,-250070,-262853,-272743,-280072,-285516,-289954,-294274,-299233,-305377,-313035,-322313,-333157,-345218,-357741,-369901,-381476,-392113,-401240,-408694,-414865,-420321,-425815,-432586,-442069,-455341,-472536,-492635,-513776,-533784,-550834,-564050,-573717,-581160,-588004,-595409,-604089,-614404,-626507,-639715,-653735,-668774,-684435,-699810,-714242,-727530,-740102,-752471,-764648,-776662,-789074,-802781,-818639,-837239,-858504,-881411,-904042,-924312,-940767,-953168,-962468,-970438,-978714,-988025,-998363,-1010033,-1023298,-1037645,-1052390,-1066956,-1080652,-1093003,-1103908,-1113428,-1121578,-1128600,-1135152,-1142302,-1151226,-1162946,-1178114,-1196701,-1217906,-1240144,-1261062,-1278761,-1292627,-1303352,-1312409,-1321003,-1329847,-1339361,-1349806,-1361240,-1373491,-1386149,-1398542,-1409930,-1419909,-1428269,-1434898,-1439483,-1442034,-1443578,-1445675,-1449403,-1455155,-1462941,-1472473,-1483210,-1494509,-1505414,-1514557,-1520624,-1523338,-1523587,-1522944,-1522961,-1524738,-1528646,-1534438,-1541431,-1548804,-1555842,-1562070,-1567211,-1571020,-1573363,-1574319,-1574199,-1573483,-1573096,-1574181,-1577453,-1582991,-1590604,-1599747,-1609408,-1618088,-1624422,-1627799,-1628489,-1627202,-1624724,-1621905,-1619918,-1619718,-1621502,-1624829,-1628822,-1632565,-1635476,-1637063,-1636987,-1635093,-1631265,-1625827,-1619559,-1613524,-1609016,-1607097,-1608180,-1612041,-1618271,-1626072,-1633716,-1639632,-1643020,-1643518,-1641331,-1637329,-1632846,-1629150,-1627216,-1627230,-1628863,-1631308,-1633910,-1636304,-1638286,-1639599,-1639812,-1638556,-1635576,-1631146,-1626095,-1621589,-1618844,-1618819,-1622059,-1628436,-1637171,-1646981,-1656339,-1663832,-1668665,-1671070,-1671867,-1672301,-1673538,-1676414,-1681375,-1688399,-1696943,-1706243,-1715609,-1724455,-1732160,-1738465,-1743398,-1747089,-1749741,-1752000,-1754872,-1759407,-1766168,-1775539,-1787959,-1803404,-1820585,-1837360,-1851744,-1862878,-1871016,-1877131,-1882347,-1887647,-1893708,-1900883,-1909431,-1919332,-1929932,-1940763,-1951568,-1961650,-1970205,-1976905,-1982030,-1986262,-1990338,-1994860,-2000415,-2007591,-2016768,-2028230,-2042237,-2058468,-2075345,-2090631,-2102413,-2110569,-2116556,-2121611,-2126470,-2132078,-2139007,-2147357,-2157129,-2167537,-2177952,-2188617,-2199012,-2208375,-2215879,-2221425,-2225665,-2229180,-2232589,-2237254,-2244443,-2254280,-2266932,-2282817,-2301298,-2320995,-2340915,-2359535,-2375261,-2387562,-2397646,-2406930,-2416397,-2427506,-2440649,-2455332,-2471007,-2487143,-2502591,-2515996,-2526828,-2535094,-2540739,-2544192,-2546352,-2548161,-2550446,-2553905,-2559113,-2566503,-2576256,-2588158,-2601519,-2615229,-2627915,-2638403,-2646227,-2651892,-2656589,-2661681,-2668135,-2676351,-2686220,-2697403,-2709322,-2721296,-2732632,-2742952,-2751899,-2759503,-2766126,-2772028,-2777392,-2782688,-2788589,-2795739,-2804604,-2815381,-2827980,-2841849,-2855965,-2869061,-2879927,-2887927,-2893377,-2897460,-2901791,-2907843,-2916451,-2927685,-2940941,-2955680,-2971108,-2986115,-2999715,-3011069,-3020126,-3027453,-3033820,-3039704,-3045534,-3052214,-3060725,-3071385,-3084593,-3099670,-3115814,-3132483,-3148289,-3161799,-3173232,-3182321,-3189204,-3194830,-3200710,-3208650,-3219218,-3231576,-3244954,-3258258,-3270865,-3282564,-3292810,-3300811,-3306299,-3309720,-3312041,-3314293,-3317455,-3322357,-3329675,-3339799,-3352641,-3367494,-3383028,-3397724,-3410546,-3420803,-3428150,-3433332,-3437785,-3442798,-3449353,-3458168,-3469555,-3482939,-3497294,-3511846,-3526213,-3539938,-3552531,-3563476,-3572413,-3579619,-3585955,-3592537,-3600344,-3610033,-3621941,-3636328,-3652878,-3671268,-3690262,-3707762,-3722162,-3732874,-3740495,-3746323,-3751545,-3757600,-3765821,-3776546,-3789123,-3802610,-3816158,-3829183,-3841239,-3852020,-3861367,-3869337,-3876118,-3882066,-3887808,-3894127,-3901906,-3912086,-3925175,-3940855,-3958221,-3976161,-3994195,-4011350,-4025733,-4036690,-4045543,-4054642,-4063943,-4074908,-4088835,-4104750,-4121523,-4138203,-4154084,-4168123,-4180003,-4190022,-4197981,-4203608,-4207369,-4210325,-4213190,-4217062,-4222942,-4230782,-4240346,-4251415,-4263516,-4275807,-4287143,-4296472,-4303324,-4307937,-4311257,-4314531,-4318921,-4325119,-4333107,-4342557,-4352665,-4361882,-4369168,-4374568,-4378065,-4379694,-4380552,-4380579,-4379876,-4379112,-4379245,-4381159,-4385397,-4391986,-4400508,-4410346,-4420577,-4430018,-4437856,-4443747,-4447515,-4449442,-4450918,-4453676,-4458370,-4464703,-4472405,-4480540,-4487700,-4493330,-4497228,-4498754,-4497897,-4495365,-4491869,-4488020,-4484445,-4481783,-4480521,-4481574,-4485558,-4492131,-4499955,-4507811,-4514850,-4520618,-4524707,-4526935,-4527609,-4527586,-4528099,-4530181,-4534337,-4540573,-4548268,-4556230,-4563178,-4568298,-4571404,-4572705,-4572512,-4571197,-4569240,-4567285,-4566024,-4566159,-4567949,-4571519,-4577126,-4584624,-4593199,-4601345,-4607868,-4612420,-4614945,-4615846,-4616333,-4617587,-4620388,-4625393,-4632811,-4642399,-4653251,-4663785,-4672755,-4679695,-4684716,-4687684,-4689171,-4690367,-4692024,-4694482,-4698458,-4704826,-4713956,-4725974,-4740653,-4756969,-4773359,-4788175,-4800308,-4809570,-4816654,-4822675,-4828539,-4834937,-4843138,-4853693,-4866152,-4879896,-4894124,-4907814,-4920018,-4929996,-4937489,-4942774,-4946594,-4949878,-4953580,-4958555,-4965306,-4974182,-4985447,-4998970,-5014108,-5029962,-5045384,-5059422,-5071414,-5081429,-5090524,-5100086,-5111077,-5123786,-5138034,-5153468,-5169662,-5186044,-5202061,-5216960,-5230002,-5240831,-5249581,-5256778,-5263122,-5269342,-5275870,-5283064,-5291544,-5301952,-5314419,-5328915,-5345030,-5361791,-5377830,-5391967,-5403069,-5411620,-5419250,-5427787,-5438694,-5452574,-5469430,-5487761,-5506327,-5524394,-5541388,-5556952,-5570780,-5582943,-5593565,-5602915,-5611590,-5620707,-5630684,-5641177,-5652953,-5666550,-5681726,-5698189,-5715157,-5731165,-5744958,-5756282,-5764906,-5771422,-5778159,-5787358,-5799213,-5812479,-5826664,-5841243,-5855086,-5867300,-5877633,-5885860,-5891923,-5895938,-5898567,-5900703,-5903157,-5906524,-5911446,-5918673,4071649,4059907,4046841,4033381,4020496,4009024,3999574,3992357,3986816,3981598,3974891,3965360,3952918,3938598,3923532,3908960,3896048,3885574,3877781,3872685,3869766,3868401,3867864,3867464,3866328,3863591,3858805,3851995,3843586,3834256,3824697,3815506,3807187,3800351,3795267,3790924,3786426,3780967,3773593,3763244,3750244,3736027,3721701,3708900,3699017,3691958,3686812,3683118,3680609,3679152,3677769,3676111,3673533,3668876,3661738,3652177,3640738,3628291,3615694,3603460,3592097,3581890,3573050,3565329,3557721,3548805,3537791,3524334,3508181,3490228,3472669,3456943,3443448,3432198,3422936,3415415,3409164,3403394,3397064,3389172,3379092,3366659,3352143,3336146,3319438,3302892,3287410,3273796,3262363,3252938,3244731,3236798,3228230,3218265,3206180,3191594,3174852,3157076,3139758,3124379,3110654,3098627,3089055,3081303,3074254,3066493,3057489,3047240,3035480,3021720,3005811,2988201,2970018,2952541,2936664,2922685,2910513,2899669,2889488,2878973,2867056,2852980,2836701,2819090,2801270,2784242,2768990,2756269,2746489,2739134,2733094,2727647,2722376,2716492,2709355,2700896,2691092,2679812,2666928,2652632,2637822,2623815,2611689,2601529,2592904,2585326,2577842,2569343,2558851,2546035,2531639,2517025,2503385,2491500,2481714,2474218,2468920,2465225,2462344,2459658,2456668,2452457,2446292,2439070,2430762,2421342,2411447,2401372,2391794,2383595,2377477,2373487,2371319,2369958,2368309,2365256,2360316,2353824,2346535,2339496,2333945,2330835,2330253,2331638,2334493,2338361,2342502,2346296,2349389,2351371,2351915,2351052,2348968,2346035,2342837,2340065,2338208,2337502,2337917,2339454,2341329,2342206,2341066,2337877,2332748,2325937,2318302,2311109,2305511,2302371,2301719,2303096,2306163,2309852,2312710,2314142,2314214,2313018,2310395,2306124,2300350,2293716,2287104,2281475,2277649,2275959,2276100,2277083,2277607,2276311,2272362,2265647,2256779,2246902,2237301,2229118,2223044,2219334,2217339,2216396,2216041,2215553,2214263,2211683,2207685,2202140,2194967,2186345,2176898,2167571,2158977,2151693,2146469,2143006,2140264,2137286,2133085,2126838,2117856,2106320,2093219,2079895,2067402,2056646,2048355,2042847,2039177,2036128,2033507,2030799,2026936,2020953,2012346,2001406,1988966,1975932,1962897,1950374,1939163,1929806,1922185,1915864,1910070,1904082,1897052,1887668,1875470,1861490,1846749,1832157,1818878,1807788,1798946,1791852,1785683,1780172,1775284,1769869,1762685,1753360,1742534,1730814,1718493,1705789,1693360,1682040,1672193,1663842,1656688,1650205,1643694,1636310,1627409,1616816,1604784,1591526,1578205,1566518,1557129,1549782,1544027,1539429,1535556,1532126,1527942,1521812,1513343,1503012,1491584,1479207,1466004,1452554,1439872,1428655,1419484,1412273,1406055,1399566,1392046,1382857,1371548,1358344,1344095,1330112,1317657,1307395,1299091,1292149,1286044,1280346,1274316,1267669,1260306,1251605,1240934,1228528,1215322,1202312,1190022,1178529,1168171,1159479,1152973,1148631,1145403,1141359,1135040,1125810,1113801,1100118,1086151,1073308,1062531,1054192,1048208,1044128,1041299,1038982,1036503,1033212,1028532,1022037,1013794,1004296,994170,983941,973833,964002,954956,947215,940837,935289,929156,920955,910123,896143,878942,859873,841094,824268,810100,798464,789033,781489,775332,769920,763935,756204,747434,737326,724925,710935,695842,680513,665712,651922,639468,628324,618186,608177,597263,584404,568905,550555,530113,509286,490019,473572,460182,449334,440317,432363,424448,415786,406156,395824,385131,374056,362542,350486,338109,325996,314931,305582,298116,292085,286535,280249,272101,261172,246989,229683,210234,190432,172372,157357,145594,136562,128822,120984,112250,102334,91264,78686,65051,50628,35382,19557,3824,-11104,-24687,-36750,-47607,-57903,-68523,-80383,-94094,-109848,-127380,-146074,-165026,-183105,-199300,-212860,-223503,-231579,-237969,-243635,-249134,-254802,-261098,-268387,-276926,-287092,-298856,-311444,-323614,-334290,-342984,-350011,-356334,-363177,-371610,-382268,-395209,-410260,-426876,-443644,-459052,-472053,-482620,-491260,-498122,-503268,-507250,-510947,-515605,-521622,-528532,-535802,-543103,-550204,-556653,-562170,-566816,-569967,-571754,-572593,-572909,-573722,-576009,-579822,-585009,-591061,-597080,-601796,-604238,-604112,-601528,-597046,-591349,-585011,-578998,-574187,-570946,-569222,-568437,-568286,-568629,-568914,-568510,-566748,-563287,-558329,-552307,-545960,-540354,-536428,-534851,-535477,-537710,-540713,-543609,-545621,-546011,-544287,-540175,-533880,-526145,-518117,-510956,-505466,-501922,-499879,-498740,-497856,-496751,-495092,-492713,-489556,-485684,-481304,-476832,-472948,-470568,-470603,-473577,-479275,-486677,-494274,-500582,-504624,-506110,-505307,-502769,-499076,-494953,-491260,-488978,-488676,-490299,-493217,-496705,-500212,-503431,-506131,-508091,-509135,-509211,-508510,-507546,-507179,-508438,-512271,-519127,-528551,-539403,-549728,-557741,-562796,-565206,-565534,-564652,-563233,-561938,-561452,-562450,-565070,-569021,-573585,-578239,-582827,-587281,-591319,-594554,-596802,-598249,-599419,-601224,-604806,-611298,-621391,-634984,-651097,-668084,-684324,-698767,-710544,-719706,-727889,-736075,-743805,-752188,-761040,-770456,-781304,-793393,-805921,-818087,-829228,-839146,-847759,-855038,-861247,-866705,-872092,-878422,-886618,-897360,-910846,-926942,-944486,-961663,-977139,-990441,-1001329,-1009904,-1016783,-1022788,-1028754,-1035411,-1043333,-1052924,-1064045,-1075961,-1087628,-1098778,-1108975,-1117389,-1123990,-1129549,-1134604,-1139540,-1144937,-1151808,-1161055,-1172978,-1186568,-1200646,-1214406,-1226571,-1236460,-1243928,-1249262,-1253485,-1257799,-1262444,-1268307,-1275073,-1281912,-1288844,-1296145,-1303427,-1310055,-1315715,-1320385,-1324094,-1326602,-1327996,-1329044,-1330966,-1334423,-1339593,-1346942,-1356612,-1368063,-1379526,-1389327,-1396659,-1401746,-1405188,-1407542,-1409377,-1411299,-1413742,-1416919,-1420877,-1425577,-1431004,-1437016,-1443285,-1449342,-1454840,-1459575,-1463496,-1466471,-1468859,-1471650,-1475672,-1480998,-1488047,-1497165,-1508086,-1519790,-1530927,-1540335,-1547416,-1552332,-1555759,-1558658,-1561864,-1565797,-1570556,-1576907,-1584274,-1592001,-1599783,-1607451,-1614650,-1620883,-1626129,-1630838,-1634873,-1638274,-1641901,-1646732,-1653867,-1663870,-1676592,-1691313,-1707314,-1723533,-1738313,-1750067,-1758613,-1764778,-1769423,-1773632,-1778466,-1784589,-1792199,-1801324,-1811839,-1823341,-1835198,-1846742,-1857565,-1867465,-1876314,-1884106,-1890966,-1897227,-1903526,-1910821,-1920108,-1932007,-1946418,-1962425,-1978830,-1994163,-2007422,-2018372,-2027497,-2035718,-2043985,-2053078,-2063484,-2075347,-2088503,-2102514,-2117122,-2132169,-2147034,-2160889,-2173095,-2183441,-2192173,-2199891,-2207359,-2215130,-2223569,-2233216,-2244598,-2257932,-2273033,-2289292,-2305707,-2321129,-2334594,-2345671,-2354546,-2361929,-2368934,-2376453,-2385077,-2394896,-2405596,-2416712,-2427853,-2438699,-2449066,-2458968,-2468478,-2477573,-2486096,-2494110,-2502067,-2510759,-2521024,-2533345,-2547728,-2563972,-2581629,-2599930,-2617832,-2634217,-2648374,-2660054,-2669660,-2677950,-2685742,-2693676,-2702091,-2710985,-2720199,-2729610,-2739132,-2748573,-2757563,-2765731,-2772815,-2778889,-2784244,-2789110,-2794242,-2800502,-2808603,-2818686,-2829946,-2841609,-2853026,-2863567,-2872590,-2879606,-2884598,-2887855,-2890022,-2891911,-2894213,-2897262,-2900951,-2904905,-2908729,-2912245,-2915084,-2916787,-2917367,-2917133,-2916171,-2914439,-2911928,-2908977,-2906411,-2905309,-2906543,-2910322,-2915619,-2920875,-2925016,-2927674,-2928549,-2927493,-2924923,-2921614,-2918417,-2915772,-2913873,-2913199,-2914074,-2916156,-2918771,-2920647,-2921641,-2922141,-2921982,-2920763,-2918620,-2915727,-2912369,-2909310,-2907659,-2908220,-2911289,-2916549,-2923189,-2930086,-2935974,-2939830,-2941418,-2941193,-2939794,-2937843,-2936010,-2934836,-2934635,-2935516,-2937258,-2939536,-2942067,-2944426,-2946129,-2946987,-2946816,-2945675,-2943964,-2942595,-2941772,-2942228,-2945172,-2950982,-2959184,-2968989,-2979392,-2989153,-2997195,-3002956,-3006570,-3008760,-3010383,-3012309,-3015043,-3018709,-3023185,-3028375,-3034275,-3040900,-3048053,-3055130,-3061415,-3066470,-3070789,-3074897,-3079017,-3083968,-3090439,-3099019,-3110176,-3123946,-3140015,-3157548,-3175236,-3191313,-3204900,-3216360,-3226342,-3235472,-3244575,-3254659,-3266135,-3278865,-3292486,-3306441,-3320225,-3333680,-3346722,-3358186,-3367700,-3375249,-3381241,-3386483,-3391629,-3397281,-3404060,-3412622,-3423518,-3436536,-3451587,-3467487,-3482915,-3496689,-3508169,-3517433,-3525834,-3534504,-3543568,-3553261,-3564206,-3576741,-3590474,-3604719,-3618909,-3632106,-3643693,-3653726,-3662367,-3669782,-3676528,-3682999,-3689987,-3698371,-3707888,-3718839,-3732028,-3746949,-3762357,-3777437,-3791613,-3803957,-3814154,-3822625,-3830266,-3837972,-3846177,-3855292,-3865811,-3877392,-3888982,-3900011,-3910269,-3919438,-3927200,-3933591,-3939131,-3944558,-3950083,-3955874,-3962738,-3971566,-3982011,-3993968,-4007665,-4022487,-4037339,-4051338,-4063918,-4074058,-4082203,-4089687,-4097777,-4107405,-4118946,-4132262,-4146874,-4162022,-4176672,-4190411,-4202697,-4213818,-4223892,-4232786,-4240560,-4247730,-4255099,-4263372,-4272884,-4283763,-4296192,-4310153,-4325131,-4340159,-4354184,-4366701,-4377275,-4385896,-4393181,-4400189,-4407939,-4416917,-4427087,-4437978,-4449269,-4460407,-4470710,-4479893,-4487959,-4494759,-4500116,-4504381,-4508271,-4512576,-4517799,-4524448,-4533112,-4544169,-4557318,-4571720,-4586328,-4600305,-4613078,-4623780,-4631873,-4638043,-4643467,-4649217,-4655941,-4663806,-4672545,-4681665,-4690616,-4698940,-4706372,-4712841,-4718342,-4722852,-4726427,-4729277,-4732089,-4735492,-4740138,-4746390,-4754558,-4764748,-4776893,-4790680,-4805443,-4820167,-4833885,-4846288,-4857660,-4868821,-4880614,-4893613,-4907961,-4923363,-4939238,-4954946,-4969966,-4984050,-4997185,-5009537,-5021094,-5032001,-5042274,-5052109,-5062070,-5072917,-5085146,-5098910,-5114405,-5131630,-5149958,-5168903,-5186931,-5202270,-5215285,-5226622,-5237120,-5247548,-5258495,-5270149,-5282519,-5295520,-5308847,-5322000,-5334848,-5347254,-5358495,-5368487,-5377675,-5386302,-5394253,-5401824,-5409533,-5417855,-5427080,-5437454,-5449308,-5462671,-5477102,-5491810,-5505896,-5518576,-5529467,-5538806,-5547335,-5555878,-5564935,-5574618,-5584843,-5595413,-5606204,-5616931,-5627091,-5636065,-5643422,-5649230,-5653899,-5657943,-5661842,-5666042,-5671003,-5677163,-5684634,-5693431,-5703439,-5714610,-5726643,-5738784,-5750096,-5759921,-5768064,-5774580,-5780403,-5786835,-5794573,-5803420,-5812373,-5820552,-5828221,-5835318,-5840977,-5844985,-5847655,-5849246,-5849886,-5849680,-5848864,-5847892,-5847404,-5848017,-5849978,-5853215,-5857324,-5861689,-5865388,-5867652,-5868284,4132541,4134392,4136602,4138467,4139376,4139002,4137360,4134791,4131850,4129129,4127265,4127094,4128669,4131270,4134382,4137699,4140549,4142266,4142296,4140505,4137193,4132611,4127114,4121263,4115729,4111110,4107734,4105591,4104392,4103489,4102111,4099562,4095636,4090591,4084931,4079090,4073644,4069356,4066993,4066208,4066284,4066722,4068127,4070137,4071744,4072259,4071218,4068510,4064249,4058601,4051893,4044980,4038756,4034012,4031013,4029289,4027908,4025852,4022363,4017165,4010333,4002323,3993794,3985275,3977287,3970155,3964305,3960032,3957179,3955159,3953169,3950484,3946448,3940774,3933347,3923764,3911690,3897807,3883412,3869719,3857483,3847207,3838938,3832143,3825745,3818638,3810184,3800090,3788098,3774693,3761022,3748117,3736624,3726939,3719110,3712530,3706731,3701629,3696809,3691390,3684424,3675560,3664828,3652600,3638886,3624062,3608971,3594699,3582001,3571365,3562587,3554895,3547345,3539184,3530075,3520025,3509139,3497635,3485921,3474680,3464487,3455398,3447101,3439421,3432238,3425266,3417903,3409628,3400027,3388983,3377002,3363712,3349683,3335225,3320167,3305160,3291162,3278017,3265206,3252146,3237907,3221923,3204733,3187349,3170028,3153154,3137419,3123251,3110395,3098761,3088498,3079099,3070092,3061150,3051777,3041577,3030384,3018264,3005305,2991724,2978004,2964439,2951218,2938938,2928157,2918541,2909430,2900164,2890308,2879632,2868264,2856881,2846702,2837988,2830249,2823197,2816871,2811362,2806460,2801799,2797088,2792310,2786715,2779417,2770565,2760886,2750270,2738607,2726317,2714354,2703718,2694573,2686197,2677595,2667962,2657108,2644876,2631054,2616055,2600793,2586524,2573575,2561491,2549928,2538757,2527957,2517250,2506345,2495178,2483719,2471440,2457838,2443059,2427783,2412347,2397393,2383703,2371443,2360385,2350308,2340923,2331525,2321243,2309479,2296304,2282308,2267985,2254421,2242687,2232719,2223782,2215793,2208930,2202774,2196435,2189247,2180695,2170460,2158450,2144664,2129183,2112269,2094651,2077247,2060783,2045355,2030582,2015940,2000994,1985415,1968975,1951563,1933253,1914343,1895236,1876557,1859046,1843020,1828390,1814858,1802125,1790041,1778461,1766933,1754793,1741407,1726534,1710145,1692297,1673152,1653346,1633980,1615928,1598596,1581774,1565790,1550107,1534061,1517235,1499483,1480841,1461682,1442856,1425332,1409374,1395067,1382232,1370464,1359231,1348103,1336766,1325101,1312674,1298926,1283653,1267040,1249482,1231470,1213310,1195764,1179744,1165212,1151410,1137618,1123486,1108638,1092849,1076194,1059142,1042271,1026096,1011081,997573,985530,974639,964708,955509,946548,937089,927015,915978,903481,889593,874840,859720,844871,830669,817436,805369,794601,784934,775876,766776,757359,748027,739423,731764,725013,719098,714227,710458,707746,705944,704760,703720,702235,699841,696271,691436,685319,678085,669847,661190,652668,644768,637722,631565,625930,620148,613633,606225,598335,590483,583531,577959,573889,571621,571483,572954,575463,578734,582273,585412,587558,588258,587417,585172,581831,577838,573537,569276,565306,561752,558734,556258,554007,551377,547684,542692,536483,529978,523752,518262,513975,511010,509323,508673,508727,509047,509195,508794,507634,505669,502667,498408,492973,487211,482113,477817,473961,470581,467466,464036,459532,453795,446613,438280,429474,420803,412965,406180,400258,395351,391556,388795,386717,384838,382328,378676,373844,367835,360431,351769,342370,332791,323611,315230,307772,301080,294723,288250,280643,270911,259398,246614,232916,219425,207327,196750,187161,178166,169670,161813,154362,147475,140477,132210,122366,111471,99944,87874,75190,62184,49458,37331,25869,14812,3764,-7731,-19782,-32624,-46891,-62420,-77904,-92568,-106078,-117980,-127998,-136483,-144218,-152023,-160458,-169805,-180366,-192468,-206123,-220969,-236099,-250717,-265117,-279155,-292593,-305310,-317371,-328952,-340471,-352222,-364590,-377985,-392343,-407233,-422170,-435736,-447786,-458750,-468823,-478152,-486926,-495657,-504592,-514305,-525163,-537138,-550023,-563616,-577739,-592080,-606259,-619924,-632787,-644773,-656147,-667524,-679572,-692672,-706650,-720898,-734723,-747637,-759590,-770598,-780414,-788876,-796137,-802542,-808571,-814894,-822012,-830570,-840690,-851973,-864193,-877257,-891055,-905325,-919645,-933536,-946626,-958862,-970662,-982610,-995164,-1008464,-1022390,-1036473,-1049914,-1061938,-1072271,-1081017,-1088416,-1094720,-1100363,-1105856,-1111732,-1118382,-1126094,-1135067,-1145461,-1157173,-1169657,-1182436,-1195115,-1207262,-1218559,-1229027,-1238939,-1248363,-1258215,-1269732,-1282708,-1296507,-1310603,-1324509,-1337460,-1348702,-1357987,-1365600,-1372096,-1378014,-1383833,-1390006,-1396913,-1404853,-1414047,-1424593,-1436475,-1449460,-1463149,-1476971,-1490744,-1503533,-1515379,-1526818,-1538343,-1550541,-1564049,-1579680,-1597506,-1616786,-1636627,-1656371,-1675219,-1692375,-1707614,-1721199,-1733554,-1744956,-1755611,-1766089,-1776726,-1787933,-1799871,-1812391,-1825145,-1837854,-1850383,-1862654,-1874520,-1885870,-1896852,-1907998,-1920033,-1933343,-1948100,-1964090,-1981035,-1998799,-2016801,-2034127,-2050058,-2064623,-2078074,-2090767,-2102994,-2114948,-2126785,-2138627,-2150750,-2163492,-2176844,-2190493,-2204643,-2219428,-2234015,-2247280,-2259715,-2271675,-2283232,-2295260,-2308495,-2323077,-2339101,-2356379,-2374850,-2394423,-2414315,-2433211,-2450329,-2465446,-2478928,-2490862,-2501396,-2511984,-2523407,-2535331,-2547902,-2561236,-2575276,-2589662,-2604063,-2618087,-2631193,-2643110,-2654104,-2664418,-2674423,-2684806,-2696186,-2709051,-2723177,-2737793,-2752272,-2766126,-2778829,-2789977,-2799460,-2807293,-2813526,-2818396,-2822349,-2826056,-2830103,-2834711,-2839924,-2845768,-2852269,-2859380,-2866787,-2874125,-2881100,-2887720,-2894118,-2900473,-2906978,-2914174,-2922570,-2932474,-2943603,-2955298,-2966848,-2977558,-2986786,-2994168,-2999866,-3004255,-3007193,-3008763,-3010052,-3012032,-3014922,-3018510,-3022537,-3027081,-3032152,-3037436,-3042433,-3046817,-3050522,-3053680,-3056603,-3059773,-3063807,-3069288,-3076467,-3085067,-3094354,-3103459,-3111684,-3118591,-3123964,-3127712,-3129953,-3131036,-3131430,-3131564,-3131774,-3132440,-3133963,-3136607,-3140328,-3144727,-3149212,-3153290,-3156678,-3159289,-3161119,-3162225,-3162981,-3164109,-3166424,-3170438,-3176239,-3183567,-3191825,-3200209,-3207914,-3214442,-3219674,-3223711,-3226720,-3228923,-3230647,-3232256,-3234034,-3236125,-3238711,-3242002,-3246107,-3250790,-3255739,-3260759,-3265830,-3270975,-3276170,-3281425,-3286894,-3292945,-3300350,-3309747,-3321148,-3333925,-3346909,-3358955,-3369293,-3377755,-3384713,-3390810,-3396694,-3402800,-3409299,-3416168,-3423390,-3431083,-3439395,-3448304,-3457574,-3466847,-3475741,-3484004,-3491618,-3498740,-3505680,-3512794,-3520557,-3529535,-3540235,-3552835,-3567262,-3582946,-3598982,-3614319,-3628163,-3640339,-3651079,-3660846,-3669959,-3678946,-3688180,-3697802,-3707846,-3718534,-3730152,-3742851,-3756363,-3769834,-3782675,-3794620,-3805607,-3816005,-3825999,-3836014,-3846536,-3858161,-3871468,-3886635,-3903202,-3920217,-3936661,-3951816,-3965341,-3977204,-3987526,-3996634,-4005117,-4013620,-4022714,-4032357,-4042457,-4053091,-4064562,-4076890,-4089645,-4102016,-4113522,-4124438,-4135035,-4145315,-4155292,-4165212,-4175756,-4187590,-4200922,-4215359,-4230208,-4244851,-4258891,-4272137,-4284370,-4295292,-4305126,-4314614,-4324394,-4334746,-4345700,-4357218,-4369190,-4381420,-4393854,-4406559,-4419442,-4432065,-4443940,-4454761,-4464607,-4473941,-4483483,-4493971,-4505944,-4519451,-4534133,-4549265,-4563892,-4577210,-4588913,-4599282,-4608557,-4616615,-4623941,-4630352,-4636614,-4643403,-4651201,-4660227,-4670378,-4681305,-4692595,-4703922,-4715331,-4726707,-4737923,-4748824,-4759438,-4770100,-4781381,-4793873,-4807910,-4823219,-4839017,-4854305,-4868212,-4880290,-4890588,-4899697,-4908262,-4916553,-4924957,-4934048,-4944197,-4955387,-4966676,-4978727,-4991715,-5005251,-5018740,-5031625,-5043742,-5055500,-5067150,-5078740,-5090361,-5102490,-5115784,-5130736,-5147343,-5165045,-5182904,-5199921,-5215373,-5228895,-5240543,-5250617,-5259608,-5268046,-5276555,-5285621,-5295446,-5306017,-5317140,-5328771,-5341000,-5353798,-5367024,-5380534,-5394275,-5408288,-5422610,-5437272,-5452384,-5468268,-5485455,-5504459,-5525386,-5547673,-5570273,-5592189,-5612853,-5632128,-5650066,-5666445,-5681255,-5695167,-5708864,-5722689,-5736640,-5750493,-5764092,-5777313,-5790045,-5802320,-5814430,-5826514,-5838769,-5851293,-5864052,-5877609,-5892513,-5908924,-5926755,-5945745,-5965551,-5985526,-6004730,-6022238,-6037503,-6050530,-6061841,-6072125,-6082170,-6092726,-6104240,-6116694,-6129853,-6143454,-6157347,-6171344,-6185063,-6198030,-6209945,-6220814,-6230952,-6241008,-6251597,-6263109,-6275859,-6290121,-6306054,-6323595,-6342331,-6361535,-6380291,-6397760,-6413474,-6427507,-6440311,-6452380,-6463985,-6475152,-6485823,-6496077,-6506142,-6516272,-6526538,-6536674,-6546225,-6554852,-6562471,-6569233,-6575492,-6581680,-6588278,-6595728,-6604316,-6614005,-6624502,-6635218,-6645588,-6655040,-6663149,-6669606,-6674352,-6677630,-6679960,-6682035,-6684547,-6687988,-6692632,-6698478,-6705479,-6713211,-6721301,-6729547,-6737974,-6746061,-6753559,-6760308,3233643,3227587,3220640,3212174,3202005,3190316,3177550,3164258,3151022,3138502,3127354,3118111,3110946,3105548,3101196,3097064,3092601,3087730,3082725,3077871,3073195,3068486,3063514,3058276,3053087,3048381,3044381,3040851,3037152,3032536,3026386,3018409,3008533,2997033,2984566,2972024,2960276,2949888,2941010,2933522,2927095,2921233,2915353,2908977,2901858,2894063,2885868,2877557,2869286,2861044,2852800,2844609,2836635,2828883,2821145,2813082,2804326,2794577,2783329,2770050,2754673,2737682,2719924,2702345,2685692,2670430,2656707,2644401,2633202,2622706,2612453,2602009,2591357,2579870,2567200,2553795,2540373,2527544,2515276,2503247,2491200,2479155,2467187,2455127,2442432,2428301,2412050,2393499,2373155,2352002,2331150,2311514,2293732,2278071,2264406,2252026,2239946,2227375,2214041,2200264,2186020,2170816,2154585,2138055,2121414,2105324,2090288,2076075,2061950,2047391,2032160,2016435,2000332,1983446,1965087,1944787,1922692,1899657,1876634,1854745,1834662,1816557,1800143,1784936,1770380,1756121,1741819,1727289,1712211,1696417,1680287,1664285,1648725,1633625,1618854,1604714,1591062,1577459,1563519,1549171,1534377,1518765,1502434,1485286,1467253,1448814,1430728,1413756,1397791,1383315,1369838,1356121,1341497,1325913,1309632,1292934,1276046,1259351,1242860,1226217,1209503,1193039,1177180,1162115,1147761,1133833,1119764,1105050,1089262,1072276,1054051,1034716,1014745,994987,976149,958804,943066,928610,914756,900789,885799,869618,852482,834152,815122,796177,776884,757548,738411,719523,701028,683086,665636,648212,630093,610756,590035,568356,546367,524640,503656,483679,464962,447527,431199,415603,400218,384559,368436,352076,335799,319905,304565,289903,275963,262688,249966,237692,225767,213850,201308,187321,171313,153181,133350,112294,91380,71360,52493,35053,19082,4549,-8808,-21597,-34629,-48683,-64051,-80700,-98221,-116195,-134314,-152305,-169904,-186976,-203645,-220244,-237093,-254446,-272589,-291976,-313006,-335585,-359361,-383894,-408677,-433043,-456240,-477799,-497758,-516570,-534762,-552836,-571239,-590525,-610906,-631936,-652870,-673395,-693688,-713744,-733719,-753296,-771894,-789659,-807064,-824570,-842578,-861446,-881482,-902982,-925892,-949476,-972870,-995438,-1016745,-1036551,-1054818,-1071624,-1087443,-1102985,-1118872,-1135250,-1152028,-1169115,-1186369,-1203398,-1219804,-1235822,-1251242,-1265388,-1278223,-1290399,-1303136,-1317006,-1332058,-1348420,-1366310,-1385863,-1406837,-1428642,-1450166,-1470279,-1488626,-1505395,-1520784,-1534911,-1548536,-1562678,-1578047,-1594613,-1611910,-1629439,-1646611,-1663073,-1678666,-1693563,-1708262,-1723028,-1737634,-1751658,-1765306,-1779213,-1793889,-1809884,-1827344,-1845455,-1863670,-1882028,-1899450,-1914858,-1928373,-1940584,-1951751,-1961984,-1971776,-1981241,-1990350,-1999289,-2008186,-2016752,-2024434,-2030833,-2035950,-2040023,-2043264,-2045904,-2048282,-2050925,-2054360,-2059012,-2065164,-2073060,-2082501,-2093184,-2104281,-2114822,-2124373,-2133051,-2140795,-2147433,-2153195,-2158478,-2163684,-2169127,-2175034,-2181118,-2186712,-2191510,-2195415,-2198313,-2200016,-2200514,-2200244,-2199847,-2199980,-2201049,-2202945,-2205718,-2209589,-2214513,-2220144,-2226102,-2231994,-2237600,-2242707,-2247090,-2250863,-2254449,-2258446,-2263324,-2269161,-2275708,-2282651,-2289737,-2296786,-2303689,-2310334,-2316231,-2320915,-2324409,-2327320,-2330230,-2333675,-2338110,-2344299,-2352520,-2362197,-2372836,-2384184,-2395500,-2405876,-2415278,-2423412,-2430516,-2436987,-2443355,-2449818,-2456759,-2464434,-2472913,-2482047,-2491562,-2501005,-2510346,-2519298,-2527539,-2535123,-2542166,-2549051,-2556227,-2564040,-2572809,-2583152,-2595498,-2609395,-2624159,-2639192,-2653820,-2667452,-2679827,-2691148,-2701926,-2712747,-2723940,-2735818,-2748573,-2762040,-2775897,-2789768,-2803442,-2816504,-2828379,-2839063,-2849344,-2859410,-2869094,-2878808,-2889545,-2901814,-2915763,-2931737,-2950128,-2970438,-2991424,-3011869,-3031008,-3048513,-3064352,-3079075,-3093375,-3107558,-3121745,-3136049,-3150651,-3165442,-3180158,-3194715,-3209255,-3223826,-3238091,-3251537,-3264103,-3276332,-3289028,-3302586,-3317110,-3332779,-3349981,-3368929,-3389513,-3411156,-3432754,-3453002,-3471139,-3486987,-3501063,-3513720,-3526349,-3539741,-3553633,-3568085,-3583341,-3599069,-3614882,-3630452,-3645392,-3659331,-3672266,-3684782,-3697110,-3709261,-3721356,-3733688,-3746635,-3760526,-3775579,-3791856,-3809245,-3827309,-3845230,-3862081,-3877094,-3890204,-3902627,-3915162,-3927845,-3940414,-3952916,-3965552,-3978395,-3991105,-4003559,-4015452,-4026276,-4035943,-4044645,-4052860,-4060901,-4069114,-4077697,5912870,5902172,5889769,5875626,5860105,5844012,5828125,5812907,5798617,5785429,5773215,5761543,5749699,5737475,5724695,5711209,5697567,5684668,5672697,5661419,5650627,5640405,5630993,5622419,5614418,5606631,5598631,5589947,5580073,5568651,5555732,5541653,5527051,5512522,5498429,5484826,5471745,5459446,5447960,5435937,5422677,5408500,5393362,5377080,5360066,5343131,5326921,5311759,5298087,5286116,5275587,5265956,5256755,5247500,5237110,5225879,5213772,5200339,5185467,5169482,5153180,5137416,5122716,5109041,5096041,5083261,5070335,5057033,5043156,5028556,5013007,4996534,4979573,4963032,4947696,4933856,4921266,4909463,4898022,4886556,4874708,4862123,4848520,4833661,4817301,4799319,4779924,4759804,4740063,4721618,4704673,4689169,4674894,4661438,4648081,4634094,4619046,4602907,4586584,4570066,4554108,4538225,4522503,4507147,4492388,4478215,4463824,4449004,4434025,4419156,4403486,4386415,4367497,4346678,4324603,4302410,4281416,4262527,4245929,4231072,4217125,4203417,4189608,4175633,4161022,4145286,4129079,4113578,4099261,4085809,4073016,4060952,4049790,4039510,4029745,4019656,4008833,3997503,3985592,3972736,3958522,3942866,3926191,3909355,3893035,3878201,3865612,3854748,3844204,3832832,3820302,3806952,3793285,3779718,3766645,3754421,3743358,3733736,3725740,3719401,3714442,3710316,3706488,3702618,3698404,3693443,3687466,3680490,3672792,3664765,3656600,3648436,3641054,3635268,3631150,3627530,3623159,3617928,3612575,3606437,3600806,3594934,3589409,3584611,3580865,3578304,3576751,3575835,3575158,3574419,3573264,3571230,3567869,3563211,3557588,3551531,3545436,3539479,3533778,3528638,3524326,3520837,3517886,3515064,3511861,3507643,3502071,3495379,3488275,3481471,3475473,3470347,3466534,3464135,3462846,3462032,3461123,3459956,3458412,3456137,3452684,3447814,3441689,3434837,3427970,3421738,3416499,3412360,3409349,3407274,3405598,3403313,3399690,3394794,3389473,3384078,3378885,3374382,3370780,3367954,3365876,3364539,3363668,3362869,3361777,3360135,3357657,3353744,3348027,3340458,3331602,3322205,3312710,3303590,3295504,3288923,3283085,3277257,3271040,3263645,3254456,3243728,3232477,3221440,3210952,3201209,3192726,3185865,3179997,3174258,3168891,3163614,3157786,3151424,3144783,3137455,3128664,3118333,3107007,3095504,3084258,3073740,3064493,3056765,3049465,3041761,3033278,3023560,3012229,2999390,2985625,2971551,2957981,2945572,2934176,2923305,2913094,2903928,2895702,2887807,2879431,2870067,2859478,2847545,2834231,2819656,2804276,2788867,2774290,2761117,2749536,2739043,2728681,2717577,2705449,2692227,2677965,2663062,2648277,2634265,2621414,2609871,2599742,2591116,2583891,2577602,2571404,2564673,2557180,2548737,2539020,2527716,2514638,2500217,2484947,2469676,2455447,2442547,2430485,2418627,2406561,2393863,2380171,2365760,2351289,2337078,2323663,2311662,2301318,2292598,2285375,2279355,2274067,2268987,2263668,2258015,2252227,2245981,2237943,2228019,2216604,2204642,2193134,2182255,2172296,2163567,2155887,2148521,2140625,2131892,2122697,2113821,2105860,2099087,2093509,2088836,2085066,2082727,2081717,2081216,2080672,2079871,2078593,2076487,2073091,2068072,2061319,2053085,2043829,2034065,2024220,2014617,2005461,1996623,1987427,1977012,1964940,1950867,1934781,1917713,1901087,1885625,1871450,1858764,1847935,1839125,1831568,1824043,1816296,1808596,1800448,1791513,1781744,1771140,1759780,1748040,1736417,1725405,1715335,1706284,1698074,1690314,1682440,1673843,1663986,1652685,1640308,1627692,1615703,1604833,1595109,1586322,1578280,1570889,1563956,1557062,1549713,1541528,1532374,1522350,1511593,1500196,1488203,1475800,1463366,1451471,1440613,1431021,1422310,1413639,1404133,1393296,1381528,1368692,1354711,1340564,1327191,1315123,1304823,1296116,1288622,1281825,1275299,1268718,1261843,1254456,1246509,1237548,1227080,1214982,1201798,1188466,1175975,1164724,1154507,1144713,1135002,1125019,1113888,1100817,1086407,1071346,1056070,1041382,1028093,1016349,1006109,997317,989753,982562,975722,969475,962901,955204,946546,936912,926359,915240,904201,894016,885264,878023,871897,866223,860355,853782,846104,837157,827070,816459,806148,796771,788691,782085,776941,773006,769875,767058,764022,760402,756046,750988,745017,737827,729428,720568,712322,705409,700080,696168,693257,690840,688455,685611,682011,677664,673288,669964,668547,669167,671492,675236,680259,686349,693049,699763,706088,711834,716753,720543,722792,723520,723051,721855,720301,718824,717831,717546,717742,717706,716639,713970,709669,704287,698850,694429,691665,690588,690789,691731,693052,694628,696390,698146,699466,699913,699358,697863,695566,692576,689205,686168,684126,683297,683191,683081,681978,679300,674937,669312,663020,657159,651847,647566,645122,644178,644532,645338,646682,648224,649954,651134,651312,650228,647958,644762,640951,636933,633146,629980,627668,626098,625016,623766,621555,617674,611559,603190,593426,583600,575028,568511,564140,561448,559848,558968,558517,557935,556532,553716,549255,543372,535679,527036,518182,509022,500088,491677,484052,477234,470715,463656,455184,444652,431990,417845,403433,389715,377505,367235,358192,351274,345610,340615,335970,331346,326153,319718,311680,302024,290847,278536,265695,253022,241131,230357,220742,211968,203411,194750,184566,171656,157806,145330,133883,122359,111812,102381,94806,87986,81010,74356,67275,59405,50855,41412,30714,18603,5217,-8864,-22624,-35598,-47767,-58503,-68220,-78094,-88373,-99384,-111399,-124388,-137713,-150313,-161288,-170177,-177084,-182492,-186977,-191004,-194886,-198946,-203435,-208670,-214880,-222204,-230574,-239800,-249804,-260122,-269278,-276455,-282032,-286742,-291360,-296568,-302917,-310782,-320194,-330747,-341613,-351992,-361567,-370275,-377567,-382807,-387056,-390993,-394449,-397692,-401286,-405609,-410879,-417215,-424573,-432771,-441508,-450429,-459122,-467265,-474813,-482066,-489735,-498791,-509751,-522483,-536413,-550749,-564738,-577767,-589078,-598226,-605577,-611594,-616696,-621551,-626908,-633269,-640860,-649760,-659810,-670682,-682150,-694036,-706126,-718099,-729422,-739772,-749338,-758922,-769417,-781301,-794688,-809435,-824890,-840040,-853827,-865511,-874877,-882148,-887869,-892713,-897262,-901995,-907228,-913362,-920666,-929094,-938357,-948155,-958424,-969095,-979573,-989084,-997367,-1004885,-1012590,-1021315,-1031587,-1043579,-1057263,-1072999,-1089867,-1106247,-1121142,-1133806,-1144420,-1153212,-1160880,-1168115,-1175449,-1183266,-1191889,-1201640,-1212701,-1224859,-1237606,-1250435,-1263186,-1275714,-1287452,-1297777,-1306531,-1314237,-1321870,-1330339,-1340377,-1352352,-1366135,-1380796,-1395068,-1407995,-1419058,-1427918,-1434776,-1440252,-1445106,-1450050,-1455586,-1461808,-1468631,-1476419,-1485692,-1496085,-1506582,-1516257,-1525120,-1533370,-1540754,-1547121,-1552781,-1558261,-1564224,-1571216,-1579638,-1589842,-1601837,-1614780,-1627213,-1637771,-1645883,-1651751,-1655888,-1658831,-1661112,-1663252,-1665741,-1668974,-1673073,-1677795,-1682963,-1688619,-1694657,-1700624,-1705854,-1709760,-1712269,-1713843,-1715013,-1716390,-1718143,-1721229,-1725895,-1732262,-1738840,-1745050,-1750172,-1753416,-1754594,-1754225,-1752631,-1750068,-1747455,-1745715,-1744786,-1743728,-1743694,-1744124,-1745159,-1745569,-1745244,-1745248,-1744519,-1741965,-1738164,-1733123,-1727637,-1722934,-1720058,-1719132,-1719458,-1720233,-1720738,-1720228,-1717985,-1713531,-1706819,-1698277,-1688708,-1679096,-1670314,-1662854,-1656715,-1651415,-1646504,-1642163,-1638707,-1635440,-1631910,-1628151,-1623822,-1618536,-1612514,-1606593,-1601697,-1598586,-1597645,-1598818,-1601501,-1604594,-1606829,-1607185,-1605164,-1600866,-1594810,-1587710,-1580343,-1573413,-1567564,-1562792,-1558654,-1555065,-1552172,-1549994,-1548268,-1546758,-1545247,-1543445,-1540844,-1537226,-1533131,-1529726,-1528045,-1528645,-1531557,-1536391,-1542298,-1548107,-1552660,-1555157,-1555383,-1553674,-1550681,-1547030,-1543144,-1539304,-1536007,-1533787,-1532925,-1532993,-1533255,-1533274,-1532820,-1531575,-1529184,-1525531,-1520989,-1516227,-1512054,-1509411,-1509325,-1512240,-1517724,-1524769,-1531921,-1537370,-1539829,-1539483,-1536974,-1532899,-1528264,-1523852,-1519840,-1516561,-1514493,-1513846,-1514556,-1516428,-1519183,-1522475,-1525887,-1528982,-1531413,-1533067,-1534085,-1534849,-1536023,-1538338,-1542590,-1549241,-1558036,-1567859,-1577109,-1584486,-1589321,-1591586,-1591888,-1591759,-1591725,-1591943,-1592823,-1594645,-1597788,-1602509,-1608696,-1615693,-1622663,-1629016,-1634471,-1638808,-1641837,-1643541,-1644296,-1644925,-1646498,-1649968,-1655708,-1663413,-1672252,-1681153,-1689024,-1694695,-1697819,-1699166,-1699910,-1700316,-1700123,-1700632,-1701974,-1703969,-1706741,-1710254,-1714356,-1718692,-1722580,-1725328,-1726447,-1726038,-1724615,-1722755,-1720987,-1719881,-1720160,-1722465,-1727072,-1733478,-1740624,-1747481,-1753276,-1757573,-1760295,-1761670,-1762171,-1762420,-1763095,-1764758,-1767666,-1771665,-1776348,-1781202,-1785835,-1789956,-1793163,-1795048,-1795310,-1793882,-1791259,-1788580,-1787408,-1788886,-1793218,-1799757,-1808003,-1817503,-1827667,-1837291,-1845267,-1852055,-1857878,-1861984,-1864848,-1867838,-1871793,-1876967,-1883275,-1890533,-1898096,-1905231,-1911444,-1916770,-1921321,-1925002,-1927514,-1928816,-1929372,-1930187,-1932669,-1937880,-1945827,-1955451,-1965430,-1974194,-1981346,-1986342,-1989405,-1990821,-1991085,-1991190,-1992302,-1995265,-1999994,-2005875,-2012507,-2019781,-2027479,-2035241,-2042684,-2049609,-2055959,-2061684,-2066780,-2071599,-2076905,-2083661,-2092521,-2103761,-2117225,-2132382,-2147661,-2161395,-2172553,-2181113,-2187640,-2192698,-2196620,-2199715,-2202511,-2205622,-2209435,-2214075,-2219358,-2224951,-2230507,-2235718,-2240364,-2244234,-2247212,-2249503,-2251540,-2254082,-2258052,-2264348,-2273495,-2285571,-2300132,-2316156,-2332048,-2346225,-2357614,-2365934,-2371817,-2375852,-2378512,-2380330,-2382458,-2385795,-2390243,-2395123,-2399970,-2404671,-2409529,-2414597,-2417085,-2417971,-2419297,-2420446,-2421291,-2422378,-2424644,-2429212,-2436591,-2446119,-2456764,-2467818,-2478213,-2486853,-2493090,-2497138,-2499699,-2501571,-2503300,-2505198,-2507538,-2510653,-2514874,-2520184,-2526075,-2531655,-2536296,-2539657,-2541581,-2541826,-2540534,-2538590,-2536816,-2535610,-2535538,-2537227,-2540983,-2546473,-2552647,-2558046,-2561382,-2562120,-2560446,-2556869,-2551953,-2546244,-2540138,-2533844,-2527543,-2521449,-2515899,-2511312,-2507464,-2503289,-2497800,-2490414,-2481101,-2470288,-2458662,-2446993,-2436000,-2426398,-2418807,-2413524,-2410273,-2408131,-2405663,-2401466,-2394911,-2385994,-2375031,-2362357,-2349033,-2336085,-2323967,-2312742,-2302215,-2292115,-2282120,-2271893,-2261183,-2249796,-2237679,-2224800,-2211141,-2196826,-2182343,-2168641,-2156696,-2147099,-2139843,-2134321,-2129547,-2124430,-2118274,-2110766,-2101870,-2091794,-2080989,-2070341,-2060611,-2052219,-2045080,-2039083,-2034253,-2030482,-2027171,-2023380,-2018407,-2012015,-2004261,-1995064,-1984350,-1972989,-1962150,-1951951,-1943024,-1936831,-1933592,-1932292,-1931628,-1930327,-1927067,-1920949,-1912122,-1901258,-1889186,-1876667,-1864510,-1853521,-1844273,-1836679,-1830232,-1824292,-1818733,-1813279,-1807009,-1799624,-1791681,-1783514,-1775211,-1767416,-1761133,-1757079,-1755478,-1756482,-1759738,-1764175,-1768199,-1770466,-1770351,-1768145,-1764496,-1760104,-1755348,-1750337,-1745294,-1740706,-1737046,-1734391,-1732495,-1731015,-1729596,-1727832,-1725093,-1720910,-1715461,-1709397,-1703544,-1698330,-1694333,-1692936,-1694808,-1699495,-1706425,-1714673,-1722360,-1727665,-1730248,-1731059,-1731127,-1731254,-1731879,-1733155,-1735075,-1737662,-1740845,-1744338,-1747765,-1750777,-1753167,-1754759,-1755407,-1754828,-1752980,-1750179,-1747290,-1745568,-1746111,-1749374,-1755090,-1762720,-1771399,-1779854,-1786566,-1790451,-1791283,-1789804,-1787170,-1784448,-1782360,-1781441,-1782088,-1783997,-1786575,-1789061,-1791048,-1792349,-1792824,-1792216,-1790352,-1787286,-1783130,-1779238,-1776340,-1775405,-1776667,-1779862,-1784687,-1790814,-1797284,-1802415,-1804414,-1803445,-1801027,-1796986,-1792174,-1787777,-1784674,-1783130,-1782998,-1784020,-1785604,-1786426,-1786347,-1785415,-1782400,-1777868,-1772460,-1766460,-1759878,-1753654,-1748321,-1744775,-1743395,-1743848,-1745868,-1748551,-1750697,-1751184,-1749062,-1744818,-1739706,-1734346,-1729210,-1724656,-1720832,-1717953,-1715872,-1714169,-1712451,-1710498,-1707991,-1704630,-1699921,-1693853,-1687014,-1679942,-1673581,-1669134,-1666909,-1667181,-1670245,-1675592,-1682057,-1688224,-1692859,-1695087,-1695690,-1695155,-1693460,-1692494,-1692754,-1694207,-1697551,-1701999,-1706778,-1711796,-1716446,-1719447,-1720183,-1719244,-1715958,-1710571,-1704559,-1698329,-1693250,-1690478,-1690439,-1693121,-1697945,-1704041,-1710458,-1715845,-1718959,-1719603,-1718389,-1716016,-1713123,-1710924,-1710009,-1710606,-1712862,-1716062,-1719537,-1722389,-1723975,-1724127,-1722908,-1720256,-1716874,-1713378,-1709782,-1706746,-1705216,-1705912,-1709208,-1714991,-1722501,-1730419,-1737240,-1742183,-1744519,-1745407,-1744986,-1744406,-1744631,-1746060,-1748877,-1752860,-1757765,-1763086,-1768214,-1772651,-1776127,-1778562,-1779960,-1780572,-1780146,-1778954,-1778464,-1779110,-1781256,-1785420,-1791732,-1799836,-1809356,-1818999,-1826840,-1831791,-1833723,-1833027,-1830908,-1828101,-1825261,-1823901,-1824007,-1825646,-1828068,-1830554,-1832543,-1833828,-1834108,-1833085,-1830978,-1828018,-1824886,-1822341,-1820462,-1819752,-1821323,-1825053,-1830454,-1837173,-1844309,-1850336,-1854200,-1855514,-1854126,-1850476,-1845987,-1841908,-1838810,-1837133,-1836772,-1837151,-1837527,-1836725,-1834546,-1831165,-1825950,-1819176,-1811051,-1802184,-1792919,-1783694,-1775844,-1769507,-1765138,-1762898,-1762412,-1762658,-1762143,-1759578,-1754509,-1746589,-1736007,-1723822,-1711403,-1699918,-1689938,-1681553,-1674274,-1667354,-1660075,-1651774,-1641994,-1630739,-1618281,-1604690,-1590385,-1575896,-1562012,-1549573,-1539000,-1530471,-1524163,-1520002,-1517411,-1515149,-1511969,-1507139,-1500588,-1492656,-1483927,-1475181,-1467313,-1460771,-1455390,-1450840,-1447083,-1443588,-1439161,-1433397,-1426449,-1418309,-1408799,-1398620,-1388132,-1377700,-1367631,-1358403,-1350783,-1345121,-1341287,-1338425,-1335380,-1331398,-1325765,-1317653,-1307259,-1295561,-1283706,-1272723,-1263324,-1255690,-1249614,-1244789,-1240309,-1235138,-1228787,-1221198,-1212627,-1203249,-1193152,-1182695,-1172365,-1162805,-1154672,-1148896,-1145667,-1144328,-1144430,-1144996,-1145211,-1143486,-1139080,-1132502,-1124218,-1115561,-1107893,-1102118,-1097975,-1095283,-1093888,-1093014,-1092121,-1090747,-1088718,-1085208,-1080068,-1073984,-1067050,-1059719,-1052637,-1046525,-1042205,-1040407,-1041470,-1045055,-1050245,-1055583,-1059323,-1060565,-1059487,-1056952,-1053787,-1050598,-1048187,-1047205,-1047904,-1050118,-1053340,-1056772,-1059731,-1061629,-1062043,-1059773,-1055442,-1050713,-1045758,-1041190,-1037748,-1036092,-1036889,-1040655,-1047162,-1055344,-1063594,-1070302,-1074347,-1075215,-1073828,-1071790,-1069878,-1069071,-1070006,-1072694,-1076332,-1079871,-1082655,-1084622,-1085420,-1084600,-1081937,-1077761,-1072749,-1067440,-1062251,-1057283,-1053799,-1052711,-1054076,-1057407,-1062295,-1068185,-1073656,-1077703,-1079125,-1077792,-1075132,-1072690,-1071321,-1071586,-1073943,-1077685,-1082059,-1086131,-1089501,-1092000,-1093115,-1092658,-1090658,-1087476,-1083816,-1079935,-1076084,-1073307,-1072613,-1074134,-1077615,-1082872,-1089198,-1095617,-1100995,-1104294,-1105073,-1103808,-1101259,-1099060,-1098521,-1100113,-1103513,-1107928,-1112319,-1115940,-1118477,-1119359,-1118463,-1115942,-1111728,-1106106,-1099935,-1093731,-1088143,-1084331,-1082893,-1083574,-1085297,-1087616,-1090219,-1092136,-1092537,-1091351,-1088260,-1083629,-1078401,-1073883,-1071441,-1071182,-1072325,-1074224,-1076025,-1076739,-1075794,-1072911,-1067966,-1061135,-1052855,-1044205,-1036358,-1029889,-1025126,-1022588,-1022607,-1024919,-1028423,-1032020,-1035137,-1036950,-1036881,-1034784,-1031068,-1026793,-1023211,-1021369,-1021761,-1024315,-1028301,-1032554,-1035814,-1037355,-1036800,-1033971,-1029222,-1023252,-1016765,-1010214,-1003996,-998785,-995402,-994318,-995463,-998254,-1001934,-1005440,-1007593,-1007694,-1005623,-1001860,-997460,-993594,-990952,-989839,-990485,-992395,-995121,-998212,-1000635,-1001281,-999706,-996043,-990850,-985045,-979388,-974558,-970164,-966030,-964409,-965581,-969131,-974276,-979965,-985094,-988401,-989022,-986934,-983255,-978951,-975804,-973900,-972121,-972074,-973270,-974883,-976226,-975847,-974023,-971931,-969144,-964993,-960302,-955716,-951911,-949241,-948159,-949881,-954306,-960633,-967649,-974099,-979015,-981799,-982314,-981086,-979196,-977899,-977637,-978311,-979894,-982327,-984800,-986404,-986373,-983732,-977955,-969557,-959150,-947720,-936351,-925606,-916451,-908397,-901592,-896875,-893507,-890878,-888458,-884990,-879341,-870906,-859879,-847385,-835084,-824690,-816427,-809309,-803195,-797551,-791013,-783043,-773619,-762391,-748965,-733793,-717947,-702045,-686678,-672683,-660455,-650013,-641610,-635430,-630552,-625547,-620609,-614087,-604085,-591521,-577854,-564442,-552629,-543088,-535323,-528826,-523054,-516628,-508868,-499632,-489015,-476115,-461634,-447322,-432746,-418119,-404227,-391933,-381778,-373774,-367581,-362636,-358134,-353263,-347268,-339408,-329687,-318907,-308176,-298732,-291442,-286417,-282827,-279483,-275740,-270680,-263308,-253476,-241394,-227755,-213685,-199794,-186340,-173800,-162763,-154056,-147410,-142138,-138184,-135885,-134327,-132321,-128989,-123719,-117027,-110105,-103848,-99522,-97938,-99473,-102963,-106474,-108862,-109810,-108687,-105332,-100150,-93265,-84802,-75644,-67135,-59928,-54487,-51195,-49910,-50055,-51191,-52929,-53993,-53333,-50003,-45789,-41088,-36291,-32454,-30859,-31898,-35353,-40573,-46579,-51888,-55034,-55763,-54440,-51858,-49033,-46818,-45721,-46016,-47862,-51477,-57141,-64912,-74290,-84019,-92552,-98850,-102641,-103672,-102993,-101990,-101864,-104323,-109960,-118312,-128366,-138232,-146971,-154390,-159681,-162396,-162474,-160721,-158089,-155390,-153565,-153247,-154855,-158513,-164084,-171161,-178983,-186610,-192899,-196873,-198207,-197331,-195182,-193049,-192183,-193183,-196188,-200282,-204411,-208038,-210244,-210542,-208721,-204924,-199601,-193329,-186891,-181068,-176316,-172943,-170979,-170512,-171579,-173822,-176727,-179522,-181223,-181128,-179066,-175776,-172973,-172338,-174543,-179078,-184525,-190020,-195134,-198475,-199319,-198120,-194966,-190229,-184769,-179339,-174629,-171323,-169604,-169497,-170444,-171983,-173875,-175767,-177203,-177548,-176052,-172655,-167782,-162345,-156846,-152875,-152158,-153738,-156563,-159088,-160008,-159127,-156504,-152254,-146165,-138706,-131037,-124243,-118846,-115012,-112776,-111991,-112620,-114750,-118054,-121489,-123922,-124631,-123523,-120680,-116897,-113975,-113473,-116101,-121708,-129266,-137318,-144946,-151458,-155490,-156331,-155037,-152954,-150624,-148245,-146819,-146823,-149129,-153659,-160051,-167760,-176027,-184047,-190910,-196023,-199116,-200604,-200712,-200376,-201299,-204875,-211416,-220007,-229616,-238876,-246908,-252241,-254315,-253926,-251809,-248761,-245819,-243867,-243447,-244585,-247405,-252154,-258359,-265377,-272490,-279197,-284814,-288476,-290184,-290346,-289857,-290056,-292618,-298215,-306441,-316096,-325371,-333578,-339749,-342997,-343744,-342760,-340746,-338446,-336272,-335007,-335561,-338124,-342084,-347850,-354724,-361704,-368208,-373656,-377721,-379959,-381001,-381955,-383861,-388214,-395385,-405378,-417757,-430984,-442928,-452544,-459063,-462641,-463853,-462514,-459896,-456668,-453568,-451088,-449627,-450081,-452249,-455065,-457887,-460547,-462257,-462142,-459633,-454993,-449675,-444769,-441244,-439844,-440725,-443300,-446157,-448327,-448926,-447062,-442808,-436680,-429057,-420518,-411848,-403854,-396589,-390256,-384982,-380713,-377554,-375206,-373143,-370420,-366739,-361336,-353981,-344896,-335318,-326419,-319144,-314343,-311542,-309623,-306936,-302988,-297092,-288524,-277983,-265972,-253009,-240270,-228538,-218364,-210160,-204242,-200295,-197499,-195468,-193720,-191211,-187234,-181468,-174005,-165264,-156145,-148009,-141968,-138930,-138656,-140118,-141542,-141484,-139140,-134271,-127031,-117351,-106076,-94177,-82485,-71781,-62732,-55690,-50148,-45717,-41923,-38044,-33527,-27933,-20899,-12425,-2644,7542,17213,24765,28590,28596,25855,22047,19255,18953,21594,27036,34693,43809,53793,63492,72245,79652,85199,88938,91238,92593,93601,95049,97240,100660,105661,112184,119856,127431,133969,138149,138975,135997,130375,123503,117122,113503,113093,115775,120742,127240,133996,139877,144054,146356,146710,145299,142940,139979,136690,134187,133241,133850,136196,139436,142475,144590,144889,142581,137506,130086,121805,114735,110296,108288,109909,113342,117789,122712,127260,130385,131375,130292,127909,124412,119535,114045,108944,105445,103854,104172,105996,108565,111168,113046,113015,111044,107595,103424,99187,95577,94031,94752,98338,103599,110065,115719,120098,123212,124645,124535,122758,119773,116481,113851,112396,112226,113677,116597,120425,124339,126576,126038,122851,117121,109464,101277,93539,87321,83399,81989,82629,84167,86182,88430,89829,89356,87572,84757,81157,77008,72587,68909,66966,67475,70360,74355,78271,81417,82712,81341,77530,72002,65513,59931,56646,55761,56875,59347,62476,65434,67558,68335,67647,65455,60957,55078,48845,42832,37331,33437,31545,31605,33169,34835,35938,35361,31659,24222,13969,2711,-8137,-17285,-24041,-27677,-28493,-27394,-25009,-22114,-19402,-17547,-16871,-18110,-20941,-24598,-28207,-31280,-33416,-34709,-34856,-33053,-29650,-26367,-25078,-26821,-32109,-41262,-53380,-66209,-77498,-85733,-90574,-92348,-91921,-91031,-90764,-91683,-94079,-97646,-102529,-108928,-116470,-124535,-131889,-137765,-141822,-144031,-144278,-142802,-140105,-137050,-135383,-136728,-141568,-149198,-158648,-167891,-174821,-178513,-179880,-178668,-175376,-172200,-169186,-166919,-166288,-167689,-170775,-175024,-180668,-185058,-189052,-191781,-192454,-190870,-187657,-183821,-180341,-178029,-177874,-180579,-186491,-194610,-203513,-210976,-215271,-216091,-213867,-209932,-205749,-202186,-199961,-199247,-199709,-201155,-203244,-205901,-209125,-211852,-213394,-213148,-210862,-206853,-202039,-197433,-194182,-193275,-194796,-198640,-204347,-210401,-215550,-218823,-219302,-216328,-210402,-203105,-195594,-188461,-182381,-177505,-173483,-169626,-165938,-161539,-155921,-149779,-140567,-129113,-116505,-103126,-89513,-76735,-66049,-58127,-52874,-49609,-47153,-44074,-38615,-30221,-18912,-4934,11071,27521,43158,57452,70037,80831,90281,98811,106377,113236,120611,128989,138727,149814,162115,174865,186901,197069,204461,208869,210987,211888,213034,216127,221988,230289,240625,252828,265983,279117,291609,302719,312238,320407,327414,333818,340489,348276,357574,368182,380187,393478,407238,420374,431576,439888,444571,446020,445431,444697,445989,449965,456601,465867,476850,488454,499923,510170,518497,524730,529405,533112,536078,538454,540905,544533,549795,556495,564387,572943,581176,588092,592782,594069,591659,586181,579192,572990,569088,567834,569452,573175,577918,582640,586637,589186,590576,590883,590287,589716,588781,587757,587352,587608,589006,591917,595928,599875,603370,605377,604351,599234,590225,578731,566787,556784,550219,547513,548181,550820,553748,556373,558169,558411,556907,553438,548697,543677,539337,536207,535106,535913,538071,541753,546158,550310,553117,553478,550691,545612,538315,530007,522238,516504,513711,513720,516132,519418,522396,523773,523072,520550,516273,511134,505678,500537,496712,494657,494296,495625,498472,502138,506101,509416,511470,511463,508705,503526,496914,489984,484309,480775,479918,481268,484038,486926,488531,487959,485148,480670,475094,468958,463265,458528,455006,453125,452920,454520,457159,460256,463221,464717,463402,459225,452676,444495,436306,429511,425459,424751,426685,430493,435456,440109,443820,445772,446077,445088,443556,442056,441204,441669,443887,448350,454814,462143,469473,475603,479445,480782,479111,474599,468524,462405,457248,454436,454707,457598,461948,466416,469932,471954,472209,470706,467487,463143,459196,456163,454443,454607,456342,459125,463145,467799,471800,474161,474081,471096,464841,456491,447529,439219,433464,431191,431635,433827,436977,440434,442633,443209,441921,438780,434146,428855,423757,419727,417016,415535,415528,416603,418560,420942,422469,422111,419380,413737,405151,394413,383609,374941,369317,367119,367939,370448,372828,373648,372529,369578,364610,358458,351952,345568,339930,335673,333342,332913,334457,337248,340128,342701,344206,343595,340518,334709,326255,316430,307293,300424,296527,295953,297755,300650,303058,303890,303144,300589,297043,293195,289841,287399,285547,284913,285729,288001,291549,295788,299939,303416,305626,306132,304189,299774,293102,285589,279053,274779,274448,277227,281256,285070,288129,289921,290266,289611,288460,287438,286828,287050,289106,293605,300358,308604,317785,327324,336031,342998,347940,350650,351231,350401,349179,348913,351524,358309,368179,379660,391851,403668,413854,422187,428717,434235,438862,443592,449311,456628,466102,477786,490784,504334,517919,530803,542033,550441,555396,557868,558904,559596,560917,563697,568361,575139,583746,592753,600546,606568,610672,613030,614255,614726,615429,617487,621491,627846,636806,647959,660502,673740,686597,698264,707694,714433,718343,720043,720690,721574,723897,728616,736133,745609,756406,767694,777787,786262,793335,798892,803242,806914,810566,814925,820466,827590,836324,846346,856748,866745,875760,882826,887065,888232,886508,883071,879453,877056,876583,878620,883186,889293,895603,900845,904197,905323,904411,901830,899007,897123,896712,897865,900199,904226,909921,916715,924092,930425,934700,936620,935841,932489,927497,922102,917596,915476,916356,920248,926440,933544,940059,944850,947470,947655,945933,943069,939886,936914,934934,933993,933822,935035,937690,941098,943772,944757,943323,938742,931284,921959,911241,900458,891617,885363,882167,881372,881949,882007,880069,876273,871120,864380,856632,849392,843286,839031,836568,835666,836284,838087,840303,842595,843128,841725,837678,830476,820910,809735,798419,788026,780189,775342,773736,774530,776012,776193,773954,769882,764886,759929,755660,751882,749163,748570,749494,752215,756890,762437,768078,772870,775798,776301,774020,769267,762682,755546,749295,744521,741645,740869,741827,743754,745122,744093,740508,735047,728595,722566,717719,714649,713712,714581,717242,721413,726961,733210,738846,742854,743723,741836,737307,730468,722468,714965,709164,705460,703822,704269,705811,706982,706818,704043,699148,692974,686030,679779,675140,672412,671668,673064,676462,681324,686773,692134,696746,699547,699246,695893,690069,683084,676308,670485,666063,663875,664518,667284,670483,672503,672285,669336,663877,656663,648617,641129,635045,630980,628870,627666,626937,626787,626714,625435,622172,616502,608427,598464,586971,575157,564756,556874,551987,549765,549084,548583,547156,543734,537629,529200,519540,509765,500221,492010,485886,481656,479226,478188,477627,477158,475928,473072,468578,461734,452205,440898,428476,415955,405418,397756,392918,390254,388547,386657,383302,378071,370952,362411,352741,343381,335426,329256,325068,322326,320840,320860,321478,321945,321978,320825,317175,310131,301446,291572,281235,271467,263816,259189,256945,256032,255028,252148,246334,237752,227625,217363,207609,198461,190793,185009,180847,178400,177696,177755,177986,177335,174993,170632,164490,156603,147513,137893,129053,122295,118816,118117,119519,121361,122973,123275,122265,119962,116715,113647,111512,111155,112706,116123,121187,127145,133478,139614,144916,148279,148872,146670,142170,136101,129274,122341,116559,113284,112853,114392,116833,118348,117940,115361,110654,104704,98935,94448,92114,91874,93627,97405,102709,109028,115864,121956,126765,129423,129378,127081,122951,117718,112588,108379,106095,105935,107837,111357,115110,117152,116186,111571,103850,94504,85463,78060,72302,68712,67351,67540,68540,70141,70770,70542,68822,65032,58921,50872,41733,32723,24534,17596,12631,10332,9830,9361,7106,2560,-4648,-14496,-26136,-38341,-50347,-61949,-71037,-78680,-84700,-89366,-94277,-99589,-105848,-113663,-123394,-135011,-148176,-162862,-178283,-193118,-206143,-216805,-224957,-230892,-236132,-242003,-249639,-259920,-272422,-286478,-301222,-315785,-329637,-342131,-352310,-360495,-366648,-371760,-377365,-383755,-391577,-401352,-413560,-427970,-444378,-461429,-477965,-493692,-507217,-517850,-525600,-532067,-538928,-546810,-556405,-567989,-581175,-595261,-609181,-621711,-632620,-642695,-652065,-660346,-668265,-676423,-685230,-695025,-705730,-718243,-732110,-748108,-765529,-783790,-801188,-816768,-829541,-840244,-849721,-858908,-869269,-881013,-894745,-910078,-926428,-942868,-958209,-971379,-981642,-988878,-994096,-998256,-1002337,-1006886,-1012380,-1019232,-1027762,-1038419,-1051071,-1065010,-1079481,-1093954,-1107750,-1120172,-1130730,-1139509,-1147376,-1155391,-1164787,-1176607,-1190670,-1205984,-1221239,-1235101,-1246861,-1256492,-1264052,-1269744,-1274106,-1277800,-1281444,-1285750,-1291395,-1298796,-1308145,-1319440,-1332262,-1345885,-1359353,-1371735,-1382301,-1390634,-1396913,-1401947,-1407126,-1413934,-1423465,-1435954,-1450680,-1466307,-1481342,-1494668,-1505702,-1514317,-1520805,-1525683,-1529598,-1533273,-1537478,-1542921,-1550140,-1559443,-1570833,-1583981,-1598238,-1612798,-1626759,-1639318,-1649998,-1658787,-1666223,-1673423,-1681786,-1692552,-1706393,-1723097,-1741629,-1760501,-1778262,-1793917,-1807101,-1817966,-1826962,-1834706,-1841940,-1849436,-1857908,-1867954,-1879954,-1893988,-1909817,-1926900,-1944427,-1961457,-1977133,-1990906,-2002684,-2012912,-2022534,-2032801,-2044949,-2059828,-2077595,-2097599,-2118594,-2139100,-2157851,-2174094,-2187691,-2198982,-2208618,-2217367,-2226007,-2235275,-2245809,-2258074,-2272464,-2288694,-2306359,-2324750,-2342932,-2359927,-2374968,-2387753,-2398583,-2408328,-2418181,-2429341,-2442683,-2458520,-2476514,-2495757,-2515006,-2533020,-2548871,-2562136,-2572914,-2581700,-2589207,-2596216,-2603467,-2611604,-2621111,-2632258,-2645068,-2659291,-2674392,-2689568,-2703857,-2716360,-2726528,-2734412,-2740729,-2746670,-2753506,-2762195,-2773100,-2785930,-2799876,-2813851,-2826759,-2837724,-2846246,-2852264,-2856117,-2858425,-2859949,-2861452,-2863608,-2866923,-2871705,-2878029,-2885724,-2894384,-2903375,-2911880,-2919029,-2924126,-2926952,-2927959,-2928233,-2929166,-2931970,-2937245,-2944814,-2953854,-2963221,-2971823,-2978864,-2983948,-2987087,-2988639,-2989216,-2989570,-2990460,-2992514,-2996114,-3001330,-3007929,-3015451,-3023316,-3030898,-3037530,-3042510,-3045196,-3045225,-3042770,-3038698,-3034439,-3031577,-3031289,-3033916,-3038863,-3044885,-3050569,-3054774,-3056862,-3056688,-3054456,-3050594,-3045691,-3040477,-3035708,-3031962,-3029500,-3028347,-3028405,-3029547,-3031574,-3033726,-3035259,-3034769,-3031515,-3025672,-3018495,-3010804,-3004240,-3000063,-2998621,-2999765,-3002096,-3004452,-3006270,-3004672,-3000197,-2993244,-2985168,-2976468,-2966988,-2958432,-2950217,-2943069,-2937714,-2934021,-2931649,-2930475,-2929430,-2927705,-2924983,-2920737,-2915089,-2908263,-2900888,-2894428,-2889847,-2888285,-2890163,-2894250,-2899413,-2903880,-2906848,-2907243,-2905338,-2901030,-2895172,-2888584,-2881851,-2875671,-2870922,-2867973,-2867053,-2867647,-2869170,-2871393,-2874138,-2875982,-2875798,-2873707,-2870075,-2865094,-2860630,-2857741,-2858046,-2861477,-2868186,-2876830,-2885931,-2894341,-2901028,-2905233,-2906548,-2905802,-2904503,-2903202,-2901859,-2900489,-2900591,-2902672,-2906390,-2911225,-2916042,-2920426,-2923688,-2925332,-2925305,-2923489,-2921148,-2919691,-2919773,-2921422,-2925084,-2931369,-2939262,-2948100,-2956029,-2961526,-2964387,-2964877,-2963776,-2961432,-2959111,-2957360,-2956885,-2957914,-2961013,-2965848,-2972078,-2979694,-2987694,-2995295,-3001847,-3006581,-3010065,-3011622,-3013346,-3015406,-3019016,-3024851,-3033374,-3044141,-3054935,-3064771,-3072497,-3077595,-3079799,-3079378,-3077601,-3075396,-3073347,-3072509,-3072577,-3074197,-3077773,-3082713,-3088901,-3095726,-3102679,-3108498,-3112847,-3114963,-3115577,-3115586,-3115743,-3116880,-3119780,-3125106,-3132786,-3141457,-3149566,-3155838,-3159323]),
sigma:Object.freeze([19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,19000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,4000,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2417,2422,2445,2512,2666,2968,3447,4008,4460,4715,4830,4874,4887,4894,4909,4948,5042,5246,5606,6090,6552,6860,7014,7079,7104,7114,7116,7112,7097,7053,6938,6643,5959,4715,3229,2099,1457,1140,995,933,908,899,897,899,904,917,947,1011,1123,1271,1410,1499,1543,1561,1568,1571,1564,1529,1456,1361,1276,1226,1209,1206,1204,1199,1187,1160,1112,1051,996,960,942,934,931,930,937,970,1042,1140,1235,1294,1311,1306,1288,1251,1195,1136,1091,1065,1055,1076,1198,1469,1872,2281,2544,2630,2641,2641,2641,2641,2641,2641,2640,2637,2630,2610,2559,2435,2182,1803,1425,1160,1012,942,913,901,896,895,894,894,894,894,894,894,894,894,895,896,897,899,904,915,929,943,964,1024,1148,1320,1487,1587,1593,1540,1465,1399,1367,1392,1469,1578,1681,1744,1756,1741,1716,1694,1680,1674,1671,1668,1664,1648,1581,1440,1256,1094,997,966,960,956,948,938,927,919,915,913,914,923,937,948,952,949,953,966,990,1021,1050,1069,1097,1172,1271,1326,1271,1174,1119,1107,1086,1097,1161,1272,1403,1495,1484,1381,1240,1113,1048,1073,1175,1322,1463,1557,1611,1667,1734,1792,1795,1671,1471,1302,1232,1265,1294,1292,1281,1269,1261,1256,1254,1250,1247,1249,1269,1312,1372,1429,1465,1472,1459,1426,1356,1249,1134,1047,996,973,964,968,984,1024,1100,1217,1348,1450,1506,1532,1547,1576,1631,1704,1770,1801,1768,1674,1549,1439,1375,1363,1380,1407,1432,1437,1391,1286,1151,1033,963,937,926,915,905,899,897,896,896,896,896,896,896,897,897,898,904,923,964,1046,1170,1311,1420,1481,1508,1511,1482,1418,1336,1265,1230,1248,1312,1403,1488,1530,1494,1385,1244,1122,1065,1108,1247,1448,1646,1772,1818,1834,1846,1862,1874,1871,1852,1804,1714,1595,1490,1426,1395,1385,1383,1383,1383,1383,1383,1382,1382,1151,1144,1126,1086,1014,918,831,773,743,730,724,722,722,721,721,721,721,721,723,734,764,832,962,1168,1406,1593,1696,1741,1768,1818,1914,2040,2155,2203,2115,1887,1591,1336,1186,1138,1132,1135,1141,1151,1162,1171,1176,1178,1178,1172,1161,1146,1132,1123,1118,1112,1097,1062,996,905,818,758,725,711,705,703,703,703,703,703,704,706,710,717,728,737,744,748,749,750,750,750,750,749,745,737,727,717,713,717,728,743,758,768,773,782,801,839,897,963,1016,1045,1058,1062,1054,1036,1012,991,977,967,955,940,927,925,953,1021,1117,1211,1271,1288,1282,1260,1211,1124,1014,917,854,822,808,811,852,945,1052,1102,1024,910,843,802,774,775,802,846,891,922,932,933,933,930,925,913,893,866,842,826,818,814,813,812,814,823,842,867,890,909,942,999,1073,1136,1148,1060,942,879,860,846,825,799,777,764,767,809,899,1020,1128,1173,1108,979,863,793,774,795,854,948,1051,1131,1182,1238,1305,1364,1370,1260,1089,954,896,890,873,824,750,675,632,645,721,841,966,1049,1084,1103,1123,1141,1145,1111,1032,930,842,796,806,861,940,1016,1061,1065,1044,1014,988,971,963,957,951,946,968,1090,1362,1768,2179,2417,2380,2150,1853,1601,1444,1354,1257,1139,1037,972,931,884,827,776,748,750,771,803,832,851,862,875,891,905,916,934,960,986,1020,1082,1124,1126,1114,1100,1089,1086,1085,1085,1085,1085,1084,1082,1078,1066,1039,985,908,830,774,743,729,723,721,720,719,719,719,719,719,720,720,722,726,736,758,799,858,919,962,985,995,998,1000,1000,998,988,959,908,840,778,738,717,711,713,720,738,776,844,936,1026,1086,1116,1129,1134,1135,1129,1116,1100,1086,1076,1069,1060,1051,1038,1030,1040,1079,1142,1208,1256,1273,1276,1277,1282,1293,1323,1403,1597,2017,2772,3802,3368,3716,3869,3930,3952,3961,3964,3962,3897,3561,2839,1978,1333,996,857,750,633,535,481,477,501,537,572,592,593,581,566,552,548,564,602,655,705,731,719,676,620,570,538,520,501,477,456,448,467,516,587,655,694,692,659,615,577,554,551,558,568,578,584,586,586,586,586,583,566,532,488,450,428,421,422,424,427,433,458,509,581,649,688,688,661,625,593,580,597,641,694,733,728,672,587,507,453,424,410,401,389,375,363,362,370,391,433,502,586,657,699,718,723,712,688,656,629,611,598,580,557,536,526,534,569,649,807,1070,1399,1674,1829,1896,1899,1794,1541,1184,862,656,554,526,536,551,562,581,608,638,659,667,654,621,579,541,517,500,479,453,430,416,411,410,410,410,410,411,414,419,423,426,427,423,417,412,408,407,409,417,437,476,536,606,661,692,710,733,772,820,860,857,761,624,525,477,448,434,423,409,397,393,412,456,517,575,611,625,629,634,638,633,602,552,508,485,489,495,493,489,486,479,466,462,469,481,491,495,496,496,496,496,496,496,495,495,494,491,486,479,473,469,466,465,465,465,465,465,465,465,465,469,486,522,572,619,648,656,653,643,624,593,561,535,520,514,511,509,507,501,490,474,457,445,438,435,440,469,531,616,696,742,744,719,685,654,633,613,585,551,522,506,502,504,507,508,505,492,491,515,551,581,590,588,598,655,732,745,689,601,517,464,445,441,438,435,432,433,443,467,497,518,522,514,501,490,484,484,490,498,506,511,512,511,507,501,491,481,473,468,466,465,465,465,465,465,465,466,469,475,486,503,522,537,544,549,551,545,530,507,486,472,477,496,519,532,535,537,540,549,566,590,612,548,594,637,659,649,612,564,523,500,499,510,524,535,540,545,575,636,708,774,836,827,806,811,824,828,824,816,809,798,770,724,678,644,621,600,584,573,562,554,551,559,577,598,623,666,716,772,833,852,788,728,683,639,600,562,528,515,518,528,554,605,681,758,805,791,731,650,581,540,528,527,528,529,534,553,592,645,695,716,683,603,511,440,405,403,414,421,423,428,452,503,581,664,717,716,670,596,520,464,434,427,434,444,450,450,450,453,457,462,472,483,492,501,516,556,641,775,928,1045,1059,908,733,615,536,501,497,514,534,554,570,591,622,655,679,693,705,720,734,740,730,702,667,635,610,578,530,478,439,417,412,419,434,455,473,488,503,518,527,532,536,534,514,482,459,464,495,542,589,621,638,652,668,681,671,612,543,508,502,499,492,499,522,555,591,603,593,574,554,541,538,543,549,555,557,548,525,489,453,427,413,410,414,421,437,466,533,640,761,872,1007,1052,985,899,875,996,1128,1039,857,715,638,583,545,546,585,646,732,826,870,815,758,707,651,601,566,545,553,591,647,696,718,729,740,750,752,730,681,618,563,536,553,610,692,771,817,815,781,735,695,668,648,622,593,569,557,561,571,586,615,664,737,767,732,674,628,616,625,642,658,673,697,739,796,849,868,815,702,585,501,458,449,462,491,527,587,687,749,747,725,699,664,611,550,502,473,460,457,459,463,464,461,472,505,553,595,600,577,542,510,491,492,507,529,549,560,559,548,534,522,516,521,536,552,565,565,553,570,627,702,748,714,642,583,547,530,536,565,598,658,709,715,685,649,622,573,509,482,476,476,484,503,534,572,602,620,613,559,507,463,445,470,535,617,684,716,707,690,693,679,616,554,499,456,438,436,449,463,475,490,513,569,682,850,1023,1116,1045,857,661,523,450,428,439,478,531,575,586,573,554,538,536,563,610,653,682,695,675,641,632,659,703,787,941,1080,985,830,753,705,649,594,555,528,495,456,422,404,411,435,465,489,514,562,602,628,653,675,688,699,710,721,745,802,784,702,608,546,548,597,666,720,729,687,619,552,505,481,477,474,455,423,398,386,383,386,389,393,399,414,436,463,488,493,479,457,436,428,448,488,528,554,578,615,615,568,502,450,432,430,432,433,435,439,445,451,457,472,491,514,542,561,565,565,564,562,561,558,546,524,498,476,462,454,447,439,422,403,394,389,385,381,378,381,387,395,401,405,403,403,414,441,468,473,461,440,421,409,407,411,416,421,424,425,425,424,424,423,423,426,434,445,453,450,437,418,400,388,390,406,431,453,464,455,439,431,446,474,526,618,741,846,874,842,770,675,590,534,515,549,650,780,911,1143,1381,1250,944,724,632,576,515,460,431,440,480,536,587,622,654,691,722,702,604,528,494,476,458,445,446,460,480,501,511,502,475,443,417,405,412,429,446,466,488,512,537,569,610,645,658,658,654,651,664,729,864,1045,1207,1368,1736,2231,2351,2200,1948,1677,1470,1349,1260,1138,1000,834,678,583,561,563,570,581,592,594,569,512,440,379,347,350,374,405,428,435,424,415,412,414,417,417,410,403,403,404,404,403,402,401,400,400,399,398,398,397,394,389,382,375,372,375,385,398,410,417,417,413,405,395,387,382,382,388,396,405,412,434,483,545,596,683,681,578,513,476,464,455,443,429,420,437,488,581,652,727,910,1209,1365,1103,834,700,601,503,427,384,368,365,364,365,369,389,427,473,513,549,628,783,1026,1266,1311,1241,1192,1139,1070,1007,965,942,920,894,872,842,770,675,593,534,514,520,536,554,566,554,502,453,423,410,411,422,439,456,466,468,484,524,588,659,703,678,598,511,453,435,436,442,447,447,436,410,377,348,334,345,375,415,450,482,540,611,629,586,535,496,485,486,471,446,432,423,412,401,393,386,376,363,352,345,343,343,343,343,343,346,352,358,356,349,346,346,350,356,367,392,442,515,592,638,625,564,485,419,379,364,358,351,345,342,343,348,354,359,365,378,398,422,463,525,610,638,590,516,457,426,400,375,354,342,337,339,350,355,353,352,352,352,352,352,355,363,376,391,407,442,505,582,649,701,767,773,702,607,539,525,545,579,613,628,606,549,481,426,393,376,365,358,359,366,375,390,408,425,434,429,425,447,488,524,536,541,563,595,638,700,664,567,503,462,441,431,423,422,434,446,459,484,525,562,566,541,508,479,460,447,435,425,416,409,411,418,426,428,416,407,402,398,397,404,420,442,472,510,537,526,489,455,430,406,387,375,366,358,354,356,364,383,409,440,484,515,530,543,555,570,577,543,479,424,400,387,374,362,356,359,370,383,394,406,424,428,413,395,380,366,355,350,350,352,351,349,348,350,354,356,358,366,383,400,397,381,368,359,352,349,348,348,349,353,369,402,451,502,532,523,486,439,401,382,383,394,404,409,409,406,401,398,398,397,393,384,371,359,351,349,349,350,351,353,354,355,355,355,366,367,353,331,310,296,306,328,358,396,421,431,441,454,467,475,469,446,327,266,232,220,216,213,211,210,212,215,218,218,215,214,214,214,214,215,218,226,239,256,275,309,348,342,299,262,245,239,236,235,235,236,238,241,244,250,266,283,281,271,264,265,257,242,230,221,216,215,214,211,209,211,217,225,233,237,236,233,227,220,213,211,212,213,214,215,218,222,228,233,239,251,269,291,319,342,330,293,255,231,221,218,217,217,218,224,242,275,321,367,411,479,501,450,379,325,296,271,246,227,215,209,207,208,210,212,216,220,221,220,218,217,216,216,214,211,209,209,208,208,209,214,224,238,249,261,287,323,342,313,273,248,233,225,220,215,211,208,205,203,203,202,202,203,205,208,214,220,222,220,218,219,223,227,230,232,232,229,225,221,218,218,219,221,222,224,227,232,239,244,250,260,259,246,229,216,212,211,209,207,206,210,221,235,249,265,302,358,398,375,337,332,351,394,462,517,495,435,400,394,362,330,304,282,262,245,237,235,235,235,234,233,232,229,226,224,223,223,225,228,230,226,220,215,216,222,238,268,310,352,394,484,600,606,527,471,484,544,583,516,422,374,343,310,283,270,280,306,350,413,484,555,537,465,395,338,314,305,299,292,286,276,260,243,230,222,214,209,207,208,212,217,224,230,231,232,233,233,230,226,225,228,229,224,218,214,213,212,209,206,205,207,211,214,214,214,214,217,218,218,218,220,225,231,236,241,238,231,223,216,210,207,206,206,206,206,207,209,211,212,215,220,226,226,221,218,218,222,229,247,268,277,277,274,272,271,271,268,259,245,234,229,226,222,218,211,209,208,209,209,213,225,245,257,263,266,268,269,270,260,241,232,229,231,230,233,251,281,307,308,288,288,304,319,317,321,371,479,613,669,579,501,431,341,256,208,198,208,224,239,244,232,212,196,186,181,185,194,202,206,206,201,191,179,170,165,168,173,176,177,179,186,200,220,240,260,296,347,382,361,325,320,330,325,300,275,260,248,234,220,210,203,194,185,177,174,174,178,186,195,203,207,208,209,210,209,203,194,185,174,165,162,165,169,174,179,186,201,221,240,251,247,232,214,200,191,186,182,180,179,179,179,181,184,189,193,198,203,211,224,238,250,269,310,352,354,322,283,254,240,236,237,237,238,239,240,246,257,257,246,232,218,208,201,195,195,203,216,231,243,260,297,348,385,368,303,234,192,181,179,176,172,170,168,163,154,152,157,167,178,187,192,193,194,195,196,197,197,196,193,188,183,180,182,186,192,202,220,246,273,293,306,326,352,327,300,278,255,237,230,240,271,306,306,284,268,276,298,322,339,327,296,266,240,227,221,214,209,206,208,208,202,195,187,174,158,146,142,146,159,178,199,215,224,221,206,191,181,171,160,150,147,149,155,164,173,179,182,178,166,156,157,163,169,174,179,183,188,196,206,216,223,227,229,232,237,241,245,249,263,302,344,347,320,287,262,256,276,300,300,279,250,225,211,206,201,196,192,189,187,184,180,177,176,176,177,179,181,181,181,182,184,186,188,187,183,181,181,182,186,193,198,196,191,185,181,175,169,162,160,167,180,195,212,233,252,273,306,345,349,312,267,239,236,240,246,251,252,238,214,200,190,185,182,179,177,176,175,174,174,176,179,183,190,202,216,218,209,207,213,218,219,219,218,217,216,215,215,215,209,200,192,186,184,185,195,223,286,397,542,664,701,627,512,414,349,300,259,233,224,219,212,202,191,184,183,189,192,192,191,190,189,186,182,183,191,202,214,224,238,275,359,506,695,964,1374,1687,1468,1004,614,403,305,246,211,196,193,195,199,204,208,215,234,279,353,421,412,361,331,339,373,371,320,273,233,205,193,185,176,169,164,160,157,157,159,162,166,170,173,179,200,242,305,375,427,453,459,453,456,479,518,557,578,532,422,347,309,277,242,211,192,183,182,185,192,199,203,201,191,186,184,181,177,173,170,169,172,178,186,192,196,199,204,222,253,281,277,253,238,238,243,253,276,285,272,254,235,219,213,214,219,222,223,238,256,257,249,235,222,215,215,219,223,227,229,231,232,232,226,215,200,187,177,168,155,148,146,144,141,140,143,150,161,175,197,222,244,269,319,372,370,323,267,226,207,204,210,229,260,312,379,389,314,256,223,201,186,178,173,171,172,176,175,172,171,170,168,167,167,167,166,166,168,172,175,178,184,193,203,217,240,257,268,283,299,308,295,256,222,200,184,175,170,167,166,165,165,165,165,165,165,163,158,152,145,140,137,139,148,160,172,190,220,256,286,295,272,242,225,208,190,179,174,168,158,146,137,132,130,133,139,148,156,162,165,166,168,172,179,192,216,247,274,290,295,307,342,341,292,250,231,217,205,197,190,184,183,189,194,194,197,210,233,260,278,278,261,240,221,210,211,221,219,201,181,167,154,147,147,154,163,174,183,189,196,211,222,214,196,181,174,171,172,176,182,191,197,203,210,251,332,437,527,579,494,362,334,325,307,274,231,197,177,168,165,125,126,127,128,128,129,129,130,130,131,132,132,131,130,128,125,124,123,122,122,121,120,119,118,117,117,120,122,124,125,127,128,131,134,139,143,145,147,149,153,166,190,188,168,154,144,138,136,135,133,132,130,129,129,129,131,132,134,136,136,139,144,152,167,191,219,244,277,334,358,347,328,309,301,318,372,379,334,267,205,164,144,135,129,127,127,126,126,126,126,126,128,129,130,131,131,131,132,133,133,134,134,137,143,151,156,153,146,140,135,132,130,129,128,126,126,126,126,129,136,148,161,172,174,162,153,149,146,140,133,128,125,124,123,123,124,125,126,126,129,133,137,143,150,154,153,154,156,156,155,154,154,157,169,192,238,311,384,397,320,265,241,216,184,155,138,131,129,128,126,124,122,121,120,118,116,114,116,121,125,125,125,125,125,125,125,126,126,126,127,128,129,129,129,128,127,126,125,124,123,122,122,123,123,124,124,125,126,126,126,126,127,130,134,138,144,157,178,214,274,343,367,311,266,240,214,183,156,139,133,131,131,135,142,150,159,168,168,162,158,152,148,147,158,182,215,238,248,254,265,286,294,281,250,208,171,147,134,131,130,130,132,134,136,140,147,160,179,205,229,246,245,213,186,172,162,151,140,133,130,129,128,127,126,125,125,126,126,124,118,113,110,113,116,117,119,120,123,125,127,127,127,127,127,127,127,129,134,145,163,182,197,197,179,169,163,156,147,138,133,131,131,135,144,161,183,204,215,211,193,168,147,134,127,125,125,126,128,130,131,133,138,150,171,194,207,203,182,175,187,215,227,206,172,146,136,133,132,131,129,128,126,126,125,124,115,117,119,121,125,139,163,178,184,189,200,222,176,126,100,91,90,88,87,83,79,79,81,86,96,103,104,101,101,105,111,116,118,120,124,134,146,151,157,182,268,464,604,529,435,384,374,462,529,511,469,436,386,308,274,274,302,367,438,470,484,529,697,1176,2083,2604,2119,1359,1036,812,442,230,154,136,142,159,186,206,191,156,129,119,116,117,118,118,117,115,114,114,115,119,125,131,133,133,133,133,130,124,120,119,119,119,118,117,115,114,113,113,113,114,117,119,120,120,118,115,113,112,113,116,119,121,121,120,118,116,115,116,118,118,120,121,120,118,115,115,118,133,171,217,239,242,256,333,416,402,295,188,138,122,119,119,119,119,119,119,119,119,120,120,122,123,124,124,124,122,120,117,116,117,120,121,120,118,118,118,117,113,105,95,92,95,103,110,113,115,116,117,119,123,125,121,117,116,116,116,115,115,117,121,123,123,120,116,114,111,105,99,106,128,156,162,145,134,131,134,141,151,150,135,126,121,121,124,128,128,124,121,120,119,117,115,115,114,113,112,112,113,115,116,119,122,127,129,126,120,116,115,115,118,125,140,159,170,180,238,370,452,383,302,239,179,145,127,122,120,118,116,115,115,116,118,120,120,123,132,149,150,141,133,122,113,106,97,89,90,99,110,115,118,123,129,129,124,118,115,115,114,115,120,138,161,185,252,422,618,606,428,262,189,176,218,309,361,310,208,145,123,119,120,125,130,133,134,137,138,135,126,117,112,111,111,112,113,115,116,118,122,130,134,132,125,117,113,112,112,116,124,126,123,118,115,116,117,117,116,114,112,111,111,111,110,110,111,115,119,120,122,128,143,159,167,160,141,132,133,145,172,201,214,216,212,190,147,112,98,97,112,142,184,215,245,277,316,465,833,902,687,527,302,175,131,124,137,172,217,239,222,180,161,157,156,154,150,148,155,192,252,279,271,237,188,158,148,145,139,127,117,113,112,112,110,104,98,95,97,108,115,116,116,116,116,116,116,118,121,124,131,140,143,143,142,141,140,139,138,135,129,128,139,168,206,225,207,161,134,126,123,119,111,106,101,94,90,92,104,122,132,132,131,132,135,139,141,138,128,123,122,122,121,121,120,120,120,120,120,118,117,117,117,117,120,126,138,147,150,155,170,180,173,149,123,110,103,94,90,92,101,115,123,124,119,117,117,120,123,126,128,140,177,300,685,1413,1741,1747,1517,861,403,241,192,168,141,125,120,119,119,119,119,120,122,124,125,125,125,125,124,123,120,117,116,120,131,139,140,131,113,97,90,91,101,108,111,117,131,145,151,152,152,150,142,128,117,114,113,113,113,115,117,120,120,120,119,118,117,116,115,114,113,113,112,112,112,112,112,113,113,114,114,116,117,118,119,123,126,129,137,148,155,158,156,149,134,119,113,112,112,112,113,114,116,119,123,130,133,128,114,99,93,93,102,109,112,114,115,115,117,116,106,92,88,91,100,108,111,112,116,123,131,135,136,137,138,136,132,123,115,112,111,110,108,99,85,74,70,70,71,76,89,104,111,113,113,113,114,120,134,150,151,137,129,127,125,120,115,113,113,113,113,113,112,112,111,111,111,111,111,111,112,112,112,114,115,119,128,137,140,145,147,147,143,131,118,113,112,111,111,108,99,95,93,93,93,94,98,105,111,113,114,115,121,141,186,233,251,256,264,296,377,479,525,439,288,201,155,140,129,120,116,118,126,153,228,361,444,391,285,252,262,261,221,177,160,160,149,133,127,125,123,122,120,117,115,121,144,197,254,276,274,249,200,161,145,136,125,118,116,118,122,124,127,131,133,133,133,132,131,131,129,123,120,123,131,137,138,135,140,145,143,135,124,117,115,115,115,115,114,113,113,114,116,124,144,168,180,185,190,193,188,169,138,117,110,110,115,119,122,129,138,143,143,139,136,138,144,152,158,160,160,157,148,134,126,122,122,124,132,156,208,261,296,368,424,437,453,482,505,509,439,300,219,186,167,150,146,160,170,170,180,237,380,456,315,217,159,135,129,126,123,122,122,121,120,117,116,115,115,113,112,114,123,141,157,164,164,161,151,133,122,117,116,115,115,122,140,161,171,178,209,232,211,169,141,135,143,139,125,121,123,127,131,133,139,162,239,424,644,720,792,1078,975,478,285,224,193,185,182,174,152,130,119,116,116,116,116,117,118,118,120,121,115,109,109,111,112,113,114,113,113,114,115,119,124,128,131,132,128,121,115,114,114,115,117,126,154,219,250,196,165,145,125,115,113,113,113,113,113,114,120,133,145,157,182,215,207,165,133,120,117,115,113,113,113,115,117,119,120,120,119,118,117,117,116,114,113,113,114,115,115,113,105,94,87,84,85,88,92,88,83,82,86,100,126,143,136,122,116,114,114,114,116,117,117,118,119,120,121,126,126,133,168,253,355,338,248,211,203,196,172,146,136,134,134,134,134,134,134,136,142,148,150,150,151,151,151,364,408,443,437,398,371,342,304,279,268,263,259,256,242,212,184,164,151,139,134,134,137,139,138,134,130,130,131,131,126,120,115,114,117,125,134,135,131,127,124,119,117,119,117,114,112,112,118,126,134,135,134,140,146,152,158,161,159,156,154,154,159,166,173,170,161,155,157,165,170,171,169,167,162,157,158,164,172,175,175,173,170,172,174,176,179,188,201,211,205,199,206,227,264,317,343,301,257,230,211,195,182,170,160,156,156,154,149,145,142,145,155,169,177,179,181,188,202,213,215,215,214,212,211,208,208,220,242,266,274,273,282,281,256,233,221,216,212,208,206,209,219,230,230,221,219,219,218,213,205,195,184,177,173,174,181,189,193,196,204,218,234,248,261,267,258,244,233,224,221,225,233,242,250,253,248,246,247,252,264,282,289,279,281,296,301,290,285,277,258,245,237,227,214,207,205,213,232,256,272,278,285,281,260,240,227,222,228,244,257,264,278,304,328,330,308,286,279,278,282,283,276,267,260,259,266,276,275,264,257,254,249,243,241,243,248,257,266,271,275,277,266,263,275,281,265,251,240,224,204,192,187,190,201,207,201,198,209,224,238,247,254,260,258,241,220,205,201,204,211,223,236,245,243,228,207,188,180,186,197,202,200,196,193,196,207,218,222,215,203,188,174,166,161,159,161,166,173,186,207,225,234,246,261,251,228,209,201,210,230,239,226,217,219,221,221,218,206,186,176,180,193,218,258,288,261,229,213,204,204,206,207,205,202,206,205,194,186,178,171,173,185,194,185,168,154,146,141,141,141,140,141,143,144,148,151,154,161,161,154,143,136,140,145,149,131,142,154,162,162,159,157,159,163,163,155,144,136,130,130,133,135,132,128,126,126,122,116,115,119,126,133,139,144,151,160,165,163,161,163,171,183,204,249,331,394,335,263,212,181,165,163,162,160,159,157,149,137,131,129,135,153,188,229,256,261,261,267,298,326,306,255,202,163,143,138,138,139,143,152,165,178,196,215,220,206,185,167,157,158,166,180,195,212,221,223,233,237,210,182,165,152,143,143,148,155,158,156,152,151,151,153,158,166,177,178,166,163,171,186,206,233,238,217,201,188,172,157,147,141,139,144,156,173,197,238,261,243,230,226,218,212,220,216,193,181,184,195,213,241,265,274,270,269,277,275,252,231,217,211,211,214,218,220,225,238,264,299,326,313,277,243,218,197,179,168,170,183,197,208,221,241,267,281,276,251,220,209,216,225,221,216,211,210,220,231,226,209,188,173,168,173,185,199,217,244,274,304,338,353,334,307,282,266,258,262,281,304,316,322,317,298,288,285,284,279,266,241,212,202,203,206,214,227,228,215,210,214,219,211,186,164,152,153,162,176,187,189,188,191,205,218,216,203,188,176,174,193,221,229,214,204,198,195,202,215,220,216,211,201,189,191,202,202,187,171,159,151,145,140,134,131,133,135,137,144,158,176,195,208,210,204,206,216,226,231,223,201,176,162,157,156,161,174,189,206,242,305,373,370,281,210,173,155,142,130,123,127,134,141,145,149,153,159,163,160,151,147,148,153,164,182,190,180,169,161,152,143,139,137,137,143,154,160,157,153,149,147,146,145,146,150,159,162,148,140,136,132,129,131,134,136,134,129,123,119,121,125,123,122,115,122,130,142,153,157,152,144,143,146,148,147,140,136,135,136,141,153,163,167,179,199,226,250,234,204,180,167,168,184,213,260,325,401,516,604,489,372,307,275,274,302,321,281,239,214,201,201,217,232,231,235,249,257,255,262,268,264,256,253,246,232,217,200,185,176,167,160,163,174,182,177,167,162,162,172,185,194,193,185,184,181,172,165,161,161,168,184,196,201,204,205,203,208,220,214,186,171,171,181,201,235,257,248,234,225,216,201,194,193,200,213,229,233,216,195,177,164,159,162,170,172,162,152,150,155,162,167,164,155,149,150,159,171,174,168,165,157,143,133,127,121,118,121,132,153,187,219,217,197,186,175,164,165,173,177,179,183,185,186,199,217,226,223,221,216,214,235,270,267,227,194,171,163,167,176,184,192,200,196,181,181,197,211,206,198,190,186,191,194,189,184,180,169,154,150,157,172,182,181,179,190,218,258,288,289,260,221,188,173,173,177,177,167,158,160,174,191,193,177,159,145,138,141,154,174,189,193,188,178,179,189,200,199,180,162,156,164,177,185,189,193,192,189,193,200,198,186,178,171,169,180,192,189,182,179,176,171,173,180,179,169,157,148,145,148,153,156,154,147,141,138,140,143,144,142,138,134,136,149,170,183,183,178,174,174,186,210,250,318,402,483,616,867,1089,924,703,504,356,274,223,184,156,141,132,124,119,121,127,134,141,145,147,149,152,158,166,171,158,143,134,136,145,154,167,187,197,189,187,190,183,166,155,144,133,129,132,135,138,138,139,145,157,172,177,171,168,162,145,137,138,145,153,161,168,183,194,198,197,193,188,182,179,185,199,295,137,193,233,262,371,513,480,357,218,140,116,123,169,281,420,468,386,288,295,377,445,456,461,369,271,282,368,417,341,226,168,181,274,446,442,320,194,127,109,121,159,259,373,277,195,182,239,384,516,511,394,262,214,268,408,486,468,466,407,342,394,512,578,538,450,347,314,412,560,554,438,260,170,159,205,315,409,419,420,342,257,273,369,448,405,293,203,159,154,191,301,484,565,445,318,308,369,436,483,508,408,307,328,434,496,487,506,386,246,196,177,155,133,124,125,147,222,389,505,461,378,290,260,320,411,354,214,138,113,110,122,162,257,381,456,429,352,370,467,533,444,260,172,167,228,375,498,491,471,431,385,408,482,515,512,555,468,339,335,411,476,503,565,627,655,675,678,580,405,252,173,163,212,328,422,442,462,373,276,298,422,543,525,403,286,231,196,156,134,124,117,116,132,180,311,582,642,456,318,289,392,579,595,427,263,204,246,414,724,852,748,501,330,287,381,556,618,567,445,345,331,466,728,865,849,757,667,693,1108,2341,2512,972,343,185,150,168,256,441,494,382,286,270,382,621,690,543,371,283,275,365,521,609,535,332,200,159,182,233,230,173,130,116,127,167,279,472,386,220,155,158,232,443,726,701,516,385,368,525,826,919,754,431,251,197,224,355,573,421,221,149,146,186,314,540,439,260,198,237,397,658,647,415,210,130,108,102,99,97,97,98,101,112,131,148,153,154,155,164,217,367,641,798,698,392,203,137,125,135,165,204,225,247,335,463,537,515,367,224,172,200,315,494,495,341,198,138,124,135,196,317,328,209,145,154,235,399,487,512,596,728,809,830,828,789,605,309,202,174,213,283,310,238,157,120,115,126,164,218,225,190,160,157,199,268,302,239,159,124,125,154,242,379,315,199,156,178,276,472,657,462,228,141,122,133,181,249,227,170,150,176,255,322,306,229,154,120,113,122,157,209,219,195,173,174,224,292,293,222,148,114,109,122,161,210,187,139,119,131,175,234,247,204,152,131,135,142,168,198,160,107,83,80,91,126,172,162,128,110,108,116,145,181,171,141,130,154,231,333,321,239,157,121,120,146,225,362,372,264,185,166,202,264,295,264,191,137,119,129,173,240,266,263,232,175,152,172,205,177,130,107,104,114,145,183,165,126,106,101,101,102,102,101,100,99,97,95,95,97,101,104,109,126,168,221,236,200,152,127,120,126,154,194,192,156,127,117,124,157,196,173,130,109,108,122,162,213,190,138,112,105,100,96,95,97,99,102,110,126,169,239,307,374,356,242,189,197,226,223,202,179,151,144,170,212,207,165,132,122,134,180,237,203,144,117,112,123,161,214,210,161,124,112,122,160,206,182,135,113,114,134,193,274,229,151,115,110,126,175,248,246,181,134,118,127,165,214,186,135,111,112,132,191,282,279,199,143,125,137,190,260,220,152,123,127,161,260,416,320,182,127,116,126,162,217,229,207,186,190,250,347,392,336,214,138,109,101,98,97,98,100,102,109,125,160,196,177,139,124,136,158,209,273,227,153,119,117,134,180,265,409,645,653,375,252,227,232,216,166,123,105,101,101,101,103,104,104,106,117,149,187,166,126,107,107,122,164,226,225,168,123,104,100,97,96,97,100,103,104,112,147,210,236,229,189,131,107,101,110,153,222,230,192,141,114,105,99,92,90,90,92,93,92,88,84,82,81,81,83,83,83,82,81,81,81,81,82,82,82,82,82,81,81,91,124,181,239,380,616,514,369,229,137,101,92,89,87,88,92,101,109,121,170,265,291,200,125,94,88,88,88,88,85,83,81,81,81,81,82,81,81,81,81,81,82,82,82,81,81,82,83,85,86,90,94,101,126,167,197,207,183,133,99,87,83,83,83,83,83,83,83,84,85,85,84,82,81,82,83,83,83,83,82,81,82,83,85,85,84,83,83,83,83,83,83,83,83,84,84,85,88,90,91,92,94,98,97,99,99,94,87,83,83,84,85,86,85,84,83,83,83,85,85,85,84,84,87,93,98,98,94,89,87,91,97,104,105,99,90,85,85,86,87,87,86,84,84,84,84,84,85,86,87,90,99,122,165,195,158,113,92,87,85,85,85,86,87,87,87,85,84,84,84,85,85,85,86,90,91,90,87,86,86,86,87,87,86,85,85,86,87,89,90,88,86,86,90,99,107,106,99,90,85,85,85,85,85,84,82,82,82,83,84,84,83,83,83,83,83,85,90,104,125,147,211,295,247,191,143,105,88,83,83,83,83,82,82,81,81,82,84,85,84,83,83,82,83,83,88,102,120,141,204,291,245,189,143,108,94,91,87,84,82,81,81,81,81,81,81,81,81,81,81,81,81,82,82,82,81,81,82,82,84,90,108,133,156,210,295,272,221,186,158,157,197,193,152,128,110,93,85,84,84,84,83,82,81,81,81,81,82,82,82,81,81,82,83,86,88,87,84,82,82,83,85,96,138,210,256,257,245,240,238,218,155,110,96,90,87,89,100,115,133,190,266,226,178,138,104,89,85,86,94,122,207,383,389,226,147,116,106,101,98,99,113,139,134,119,104,91,84,83,83,82,81,81,82,81,81,81,81,81,81,81,81,81,83,86,98,131,187,244,398,713,685,527,315,163,106,92,86,83,82,81,81,80,80,81,81,81,82,83,84,86,86,83,82,82,81,81,81,81,82,82,82,82,82,83,86,92,112,171,270,351,471,412,284,220,167,121,103,112,139,191,248,229,154,107,91,85,83,83,87,92,98,116,163,228,243,193,129,96,86,82,81,81,81,80,80,80,81,81,81,81,82,82,83,83,84,89,109,155,208,246,315,286,224,166,115,91,85,84,84,86,92,101,113,163,303,513,543,450,369,361,424,310,208,167,135,104,88,85,85,85,85,83,82,81,82,82,83,82,82,81,81,81,81,83,86,95,106,117,131,117,100,93,89,85,83,83,84,84,84,83,83,83,82,82,81,82,82,83,83,83,84,85,84,83,83,82,82,81,81,81,81,81,81,82,84,85,85,85,84,84,83,82,81,81,81,81,80,80,80,81,81,81,81,81,83,85,94,125,219,433,638,826,561,347,261,188,125,96,87,84,81,81,81,80,80,81,81,82,82,83,85,85,85,83,81,81,81,81,82,83,85,87,87,85,82,81,81,81,81,81,81,81,82,82,83,83,83,83,82,82,82,83,83,83,84,87,89,95,97,101,127,211,379,527,815,1511,1570,1078,542,243,154,153,219,363,377,224,133,101,98,104,101,99,106,122,137,151,180,166,147,128,101,86,82,81,80,80,80,80,80,81,83,92,116,140,149,151,215,324,313,274,235,193,185,255,365,304,231,169,121,101,97,97,100,114,148,178,153,117,102,96,93,92,91,90,91,92,93,99,116,139,165,240,345,292,238,212,194,197,261,409,420,330,229,148,115,115,121,114,106,101,95,92,92,93,94,94,93,92,91,90,90,90,91,91,91,91,91,92,94,97,105,116,129,169,213,186,155,131,107,96,93,93,93,92,92,91,90,90,91,91,92,93,95,99,109,128,164,201,188,140,108,96,93,92,92,91,91,91,91,91,91,91,91,91,91,91,91,91,91,91,91,90,91,91,91,92,91,91,90,90,91,92,93,98,105,116,146,195,229,240,216,161,126,125,130,120,111,106,99,94,91,91,91,91,91,91,91,92,93,94,95,95,96,96,100,114,136,142,126,107,99,101,103,100,97,95,93,92,93,97,100,101,99,95,93,92,93,94,94,94,93,92,91,91,91,91,91,92,92,93,94,97,102,114,132,151,200,254,219,190,190,200,201,176,135,111,108,118,133,150,198,265,299,288,221,145,108,97,95,95,94,94,93,93,94,97,107,134,174,163,127,114,113,118,144,185,197,163,126,113,114,135,165,150,116,103,101,108,129,161,151,121,111,110,116,137,168,156,124,110,101,96,94,92,92,91,91,91,92,92,92,92,92,95,100,108,130,160,150,123,119,130,145,165,183,155,118,104,100,105,126,157,150,122,112,111,117,143,186,215,241,308,276,197,180,185,165,136,130,151,196,222,230,241,253,267,368,590,581,316,175,127,115,110,114,140,191,248,284,251,182,142,126,114,104,94,94,98,102,121,159,164,120,104,96,94,95,99,102,104,103,99,107,142,171,149,116,106,104,109,131,164,152,122,118,130,158,183,191,165,122,98,94,103,134,183,171,131,122,123,122,136,164,167,159,189,260,252,212,185,142,105,91,88,94,114,146,148,133,147,168,155,152,162,142,111,100,99,104,126,160,146,113,101,98,101,121,151,140,110,99,97,100,120,147,136,108,96,94,99,121,156,145,111,96,90,87,86,84,82,82,81,82,82,83,84,85,85,86,85,84,83,83,82,82,85,92,101,125,159,151,127,132,145,139,146,167,145,109,94,87,84,84,84,84,84,85,88,90,90,87,84,83,82,82,83,86,95,106,110,102,94,98,121,159,163,151,185,238,226,231,280,329,246,160,128,121,144,185,166,124,109,104,106,126,157,144,113,104,105,111,133,162,141,106,93,92,100,124,156,140,106,93,90,98,119,154,156,121,99,96,103,120,140,148,154,196,290,290,244,217,170,132,129,140,150,190,270,235,159,131,119,119,145,188,170,127,113,109,114,142,193,214,223,322,492,406,308,249,178,124,103,95,101,128,174,160,118,100,94,101,129,175,164,123,108,105,109,136,184,192,159,142,149,144,148,160,135,102,88,83,81,80,80,80,80,80,80,80,80,80,80,80,81,82,83,88,100,119,142,207,297,258,220,204,164,124,109,102,103,123,152,136,105,94,94,103,125,157,143,111,99,94,92,97,115,141,169,257,394,331,261,221,191,188,235,272,227,193,175,138,104,92,90,97,117,147,137,108,99,110,144,182,186,154,118,101,96,100,120,149,137,106,93,89,94,114,145,141,119,102,92,91,108,144,150,110,93,87,85,84,84,87,89,90,88,85,84,83,90,96,101,112,132,156,156,131,120,139,154,141,145,168,177,169,173,206,189,159,137,117,104,94,87,91,111,141,128,98,87,83,89,109,138,127,97,87,87,94,116,151,141,110,101,102,106,123,147,135,111,112,136,164,189,205,165,120,108,110,117,134,155,136,106,98,102,110,129,151,142,124,144,214,296,277,215,159,119,105,100,101,119,144,128,98,87,84,92,117,157,150,117,106,105,109,125,146,129,100,88,84,82,82,83,83,84,86,94,110,147,199,181,130,102,92,98,121,159,165,132,112,119,145,207,299,245,160,129,115,111,130,163,170,153,136,117,109,125,152,134,101,89,92,106,140,196,199,145,116,126,157,170,149,114,92,85,88,98,120,149,137,113,120,170,280,376,384,279,181,142,122,115,134,164,140,105,94,96,113,148,203,262,266,177,123,115,130,153,133,102,94,108,139,165,173,141,104,88,81,80,81,82,83,86,98,124,153,180,206,204,183,170,175,165,169,186,160,121,108,104,108,135,183,207,189,143,115,117,139,166,143,106,93,89,94,113,144,132,100,86,80,81,83,83,81,80,81,86,97,121,152,145,125,139,185,279,314,236,157,106,87,81,80,80,81,82,87,110,163,222,226,197,146,105,90,86,92,113,143,133,104,93,89,87,86,83,79,78,81,89,101,127,165,147,110,98,96,95,93,87,80,77,82,93,106,129,154,136,108,101,96,100,116,140,126,97,86,84,89,108,135,123,97,91,102,133,166,168,139,112,104,103,105,118,138,123,97,90,99,129,165,158,121,95,87,87,91,95,103,111,105,97,91,87,86,87,96,109,116,118,103,95,91,101,103,105,110,124,174,271,268,160,109,101,113,160,247,216,149,136,151,179,257,383,284,166,120,101,109,154,240,217,148,125,119,124,167,244,242,210,252,375,382,330,297,197,125,101,97,109,157,261,264,157,106,96,104,142,211,191,132,114,111,119,158,222,189,134,127,166,265,371,366,247,160,130,118,120,159,229,195,133,116,115,125,170,242,188,117,92,88,102,146,228,205,140,122,129,178,279,350,297,176,117,106,116,161,248,248,154,107,101,113,160,241,203,133,107,99,113,166,281,389,373,239,158,142,179,257,219,146,123,117,123,166,238,189,120,97,98,116,165,249,214,145,126,127,140,199,323,315,179,117,105,114,157,231,198,135,117,115,124,167,237,200,136,118,117,126,170,244,204,138,118,115,123,162,222,177,117,96,97,117,163,236,210,148,133,139,154,195,248,192,127,106,110,130,178,253,243,202,240,386,581,548,408,259,170,141,131,134,174,238,190,123,98,95,109,154,239,223,165,172,235,317,346,329,238,164,139,132,137,181,257,213,143,124,126,139,189,274,225,149,128,128,141,194,293,325,230,153,130,134,174,240,199,133,110,104,117,166,254,222,149,124,117,122,163,239,207,143,124,121,130,178,266,227,155,142,155,181,248,357,370,251,164,136,137,186,283,317,225,150,126,126,166,237,201,138,120,120,133,181,264,222,150,137,175,269,348,347,308,286,353,401,340,324,354,333,305,353,333,268,262,282,207,137,122,154,258,413,417,262,158,127,131,144,180,241,200,131,103,93,102,141,211,185,124,101,92,91,92,88,81,76,80,95,111,155,256,326,260,137,91,83,82,81,79,92,94,99,122,182,279,237,156,133,131,141,196,295,245,159,127,113,105,102,100,96,93,93,99,121,177,268,230,153,129,124,132,183,274,227,154,133,128,136,177,253,222,155,137,148,162,208,303,340,231,143,113,115,158,245,218,146,123,118,126,174,263,221,147,127,128,141,200,318,367,261,176,158,177,261,420,337,218,196,221,317,443,446,348,199,127,112,121,169,251,199,125,98,94,109,158,247,213,137,108,99,112,163,261,231,154,133,135,151,218,353,412,299,197,158,151,199,295,264,200,217,331,517,544,468,318,215,192,213,302,424,411,273,168,124,105,115,170,294,400,389,266,177,159,205,313,368,273,191,178,200,248,299,225,148,125,121,131,186,299,304,259,319,549,942,904,669,406,249,189,157,149,201,300,242,153,123,121,133,177,261,232,162,149,167,231,345,384,271,172,129,112,125,181,284,251,175,166,178,188,247,367,300,188,147,126,113,104,94,84,80,83,95,119,178,281,244,163,137,130,137,189,282,221,128,91,78,73,72,71,71,71,71,71,71,71,71,71,74,81,101,135,211,351,381,242,147,117,127,186,305,260,163,128,117,127,184,299,269,179,148,138,144,204,316,240,143,110,108,124,181,285,242,158,133,127,136,192,298,269,201,197,188,179,235,362,422,292,186,150,148,196,288,239,160,144,158,190,293,510,433,286,266,316,380,416,421,349,298,390,591,602,506,390,241,155,133,149,199,272,338,305,239,224,256,259,283,341,259,169,149,177,266,380,372,245,157,130,126,138,194,307,357,250,162,133,133,162,256,266,138,99,89,99,143,247,311,245,307,397,435,455,450,389,267,315,499,622,657,417,195,122,113,128,155,239,399,303,179,141,140,164,257,475,444,214,126,107,122,193,351,332,218,178,163,169,246,417,449,400,512,835,859,695,570,326,187,142,135,155,240,438,543,341,199,154,167,257,475,602,393,237,185,180,250,394,320,213,190,185,193,276,462,542,355,219,175,175,249,407,327,202,165,157,169,251,426,342,211,172,162,172,251,412,324,194,141,107,88,84,87,92,98,117,171,307,539,567,344,178,120,117,144,223,370,286,164,125,130,167,270,472,379,235,196,209,314,560,668,466,310,274,301,446,674,578,282,158,119,108,127,203,375,328,207,174,173,192,285,485,559,362,223,180,184,267,471,469,243,153,139,159,240,406,371,277,315,456,788,1177,980,579,345,256,208,197,278,454,357,225,188,179,189,271,443,352,219,183,194,287,496,585,375,218,154,130,146,225,398,344,219,186,189,214,324,562,625,394,242,193,193,275,448,350,204,146,125,144,229,417,363,226,182,168,177,260,443,367,229,183,164,168,242,399,323,202,165,157,169,247,404,317,194,162,189,267,389,512,365,225,186,183,201,300,518,587,375,233,191,197,285,471,404,259,209,188,191,267,417,336,213,172,161,171,246,414,346,214,173,162,172,252,415,332,206,156,137,154,240,446,563,371,228,183,184,267,448,396,238,169,155,174,266,461,372,226,180,167,175,258,435,353,218,174,158,164,238,394,342,235,210,204,210,280,395,273,154,113,105,125,197,344,294,186,164,208,351,565,573,351,201,140,116,128,197,347,303,192,158,151,162,235,379,405,179,114,101,118,184,343,406,195,140,172,304,545,650,546,280,245,354,598,696,642,414,256,202,181,185,266,440,354,221,183,179,197,293,506,585,379,233,185,183,254,399,313,187,140,123,140,213,360,288,170,131,131,157,239,408,442,392,539,895,995,869,743,518,257,151,125,138,208,362,319,204,170,165,178,256,409,338,218,186,186,205,284,417,324,203,167,157,168,243,400,324,199,149,117,99,92,90,88,89,99,121,152,233,387,330,226,219,265,400,596,646,482,247,148,125,140,211,359,291,170,129,127,151,232,390,326,206,169,159,168,245,402,330,209,172,164,175,256,416,326,203,166,158,170,245,400,326,199,147,113,93,88,90,93,97,106,121,149,235,425,437,239,156,148,175,271,472,559,373,234,191,195,283,502,743,966,1597,2713,2711,2022,1225,615,352,259,211,200,273,420,322,193,145,131,155,246,447,576,472,339,268,247,326,506,575,381,236,186,183,254,405,330,207,171,163,174,251,397,303,179,138,139,168,255,414,339,209,159,129,111,105,103,101,99,93,87,86,87,92,99,103,100,93,87,86,87,89,92,105,134,173,266,437,348,211,157,122,101,94,90,87,86,94,111,135,198,366,573,383,231,184,184,260,420,347,222,187,185,203,288,447,371,240,197,183,192,280,470,377,227,164,122,99,93,95,98,100,105,127,173,281,484,559,342,194,146,152,221,377,409,353,450,636,666,581,375,215,167,217,394,658,732,718,651,413,250,194,187,258,408,346,224,185,172,180,254,387,286,170,129,120,140,213,359,303,190,163,206,349,576,649,588,554,772,1275,1499,1099,750,426,258,224,308,543,742,663,592,291,215,186,168,236,423,484,227,161,130,161,280,495,480,224,170,158,225,373,374,208,133,121,129,150,221,356,294,190,162,163,182,263,430,489,326,206,167,168,234,369,304,193,158,149,157,220,340,283,196,189,234,252,285,353,262,162,128,124,140,207,348,312,201,164,151,157,221,339,261,161,132,146,207,310,399,310,213,207,259,331,399,443,308,199,174,186,203,214,233,269,301,324,377,452,430,270,152,107,97,96,96,95,91,86,85,89,103,134,215,383,394,220,145,137,162,243,387,304,183,136,120,136,204,334,287,191,178,247,439,659,659,406,196,122,102,95,92,89,86,85,89,104,135,213,358,308,199,161,146,149,205,311,258,169,141,133,139,189,281,240,166,150,160,185,273,452,557,489,435,607,1044,977,598,329,203,166,156,162,216,319,304,185,128,125,146,206,292,225,140,111,109,125,177,262,213,137,113,117,145,223,383,488,349,220,175,171,235,384,383,215,141,131,152,228,385,489,510,476,328,244,278,387,488,548,528,347,244,255,301,224,143,116,114,131,186,281,242,165,142,141,154,216,344,443,470,474,471,468,471,447,296,176,131,122,134,189,290,250,168,144,140,149,203,309,299,182,124,115,126,175,261,222,146,111,92,84,82,81,81,80,80,80,81,81,81,82,85,93,113,167,283,365,268,178,148,139,146,201,298,227,139,107,101,116,170,271,233,152,131,163,294,667,938,536,303,227,195,192,264,425,593,722,675,416,303,321,431,592,797,1301,2473,2314,1280,677,328,181,133,125,138,193,285,232,153,137,175,299,485,489,300,174,129,122,136,196,302,239,147,116,116,137,205,329,259,180,121,114,126,185,325,357,173,114,96,92,91,90,88,87,86,91,101,140,237,354,256,163,133,131,164,222,190,135,121,124,138,192,298,365,269,174,139,132,160,212,178,122,103,105,123,178,275,238,159,134,128,135,184,274,229,148,117,107,119,168,256,217,139,109,101,105,137,223,326,239,150,115,98,100,122,156,193,298,533,790,859,711,412,246,191,168,168,233,378,415,314,240,198,182,235,341,273,177,147,140,149,209,313,239,150,121,119,135,193,290,228,147,124,138,200,324,432,368,208,134,117,122,163,232,197,134,110,104,119,174,282,250,166,139,132,139,196,321,360,226,132,95,86,84,85,86,88,94,108,127,183,281,239,159,135,130,138,189,283,239,160,135,131,141,197,313,297,175,119,108,125,187,318,394,283,185,154,157,216,339,393,278,180,146,145,192,284,244,164,138,131,137,187,278,230,146,110,92,85,83,83,84,86,93,107,128,183,274,219,138,111,110,126,182,284,244,162,136,129,136,186,274,219,138,111,110,127,183,286,246,163,136,130,138,191,294,265,198,221,338,508,543,462,307,198,158,140,140,189,280,230,148,116,105,116,166,257,216,139,113,115,137,204,334,387,271,177,145,143,190,275,220,139,112,110,126,181,279,241,160,135,129,137,188,278,221,141,114,113,129,187,285,226,140,109,104,120,180,308,401,331,201,138,134,181,273,229,149,122,118,130,181,276,240,162,139,135,145,203,310,259,170,141,133,140,194,301,329,307,335,263,209,228,284,221,140,112,111,127,181,271,224,147,128,156,248,377,380,248,151,116,112,125,177,270,228,148,117,107,118,168,261,221,142,115,112,126,187,322,430,381,200,152,134,176,293,385,313,180,129,125,174,294,375,279,195,145,141,181,257,220,147,121,115,133,201,346,473,347,217,169,162,214,323,368,267,179,151,152,194,261,212,141,117,117,132,183,268,239,169,150,152,166,223,323,356,257,171,140,138,180,262,247,175,140,131,140,186,264,234,164,144,142,152,198,271,226,154,134,134,147,204,313,357,267,184,154,153,196,275,240,168,142,131,134,180,262,223,156,145,192,306,410,413,334,201,133,120,131,182,267,214,137,111,108,124,179,290,347,256,172,142,139,182,263,249,198,203,200,190,225,287,240,165,135,118,108,109,124,157,188,197,188,187,243,339,262,164,128,123,139,197,315,389,355,282,233,226,270,347,342,266,238,327,541,637,544,343,215,166,134,115,109,106,104,106,121,156,204,319,527,386,216,144,108,94,91,92,95,99,107,112,128,186,299,253,167,150,190,310,435,350,227,183,226,356,481,492,459,345,202,137,125,136,189,273,229,160,137,127,137,187,285,292,225,178,132,104,95,93,91,93,104,129,163,243,379,316,222,224,347,745,1222,695,294,173,144,141,153,207,308,268,182,156,151,163,230,369,430,305,198,158,152,195,274,222,147,122,117,136,201,332,405,308,210,173,170,233,372,369,240,183,188,197,243,333,269,173,136,123,134,188,288,250,171,150,153,172,248,392,410,279,185,153,154,209,313,270,184,157,148,155,211,309,267,199,211,283,480,930,1570,1198,437,210,144,137,179,266,273,205,157,137,119,110,109,110,116,140,180,172,148,125,104,95,93,94,93,89,85,83,82,82,82,82,83,86,90,92,94,98,105,150,250,267,146,109,101,107,148,247,282,160,129,125,126,172,281,305,169,163,168,181,208,236,193,141,124,121,126,158,208,188,142,130,134,146,189,263,307,243,171,149,155,208,310,342,250,167,137,140,182,256,228,158,130,112,102,99,101,105,106,108,113,132,181,258,238,173,148,150,165,205,269,259,216,224,264,259,265,298,242,171,150,149,161,215,316,362,290,211,179,176,219,303,317,272,255,253,260,288,312,235,157,128,119,132,185,283,254,174,148,141,148,193,271,259,215,226,211,185,217,287,246,178,172,230,361,467,456,367,242,180,175,178,211,274,234,168,161,214,339,435,394,268,163,117,101,95,93,92,92,91,91,91,91,91,91,92,94,102,122,154,219,323,358,265,186,168,181,229,298,246,169,148,147,158,208,296,290,204,161,164,178,224,311,347,267,188,160,158,199,270,228,153,123,108,101,100,101,104,105,107,108,108,107,104,102,101,101,101,101,101,101,102,103,106,113,119,118,112,104,101,100,101,102,101,100,99,98,99,101,103,104,106,109,112,119,134,148,151,149,145,142,134,119,109,105,101,97,96,98,102,106,112,124,140,156,193,196,164,147,133,114,102,99,102,108,114,123,137,145,140,127,117,114,111,108,107,108,110,111,112,112,112,113,115,119,122,125,132,139,147,164,200,300,447,389,252,184,160,143,140,172,266,360,264,170,136,123,120,122,125,133,166,268,539,839,562,289,183,149,139,135,131,123,114,109,109,110,114,129,171,231,280,388,594,563,429,300,197,159,176,200,173,148,132,117,108,103,101,103,108,117,122,121,114,107,112,140,215,309,261,184,148,127,122,130,149,161,166,173,179,179,164,142,132,128,128,131,143,165,178,182,230,487,978,1521,978,424,249,212,208,216,252,338,400,292,193,159,153,185,281,380,284,185,146,128,123,125,129,130,125,120,120,128,151,183,213,265,280,233,201,181,166,165,199,252,238,207,185,167,165,187,177,144,131,126,124,123,125,132,144,185,286,389,292,191,152,133,127,126,127,127,129,133,135,133,124,114,110,110,112,115,115,115,115,115,114,113,114,115,117,121,127,145,183,276,414,390,253,169,141,135,127,120,118,116,115,114,113,112,112,112,111,112,113,116,119,121,123,125,126,122,116,114,115,118,121,126,144,163,158,147,137,125,120,123,133,141,141,133,123,118,116,115,114,114,115,117,119,120,126,134,135,128,119,115,118,126,139,182,290,403,297,191,149,128,123,124,128,130,128,124,125,147,218,349,478,799,1421,1160,807,464,238,155,134,128,126,125,122,120,120,121,123,125,124,120,114,111,110,109,108,109,113,117,119,119,117,117,119,127,138,144,144,142,148,185,281,377,288,192,154,136,129,126,121,117,116,118,120,120,117,113,111,113,117,121,121,118,115,113,111,109,108,109,113,119,122,125,130,140,178,273,361,260,166,131,122,121,124,129,132,132,131,129,127,120,113,109,107,106,104,104,104,104,105,106,110,113,120,133,150,165,193,192,191,246,365,422,309,207,174,176,231,332,284,194,169,170,186,251,362,301,202,174,174,190,261,397,455,329,218,179,178,230,323,290,218,211,246,253,281,345,310,247,253,260,244,269,330,283,208,196,243,329,420,431,306,200,155,138,147,202,304,273,187,160,155,165,221,316,330,186,144,141,153,206,318,336,193,151,172,268,419,473,401,240,211,285,514,578,533,370,246,212,213,234,315,460,501,348,227,189,191,259,381,297,182,143,140,161,237,393,401,238,160,149,168,239,367,312,207,176,172,185,260,394,324,217,194,221,238,286,385,330,225,189,178,186,254,380,316,205,160,132,115,110,111,113,116,129,157,195,285,439,355,224,172,140,120,115,118,122,126,135,153,179,254,383,339,248,249,303,420,551,572,466,282,186,163,173,239,355,296,194,159,156,173,242,367,317,214,185,184,199,264,364,296,203,181,204,245,320,446,497,370,247,196,179,212,319,432,328,232,229,273,348,425,350,250,229,244,274,342,445,402,250,178,181,220,297,397,340,252,258,338,445,546,669,747,537,349,301,317,392,508,523,372,253,221,232,303,417,336,221,186,179,191,261,390,336,228,195,191,204,277,400,336,225,183,172,182,250,380,327,213,165,146,160,226,349,308,208,177,170,182,254,387,339,243,222,209,204,265,385,323,215,186,187,206,286,433,390,273,232,217,222,287,394,321,215,183,177,189,264,424,450,311,226,198,200,267,390,342,244,216,207,209,260,361,310,210,182,181,197,277,431,483,343,229,189,187,241,352,313,210,165,148,167,238,366,329,227,197,197,213,280,389,327,224,191,183,193,261,397,395,268,201,189,200,262,395,402,250,172,157,173,244,385,433,417,507,458,344,356,422,324,210,166,140,124,118,115,111,112,124,150,187,274,429,371,247,202,181,182,242,350,298,210,193,211,228,290,409,336,218,187,220,333,483,484,328,213,169,142,127,121,120,119,120,127,140,168,242,364,315,232,192,188,250,413,578,642,595,290,184,172,232,378,521,478,306,233,168,147,146,138,133,134,151,193,293,420,369,239,175,161,174,229,326,296,200,154,136,127,129,136,135,128,131,143,164,226,329,288,201,175,172,185,255,379,317,214,181,174,185,251,376,364,293,288,251,200,176,169,164,155,150,158,151,140,136,135,136,144,160,184,247,344,305,220,195,195,209,267,356,298,204,168,149,137,136,142,151,154,146,128,117,115,120,128,141,193,265,272,299,358,307,233,241,320,450,770,1492,1074,557,346,268,305,412,472,415,308,257,272,269,293,351,299,210,171,147,136,140,142,137,132,130,137,159,225,340,302,208,179,174,185,250,371,436,450,432,316,242,267,334,279,198,171,153,136,136,143,138,119,105,106,115,121,124,127,130,130,126,122,123,126,130,138,161,202,279,367,403,309,215,191,196,219,305,491,720,995,1559,1293,721,489,317,197,147,134,130,128,129,133,137,140,147,153,149,146,149,151,147,144,150,171,233,337,300,213,188,188,203,259,346,294,204,169,150,140,136,136,134,133,130,126,124,130,138,140,140,146,158,179,244,356,369,338,448,634,541,458,427,320,224,190,176,180,239,357,363,246,179,164,174,232,333,309,243,242,230,214,259,351,297,203,175,171,183,245,356,378,346,353,289,235,265,341,293,207,179,172,181,242,353,366,281,210,183,186,238,323,277,196,171,167,177,232,330,290,201,165,144,131,127,127,127,130,143,170,206,289,434,479,457,478,387,316,346,441,387,270,213,167,138,130,130,131,133,146,193,308,408,287,155,101,85,81,80,80,80,80,80,80,80,80,80,80,80,81,83,94,111,123,145,177,196,218,303,442,523,542,517,407,291,249,219,252,358,256,205,178,201,270,454,835,698,417,301,235,203,213,246,227,181,166,164,174,221,297,264,192,167,159,163,202,261,234,178,160,156,161,195,247,233,193,185,181,179,206,261,257,227,239,223,192,205,242,223,177,155,140,130,126,125,123,123,123,124,126,129,139,152,158,153,140,131,134,152,176,193,204,221,234,224,185,147,129,125,124,125,129,138,149,159,181,247,376,575,647,419,233,160,141,136,142,163,194,229,333,486,459,466,537,415,273,220,193,189,238,324,282,206,188,198,235,358,604,588,403,271,204,212,305,482,464,308,208,167,147,140,137,136,137,146,151,159,190,244,242,183,144,130,125,124,126,130,134,138,148,167,201,243,222,176,159,154,159,194,248,232,183,166,162,167,199,246,222,170,149,137,129,126,126,126,126,127,129,133,149,193,256,311,406,356,241,195,168,144,133,134,142,156,193,246,224,172,155,152,158,192,243,224,176,162,166,180,225,293,262,196,174,169,178,227,330,474,633,581,385,297,343,500,835,1414,1266,581,355,359,559,1056,1388,1012,483,286,238,232,233,229,208,171,152,170,242,360,379,285,219,189,206,249,243,204,183,169,167,198,251,256,222,199,175,168,210,380,955,1972,2069,1134,660,562,662,839,861,585,326,237,267,379,587,962,1912,3936,2858,1418,732,394,249,200,174,167,195,242,225,177,156,144,136,133,134,134,137,153,200,289,351,313,238,197,204,227,266,304,301,257,218,220,225,211,218,243,217,174,168,199,262,308,300,242,183,161,153,157,190,242,227,179,161,155,159,190,238,219,175,171,189,217,243,276,255,177,159,156,155,186,255,301,295,239,189,179,224,326,370,467,304,194,167,198,263,218,149,133,140,161,224,336,288,192,160,149,153,198,279,305,234,167,144,146,185,252,223,164,145,131,116,109,108,107,107,112,118,131,170,231,207,153,137,136,145,187,257,278,219,163,150,160,194,240,209,154,136,132,138,173,229,206,153,136,133,140,176,234,211,157,139,136,142,179,244,264,262,344,503,572,453,356,246,164,132,125,133,169,227,206,152,135,132,139,176,235,210,154,136,134,142,182,244,218,162,148,159,202,275,315,275,189,139,131,143,180,231,190,132,119,125,140,182,246,251,196,148,134,138,174,231,207,153,135,131,138,173,229,206,153,137,137,148,191,265,289,228,168,152,160,209,307,415,551,1019,2934,7809,16475,40747,35856,11053,4173,1603,795,518,394,317,285,361,514,568,454,366,279,226,253,305,329,336,317,245,178,154,147,153,193,255,207,140,122,124,134,172,229,207,154,138,138,147,187,246,209,147,127,129,145,187,247,217,155,130,116,107,104,103,103,105,110,120,136,177,236,207,151,133,132,143,181,242,219,161,142,136,141,177,236,210,152,129,116,107,105,104,104,105,109,118,132,170,228,205,152,135,132,139,177,237,211,155,136,131,136,170,221,193,141,121,120,131,169,225,202,158,165,215,304,359,336,285,223,169,138,118,111,109,108,109,113,120,133,172,233,211,156,138,133,140,177,237,218,173,178,217,315,411,367,264,185,156,142,142,174,230,212,161,142,134,137,171,227,204,151,134,131,137,171,221,192,147,153,205,281,317,318,306,300,286,224,181,198,247,246,220,222,195,159,153,198,262,255,169,138,118,113,125,149,165,163,144,127,124,135,154,166,159,144,145,194,299,299,191,132,117,121,163,243,229,183,210,260,239,242,287,297,215,143,118,116,150,213,184,128,111,111,120,168,254,214,142,119,113,120,164,253,289,293,431,691,563,422,340,227,150,125,116,120,160,230,197,133,109,95,86,83,81,80,80,84,94,109,149,214,186,127,105,93,85,81,78,75,75,79,89,104,144,210,181,125,108,104,110,147,212,183,126,108,104,110,147,211,183,128,113,120,164,250,300,252,157,107,98,106,143,208,187,138,135,160,229,318,345,332,283,200,159,187,258,283,207,140,117,109,113,149,212,183,126,109,105,112,149,213,184,128,113,116,129,173,252,277,203,139,118,120,157,231,230,151,108,101,111,149,212,189,138,131,149,197,271,295,222,155,130,121,123,158,218,185,127,110,108,116,155,223,198,147,146,175,234,295,298,234,170,147,139,143,177,232,207,154,138,137,145,183,241,214,157,140,139,148,189,255,229,168,148,142,148,190,270,308,292,251,195,168,195,259,278,242,209,189,184,233,327,343,253,178,156,159,194,246,215,158,142,144,156,198,260,233,174,155,152,160,200,269,290,228,167,148,152,186,239,211,156,139,137,146,186,258,289,270,239,196,176,199,241,210,157,142,143,153,191,251,230,175,156,151,158,199,270,291,230,172,161,175,211,259,246,202,183,176,178,210,262,260,224,200,179,174,209,280,311,288,258,221,196,216,258,220,164,157,180,208,239,263,219,163,148,152,165,208,281,278,202,164,186,242,285,299,266,220,211,222,255,180,180,175,209,264,275,250,309,275,169,119,120,147,160,150,151,195,268,271,273,303,366,526,1027,2403,2158,1132,178,186,174,144,118,106,100,99,107,108,87,66,57,57,65,81,95,91,85,88,99,113,137,154,137,115,108,112,134,180,214,180,138,115,99,90,95,103,99,93,98,113,141,197,278,325,259,188,153,138,140,136,109,86,75,70,69,74,84,94,107,140,200,269,357,404,337,277,266,282,314,380,408,317,229,175,136,111,105,103,92,73,57,47,46,52,64,73,79,89,105,132,153,151,147,147,156,189,252,350,414,333,240,173,129,110,111,118,120,125,154,210,279,372,413,322,236,183,148,129,128,133,139,150,178,232,327,493,617,491,347,258,193,146,124,112,97,76,59,53,57,71,87,87,73,63,62,68,83,99,96,87,85,88,94,110,122,110,92,82,82,92,107,117,118,117,129,154,187,238,269,221,165,129,106,97,103,114,111,101,94,89,87,90,91,80,64,51,44,45,52,60,53,44,43,46,51,64,80,76,62,58,59,63,77,99,110,114,126,122,111,112,115,101,83,76,80,96,118,128,121,101,85,84,93,115,135,124,96,74,67,68,81,100,92,73,65,63,67,83,105,101,83,75,73,75,87,97,92,77,65,61,64,75,83,74,63,59,60,63,73,80,72,63,62,65,74,89,100,87,68,54,41,32,29,30,32,34,39,43,43,46,54,60,53,44,41,43,51,61,58,50,49,52,57,65,71,66,57,51,46,44,51,64,68,60,53,52,55,64,75,75,69,68,72,80,96,116,107,87,81,83,86,84,78,66,54,50,55,68,94,133,162,182,231,343,534,807,979,787,573,420,279,190,150,128,111,95,83,77,78,92,115,120,107,92,84,90,102,105,104,102,102,105,122,134,129,113,99,100,111,127,156,170,136,104,87,80,83,98,110,102,84,68,62,68,87,112,133,154,187,175,138,119,106,83,62,52,48,49,60,78,89,88,80,70,64,71,83,74,59,54,55,63,83,102,94,75,65,59,57,65,79,87,87,82,75,73,81,87,75,60,52,47,46,53,64,62,52,51,54,60,73,92,97,82,66,59,60,68,74,65,53,45,40,37,40,46,45,40,40,44,50,59,66,59,52,52,57,70,85,87,76,64,57,57,61,69,77,72,63,60,60,63,74,83,75,60,50,47,49,57,63,56,46,41,38,35,35,37,37,36,36,36,37,42,47,47,45,50,61,75,99,136,171,162,131,119,120,136,161,180,160,122,97,84,83,88,83,75,78,81,77,78,87,94,83,65,54,48,50,53,47,39,36,35,36,39,43,42,39,41,46,53,59,58,53,51,56,68,83,105,120,104,85,78,78,81,93,102,91,76,70,68,68,71,75,74,74,83,101,131,158,154,127,100,85,77,74,83,100,109,98,84,83,91,112,138,122,89,70,56,46,44,44,41,39,42,49,59,73,83,72,58,49,42,38,36,34,31,28,28,30,32,39,47,46,40,37,35,35,38,44,49,55,70,94,122,158,206,260,258,211,180,166,174,200,228,203,154,123,105,99,96,88,78,75,77,80,88,95,93,88,92,102,117,127,123,111,101,98,99,103,112,117,111,102,101,105,112,119,123,114,99,93,92,96,108,123,113,93,83,78,76,80,87,93,95,97,108,130,165,189,164,132,112,96,85,85,89,87,81,75,71,73,79,81,82,86,99,122,162,197,180,149,126,111,105,107,122,136,133,128,131,148,175,204,219,199,165,142,124,112,112,118,120,122,136,162,189,208,206,173,141,123,111,105,112,127,138,140,130,113,99,96,96,93,89,87,87,89,96,106,113,120,138,163,184,207,228,220,199,191,190,194,212,228,224,208,193,176,161,156,154,152,151,148,144,144,157,182,225,292,393,484,417,312,251,205,167,139,121,117,125,137,138,133,128,126,125,133,147,167,185,183,175,184,217,270,336,390,396,333,263,198,158,133,121,117,108,99,94,91,88,87,84,84,85,88,88,98,107,115,122,132,143,153,164,181,119,124,123,123,125,132,143,144,143,144,147,128,144,160,175,175,229,219,220,225,235,235,209,180,161,158,181,232,336,513,682,595,429,335,287,269,251,212,174,156,157,176,214,273,338,404,465,534,557,681,451,523,558,605,394,942,753,551,436,252,278,244,200,182,170,162,159,156,148,143,128,123,122,129,137,135,128,133,136,149,159,168,178,146,164,194,227,267,209,189,164,150,141,137,138,150,170,219,188,186,187,199,367,462,474,400,344,302,263,203,207,208,226,256,301,331,359,390,348,265,222,185,162,125,116,118,128,145,160,167,168,166,167,184,212,237,243,184,204,211,212,225,249,285,203,198,192,193,205,233,267,274,239,203,254,282,323,407,538,687,628,456,348,279,235,206,175,201,222,157,162,369,468,97,98,100,102,105,108,110,132,191,235,185,201,196,209,178,287,245,162,151,148,148,153,171,193,226,268,282,280,203,270,335,265,226,207,174,249,155,184,180,185,191,182,191,210,222,240,229,303,339,156,258,310,224,508,305,281,289,296,272,307,337,324,288,238,205,178,158,140,121,106,100,100,106,116,120,122,111,132,154,194,157,147,151,154,164,185,301,331,292,274,154,146,147,144,145,145,145,149,119,197,244,261,210,189,138,106,119,141,167,169,162,149,135,127,124,120,108,99,172,166,170,164,149,133,121,115,119,130,142,154,162,152,128,171,191,212,234,252,242,218,197,189,198,188,189,207,155,167,181,149,136,132,134,134,145,145,149,168,201,255,333,1032,1205,840,491,309,247,186,166,156,138,105,87,79,78,107,134,159,181,179,160,139,125,116,117,117,113,106,102,146,165,198,226,259,238,193,170,164,172,179,167,158,141,143,156,159,158,159,158,149,147,145,136,133,131,126,127,139,143,151,151,141,130,132,153,188,229,212,230,257,288,336,305,279,271,264,250,214,208,193,202,203,194,179,164,163,171,178,235,250,230,201,194,201,215,302,268,251,189,194,212,221,217,203,189,181,194,219,232,225,205,192,186,220,253,285,301,294,266,236,222,220,232,246,254,240,220,213,224,384,476,481,414,314,310,289,278,265,241,209,180,174,179,190,198,199,218,260,343,447,429,342,269,214,163,165,161,178,187,169,145,126,123,71,73,77,79,81,87,89,94,86,81,110,120,126,208,151,175,212,251,257,240,191,186,188,192,196,188,179,198,237,293,369,453,433,366,355,204,220,236,307,285,229,205,717,1008,1355,1558,1151,745,455,421,354,344,343,301,223,196,188,182,174,164,150,159,173,206,256,283,253,221,202,205,224,253,265,239,203,102,103,104,226,187,161,137,141,146,163,179,203,241,230,189,170,163,150,138,129,121,118,129,163,233,362,559,865,1320,2008,2787,2139,1154,636,402,293,248,194,145,108,82,65,57,55,57,91,70,59,53,52,62,84,100,114,132,132,119,127,170,208,208,228,234,278,420,553,761,794,581,408,177,69,142,163,190,243,325,433,617,832,695,480,378,309,240,297,335,360,359,410,371,303,278,293,351,422,439,370,295,269,257,225,194,173,146,123,113,112,119,127,132,124,113,116,129,150,162,150,137,131,138,105,216,225,226,228,231,227,219,219,219,213,213,218,220,225,242,271,299,327,291,277,242,214,199,199,207,220,237,261,293,328,334,289,254,225,237,201,203,199,194,191,189,187,188,188,182,181,189,196,205,225,252,275,265,245,230,221,210,199,202,210,221,221,214,199,188,182,182,191,192,191,190,189,190,194,199,202,203,207,212,213,214,215,213,212,220,226,193,195,194,193,188,188,191,192,171,163,169,175,178,182,182,184,189,190,187,189,193,191,185,178,175,178,230,262,298,354,458,618,918,1436,2268,3296,3103,2347,1956,1704,1455,1288,1199,956,727,636,589,485,376,311,275,267,294,320,333,315,312,330,426,534,694,792,857,984,1066,1151,1433,1872,1690,1274,1043,933,922,1094,1409,1547,1598,1676,1307,891,729,613,559,545,550,493,402,333,286,273,277,294,302,303,311,336,405,518,650,622,499,417,380,394,442,501,514,462,406,365,345,539,589,543,462,445,429,384,329,296,286,292,314,342,369,384,346,308,257,248,246,250,242,228,224,217,212,204,109,117,117,111,122,133,150,152,139,138,144,148,151,142,152,178,161,137,140,146,130,112,107,107,108,114,129,138,133,124,122,121,123,131,142,150,142,123,115,116,131,134,136,157,174,175,169,145,122,117,127,147,123,116,123,136,134,131,132,118,115,201,736,1213,872,899,276,124,87,88,98,113,124,127,142,213,362,263,173,168,154,139,214,448,259,143,112,84,68,94,177,182,139,123,102,84,86,99,114,129,133,99,71,73,92,115,136,142,96,71,75,109,192,244,171,140,144,147,156,210,344,511,226,141,408,1650,4069,4944,9186,9208,2732,715,383,326,467,651,312,185,193,261,252,189,154,130,126,138,188,269,447,818,417,252,303,504,362,225,208,176,143,96,96,108,192,526,248,119,97,140,309,559,255,143,145,272,1155,1087,623,544,226,130,136,195,213,219,303,208,141,224,736,1017,359,196,140,115,145,163,139,157,202,158,119,153,276,356,372,489,230,130,132,188,234,313,514,250,136,124,154,189,282,506,237,134,143,231,299,300,392,236,148,189,336,502,864,1970,685,225,141,286,378,715,2265,991,471,385,541,654,736,1096,501,269,249,330,334,288,295,250,198,212,261,265,254,272,243,204,214,262,293,299,288,234,181,111,145,171,221,331,246,153,142,162,183,204,237,278,198,254,212,204,303,559,279,168,222,412,317,211,217,153,106,126,202,284,335,357,193,117,115,147,194,265,366,237,164,250,709,1758,1696,1155,384,230,298,506,255,136,108,99,97,266,944,628,303,206,153,130,184,375,369,264,291,173,109,125,201,209,171,197,167,123,132,174,192,244,403,222,130,147,227,270,381,748,413,206,171,207,204,204,295,233,130,269,58,103,133,61,77,101,134,62,94,142,79,79,84,125,61,105,153,123,93,89,146,136,109,126,123,84,92,144,162,196,302,372,430,481,528,570,610,5500,7548,9344,10994,12543,14016,15429,16792,18113,19399,20652,21877,23077,24255,25411,26548,27668,28772,29860,30934,31995,33043,34080,35105,36120,37124,38119,39105,40082,41051,42012,42965,43911,44849,45781,46706,47625,48537,49444,50344,51240,52129,53014,53893,54768,55637,56502,57362,58218,59070,59917,60760,61599,62434,63266,64093,64917,65737,66554,67368,68177,68984,69788,70588,71385,72179,72970,73758,74544,75326,76106,76883,77657,78428,79197,79964,80728,81489,82248,83005,83759,84511,85261,86008,86754,87497,88237,88976,89713,90448,91180,91911,92639,93366,94091,94814,95535,96254,96971,97686,98400,99112,99822,100531,101238,101943,102646,103348,104048,104747,105444,106139,106833,107526,108216,108906,109594,110280,110965,111649,112331,113012,113691,114369,115046,115721,116395,117067,117739,118409,119077,119745,120411,121076,121740,122402,123063,123723,124382,125040,125696,126352,127006,127659,128311,128962,129612,130260,130908,131554,132199,132844,133487,134129,134770,135410,136050,136688,137325,137961,138596,139230,139863,140495,141127,141757,142386,143014,143642,144268,144894,145519,146142,146765,147387,148008,148629,149248,149867,150484,151101,151717,152332,152946,153560,154172,154784,155395,156005,156614,157223,157831,158438,159044,159649,160254,160858,161461,162063,162665,163265,163866,164465,165063,165661,166258,166855,167451,168046,168640,169233,169826,170419,171010,171601,172191,172780,173369,173957,174545,175131,175718,176303,176888,177472,178055,178638,179220,179802,180383,180963,181543,182122,182700,183278,183855,184432,185008,185583,186158,186732,187306,187879,188451,189023,189594,190165,190735,191305,191874,192442,193010,193577,194144,194710,195276,195841,196405,196969,197532,198095,198658,199219,199781,200341,200902,201461,202021,202579,203137,203695,204252,204809,205365,205920,206475,207030,207584,208138,208691,209243,209795,210347,210898,211449,211999,212548,213098,213646,214195,214742,215290,215837,216383,216929,217474,218019,218564,219108,219652,220195,220738,221280,221822,222363,222904,223444,223985,224524,225063,225602,226140,226678,227216,227753,228290,228826,229362,229897,230432,230966,231500,232034,232567,233100,233633,234165,234697,235228,235759,236289,236819,237349,237878,238407,238935,239463,239991,240518,241045,241572,242098,242624,243149,243674,244199,244723,245247,245770,246293,246816,247338,247860,248382,248903,249424,249945,250465,250985,251504,252023,252542,253060,253578,254096]),
sourceDate:"2026-12-17",
sourceFiles:Object.freeze({"eopc04_20u24.1962-now.txt":"9737b55922d034ee2f92919b51d5b0fed3d7be00e4a702a5d06e4fb8ad7821f6","finals2000A.daily.extended":"f65ee4820e0c59aecade1abf4ce45be069d761e750b6c1c1c7d4532ca5913876","finals2000A.daily":"5a3ad03d4a578f5ffe11dc63813c56425350aaaa158629f7075bf3fe4521401d","finals2000A.all":"74671baa82f08f085e122d98692ffd94e716f3329aef1d7187bb755d9ed77a7d","readme.finals2000A":"3efb2c610012360391aed5c057489ff74539b78494a66b7f9b342d1843db9254"})
});
/* EOP_DATA_END */
/* TIME_SCALES_BEGIN */
// Civil-JD retains the application calendar axis; TT is always derived independently.
// Post-1972 TAI-UTC table: USNO; IERS C72 says no 2026 December leap second.
const ANP_DAY=86400, ANP_TAI_START=2441317.5, ANP_BULLETIN_END=2461406.5;
const ANP_MJD=2400000.5, ANP_AUTODELTAT=-1e-10;
const ANP_LEAP_DATES=Object.freeze([2441317.5,2441499.5,2441683.5,2442048.5,2442413.5,2442778.5,2443144.5,2443509.5,2443874.5,2444239.5,2444786.5,2445151.5,2445516.5,2446247.5,2447161.5,2447892.5,2448257.5,2448804.5,2449169.5,2449534.5,2450083.5,2450630.5,2451179.5,2453736.5,2454832.5,2456109.5,2457204.5,2457754.5]);
function anpTaiOffset(j){
 for(let i=ANP_LEAP_DATES.length-1;i>=0;i--)if(j>=ANP_LEAP_DATES[i])return 10+i;
 return null;
}
function anpEopStatus(data,m){
 return m<=data.finalEndMjd?"C04":m<=data.rapidEndMjd?"RAPID":"PREDICTED";
}
function anpEopSample(data,j){
 if(!data||!Number.isFinite(j))return null;
 const mjd=j-ANP_MJD,m=Math.floor(mjd),f=mjd-m,i=m-data.startMjd;
 if(i<0||i>=data.dut1.length||(f>0&&i+1>=data.dut1.length))return null;
 const a=data.dut1[i]/1e7,s0=data.sigma[i]/1e7;
 if(f===0)return {dut1:a,sigma:s0,status:anpEopStatus(data,m)};
 const b=data.dut1[i+1]/1e7,leap=anpTaiOffset(m+1+ANP_MJD)-anpTaiOffset(m+ANP_MJD);
 // Interpolate the continuous UT1−TAI series over the actual SI day length.
 // The civil clock axis does not represent the inserted 23:59:60.
 const w=f*ANP_DAY/(ANP_DAY+leap);
 return {dut1:a+(b-a-leap)*w,sigma:Math.max(s0,data.sigma[i+1]/1e7),status:anpEopStatus(data,m+1)};
}
function createCivilEngine(raw,eop=null){
 const modelDelta=u=>{
   const d=raw.swe_deltat_ex(u,2);
   if(!Number.isFinite(d))throw Error("ΔT verisi geçersiz.");
   return d;
 };
 function modelUT(j,tt){
   let u=j;
   for(let i=0;i<4;i++){const next=tt-modelDelta(u);if(next===u)break;u=next;}
   return u;
 }
 const cache=new Map();
 function timeScales(j){
   if(!Number.isFinite(j))throw Error("Geçersiz Jülyen zamanı.");
   if(cache.has(j))return cache.get(j);
   const tai=anpTaiOffset(j),sample=anpEopSample(eop,j);
   let tt,ut1,mode,deltaT,dut1;
   if(tai===null){
     ut1=j;tt=ut1+modelDelta(ut1);mode="Tarihsel UT1 varsayımı";dut1=0;deltaT=(tt-ut1)*ANP_DAY;
   }else{
     tt=j+(tai+32.184)/ANP_DAY;
     if(sample){
       dut1=sample.dut1;ut1=j+dut1/ANP_DAY;deltaT=tai+32.184-dut1;
       mode=sample.status==="C04"?"IERS C04 · kesinleşmiş günlük veri":sample.status==="RAPID"?"IERS A · hızlı gözlemsel veri":"IERS A · tahmin";
       if(j>=ANP_BULLETIN_END)mode+=" · TAI−UTC 37 s varsayımı";
     }else{
       ut1=modelUT(j,tt);dut1=(ut1-j)*ANP_DAY;deltaT=(tt-ut1)*ANP_DAY;
       mode=eop?"Swiss ΔT modeli · IERS veri aralığı dışında":j>=ANP_BULLETIN_END?"Gelecek UTC varsayımı · TAI−UTC 37 s":"UTC · sabit TAI tablosu";
       if(eop&&j>=ANP_BULLETIN_END)mode+=" · TAI−UTC 37 s varsayımı";
     }
   }
   // Keep the preceding adapter's shape in explicit model-only repeat tests.
   const v=Object.freeze({civil:j,tt,ut1,tai,dut1,deltaT,mode,...(eop?{eopStatus:sample?.status??null,eopSigma:sample?.sigma??null}: {})});
   if(cache.size>=8192)cache.delete(cache.keys().next().value);
   cache.set(j,v);
   return v;
 }
 const firstModelUT1=modelUT(ANP_TAI_START,ANP_TAI_START+42.184/ANP_DAY);
 function modelInverse(u){
   if(u<firstModelUT1)return u;
   const tt=u+modelDelta(u);
   for(let i=ANP_LEAP_DATES.length-1;i>=0;i--){
     const start=ANP_LEAP_DATES[i],after=start+(42.184+i)/ANP_DAY;
     if(tt>=after)return tt-(42.184+i)/ANP_DAY;
     if(i>0&&tt>=start+(41.184+i)/ANP_DAY)throw Error("Olay artık saniyeye denk geliyor; sivil saat ekseni 23:59:60 gösteremez.");
   }
   throw Error("1972 zaman ölçeği geçişinde olay belirsiz.");
 }
 function ut1ToCivil(u){
   if(!Number.isFinite(u))throw Error("Geçersiz UT1 olay zamanı.");
   if(u===0)return 0;
   if(!eop)return modelInverse(u);
   const candidates=[];
   const near=Math.floor(u-ANP_MJD);
   for(let m=near-1;m<=near+1;m++){
     const i=m-eop.startMjd;
     if(i<0||i>=eop.dut1.length)continue;
     const day=m+ANP_MJD,a=eop.dut1[i]/1e7,base=day+a/ANP_DAY;
     if(u<base)continue;
     if(i===eop.dut1.length-1){
       if(u===base)candidates.push(day);
       continue;
     }
     const b=eop.dut1[i+1]/1e7,leap=anpTaiOffset(day+1)-anpTaiOffset(day);
     const slope=(b-a-leap)/(ANP_DAY+leap);
     const end=day+1+(a+slope*ANP_DAY)/ANP_DAY;
     if(u>=end)continue;
     const c=day+(u-base)/(1+slope);
     if(c>=day&&c<day+1&&Math.abs(timeScales(c).ut1-u)<=1e-9)candidates.push(c);
   }
   let backup=null;
   try{
     const c=modelInverse(u);
     if(!anpEopSample(eop,c)&&Math.abs(timeScales(c).ut1-u)<=1e-9)backup=c;
   }catch{}
   // The 1972 historical convention meets actual UTC at the first observed instant.
   // Prefer the post-1972 UTC definition in its small overlapping interval.
   if(backup!==null&&!(candidates.length&&backup<ANP_TAI_START))candidates.push(backup);
   if(!candidates.length)throw Error("UT1 olayı artık saniyeye veya IERS/model veri sınırına denk geliyor; tek sivil saat yok.");
   if(candidates.some(c=>Math.abs(c-candidates[0])>1e-9))throw Error("UT1 olayı IERS/model geçişinde belirsiz; tek sivil saat yok.");
   return candidates[0];
 }
 // Swiss UT-based routines internally use Delta T to obtain TT. Set measured/
 // predicted Delta T for one synchronous native call only. Never leak global state.
 function withDelta(v,fn){
   if(!v.eopStatus)return fn();
   raw.swe_set_delta_t_userdef(v.deltaT/ANP_DAY);
   try{return fn()}finally{raw.swe_set_delta_t_userdef(ANP_AUTODELTAT);}
 }
 const ttCall=name=>(j,...args)=>{const v=timeScales(j);return withDelta(v,()=>raw[name](v.tt,...args));};
 const utCall=name=>(j,...args)=>{const v=timeScales(j);return withDelta(v,()=>raw[name](v.ut1,...args));};
 // Native searches can find an event far from their start. Re-evaluate with the
 // EOP delta T at the returned event, retaining original UT1 search start.
 function nativeEvent(name,j,args,pick){
   const start=timeScales(j);
   if(!eop)return raw[name](start.ut1,...args);
   let context=start;
   for(let i=0;i<6;i++){
     const a=withDelta(context,()=>raw[name](start.ut1,...args)),u=pick(a);
     if(!Number.isFinite(u)||u===0)throw Error("Swiss olay zamanı eksik.");
     const next=timeScales(ut1ToCivil(u));
     if((!next.eopStatus&&!context.eopStatus)||
       (next.eopStatus&&context.eopStatus&&Math.abs(next.deltaT-context.deltaT)<0.00001))return a;
     context=next;
   }
   throw Error("Olay zamanı ΔT yinelemesi yakınsamadı.");
 }
 const timeArray=a=>Object.assign(a.map(u=>u===0?0:ut1ToCivil(u)),Object.hasOwn(a,"flags")?{flags:a.flags}:{});
 const eventArray=name=>(j,...args)=>timeArray(nativeEvent(name,j,args,a=>a[0]));
 return Object.freeze({
   timeScales,ut1ToCivil,
   eopInfo:eop?Object.freeze({startMjd:eop.startMjd,finalEndMjd:eop.finalEndMjd,rapidEndMjd:eop.rapidEndMjd,endMjd:eop.endMjd,sourceDate:eop.sourceDate}):null,
   wasm:raw.wasm,
   swe_version:raw.swe_version.bind(raw),
   swe_get_planet_name:raw.swe_get_planet_name.bind(raw),
   swe_set_sid_mode:raw.swe_set_sid_mode.bind(raw),
   swe_calc_ut:ttCall("swe_calc"),
   swe_calc:raw.swe_calc.bind(raw), // explicit TT geometric JPL check
   swe_fixstar2_ut:(name,j,...args)=>{const v=timeScales(j);return withDelta(v,()=>raw.swe_fixstar2(name,v.tt,...args));},
   swe_pheno_ut:ttCall("swe_pheno"),
   swe_get_ayanamsa_ex_ut:ttCall("swe_get_ayanamsa_ex"),
   swe_get_ayanamsa_ex_checked_ut:ttCall("swe_get_ayanamsa_ex_checked"),
   swe_houses_ex:utCall("swe_houses_ex"),
   swe_sidtime:utCall("swe_sidtime"),
   swe_azalt:utCall("swe_azalt"),
   swe_rise_trans:(j,...args)=>ut1ToCivil(nativeEvent("swe_rise_trans",j,args,a=>a)),
   swe_lun_eclipse_when:eventArray("swe_lun_eclipse_when"),
   swe_sol_eclipse_when_glob:eventArray("swe_sol_eclipse_when_glob"),
   swe_lun_eclipse_when_loc:(j,...args)=>{const a=nativeEvent("swe_lun_eclipse_when_loc",j,args,v=>v.data[0]);return {...a,data:timeArray(a.data)};},
   swe_sol_eclipse_when_loc:(j,...args)=>{const a=nativeEvent("swe_sol_eclipse_when_loc",j,args,v=>v.eclipseContactTimes[0]);return {...a,eclipseContactTimes:timeArray(a.eclipseContactTimes)};}
 });
}
/* TIME_SCALES_END */
  sw = createCivilEngine(engine,ANP_EOP_DATA);
} catch (e3) {
  sw = null;
  $("sub").textContent = "Motor başlatılamadı · " + e3.message.slice(0, 180);
  console.error(e3);
}

/* REFERENCE_REGISTRY_BEGIN */
const profileVersion="ANP-KAYNAK-1.0";
const sourceEntries=[
 // id, author/institution, title, edition, evidence/status, locator (one saved copy or public official source), public URL
 ["JPL","NASA/JPL · R. S. Park ve ark.","DE440 / DE441","2021, AJ 161:105","Astronomik referans; Denetim 16'da 3 yayımlanmış Mars örneği","Web","https://ssd.jpl.nasa.gov/doc/de440_de441.html"],
 ["SWISS","Astrodienst","Swiss Ephemeris · programcı kılavuzu","2.10.04 dokümanı; uygulama 2.10.03","Hesap motoru; kaynak/motor sürüm farkı açık","Web","https://www.astro.com/swisseph/swephprg.htm"],
 ["IERS","IERS","Conventions ve Earth Orientation Parameters","Güncel resmi standart","Denetim 18: C04 gözlemleri + IERS A hızlı veri/tahmin; günlük örnekler çevrimdışı","Web","https://www.iers.org/iers/en/dataproducts/conventions/conventions"],
 ["USNO","US Naval Observatory","Astronomik koordinatlar ve Air Almanac","Resmi astronomik veri","Ufuk, ekvator, saat açısı; bağımsız kontrol","Web","https://aa.usno.navy.mil/publications/aira"],
 ["WITTE","Alfred Witte · Hamburg Okulu","Rules for Planetary Pictures","Yüklenen nüsha; edisyon kontrolü açık","PDF s.20–23 Denetim 16; diğer resimler ve 22,5° açık","Alfred Witte – Rules for Planetary Pictures(4).pdf","https://witte-verlag.com/international-books/english/48-rules-for-planetary-pictures.html"],
 ["NIG","Hans Niggemann","Uranian Astrology","Yüklenen nüsha; edisyon açık","Kadran ve öngörü; OCR/sayfa denetimi açık","Uranian Astrology (Hans Niggemann)(2).pdf",""],
 ["PERCH","Carl Perch, Ludwig Rudolph, Herbert Pauls ve diğerleri","The Principles of the Uranian System of Astrology","Yüklenen nüsha","Hamburg Okulu; OCR/sayfa denetimi açık","The Principles of the Uranian System of Astrology (Carl Perch, Ludwig Rudolph, Herbert Pauls etc.)(2).pdf",""],
 ["UBOOK","Uranyen Kitapçık","Uranyen Kitapçık","Yüklenen nüsha","PDF s.8 orb karşılaştırması; ana Witte kuralının yerine geçmez","URANYEN KİTAPÇIK(2).pdf",""],
 ["BEACON","The Uranian Beacon for 21st Century","Uranian Astrology and Cosmobiology","13 sayfalık yüklenen metin","İkincil tarihsel bağlam; hesaplama onayı değil","Uranian Astrology and Cosmobiology.pdf",""],
 ["AQUARIUS","Aquarius (editör)","Vereinfachte Astrologie · Neue Technik zu den uralten Methoden","Yüklenen Almanca nüsha; tarihi açık","PDF s.3–5 eser kimliği; yöntem denetimi açık","26398.pdf",""],
 ["EB-COSI","Reinhold Ebertin","The Combination of Stellar Influences","Yüklenen nüsha; edisyon açık","Kozmobiyoloji ve orta nokta; OCR/sayfa denetimi açık","The Combination of Stellar Influences (Astrology) (Reinhold Ebertin)(2).pdf","https://astrologers.com/product/combination-of-stellar-influences/"],
 ["EB-APPL","Reinhold Ebertin","Applied Cosmobiology","4. baskı","PDF s.29 bağlamsal orb; Denetim 16","Applied Cosmobiology (4th Edition) (Reinhold Ebertin)(3).pdf",""],
 ["EB-CONTACT","Reinhold Ebertin","The Contact Cosmogram","1974 İngilizce çeviri","1974, Linda Kratzsch; s.9–11,25,28 incelendi; 45/135° ve 1° olağan orb; istisna ve tam yöntem açık","The Contact Cosmogram (Reinhold Ebertin)(2).pdf",""],
 ["EB-SA","Reinhold Ebertin · Astrodienst yöntem açıklaması","Ebertin’s Life Diagram, Solar Arc Directions","Özgün kitap edisyonu teyit edilecek","Yöntem/teknik tarif; tam hesap ve zaman örneği kabulü açık","Web","https://www.astro.com/faq/fq_fh_owspez_f.htm?lang=e&nho2=7"],
 ["EB-TRANS","Reinhold Ebertin","Transits: What Days Favor You","Yüklenen nüsha","PDF s.26 orta nokta/ASC hassasiyeti; tüm yöntem açık","Transits-What-Days-Favor-You (Reinhold-Ebertin)(2).pdf",""],
 ["EB-MED","Reinhold Ebertin","Astrological Healing: The History and Practice of Astromedicine","İngilizce 1989 yayın kaydı; PDF edisyonu ayrıca kontrol edilecek","RC23.6 ana tarihsel/sembolik kaynak; formül denetimi bekliyor","Astrological healing  the history and practice of astromedicine (Reinhold Ebertin)(4).pdf","https://books.google.com/books/about/Astrological_Healing.html?id=qM2vNgAACAAJ"],
 ["CULPEPER","Nicholas Culpeper","Semeiotica Uranica","1671, genişletilmiş 4. baskı; dosya adı 1651","PDF s.9 başlık ve s.19–21 içerik; ayrı tarihsel teknik; klinik doğrulama değil","Culpeper 1651 Semeiotica Uranica.pdf","https://wellcomecollection.org/works/vk4a7kyw"],
 ["LILLY","William Lilly","Christian Astrology","1647 · Wellcome s7z7c46y","1659 adlı dosyanın iç kapak/katalog bilgisi de 1647; formül denetimi açık","william lilly 1659(3).pdf","https://wellcomecollection.org/works/s7z7c46y"],
 ["LILLY-ALT","William Lilly","Christian Astrology · alternatif taramalar","1647 adlı diğer dosyanın metni okunamadı","Ayrı hesap yöntemi değil; sayfa görüntüsü/edisyon doğrulaması açık","william lilly 1647(3).pdf; b30338724.pdf; william-lilly-christian-astrology-all-three-books_kopyası.pdf",""],
 ["PTOLEMY","Ptolemaios","Tetrabiblos","F. E. Robbins, Loeb 1940 web karşılığı; PDF edisyonu açık","Klasik temel; özgün bölüm doğrulaması gerekli","tetrabiblos-ptolemaios(1).pdf","https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Ptolemy/Tetrabiblos/"],
 ["HOULDING","Deborah Houlding","Ptolemy’s Terms & Conditions","2007, çevrimiçi düzeltme 2010","PDF s.1–2 kimlik; klasik terim tabloları için karşılaştırma, birincil kaynak değil","Houlding_ptolemy_terms1_kopyası.pdf","https://www.skyscript.co.uk/terms.html"],
 ["IBNEZRA","Abraham ibn Ezra · Shlomo Sela (ed.)","Book of Nativities · eleştirel edisyon","Brill 2013","Almuten kaynağı; ağırlık ve şahit örnekleri açık","Web katalog","https://cris.biu.ac.il/en/publications/abraham-ibn-ezra-on-nativities-and-continuous-horoscopy-a-paralle/"],
 ["PAULUS","Paulus Alexandrinus","Introduction, Bölüm 23 · Yedi Hermetik nokta","Greenbaum, The Daimon in Hellenistic Astrology, Tablo 8.2, s.297","Denetim 16.1: yedi standart formül, gündüz/gece, mod 360°; genel üründe kabul açık","Web","https://www.tarothermeneutics.com/tarotliterature/articles/daimon.pdf#page=323"],
 ["PAULUS-CHECK","D. G. Greenbaum ve Alexander Jones","P.Berl. 9825 · 319 tarihli harita","ISAW Papers, 2017","Tarihsel Hermetik nokta karşılaştırması; alternatif Eros/necessity ekolleri ayrıldı","Web","https://archive.nyu.edu/jspui/bitstream/2451/49543/4/Greenbaum%20and%20Jones%202017%20PBerl%209825%20ISAW%20Papers.pdf#page=35"],
 ["KOLEV","Rumen Kolev","William Lilly and His Method of Primary Directions","1998","Eğik alçalım örneği mevcut; tam primer direksiyon denetimi açık","ilide.info-william-lilly-and-his-method-of-primary-directions-rumen-kolev-pdf-pr_07c759888f4bd18f3db74f1fafb85494(3).pdf","https://babylonianastrology.com/downloads/Lilly1.pdf"],
 ["THORNTON","Penny Thornton","Sinastri","Yüklenen nüsha; edisyon açık","PDF s.101 orb karşılaştırması; tam sinastri denetimi açık","SINASTRI (Penny Thornton)(2).pdf",""],
 ["ERİÇDEM","Sevilay Eriçdem","Asteroidlerin Büyülü Dünyası","Yüklenen nüsha","Sembolik sözlük; efemeris kaynağı değil; kaynak sayfası denetimi açık","Asteroidlerin Büyülü Dünyası- Sevilay Eriçdem(2).pdf",""],
 ["GLIF","Yüklenen asteroid glif tablosu","Asteroid Glif Listesi","Yüklenen nüsha","Glif eşlemesi; fiziksel konum kaynağı değil","Asteroid_Glif_Listesi(2).pdf",""],
 ["LAHIRI","N. C. Lahiri · ICRC","Lahiri ayanamşa","1955 Hindistan takvim standardı; Swiss dokümanı","Vedik koordinat standardı; ayrı zodyak profili","Web","https://www.astro.com/swisseph/swisseph.htm"],
 ["PARASARA","Parāśara geleneği / Varāhamihira","Bṛhat Parāśara Horā Śāstra / Bṛhat Jātaka","BPHS 35; Bṛhat Jātaka XII (N. Chidambaram Aiyar, 1905 2. baskı ve yorum)","Nabhasa 32; üçlü Dala, ev/burç ayrımı ve Gola önceliği; diğer edisyonların tam kabulü açık","Web","https://upload.wikimedia.org/wikipedia/commons/c/c2/The_Brihat_jataka_%28IA_brihatjataka00varaiala%29.pdf#page=172"],
 ["RAMAN","B. V. Raman","Graha and Bhava Balas","Bölüm III–X, örnek 9–63","R37 altı güç, R39 Sripati Bhava Bala ve R41 Ishta/Kashta (1918 kaynak örneği); koşullu klasik profil","Web","https://astrojyotish.info/pdf/graha-bhava-balas.pdf"],
 ["RAO","P.V.R. Narasimha Rao","Vedic Astrology: An Integrated Approach","2000; yazar dijital sürümü","R34 Varga/Dasha, R35 Ashtakavarga/Drishti, R38 Yoga ve Chara Karaka; R42 §11.5 Nabhasa","Web","https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf"],
 ["JAIN","V. P. Jain","Text Book for Shadbala and Bhavabala","Bölüm 4–5, 8–9; s.39–46, 56–64","1981 Cheshta/Yuddha; R39 Bhava Bala ve R41 Ishta/Kashta sayısal kontrolü","Web","https://pdfcoffee.com/jyotishtext-book-for-shadbala-and-bhavabalavp-jain-pdf-free.html"],
 ["CHARAK","K. S. Charak","Elements of Vedic Astrology","Shadbala, Yuddha Bala bölümü","Disk çapı ve iki farklı savaş yaklaşımının kaynak karşılaştırması; Raman bölme profili seçildi","Web","https://astrofoxx.wordpress.com/wp-content/uploads/2018/11/jyotish_elements-of-vedic-astrology_k-s-charak-1.pdf"],
 ["PHALA","Mantreswara / G. S. Kapoor","Phaladeepika (yorumlu çeviri)","6.1,5,32; 7.26–30","Mahapurusha, Kemadruma yorum koşulları, Parivartana ve Neecha Bhanga","Web","https://myvedicfiles.s3.ap-south-1.amazonaws.com/mantreswara_s__phaladeeplka.pdf"],
 ["BPHS-SAN","Parāśara / R. Santhanam","Brihat Parasara Hora Sastra, Vol I","32,35–38; s.100 yorum tablosu","Karaka, Gaja Kesari, boylam yanıklığı ve Nabhasa kaynak profili","Web","https://www.horasad.com/download/ebooks/BRIHAT_PARASHARA_HORA_SHASTRA_1.pdf"],
 ["RAMAN-YOGA","B. V. Raman","Three Hundred Important Combinations","1. Gajakesari, s.13–16; Nabhasa 79–97","Geometrik Ay/Jüpiter kendra; Nabhasa 50,55–58 haritaları; kaynak karşılaştırma","Web","https://www.scribd.com/document/457725291/Jyotish-300-important-combinations-B-V-Raman-pdf"],
 ["VALENS","Vettius Valens","Anthologies","Mark Riley çeviri kaydı; Kitap IV","Zodiacal Releasing, profeksiyon; tam tarihsel ve sayısal denetim açık","Web katalog","https://onlinebooks.library.upenn.edu/webbin/book/lookupid?key=olbp91519"],
 ["LEO","Alan Leo","The Progressed Horoscope","Edisyon doğrulanacak","Sekonder progresyon kaynak adayı; formül kabulü açık","Baskı belirlenecek",""],
 ["DOROTHEUS","Dorotheus of Sidon","Carmen Astrologicum","Eleştirel baskı seçimi açık","Seçim astrolojisi için kaynak; tam kural denetimi açık","Baskı belirlenecek",""],
 ["ADDEY","John Addey","Harmonics in Astrology","1976, British National Bibliography","Harmonikler; matematik ve başlangıç referansı denetimi açık","Web katalog","https://obnb.uk/p8794094-harmonics-in-astrology-an-introductory-text-book-to-the-new-understanding-of-an-old-science"],
 ["LEWIS","Jim Lewis","The Psychology of Astro*Carto*Graphy","2012 baskı kaydı","Coğrafi astroloji; astronomik hat geometrisi USNO/IERS ile ayrı doğrulanacak","Web katalog","https://search.worldcat.org/title/1451038510"],
 ["SOLARFIRE","Esoteric Technologies","Solar Fire Gold 9 User Guide","2014; yüklenen 544 sayfalık kılavuz","Karşılaştırma ve işlev referansı; astronomi veya astroloji formüllerinde birincil otorite değil","SolarFire_v9_kopyası(1).pdf",""]
];
const profileEntries=[
 // id, analysis screens, title, primary, comparison, status, rule/limit
 ["ASTRO",[5,18,21,23,39,54,55,56,57,61,62,70],"Astronomi ve efemeris",["SWISS"],["JPL","IERS","USNO"],"Kısmi sayısal denetim","3 JPL Mars örneği geçti. Denetim 18: IERS C04/A ile gözlemsel ve tahmini UT1, tarih dışı model; alt günlük, tarih sınırı ve bağımsız kabul açık."],
 ["STARS",[1,2,40,41],"Asteroitler ve sabit yıldızlar",["SWISS"],["JPL","ERİÇDEM","GLIF"],"R33 · kısmi sayısal denetim","288 asteroid örneği korunur. Sabit yıldız C adı tamponu, katalog kimliği, fiziksel RA/δ ve zodyakal temas ayrımı; 2018 katalog."],
 ["DECL",[4,10],"Deklinasyon / paraleller",["USNO"],["SWISS","IERS"],"Kaynak seçildi · denetim açık","Astronomik deklinasyon tek koordinat servisinden; orb yöntemi ayrıca doğrulanacak."],
 ["NATAL",[3,8,9,11],"Klasik natal / antisya / zodyak",["PTOLEMY"],["LILLY","SWISS","HOULDING"],"Kaynak seçildi · denetim açık","Klasik kurallar kaynak bölümüyle doğrulanır. Ev/zodyak tercihi fiziksel koordinat referansından ayrı."],
 ["MIXED",[12,16],"Mizaç / sentez modelleri",[],["PTOLEMY","LILLY"],"Deneysel · kaynak kabulü yok","Mevcut puanlama modelleri tarihsel kaynağa tam bağlanmadı; standart doğrulanmış sonuç değil."],
 ["LOTS",[6],"Yedi Hermetik nokta",["PAULUS"],["PAULUS-CHECK","SWISS"],"Formül testleri geçti · genel kabul açık","Tek Paulus yedilisi. Sekt gerçek geometrik Güneş yüksekliği. Evlilik eski varyantı yalnız uyumlulukta."],
 ["CUSTOM",[7],"Kişisel formüller",[],[],"Kullanıcı tanımlı","Standart kaynak formula setinden ayrı; kullanıcının kaydı silinmez veya kanonik doğrulanmış sayılmaz."],
 ["ALMUTEN",[13,14,15],"Almuten Figuris / asaletler",["IBNEZRA"],["LILLY","PTOLEMY","HOULDING"],"Kaynak ailesi seçildi · denetim açık","Figuris ve nokta Almuten'i ayrı. Manuel puanlama kullanıcının modeli; kaynak puanıyla karışmaz."],
 ["URANIAN",[17],"Uranyen gezegen resimleri / kadran",["WITTE"],["NIG","PERCH","UBOOK","AQUARIUS","BEACON"],"Kısmi formül denetimi","Witte ekolü tek ana profil. Dört kadran ve orb sınırları test edildi; 22,5° ve denklem tekilleştirmesi tam kaynak kabulü açık."],
 ["TRANSIT",[19,20,47,48,67],"Transit / dinamik öngörü",["EB-TRANS"],["SWISS","JPL","IERS"],"Kısmi sayısal denetim","Transit astronomik konumu ve kesin temas ayrı doğrulanır. Ebertin yorumu matematiksel sonuçtan ayrı."],
 ["SA",[22],"Solar Arc",["EB-SA"],["EB-COSI","EB-APPL","SWISS"],"Kısmi sayısal denetim","Solar Arc ve diğer direksiyonlar ayrı yöntemlerdir; ortak tek yay hesaplanır. Ana eser, yay tanımı ve örnek kabulü açık."],
 ["PROG",[24],"Sekonder progresyon",["LEO"],["SWISS"],"Kaynak adayı · baskı açık","Gün-yıl, yön, tarih ve yıl uzunluğu formülleri kaynak örnekleriyle doğrulanacak."],
 ["SYMBOLIC",[25,64,65],"Minör / tersiyer / sembolik direksiyon",[],["SWISS","LILLY"],"Deneysel · kaynak kabulü yok","Primer direksiyon olarak sunulmaz. Farklı ölçekler doğrulanmadan tek standart değildir."],
 ["REL",[26],"Sinastri",["THORNTON"],["PTOLEMY","EB-CONTACT","EB-COSI"],"Kısmi kaynak denetimi","Klasik sinastri ve Ebertin Contact Cosmogram farklı alt tekniklerdir. Ebertin 1° kuralı Contact için, Penny Thornton sinastri bağlamı içindir."],
 ["CONTACT",[],"RC23.5 · Contact Cosmogram",["EB-CONTACT"],["EB-COSI","EB-APPL"],"Kısmi formül denetimi","Sinastri/ilişki ekranındaki Ebertin tekniği. 1° genel kaynak sınırı test edildi; istisnalar ve tam formüller açık."],
 ["COMPOSITE",[50,51],"Kompozit / Davison",[],["THORNTON","SWISS"],"Kaynak kabulü açık","İki ayrı tekniğin özgün referansı kesinleştirilecek. Eşdeğer olmayan modeller birleştirilmez."],
 ["DRACONIC",[27],"Drakonik",[],["SWISS"],"Kaynak kabulü açık","Düğüm dönüşümü ayrı koordinat tekniği; tek tarih ve çerçeveyle doğrulanacak."],
 ["VEDIC",[28,29,30,31,32,33,34,35,36],"Vedik astroloji",["PARASARA","RAO","RAMAN","JAIN","PHALA","BPHS-SAN","RAMAN-YOGA"],["LAHIRI","SWISS","CHARAK"],"R42 · kaynak/sayısal denetim (koşullu)","BPHS 6,8,27,35,46,66–69; Brihat Jataka XII; Rao 6,10,11,12,16; Raman III–X; Jain 4–5, 8–9; 20 Varga, 5 Dasha, PAV/BAV/SAV, Shodhana/Pinda, Graha/Rashi; altı Shadbala bileşeni, koşullu toplam, 12 Sripati Bhava Bala ve Ishta/Kashta Phala; Yoga D1 çekirdeği ve 32 Nabhasa (Rashi/Sripati, çakışma denetimi), 7/8 Chara Karaka; diğer yogalar açık."],
 ["ASPECT",[37,38,59,60,66],"Açı / harita karşılaştırmaları",["SWISS"],["PTOLEMY","WITTE"],"R40 · merkezi kalıp/şekil denetimi","Açı kenar geometrisi ve bağıl hız ayrı; klasik 7 / modern 10 aile; yedi harita türünde aynı R40 kalıp ve Jones şekil motoru, kaynaklar sonuç ayrıntısında. Jones tipleri yaklaşık aday."],
 ["HORARY",[42,58],"Horary / gezegen saatleri",["LILLY"],["PTOLEMY","SWISS"],"R30 · kısmi yöntem ve örnek denetimi","Lilly s.104,110–113,124–127; temas sırası, burç/bağıl dönüş, yönlü resepsiyon, sınırlı ışık zinciri ve orb dönemleri. Tam horary hükmü açık."],
 ["TIMELORD",[43],"Zaman lordları",["VALENS"],["LILLY"],"R28 · kaynak ve örnek denetimi (kısmi)","Valens IV.4, IV.9–10 ve IV.11; Ebû Ma‘şer Firdaria sırası ve alternatif düğüm sırası ayrı. Eşit aylık bölüm ve Eros genişletmesi açıkça etiketli; tüm tarihsel varyantlar kabul edilmedi."],
 ["MAP",[44,53,72],"Coğrafi astroloji",["LEWIS"],["USNO","IERS","SWISS"],"R33 · kısmi kaynak/sayısal denetim","Gerçek RA/δ, GAST, geometrik ufuk/meridyen, sabit an paran noktası/enlem bandı, relokasyon ayrı; görünür merkez yaklaşık."],
 ["ELECT",[49],"Seçim astrolojisi",["DOROTHEUS"],["SWISS"],"R31 · kısmi kaynak ve hesap denetimi","Dorotheus V.5/V.30 göstergeleri; kesin kök seçimi, Ay bağlantısı ve gezegen saatleri. Tam seçim hükmü açık."],
 ["HARM",[52],"Harmonikler",["ADDEY"],["SWISS"],"Kaynak seçildi · denetim açık","Harmonik çarpım, mod 360° ve referans noktaları ayrı doğrulanacak."],
 ["RECT",[63,69],"Rektifikasyon",[],["WITTE","EB-COSI","LILLY","KOLEV"],"Deneysel · kaynak kabulü yok","Denetim 16 ASC/MC ve eksik veri düzeltmeleri mevcut. Doğum saati sonucu matematiksel gerçek olarak ispatlanmaz."],
 ["PRIMARY",[71],"Primer direksiyonlar",["LILLY"],["KOLEV","SWISS","IERS"],"R32 · kısmi kaynak/sayısal denetim","Regiomontanus konum çemberi ve Ptolemaios/Placidus klasik yarı-yay ayrı; zodyakal/mundan ve iki sabit anahtar; Ay ikincil hareketi ve diğer mundan açılar açık."],
 ["MED",[],"RC23.6 · Medikal astroloji",["EB-MED"],["CULPEPER","LILLY","PTOLEMY"],"Planlı · kaynak seçildi","Ebertin ana tarihsel/sembolik kaynak. Culpeper 1671 dördüncü baskı ayrı tarihsel teknik. Tıbbi teşhis, tedavi, hastalık/ölüm/iyileşme öngörüsü yok; modül hesapları henüz geliştirilmedi."],
 ["ADMIN",[45,46,68,73,74],"Raporlar, arşiv ve test araçları",[],["SOLARFIRE"],"Teknik ekran · hesap yöntemi değil","Kayıt, rapor ve testler referans sonuçlarını kullanır; Solar Fire işlev/karşılaştırma kılavuzu, temel formül otoritesi değil."]
];
function deepFreezeReference(x){
 if(x&&typeof x==="object"&&!Object.isFrozen(x)){Object.freeze(x);Object.values(x).forEach(deepFreezeReference)}
 return x;
}
const sourceRegistry=deepFreezeReference(sourceEntries.map(([id,author,title,edition,evidence,locator,url])=>({id,author,title,edition,evidence,locator,url})));
const referenceProfiles=deepFreezeReference(profileEntries.map(([id,pages,title,primary,support,status,rule])=>({id,pages,title,primary,support,status,rule})));
function referenceProfile(page){return referenceProfiles.find(v=>v.pages.includes(page))??null;}
function referenceSource(id){return sourceRegistry.find(v=>v.id===id)??null;}
/* REFERENCE_REGISTRY_END */

var studyGroups = [
  [
    "Doğum haritası",
    [
      3,
      4,
      5,
      6,
      8,
      9,
      11,
      12,
      16
    ]
  ],
  [
    "Öngörü teknikleri",
    [
      19,
      20,
      61,
      24,
      25,
      64,
      22,
      71,
      65,
      21,
      23,
      54,
      55,
      18,
      56,
      43,
      47
    ]
  ],
  [
    "Uranyen astroloji",
    [
      17
    ]
  ],
  [
    "Klasik astroloji",
    [
      13,
      14,
      15,
      42,
      49,
      58
    ]
  ],
  [
    "Vedik astroloji",
    [
      28,
      29,
      30,
      31,
      32,
      33,
      34,
      35,
      36
    ]
  ],
  [
    "İlişki astrolojisi",
    [
      26,
      50,
      51
    ]
  ],
  [
    "Asteroidler ve sabit yıldızlar",
    [
      40,
      1,
      2,
      41
    ]
  ],
  [
    "Açılar ve özel haritalar",
    [
      10,
      37,
      38,
      59,
      60,
      66,
      27,
      52
    ]
  ],
  [
    "Rektifikasyon",
    [
      63,
      69
    ]
  ],
  [
    "Coğrafi astroloji",
    [
      44,
      53,
      72
    ]
  ],
  [
    "Efemeris ve takvim",
    [
      39,
      48,
      57,
      62,
      67
    ]
  ],
  [
    "Araçlar ve raporlar",
    [
      7,
      45,
      68,
      46,
      70,
      73,
      74
    ]
  ],
  [
    "Medikal astroloji",
    [
      75
    ]
  ]
];
var titles = "Kraliyet yıldızları|Behennyan yıldızları|Antisya|Deklinasyon dışı|Ay fazı|Arap noktaları|Formül atölyesi|Ev karşılaştırması|Zodyak karşılaştırması|Paralel açılar|Element ve nitelik|Mizaç|Almuten Figuris|Nokta Almuten’i|Karşılıklı ağırlama|Sentez ve gölge|Uranyen kadranlar|Tutulmalar|Transit gökyüzü|Transit ve natal|Güneş dönüşü|Solar Arc|Ay dönüşü|Progres (İkincil İlerletim)|Minör ilerletim|Sinastri|Drakonik harita|D1–D12 Varga|Nakşatra ve Pada|Vimshottari Dasha|Vedik yogalar|Graha ve Rashi Drishti|Ashtakavarga|Shadbala|Atmakaraka|Rahu ve Ketu|Çoklu karşılaştırma|Açı tarayıcı|Günlük efemeris|Küçük gök cisimleri|Yıldız kataloğu|Soru astrolojisi|Zaman lordları|Astrokartografi|Rapor ve arşiv|Araç merkezi ve kapsam|Dinamik olay raporu|Grafik efemeris|Seçim astrolojisi|Kompozit|Davison|Harmonik ve yaş harmoniği|Relokasyon|Gezegen ve asteroit dönüşü|Ay fazı dönüşü|Doğum öncesi faz|Doğuş ve batış|Gezegen saatleri|Açı matrisi|Açı kalıpları ve harita şekilleri|Transit animasyonu|Ay takvimi ve boşlukta saatler|Doğum saati taraması|Tersiyer ilerletim|Sembolik direksiyon|Dört harita|Gökyüzü açı takvimi|Arşiv araması|Olaylarla rektifikasyon|JPL ve Swiss kontrolü|Primer direksiyonlar|Paran kesişimleri|Motor testleri ve kapsam|Nihai kaynaklar|Medikal astroloji · kaynak ve kapsam".split(
  "|"
);
var partial = [
  2,
  12,
  13,
  16,
  17,
  19,
  20,
  25,
  31,
  34,
  38,
  40,
  42,
  43,
  44,
  46,
  47,
  48,
  49,
  50,
  51,
  52,
  54,
  56,
  57,
  59,
  60,
  63,
  67,
  69,
  70,
  71,
  72,
  73
];
var royal = ["Fomalhaut", "Regulus", "Aldebaran", "Antares"];
var behen = "Algol|Alcyone|Aldebaran|Capella|Sirius|Procyon|Regulus|Alkaid|Algorab|Spica|Arcturus|Alphecca|Antares|Vega|Deneb Algedi".split(
  "|"
);
var starNames = [
  ...new Set(
    stars_default.split("\n").filter((x) => /^[A-Za-z][^,]*,/.test(x)).map((x) => x.split(",")[0].trim())
  )
].sort();
const r33Catalog=r33StarCatalog(stars_default);
var themes2 = "Yoğunluk ve özdenetim|Duyarlılık ve kolektif hafıza|Dürüstlük ve kararlılık|Merak ve öğrenme|Görünürlük ve bağlılık|Hızlı fırsatlar|Liderlik ve ölçülülük|Sorumluluk ve kapanış|Strateji ve dikkat|Yetenek ve üretkenlik|Bağımsız bir yol|Yaratıcılık ve itibar|Cesaret ve dönüşüm|Sanat ve ifade|Sınırlar ve adalet".split(
  "|"
);
var playing;
var reportParts = [];
var reportTitle = "Astro Nova Pro";
var page = 1;
var orb = 1;
var custom = [];
var cfg = {};
// MASTER-FINAL: existing application defaults, not certified source profiles.
var anSessionMedGeometry = {aspect:1.5,midpoint:1.5};

var weights = [5, 4, 3, 2, 1];
var sz = true;
try {
  custom = JSON.parse(localStorage.anFormula || "[]");
} catch {
}
var choose = (k, l2, arr, i2 = 0) => "<label>" + l2 + ' <select data-key="' + k + '">' + arr.map(
  (v, j) => '<option value="' + j + '" ' + ((cfg[k] ?? i2) === j ? "selected" : "") + ">" + esc(v) + "</option>"
).join("") + "</select></label>";
var inp = (k, l2, v) => "<label>" + l2 + ' <input data-text="' + k + '" value="' + esc(cfg[k] ?? v) + '"></label>';
var box = (s2) => "<div class=bar>" + s2 + "</div>";
var para = (t2) => "<p>" + t2 + "</p>";
var head = (t2) => "<h3>" + t2 + "</h3>";
var button = (id, t2) => '<button id="' + id + '">' + t2 + "</button>";
var sign = (x) => Math.floor(mod2(x) / 30);
var S2 = (x) => signNames[sign(x)];
// Physical coordinates remain tropical even for a sidereal zodiac chart.
function checkedEphemeris(j,id,engine,flags=0){
  const requested=engine?4:2;
  const a=sw.swe_calc_ut(j,id,requested|256|flags);
  if(!a||a.length<7||!a.slice(0,6).every(Number.isFinite)||(a[6]&7)!==requested||!(a[6]&256)||(a[6]&65536)!==(flags&65536)||(a[6]&2048)!==(flags&2048))
    throw Error("Seçilen efemeris / koordinat verisi kullanılamıyor (gösterge "+id+").");
  return a;
}
var at = (j, i2, flag = 0) => checkedEphemeris(j,ids()[i2],E2,flag);
var stampUTC = (j) => {
  let d = new Date(Math.round((j - 24405875e-1) * 86400) * 1e3).toISOString();
  return d.slice(0, 10).split("-").reverse().join(".") + " " + d.slice(11, 19);
};
var L = (a2) => a2.map((x) => x?.[0]);
var home = (x, a2) => houseIndex(x, a2) ?? "—";
var rulers = [4, 3, 2, 1, 0, 2, 3, 4, 5, 6, 6, 5];
var aspect = (x, y) => {
  if (x == null || y == null) return "";
  let d = Math.abs(diff(x, y)), k = [0, 60, 90, 120, 180].find((k2) => Math.abs(d - k2) <= orb);
  return k == null ? "" : k + "° ± " + deg(d - k);
};
var phase = (x, y) => {
  let d = mod2(y - x), n2 = Math.floor(d / 45);
  return para(
    [
      "Yeniay",
      "Hilal",
      "İlk dördün",
      "Büyüyen şişkin Ay",
      "Dolunay",
      "Küçülen şişkin Ay",
      "Son dördün",
      "Balzamik Ay"
    ][n2] + " · " + deg(d) + " · " + [
      "Yeni girişimler ve sezgisel kararlar öne çıkabilir.",
      "Güven ararken kendi yönünü bulmak önem kazanabilir.",
      "Gerilim, harekete geçme isteğini artırabilir.",
      "Ayrıntıları düzeltmek duygusal doyum sağlayabilir.",
      "İlişkiler kişinin kendi ihtiyaçlarını görmesine yardım edebilir.",
      "Deneyimi paylaşmak aidiyet duygusunu artırabilir.",
      "Var olan düzeni sorgulamak yenilenme getirebilir.",
      "Geri çekilme ve biten döngüleri sindirme ihtiyacı öne çıkabilir."
    ][n2]
  );
};
function openStudio(on) {
  if (!on) document.body.dataset.screen = "chart";
  if (!on) clearInterval(playing);
  if (!on && (location.hash.startsWith("#uranyen") || location.hash.startsWith("#analiz-")))
    setViewHash("");
  $("studio").hidden = !on;
  document.querySelector("main").hidden = on;
  [...$("nav").children].forEach((b, i2) => b.classList.toggle("on", i2 === +on));
  if (!on) {
    if (charts && natalReady && mode === 0) draw();
    return;
  }
  if (dirty) {
    openStudio(false);
    return msg("Değişen ayarları önce Hesapla ile uygulayın.");
  }
  html(
    "studio",
    "<div class=head><div><h1>Astroloji Kategorileri</h1><small>" + esc(chartIdentity(caseName,p)+" · "+[p.z,p.h,p.engine].join(" · ")) + "</small></div><button class=push id=back>Haritaya dön</button><button id=archiveView class=primary>Analizi kaydet</button><details class=actionList><summary>Raporlar</summary><div>" + button("reportAdd", "Rapora ekle") + button("reportOpen", "Rapor (" + reportParts.length + ")") + button("pdf", "Yazdır / PDF") + button("xls", "Excel") + button("csvReport", "CSV") + "</div></details></div><div class=layout><aside id=menu></aside><article><div class=bar><select id=pick>" + studyGroups.map(([title, ids2]) => '<optgroup label="' + title + '">' + ids2.map((n2) => '<option value="' + n2 + '">' + pad(n2) + " · " + titles[n2 - 1] + "</option>").join("") + "</optgroup>").join("") + '</select><label class=orb>Orb ° <input type=number min=0 max=15 step=.1 id=orbs value="' + orb + '"></label></div><div id=out></div></article></div>'
  );
  html("menu", '<input id=filterMenu type=search placeholder="Astroloji kategorileri ara…" aria-label="Astroloji kategorilerini filtrele">' + toolList(true) + "<p id=noTools hidden>Sonuç bulunamadı.</p>");
  $("filterMenu").oninput = () => {
    const q = $("filterMenu").value.trim();
    $("menu").classList.toggle("searching", !!q);
    $("noTools").hidden = !!filterButtons($("menu"), q);
  };
  $("filterMenu").onkeydown = (e3) => {
    if (e3.key === "Enter" && e3.target.value.trim()) $("menu").querySelector("button:not([hidden])")?.click();
  };
  $("pick").setAttribute("aria-label", "Analiz seçin");
  $("pick").onchange = (e3) => go(+e3.target.value);
  $("menu").onclick = (e3) => {
    const h2 = e3.target.closest("h4");
    if (h2) {
      h2.setAttribute("aria-expanded", String(h2.getAttribute("aria-expanded") !== "true"));
      return;
    }
    if (e3.target.dataset.page) go(+e3.target.dataset.page);
  };
  $("archiveView").onclick = () => {
    let n2 = prompt("Analiz adı", caseName + " · " + titles[page - 1]);
    if (!n2) return;
    cases.unshift({
      ...snap(),
      name: n2,
      studio: {
        page,
        orb,
        cfg: structuredClone(
          page === 69 ? cfg : Object.fromEntries(
            Object.entries(cfg).filter(
              ([k]) => k !== "life" && k !== "lifeOwner"
            )
          )
        ),
        weights: [...weights],
        sz,
        formulas: JSON.stringify(custom)
      }
    });
    if (persist()) msg("Analiz Kişi Doğum Haritaları bölümüne kaydedildi.");
  };
  $("back").onclick = () => openStudio(false);
  $("reportAdd").onclick = captureReport;
  $("reportOpen").onclick = reportEditor;
  $("pdf").onclick = () => {
    const hidden = [...$("out").querySelectorAll("details:not([open])")];
    hidden.forEach((el) => el.open = true);
    try {
      window.print();
    } finally {
      hidden.forEach((el) => el.open = false);
    }
  };
  $("xls").onclick = excel;
  $("orbs").onchange = (e3) => {
    orb = Math.max(0, Math.min(15, +e3.target.value));
    e3.target.value = orb;
    study();
  };
  go(page);
}
function go(i2) {
  document.body.dataset.screen = i2 === 7 ? "formula" : i2 === 17 ? "dial" : "tools";
  page = i2;
  if (i2 !== 17) setViewHash("#analiz-" + i2);
  $("uranav")?.classList.toggle("on", i2 === 17);
  $("nav").children[1].classList.toggle("on", i2 !== 17);
  document.body.classList.toggle("udial", i2 === 17);
  $("pick").value = i2;
  const orbField=$("orbs")?.closest("label");if(orbField)orbField.hidden=i2===74||i2===75;
  if ($("filterMenu").value) {
    $("filterMenu").value = "";
    $("filterMenu").oninput();
  }
  for (const b of $("menu").querySelectorAll("button")) b.classList.toggle("on", Number(b.dataset.page) === i2);
  for (const h2 of $("menu").querySelectorAll("h4")) h2.setAttribute("aria-expanded", String(studyGroups[+h2.dataset.group][1].includes(i2)));
  study();
  let activeNav = $("menu").querySelector(".on");
  if (activeNav) $("menu").scrollTop = Math.max(0, activeNav.offsetTop - 145);
  window.scrollTo(0, 0);
}
function download(name, data2, mime = "application/json") {
  let a2 = document.createElement("a");
  a2.href = URL.createObjectURL(new Blob([data2], { type: mime }));
  a2.download = name;
  a2.click();
  setTimeout(() => URL.revokeObjectURL(a2.href), 1e3);
}
async function excel() {
  if (!window.XLSX)
    await new Promise((ok, no) => {
      let s2 = document.createElement("script");
      s2.src = "excel.js";
      s2.onload = ok;
      s2.onerror = no;
      document.head.append(s2);
    });
  let X = window.XLSX, w = X.utils.book_new();
  X.utils.book_append_sheet(
    w,
    X.utils.aoa_to_sheet([
      [titles[page - 1]],
      Object.values(p),
      ["Orb", orb],
      ...Array.from($("out").querySelectorAll("p,.note"), (v) => [
        v.textContent
      ])
    ]),
    "Ayarlar"
  );
  $("out").querySelectorAll("table").forEach((t2, i2) => {
    let sheet = X.utils.table_to_sheet(t2, { raw: true }), title = "Tablo " + (i2 + 1);
    if (page === 13 || page === 14) {
      title = ["Almuten Figuris", "Nokta", "Nokta puanları", "Evler", "Asaletler"][i2] || title;
      if (t2.closest("#figuris")) {
        const rows = Array.from(t2.rows, (r2) => Array.from(r2.cells, (c) => c.innerText.trim()));
        rows[0] = ["Gösterge", "Konum veya saat", ...names.slice(0, 7)];
        for (let j = 1; j < rows.length; j++) {
          const [label, where = ""] = rows[j][0].split("\n");
          rows[j] = [label, where, ...rows[j].slice(1).map((x) => x === "—" ? null : Number(x))];
        }
        sheet = X.utils.aoa_to_sheet(rows);
        for (const c of "CDEFGHI") sheet[c + rows.length].f = "SUM(" + c + "2:" + c + (rows.length - 1) + ")";
        sheet["!cols"] = [{ wch: 25 }, { wch: 24 }, ...range(7).map(() => ({ wch: 13 }))];
      } else {
        sheet["!cols"] = Array.from(t2.rows[0].cells, () => ({ wch: 22 }));
      }
    }
    X.utils.book_append_sheet(w, sheet, title);
  });
  X.writeFile(w, "AstroNova-" + page + ".xlsx");
}
function relationshipPersonName(side){
 return side===1?String(caseName||p.place||"Adsız kişi"):String(cfg.person||"Kişi B (elle giriş)");
}
function partnerFields(){
 const entries=cases.map((r,i)=>{
   if(!r?.p)return '';
   const q=r.p;
   return '<option value="'+i+'" '+(cfg.partnerSource===partnerID(r)?'selected':'')+'>'+esc([r.name,q.date,q.time,q.place].join(" · "))+'</option>';
 });
 const card=(title,name,details,content)=>'<fieldset style="border:1px solid #b9ccdf;border-radius:10px;padding:12px;margin:8px 0;min-width:0"><legend style="font-weight:700">'+title+'</legend><strong style="display:block;font-size:1.15em;overflow-wrap:anywhere">'+esc(name)+'</strong><small>'+esc(details)+'</small>'+content+'</fieldset>';
 return '<section class=partner17>'+card('1. Harita · Kişi A',relationshipPersonName(1),[p.date,p.time,p.place,'UTC '+p.zone].join(' · '),'<label>1. kişi ara<input type="search" id="partnerASearch" placeholder="Ad veya soyad"></label><label>1. haritanın kişisini değiştir<select id=partnerA17 style="width:100%;max-width:100%"><option value="">Mevcut kişi: '+esc(relationshipPersonName(1))+'</option>'+entries.map(v=>v.replace(' selected>','>')).join("")+'</select></label><button type="button" id="partnerAApply">Seçili kişiyi A olarak ekle</button>')+
 card('2. Harita · Kişi B',relationshipPersonName(2),[cfg.bd??p.transit,cfg.bt??p.tt,cfg.partnerPlace||'Konum: '+(cfg.bl??p.lat)+', '+(cfg.bo??p.lon),'UTC '+(cfg.bz??p.tz)].join(' · '),'<label>2. kişi ara<input type="search" id="partnerBSearch" placeholder="Ad veya soyad"></label><label>2. haritanın kişisini değiştir<select id=partner17><option value="">Kişi seçin / elle girin</option>'+entries.join("")+'</select></label><button type="button" id="partnerApply" class="primary wide">Seçili kişiyi B olarak ekle</button>'+box(inp("person","2. harita adı","Kişi B")+inp("bd","Doğum tarihi",p.transit)+inp("bt","Saat",p.tt)+inp("bz","UTC farkı",p.tz)+inp("bl","Enlem",p.lat)+inp("bo","Boylam",p.lon)))+
 '<button type="button" id="partnerArchive">Profil arşivi / yedek aktar</button>'+(!entries.some(Boolean)?para("Bu tarayıcıda kayıtlı kişi yok. Önceki HTML dosyasındaki kayıtlar burada görünmüyorsa profil yedeğini aktarın."):"")+'<small>Her iki haritada A kişisinin hesaplama ayarları kullanılır. Halka sırası değiştirildiğinde İç/Dış seçimlerinde kişi adı görünür.</small></section>';
}
function partnerID(r){return JSON.stringify([r.name,r.p.place,r.p.date,r.p.time,r.p.zone,r.p.lat,r.p.lon]);}
function applyPartner(i){
 if(i===""){delete cfg.partnerSource;delete cfg.partnerPlace;delete cfg.partnerBirthTimeStatus;cfg.contactUnknownB=1;study();return;}
 const r=cases[Number(i)];if(!r?.p){msg("Kayıtlı kişi bulunamadı.");return;}
 const q=r.p;
 try{jd(q.date,q.time,q.zone);if(q.lat==null||q.lon==null||String(q.lat).trim()===''||String(q.lon).trim()===''||!(Math.abs(+q.lat)<90&&Math.abs(+q.lon)<=180))throw Error("Koordinat geçersiz");}catch(err){msg("Profil eklenemedi: "+err.message);return;}
 Object.assign(cfg,{person:r.name,bd:q.date,bt:q.time,bz:q.zone,bl:q.lat,bo:q.lon,partnerSource:partnerID(r),partnerPlace:q.place,partnerBirthTimeStatus:birthTimeStatus(q.birthTimeStatus),contactUnknownB:birthTimeUncertain(q.birthTimeStatus)?1:0});
 study();
}
function applyPartnerA(i){
 if(i==="")return msg("Önce A için kayıtlı bir kişi seçin.");
 const r=cases[Number(i)];if(!r?.p)return msg("Kayıtlı kişi bulunamadı.");
 const q={...r.p,birthTimeStatus:birthTimeStatus(r.p.birthTimeStatus)}, keys=["date","time","zone","lat","lon","place","birthTimeStatus"];
 try{jd(q.date,q.time,q.zone);if(q.lat==null||q.lon==null||String(q.lat).trim()===''||String(q.lon).trim()===''||!(Math.abs(+q.lat)<90&&Math.abs(+q.lon)<=180))throw Error("Koordinat geçersiz");}catch(err){return msg("Profil eklenemedi: "+err.message);}
 clearAtlas();
 for(const k of keys)fields[k].value=q[k];
 restoreAtlasZone(r.atlasTimeZone,{...q,transit:fields.transit.value,tt:fields.tt.value,tz:fields.tz.value});
 if(!run(false))return;
 if(keys.some(k=>String(p[k])!==String(fields[k].value)))return;
 cfg.contactUnknownA=birthTimeUncertain(q.birthTimeStatus)?1:0;
 caseName=r.name;
 refreshChartIdentity();
 openStudio(true);
}
function bindPartner(){
 const select=$("partner17");
 bindPersonSelectSearch($("partnerASearch"),$("partnerA17"));
 bindPersonSelectSearch($("partnerBSearch"),select);
 if($("partnerAApply"))$("partnerAApply").onclick=()=>applyPartnerA($("partnerA17").value);
 select.onchange=e=>{e.stopPropagation();};
 $("partnerApply").onclick=()=>{if(select.value==="")return msg("Önce kayıtlı bir kişi seçin.");applyPartner(select.value);};
 $("partnerArchive").onclick=()=>go(68);
}
function pointPrefs(k, checked) {
  drawOptions[k] = checked;
  document.querySelectorAll('[data-pointopt="' + k + '"]').forEach((el) => el.checked = checked);
  applyView();
}
function natalPanel() {
  const root2 = $("extra17");
  if (root2.hidden || !natalReady || mode !== 0) return;
  const groups = layerCatalog().groups.filter((g) => g.entries.some((v) => v.calc));
  const old = $("pointGroup")?.value;
  const index = groups.findIndex((g) => old ? g.title === old : g.title.startsWith("Arap"));
  const current = groups[Math.max(0, index)], set = new Set(layerKeys);
  const entries = current.entries;
  const scroll = root2.querySelector(".pointList")?.scrollTop || 0;
  root2.innerHTML = '<div class="pointHead"><strong>Ek göstergeler</strong><button id=closeExtra>Kapat</button></div>' + pointHeader() + '<select id=pointGroup aria-label="Gösterge grubu">' + groups.map((g) => '<option value="' + esc(g.title) + '" ' + (g === current ? "selected" : "") + ">" + esc(g.title) + " · " + g.entries.filter((v) => set.has(v.key)).length + "/" + g.entries.length + "</option>").join("") + "</select><div class=pointOpts><button id=selectExtra>Grubu aç</button><button id=clearExtra>Grubu kapat</button><button id=allExtra>" + (drawOptions.extras === false ? "Katmanları göster" : "Katmanları gizle") + "</button></div><div class=pointList>" + entries.map((v, i2) => '<label><input type=checkbox data-extra17="' + i2 + '" ' + (set.has(v.key) ? "checked" : "") + ">" + esc(v.name) + "</label>").join("") + "</div>";
  root2.querySelector(".pointList").scrollTop = scroll;
  $("pointGroup").onchange = () => {
    root2.querySelector(".pointList").scrollTop = 0;
    natalPanel();
  };
  $("closeExtra").onclick = () => toggleExtra(false);
  $("allExtra").onclick = () => {
    drawOptions.extras = drawOptions.extras === false;
    applyView();
  };
  function pick(items, on) {
    const chosen = new Set(items.map((v) => v.key));
    const others = layerKeys.filter((k) => !chosen.has(k));
    if (on) drawOptions.extras = true;
    layerPage = 0;
    layerKeys = on ? [...chosen, ...others] : others;
    group = 0;
    applyView();
    render();
  }
  $("selectExtra").onclick = () => pick(entries, true);
  $("clearExtra").onclick = () => pick(entries, false);
  root2.onchange = (e3) => {
    const d = e3.target.dataset;
    if (d.pointopt) pointPrefs(d.pointopt, e3.target.checked);
    if (d.extra17 != null) pick([entries[+d.extra17]], e3.target.checked);
  };
}
function toggleExtra(on) {
  $("extra17").hidden = !on;
  $("extraBtn").setAttribute("aria-expanded", String(on));
  if (on) {
    viewPanel(false);
    natalPanel();
  }
}
var bind17;
// Bracketed, finite root; never report a fabricated event from missing ephemeris.
function root(fn, l2, h2) {
  if(!Number.isFinite(l2)||!Number.isFinite(h2)||!(l2<h2))throw Error("Geçersiz kök aralığı.");
  const read=x=>{const v=fn(x);if(!Number.isFinite(v))throw Error("Kök taramasında konum veya hız eksik.");return v;};
  let a=read(l2),b=read(h2);
  if(a===0)return l2;if(b===0)return h2;
  if(Math.sign(a)===Math.sign(b))throw Error("Kök aralığında işaret değişimi yok.");
  for(let i=0;i<48&&h2-l2>1e-9;i++){
    const m=l2+(h2-l2)/2;
    if(m===l2||m===h2)break;
    const v=read(m);if(v===0)return m;
    if(Math.sign(v)===Math.sign(a)){l2=m;a=v;}else{h2=m;b=v;}
  }
  const t=Math.abs(a)<=Math.abs(b)?l2:h2;
  if(Math.abs(read(t))>1e-5)throw Error("Kök sürekli değil veya toleransa yakınsamadı.");
  return t;
}
function scan(fn,l2,h2,step=0.25){
  if(![l2,h2,step].every(Number.isFinite)||!(l2<h2)||!(step>0))throw Error("Geçersiz tarama aralığı.");
  const read=x=>{const v=fn(x);if(!Number.isFinite(v))throw Error("Tarama sırasında efemeris verisi eksik.");return v;};
  const out=[];let u=read(l2),flat=false;
  const add=t=>{if(t<h2&&(!out.length||t-out.at(-1)>1e-7))out.push(t);};
  for(let x=l2;x<h2;){
    const y=Math.min(h2,x+step);if(!(y>x))throw Error("Zaman adımı sayısal çözünürlükten küçük.");
    const v=read(y);
    if(u===0&&!flat)add(x);
    if(u!==0&&v!==0&&Math.sign(u)!==Math.sign(v)&&Math.abs(u-v)<180)add(root(read,x,y));
    flat=u===0&&v===0;x=y;u=v;
  }
  return out;
}
var long = (j, i2) => point(j, i2, E2)?.[0];
var star = (n2) => r33StarAt(n2,dates[0],E2,sid())?.longitude??null;
var trig = (x, a2) => a2.slice(0, 11).map((y, i2) => aspect(x, y) ? names[i2] + " " + aspect(x, y) : "").filter(Boolean).join(", ") || "—";
const medFoodCatalog = {"version":"MED-51-draft","purpose":"Tarihsel kaynak kütüphanesi; klinik veya diyet önerisi değildir.","foods":[{"id":"food-001","name":"Arpa","english":"Barley","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"287","thermal":"Soğuk","thermal_degree":"1","moisture":"Kuru","moisture_degree":"1","status":"retrieved_excerpt"}]},{"id":"food-002","name":"İnci arpa","english":"Pearl barley","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"287","thermal":"Soğuk","thermal_degree":"1","moisture":"Kuru","moisture_degree":"1","status":"retrieved_excerpt"}]},{"id":"food-003","name":"Marul","english":"Lettuce","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Khas","thermal":"Soğuk","thermal_degree":"2","moisture":"Göreceli nemlilik","moisture_degree":null,"status":"retrieved_excerpt"}]},{"id":"food-004","name":"Ayva","english":"Quince","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Safarjal","thermal":"Soğuk","thermal_degree":"1 sonu","moisture":"Kuru","moisture_degree":"2 başlangıcı","status":"retrieved_excerpt"}]},{"id":"food-005","name":"Mercimek","english":"Lentil","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"318","thermal":"Mutedil veya sıcak eğilimli","thermal_degree":null,"moisture":"Mutedil kuruluk","moisture_degree":null,"status":"retrieved_excerpt"}]},{"id":"food-006","name":"Acur","english":"Qiththa","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"357–358","thermal":"Soğuk","thermal_degree":"2 üst sınır","moisture":"Nemli","moisture_degree":"2 üst sınır","status":"retrieved_excerpt"}]},{"id":"food-007","name":"Roka","english":"Rocket","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"141–142","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru ve nemli","moisture_degree":"1 ve 1","status":"retrieved_excerpt"}]},{"id":"food-008","name":"Ceviz","english":"Walnut","category":"Kuruyemiş","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"150","thermal":"Sıcak","thermal_degree":"3","moisture":"Kuru","moisture_degree":"2","status":"prior_research_pending_recheck"}]},{"id":"food-009","name":"Susam","english":"Sesame","category":"Tohum","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"271–272","thermal":"Sıcak","thermal_degree":"1 ortası","moisture":"Nemli","moisture_degree":"1 sonu","status":"prior_research_pending_recheck"}]},{"id":"food-010","name":"Çörek otu","english":"Nigella","category":"Tohum","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"292–293","thermal":"Sıcak","thermal_degree":"3","moisture":"Kuru","moisture_degree":"3","status":"prior_research_pending_recheck"}]},{"id":"food-011","name":"Kimyon","english":"Cumin","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"398–399","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"3","status":"prior_research_pending_recheck"}]},{"id":"food-012","name":"Sumak","english":"Sumac","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"270","thermal":"Soğuk","thermal_degree":"2","moisture":"Kuru","moisture_degree":"3","status":"prior_research_pending_recheck"}]},{"id":"food-013","name":"Karanfil","english":"Clove","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"364","thermal":"Sıcak","thermal_degree":"3","moisture":"Kuru","moisture_degree":"3","status":"prior_research_pending_recheck"}]},{"id":"food-014","name":"Kakule","english":"Cardamom","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"356","thermal":"Sıcak","thermal_degree":"3","moisture":"Kuru","moisture_degree":"3","status":"prior_research_pending_recheck"}]},{"id":"food-015","name":"Taze balık","english":"Fresh fish","category":"Balık","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"273","thermal":"Soğuk","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-016","name":"Tuzlanmış balık","english":"Salted fish","category":"Balık","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"273","thermal":"Sıcak","thermal_degree":null,"moisture":"Kuru","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-017","name":"Taze peynir","english":"Fresh cheese","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"139","thermal":"Soğuk","thermal_degree":"2","moisture":"Nemli","moisture_degree":"2","status":"prior_research_pending_recheck"}]},{"id":"food-018","name":"Eski tuzlu peynir","english":"Aged salted cheese","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"139","thermal":"Sıcak","thermal_degree":null,"moisture":"Kuru","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-019","name":"Tereyağı","english":"Butter","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"233","thermal":"Sıcak","thermal_degree":"1","moisture":"Nemli","moisture_degree":"1","status":"prior_research_pending_recheck"}]},{"id":"food-020","name":"Sade yağ","english":"Ghee","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"274","thermal":"Sıcak","thermal_degree":"1","moisture":"Bir miktar nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-021","name":"Bal","english":"Honey","category":"Tatlandırıcı","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"322","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2","status":"prior_research_pending_recheck"}]},{"id":"food-022","name":"Ekşi nar","english":"Sour pomegranate","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"228","thermal":"Soğuk","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2","status":"prior_research_pending_recheck"}]},{"id":"food-023","name":"Tatlı nar","english":"Sweet pomegranate","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"228","thermal":"Soğuk","thermal_degree":"1","moisture":"Bir miktar nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-024","name":"Arpa suyu","english":"Barley water","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"287","thermal":"Soğutucu","thermal_degree":null,"moisture":"Nemlendirici","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-025","name":"Keten tohumu","english":"Linseed","category":"Tohum","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"94","thermal":"Sıcak","thermal_degree":"1","moisture":"Mutedil","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-026","name":"Beyaz nohut","english":"White chickpea","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"174","thermal":"Sıcak","thermal_degree":"1","moisture":"Kuru","moisture_degree":"1","status":"prior_research_pending_recheck"}]},{"id":"food-027","name":"Pirinç","english":"Rice","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"52","thermal":"Sıcak","thermal_degree":null,"moisture":"Kuru baskın","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-028","name":"Buğday","english":"Wheat","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"177","thermal":"Sıcak","thermal_degree":"1","moisture":"Mutedil","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-029","name":"Yumurta sarısı","english":"Egg yolk","category":"Yumurta","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"118","thermal":"Sıcağa eğilimli","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-030","name":"Yumurta beyazı","english":"Egg white","category":"Yumurta","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"118","thermal":"Soğuğa eğilimli","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-031","name":"Olgunlaşmamış zeytin yağı","english":"Unripe olive oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"250","thermal":"Soğuk","thermal_degree":"1","moisture":"Kuru","moisture_degree":"1","status":"prior_research_pending_recheck"}]},{"id":"food-032","name":"Olgun zeytin yağı","english":"Ripe olive oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"250","thermal":"Ilımlı sıcak","thermal_degree":null,"moisture":"Bir miktar nemli","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-033","name":"Sirke","english":"Vinegar","category":"İçecek bileşeni","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"197–198","thermal":"Soğukluk baskın","thermal_degree":null,"moisture":"Kurutucu","moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-034","name":"Kahve","english":"Coffee","category":"İçecek","source_records":[]},{"id":"food-035","name":"Çay","english":"Tea","category":"İçecek","source_records":[]},{"id":"food-036","name":"Yulaf","english":"Oats","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"464","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Nemliliğe eğilimli","moisture_degree":null}]},{"id":"food-037","name":"Buğday nişastası","english":"Wheat starch","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"177","status":"prior_research_pending_recheck","thermal":"Soğuk","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-038","name":"Siyah nohut","english":"Black chickpea","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"174","status":"prior_research_pending_recheck","thermal":"Göreceli","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-039","name":"Siyah maş","english":"Black gram","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"426","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Mutedil","moisture_degree":null}]},{"id":"food-040","name":"Kabuklu siyah maş","english":"Unhulled black gram","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"426","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Kuruluğa eğilimli","moisture_degree":null}]},{"id":"food-041","name":"Börülce","english":"Cowpea","category":"Baklagil","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"419","status":"prior_research_pending_recheck","thermal":"Sıcağa eğilimli","thermal_degree":null,"moisture":"Bileşik","moisture_degree":null}]},{"id":"food-042","name":"Tatlı badem","english":"Sweet almond","category":"Kuruyemiş","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"420","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Ilımlı nemli","moisture_degree":null}]},{"id":"food-043","name":"Fındık","english":"Hazelnut","category":"Kuruyemiş","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"64","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"2","moisture":"Nemli","moisture_degree":"1"},{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Bunduq","status":"prior_research_pending_recheck","thermal":"Bir miktar sıcak","thermal_degree":null,"moisture":"Az kuru","moisture_degree":null}]},{"id":"food-044","name":"Çam fıstığı (Pinus gerardiana)","english":"Pine nut","category":"Kuruyemiş","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"156","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2"}]},{"id":"food-045","name":"Antep fıstığı","english":"Pistachio","category":"Kuruyemiş","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"347","status":"prior_research_pending_recheck","thermal":"Cevizden daha sıcak","thermal_degree":null,"moisture":"Bir miktar nemli","moisture_degree":null}]},{"id":"food-046","name":"Karabiber","english":"Black pepper","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"351","status":"prior_research_pending_recheck","thermal":"Sıcak 4'e kadar","thermal_degree":null,"moisture":"Kuru 4'e kadar","moisture_degree":null}]},{"id":"food-047","name":"Uzun biber","english":"Long pepper","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"206","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"3","moisture":"Kuru","moisture_degree":"2"}]},{"id":"food-048","name":"Seylan tarçını","english":"Cinnamon","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Qirfah","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2"}]},{"id":"food-049","name":"Nane","english":"Mint","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"455","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru 2 ve nemlilik","moisture_degree":null}]},{"id":"food-050","name":"Bahçe rezenesi","english":"Fennel","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"222","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"2","moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-051","name":"Yabani rezene","english":"Wild fennel","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"222","status":"prior_research_pending_recheck","thermal":"Çok sıcak","thermal_degree":null,"moisture":"Kuru","moisture_degree":"3"}]},{"id":"food-052","name":"Zerdeçal","english":"Turmeric","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"63","status":"prior_research_pending_recheck","thermal":"Sıcak 2'ye yakın","thermal_degree":null,"moisture":"Kuru 2'ye yakın","moisture_degree":null}]},{"id":"food-053","name":"Dereotu","english":"Dill","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"282–283","status":"prior_research_pending_recheck","thermal":"Sıcak 2–3","thermal_degree":null,"moisture":"Kuru 1–2","moisture_degree":null}]},{"id":"food-054","name":"Kişniş","english":"Coriander","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Kuzbara","status":"prior_research_pending_recheck","thermal":"Soğuk","thermal_degree":null,"moisture":"Bileşik","moisture_degree":null}]},{"id":"food-055","name":"Sığır eti","english":"Beef","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"412","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Görece kuru","moisture_degree":null}]},{"id":"food-056","name":"Keçi eti","english":"Goat meat","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"412","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Kuru","moisture_degree":null}]},{"id":"food-057","name":"Koyun eti","english":"Mutton","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"412","status":"prior_research_pending_recheck","thermal":"Isıtıcı","thermal_degree":null,"moisture":"Görece nemli","moisture_degree":null}]},{"id":"food-058","name":"Tavşan eti","english":"Rabbit","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"412","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Kuru","moisture_degree":null}]},{"id":"food-059","name":"Tavuk","english":"Chicken","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"412","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-060","name":"Ördek","english":"Duck","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"99, 412","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Çok nemli","moisture_degree":null}]},{"id":"food-061","name":"Kaz","english":"Goose","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"99","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-062","name":"Genç güvercin","english":"Young pigeon","category":"Et","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"173","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Aşırı nemli","moisture_degree":null}]},{"id":"food-063","name":"Yumurta","english":"Egg","category":"Yumurta","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"118","status":"prior_research_pending_recheck","thermal":"Mutedil","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-064","name":"Kaz yumurtası","english":"Goose egg","category":"Yumurta","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"118","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Görece kuru","moisture_degree":null}]},{"id":"food-065","name":"Kılıç balığı","english":"Swordfish","category":"Balık","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"273","status":"prior_research_pending_recheck","thermal":"Görece daha sıcak","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-066","name":"Yılan balığı","english":"Eel","category":"Balık","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"273","status":"prior_research_pending_recheck","thermal":"Görece daha sıcak","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-067","name":"Garum","english":"Fish sauce","category":"Balık","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"273","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Kuru","moisture_degree":null}]},{"id":"food-068","name":"Karides","english":"Shrimp","category":"Deniz ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"230","status":"prior_research_pending_recheck","thermal":"Ilımlı sıcak","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-069","name":"Süt","english":"Milk","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"406","status":"prior_research_pending_recheck","thermal":"Soğuğa eğilimli","thermal_degree":null,"moisture":"Nemlendirici","moisture_degree":null}]},{"id":"food-070","name":"Süt yağı","english":"Milk fat","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"406","status":"prior_research_pending_recheck","thermal":"Mutedil / sıcak eğilimli","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-071","name":"Peynir altı suyu","english":"Whey","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"406","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-072","name":"Ekşi süt","english":"Sour milk","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"406","status":"prior_research_pending_recheck","thermal":"Soğuk","thermal_degree":null,"moisture":"Kuru","moisture_degree":null}]},{"id":"food-073","name":"Taze tuzlu peynir","english":"Fresh salted cheese","category":"Süt ürünü","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"139","status":"prior_research_pending_recheck","thermal":"Ilımlı","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-074","name":"Yarı olgun zeytin yağı","english":"Olive oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"250","status":"prior_research_pending_recheck","thermal":"Mutedil etki","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-075","name":"Susam yağı","english":"Sesame oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"271–272","status":"prior_research_pending_recheck","thermal":"Ilımlı ısıtıcı","thermal_degree":null,"moisture":"Nemlendirici","moisture_degree":null}]},{"id":"food-076","name":"Aspir yağı","english":"Safflower oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"217","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":"1","moisture":"Nemli","moisture_degree":"2"}]},{"id":"food-077","name":"Tatlı badem yağı","english":"Sweet almond oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"420","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-078","name":"Eski ceviz yağı","english":"Walnut oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"150–151","status":"prior_research_pending_recheck","thermal":"Göreceli nitelik","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-079","name":"Çörek otu yağı","english":"Black seed oil","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"250","status":"prior_research_pending_recheck","thermal":"Görece daha sıcak","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-080","name":"Tavuk yağı","english":"Chicken fat","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"285","status":"prior_research_pending_recheck","thermal":"Göreceli nitelik","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-081","name":"Horoz yağı","english":"Rooster fat","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"285","status":"prior_research_pending_recheck","thermal":"Göreceli nitelik","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-082","name":"Ördek yağı","english":"Duck fat","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"285","status":"prior_research_pending_recheck","thermal":"Daha ısıtıcı","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-083","name":"Deve yağı","english":"Camel fat","category":"Yağ","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"285","status":"prior_research_pending_recheck","thermal":"Çok ısıtıcı","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-084","name":"Saf su","english":"Water","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"423–424","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Nemlendirici","moisture_degree":null}]},{"id":"food-085","name":"Alkali su","english":"Alkaline water","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"423","status":"prior_research_pending_recheck","thermal":"Isıtıcı","thermal_degree":null,"moisture":"Kurutucu","moisture_degree":null}]},{"id":"food-086","name":"Keskin sirke","english":"Pungent vinegar","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"197","status":"prior_research_pending_recheck","thermal":"Sıcak","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null}]},{"id":"food-087","name":"Az keskin sirke","english":"Mild vinegar","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"197","status":"prior_research_pending_recheck","thermal":"Soğuk","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-088","name":"Keten tohumu suyu","english":"Linseed decoction","category":"İçecek","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"94","status":"prior_research_pending_recheck","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Nemli","moisture_degree":null}]},{"id":"food-089","name":"Kuzu eti","english":"Lamb","category":"Et","source_records":[{"author":"Galen","work":"On the Properties of Foodstuffs","locator":"116","thermal":"Belirtilmemiş","moisture":"Çok nemli","thermal_degree":null,"moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-090","name":"Keklik","english":"Partridge","category":"Et","source_records":[{"author":"Galen","work":"On the Properties of Foodstuffs","locator":"131","thermal":"Belirtilmemiş","moisture":"Belirtilmemiş","thermal_degree":null,"moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-091","name":"Elma suyu","english":"Apple juice","category":"İçecek","source_records":[{"author":"Galen","work":"On the Properties of Foodstuffs","locator":"89–90","thermal":"Soğuk","moisture":"Nemli","thermal_degree":null,"moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-092","name":"Ayva suyu","english":"Quince juice","category":"İçecek","source_records":[{"author":"Galen","work":"On the Properties of Foodstuffs","locator":"89–90","thermal":"Belirtilmemiş","moisture":"Büzücü özellik","thermal_degree":null,"moisture_degree":null,"status":"prior_research_pending_recheck"}]},{"id":"food-093","name":"Kayısı","english":"Apricot","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"438","thermal":"Soğuk","thermal_degree":"2","moisture":"Nemli","moisture_degree":"2","status":"retrieved_excerpt"}],"latin_source":"Prunus armeniaca"},{"id":"food-094","name":"Havuç","english":"Carrot","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"142","thermal":"Sıcak","thermal_degree":"3 sonu","moisture":"Nemli","moisture_degree":"1","status":"retrieved_excerpt","note":"Madde kök ve tohumları birlikte tartışır; derece köke özgü olarak doğrulanmadı."},{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"s. 246","thermal":"Sıcak","thermal_degree":"2 sonu","moisture":"Nemli","moisture_degree":"1","status":"retrieved_excerpt","edition":"Türkçe tercüme","note":"İngilizce kayıtla derece uyuşmazlığı; çözülmedi."}],"latin_source":"Daucus carota"},{"id":"food-095","name":"Kuru incir","english":"Dried fig","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"130","thermal":"Sıcak","thermal_degree":"1","moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt"}]},{"id":"food-096","name":"Olgunlaşmamış incir","english":"Unripe fig","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"130","thermal":"Soğuğa eğilimli","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt"}]},{"id":"food-097","name":"Şeftali","english":"Peach","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"201","thermal":"Soğuk","thermal_degree":"2 sonu","moisture":"Nemli","moisture_degree":"1 (sonu değil)","status":"retrieved_excerpt"}],"latin_source":"Prunus persica"},{"id":"food-098","name":"Olgun elma","english":"Ripe apple","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"123","thermal":"Çok soğuk","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Pyrus malus"},{"id":"food-099","name":"Tatlı elma","english":"Sweet apple","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"123","thermal":"Sıcağa veya mutedilliğe eğilimli","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Pyrus malus"},{"id":"food-100","name":"Ekşi elma","english":"Sour apple","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"123","thermal":"Soğuk","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Pyrus malus"},{"id":"food-101","name":"Pancar","english":"Beet","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"268","thermal":"Bileşik / görüş farklılığı","thermal_degree":null,"moisture":"Nemli / görüş farklılığı","moisture_degree":null,"status":"identity_pending_recheck","note":"Bazı hekimler sıcak 1 kuru 1, diğerleri soğuk; metin bileşik özellik ve nemlilik bildirir. Sılk maddesinin modern pancar köküne uygulanması doğrulanmadı."}],"latin_source":"Beta vulgaris"},{"id":"food-102","name":"Üzüm kabuğu","english":"Grape peel","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Ginab maddesi","thermal":"Soğuk","thermal_degree":null,"moisture":"Kuru","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Vitis vinifera"},{"id":"food-103","name":"Üzüm eti","english":"Grape pulp","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Ginab maddesi","thermal":"Sıcak","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Vitis vinifera"},{"id":"food-104","name":"Üzüm çekirdeği","english":"Grape seed","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"Ginab maddesi","thermal":"Soğuk","thermal_degree":null,"moisture":"Kuru","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Vitis vinifera"},{"id":"food-105","name":"Kavılca buğdayı","english":"Emmer wheat","category":"Tahıl","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"201","thermal":"Buğdaydan daha soğuk","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt"}],"latin_source":"Triticum dicocum"},{"id":"food-106","name":"Havlıcan","english":"Galangal","category":"Baharat","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"201","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt"}],"latin_source":"Alpinia galanga"},{"id":"food-107","name":"Tatlı beyaz dut","english":"White mulberry","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 141","thermal":"Sıcak","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-108","name":"Ekşimsi Suriye dutu","english":"Syrian mulberry","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 141","thermal":"Soğuğa eğilimli","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-109","name":"Çin armudu","english":"Chinese pear","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 412","thermal":"Soğuk","thermal_degree":"1","moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-110","name":"Şah armudu","english":"Shah Amrud","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 412","thermal":"Mutedil","thermal_degree":null,"moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-111","name":"Beyaz incir","english":"White fig","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 144","thermal":"Görece daha az sıcak","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-112","name":"Taze incir","english":"Moist fig","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 144","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Çok sulu","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":"Kaynak nemli incir ifadesini kullanır; taze ile eşleştirme geçici."}]},{"id":"food-113","name":"Olgunlaşmamış hurma","english":"Unripe date","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 111","thermal":"Soğuk","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-114","name":"Kuru hurma","english":"Dried date","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 379","thermal":"Mutedil","thermal_degree":null,"moisture":"Mutedil kuruluk","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":"Alternatif görüş: sıcak 2."}]},{"id":"food-115","name":"Tatlı kavun","english":"Sweet melon","category":"Meyve","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 113","thermal":"Soğuk","thermal_degree":"1","moisture":"Nemli","moisture_degree":"2 sonu","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-116","name":"Kuru kavun çekirdeği","english":"Dried melon seed","category":"Tohum","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 113","thermal":"Belirtilmemiş","thermal_degree":null,"moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-117","name":"Patlıcan","english":"Eggplant","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 102","thermal":"Sıcak","thermal_degree":"2","moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":"İbn Masarjawaih soğuk olarak niteler."}]},{"id":"food-118","name":"Soğan","english":"Onion","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 111","thermal":"Sıcak","thermal_degree":"3","moisture":"Fazla nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-119","name":"Sarımsak","english":"Garlic","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 148","thermal":"Isıtıcı","thermal_degree":"2–4","moisture":"Kurutucu","moisture_degree":"2–4","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":"Aralık korunur."}]},{"id":"food-120","name":"Turp kökü","english":"Radish root","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 357","thermal":"Sıcak","thermal_degree":"1","moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-121","name":"Lahana","english":"Cabbage","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 403","thermal":"Sıcak","thermal_degree":"1","moisture":"Kuru","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-122","name":"Semizotu","english":"Purslane","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 115","thermal":"Soğuk","thermal_degree":"3","moisture":"Nemli","moisture_degree":"2 sonu","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-123","name":"Beyaz kabak","english":"White pumpkin","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 376","thermal":"Soğuk","thermal_degree":"2","moisture":"Nemli","moisture_degree":"2","status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-124","name":"Pırasa","english":"Garden leek","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 177","thermal":"Hafif sıcak","thermal_degree":null,"moisture":"Belirtilmemiş","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":""}]},{"id":"food-125","name":"Kereviz","english":"Celery","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"PDF s. 400","thermal":"Başlangıçta sıcak","thermal_degree":null,"moisture":"Sonradan kuru","moisture_degree":null,"status":"retrieved_excerpt","edition":"Jamia Hamdard İngilizce tercüme","note":"Sıralı özellikler."}]},{"id":"food-126","name":"Ispanak","english":"Spinach","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"s. 160","thermal":"Soğuk","thermal_degree":"1 sonu","moisture":"Nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Türkçe tercüme","note":"Nemlilik derecesinin kapsamı belirsiz."}]},{"id":"food-127","name":"Pazı","english":"Chard","category":"Sebze","source_records":[{"author":"İbn Sînâ","work":"El-Kânûn fi’t-Tıb, Kitap II","locator":"s. 523","thermal":"Bileşik kuvvetli","thermal_degree":null,"moisture":"Kökü nemli","moisture_degree":null,"status":"retrieved_excerpt","edition":"Türkçe tercüme","note":"Bazı hekimler sıcak ve kuru 1, diğerleri soğuk; pancar kökü ile özdeşleştirilmedi."}]}],"pending_research":["Erik: madde başlığı doğrulanacak","Şalgam: Lift maddesi","Salatalık: Khiyar maddesi","Pancar kökü: botanik eşleştirme","Havuç: baskılar arası derece farkı","Taze incir: nemli incir eşleştirmesi"]};
function medFoodRows(query='',category='',quality='') {
 const norm=v=>String(v??'').toLocaleLowerCase('tr');
 return medFoodCatalog.foods.filter(f=>(!category||f.category===category)&&norm([f.name,f.english].join(' ')).includes(norm(query.trim()))).flatMap(f=>(f.source_records||[]).filter(r=>!quality||[r.thermal,r.moisture].some(v=>norm(v).includes(norm(quality)))).map(r=>[f.name,f.category,r.thermal,r.thermal_degree,r.moisture,r.moisture_degree,[r.author,r.work,r.edition,r.locator].filter(Boolean).join(' · '),[r.status,r.note].filter(Boolean).join(' · ')]));
}
function medFoodTable(q,c,k){const rows=medFoodRows(q,c,k);const e=v=>esc(String(v??'Belirtilmemiş'));return rows.length?'<div style="display:grid;gap:10px">'+rows.map(r=>'<article style="border:1px solid currentColor;border-radius:12px;padding:14px"><strong style="font-size:1.1em">'+e(r[0])+'</strong><small style="display:block">'+e(r[1])+'</small><p><b>'+e(r[2])+'</b> · <b>'+e(r[4])+'</b></p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><small>Sıcaklık / soğukluk derecesi</small><br>'+e(r[3])+'</div><div><small>Nemlilik / kuruluk derecesi</small><br>'+e(r[5])+'</div></div><p><small>'+e(r[6])+'</small></p><small>'+e(r[7])+'</small></article>').join('')+'</div>':note('Eşleşen kaynak kaydı yok.');}

function study() {
  
  bind17 = null;
  if(page===11){html("out",head("Element ve nitelik")+'<div id="elementF"></div>');$("out").onchange=null;$("out").onkeydown=null;mountElementF($("elementF"),natalReady&&charts[0]?.[E2]?L(chartTimeFilter(charts[0][E2],p.birthTimeStatus)):[],true);return;}
  if(page===75){
    const medDefaults={aspect:1.5,midpoint:1.5};
    const medValid=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=5;
    let med={...anSessionMedGeometry};
    const links=[[11,"Element ve nitelik"],[12,"Mizaç"],[17,"Orta noktalar"],[40,"Asteroidler"],[1,"Kraliyet yıldızları"],[2,"Behennyan yıldızları"],[41,"Sabit yıldız kataloğu"],[20,"Transit"],[24,"İkincil ilerletim"],[22,"Solar Arc"],[42,"Horary"],[74,"Kaynaklar"]];
    let content=head("Medikal astroloji · tarihsel çalışma alanı")+note("Astroloji sağlık durumunu belirleyemez. Bu ekran teşhis, tedavi, hastalık riski veya prognoz üretmez.");
    const medLibrary=[
      ["Güneş","Kalp, sağ göz, büyük beyin","Kalıtım, canlılık, dolaşım, hiperemi",372,"Okunabilir"],
      ["Ay","Mide, mukozalar, beyincik, lenf, kan serumu","Doğurganlık, sıvı dengesi, ruhsal alan",372,"Okunabilir"],
      ["Merkür","Motor sinirler, eller, parmaklar","Konuşma ve işitme",372,"Okunabilir"],
      ["Venüs","Böbrekler, bezler, toplardamarlar, yanaklar, ağız, deri, meme","",372,"Satır adı OCR metninde eksik; görsel teyit gerekli"],
      ["Mars","Kaslar, bağlar, alyuvarlar, safra, burun","Cinsel işlevler",372,"Okunabilir"],
      ["Jüpiter","Karaciğer, safra kesesi, akciğerler","Beslenme, kilo artışı, sıvı artışı, şişlik, glikojen dengesi",373,"Okunabilir"],
      ["Satürn","İskelet, eklemler, dalak, deri, dişler, akyuvarlar","",373,"Okunabilir"],
      ["Uranüs","Beyin ve omurilik zarları, omurga, hipofiz","Yaşamsal ritimler",373,"Okunabilir"],
      ["Neptün","Epifiz, çölyak pleksus","Bilinçaltı",373,"Okunabilir"],
      ["Plüton","Belirli organ belirtilmemiş","Yazar incelemenin tamamlanmadığını belirtir",373,"Kaynak sınırlı"],
      ["Ay düğümleri","Belirli organ belirtilmemiş","Diğer insanlarla ilişkili tarihsel sembolizm",373,"Kaynak sınırlı"]
    ];
    const medAuditInventory=[["Sinir sistemi", "Beyin"], ["Sinir sistemi", "Beyincik"], ["Sinir sistemi", "Omurilik"], ["Sinir sistemi", "Sinirler"], ["Sinir sistemi", "Motor sinirler"], ["Sinir sistemi", "Duyu sinirleri"], ["Sinir sistemi", "Beyin ve omurilik zarları"], ["Dolaşım", "Kalp"], ["Dolaşım", "Kan"], ["Dolaşım", "Atardamarlar"], ["Dolaşım", "Toplardamarlar"], ["Dolaşım", "Alyuvarlar"], ["Dolaşım", "Akyuvarlar"], ["Solunum", "Akciğer"], ["Solunum", "Bronşlar"], ["Solunum", "Soluk borusu"], ["Sindirim", "Mide"], ["Sindirim", "İnce bağırsak"], ["Sindirim", "Kalın bağırsak"], ["Sindirim", "Karaciğer"], ["Sindirim", "Safra kesesi"], ["Sindirim", "Pankreas"], ["Sindirim", "Yemek borusu"], ["Boşaltım", "Böbrek"], ["Boşaltım", "Mesane"], ["Boşaltım", "Üreter"], ["Boşaltım", "Üretra"], ["Endokrin", "Hipofiz"], ["Endokrin", "Tiroit"], ["Endokrin", "Paratiroit"], ["Endokrin", "Böbreküstü bezleri"], ["Endokrin", "Epifiz"], ["Üreme", "Rahim"], ["Üreme", "Yumurtalıklar"], ["Üreme", "Testisler"], ["Üreme", "Prostat"], ["Üreme", "Meme"], ["Bağışıklık ve lenf", "Dalak"], ["Bağışıklık ve lenf", "Timüs"], ["Bağışıklık ve lenf", "Lenf düğümleri"], ["Kas ve iskelet", "Kemik"], ["Kas ve iskelet", "Kas"], ["Kas ve iskelet", "Eklemler"], ["Kas ve iskelet", "Tendonlar"], ["Kas ve iskelet", "Kıkırdak"], ["Kas ve iskelet", "Bağlar"], ["Kas ve iskelet", "Omurga"], ["Duyu", "Göz"], ["Duyu", "Kulak"], ["Duyu", "Burun"], ["Duyu", "Dil"], ["Deri", "Deri"], ["Deri", "Saç"], ["Deri", "Tırnaklar"]];
    const medNerveAudit=[["Beyin", "Brain", "Encephalon", "Soğukluk 10; nemlilik 5 (Galen sırası); §487 uyku ve uyanıklığı tarihsel gözlem olarak ele alır, doğal mizaç ölçümü değildir", "s. 66–67, §48–49; s. 271, §487", "Güneş: büyük beyin; tüm beyinle eşitlenmez"], ["Beyincik", "Cerebellum", "Cerebellum", "Ayrı mizaç doğrulanmadı", "—", "Ay"], ["Omurilik", "Spinal cord", "Medulla spinalis", "Soğukluk 9; nemlilik 6 (Galen sırası)", "s. 66–67, §48–49", "Ayrı kayıt yok; omurga ile eşitlenmez"], ["Sinirler", "Nerves", "Nervi", "Soğukluk 8", "s. 66, §48", "Genel sinir kaydı yok"], ["Motor sinirler", "Motor nerves", "Nervi motorii", "Kuruluk 9; duyu sinirlerine göre daha soğuk ve kuru; kaynak bunu itidal ile bağdaştırır", "s. 68, §50", "Merkür"], ["Duyu sinirleri", "Sensory nerves", "Nervi sensorii", "Kuruluk 11; motor sinirlerden ayrı değerlendirilir; kaynak oransal kuruluğun motor sinirlerle aynı olmadığını belirtir", "s. 68, §50", "Ayrı kayıt yok"], ["Beyin ve omurilik zarları", "Meninges", "Meninges", "Özel mizaç doğrulanmadı; genel zar kaydıyla eşitlenmez", "—", "Uranüs"]];
    const medCirculationAudit=[["Kalp", "Heart", "Cor", "Sıcaklık 1 (pneuma ile); kuruluk 10; üç ana organ arasında görece kuru", "s. 60, 66–68 §47, §50", "Güneş (s. 372)"], ["Kan", "Blood", "Sanguis", "Sıcaklık 2; nemlilik 2 (Galen sırası)", "s. 66–67 §47, §49", "Kan serumu: Ay; tüm kan ile eşitlenmez"], ["Atardamarlar", "Arteries", "Arteriae", "Duvarları sıcaklık 8; atardamarlar kuruluk 7", "s. 66, 68 §47, §50", "Ayrı kayıt yok"], ["Toplardamarlar", "Veins", "Venae", "Duvarları sıcaklık 9; toplardamarlar kuruluk 8", "s. 66, 68 §47, §50", "Venüs (s. 372; görsel teyit gerekli)"], ["Alyuvarlar", "Red blood cells", "Erythrocyti", "Ayrı mizaç doğrulanmadı; kan niteliği aktarılmaz", "—", "Mars (s. 372)"], ["Akyuvarlar", "White blood cells", "Leucocyti", "Ayrı mizaç doğrulanmadı; kan niteliği aktarılmaz", "—", "Satürn (s. 373)"]];
    const medCirculationTable=q=>table(["Türkçe","İngilizce","Latince","Tarihsel nitelik","El-Kânûn Cilt I","Mevcut Ebertin aktarımı (yeniden doğrulanmadı)"],medCirculationAudit.filter(r=>r.join(" ").toLocaleLowerCase("tr").includes(q.trim().toLocaleLowerCase("tr"))).map(r=>r.map(esc)));
    const medNerveExpanded=[["Büyük beyin", "Cerebrum", "Cerebrum", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Güneş: mevcut aktarım; kaynak doğrulaması bekliyor"], ["Beyin kabuğu", "Cerebral cortex", "Cortex cerebri", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Beyin sapı", "Brainstem", "Truncus encephali", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Talamus", "Thalamus", "Thalamus", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Hipotalamus", "Hypothalamus", "Hypothalamus", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Bazal çekirdekler", "Basal nuclei", "Nuclei basales", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Hipokampus", "Hippocampus", "Hippocampus", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Amigdala", "Amygdala", "Corpus amygdaloideum", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Sert zar", "Dura mater", "Dura mater", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Örümceksi zar", "Arachnoid mater", "Arachnoidea mater", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["İnce zar", "Pia mater", "Pia mater", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Beyin omurilik sıvısı", "Cerebrospinal fluid", "Liquor cerebrospinalis", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Kraniyal sinirler", "Cranial nerves", "Nervi craniales", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Spinal sinirler", "Spinal nerves", "Nervi spinales", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Sinir düğümleri", "Ganglia", "Ganglia", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Somatik sinir sistemi", "Somatic nervous system", "Systema nervosum somaticum", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Otonom sinir sistemi", "Autonomic nervous system", "Systema nervosum autonomicum", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Sempatik sistem", "Sympathetic nervous system", "Pars sympathica", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Parasempatik sistem", "Parasympathetic nervous system", "Pars parasympathica", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"], ["Enterik sinir sistemi", "Enteric nervous system", "Systema nervosum entericum", "Ayrı tarihsel mizaç doğrulanmadı", "—", "Kaynak doğrulaması bekliyor"]];
    const medNerveCanonIII=[['Beyin','Doğal mizaç','Soğuk ve nemli; tarihsel işlevsel gerekçelerle açıklanır.','26'],['Beyin','Anatomik ayrım','Zarlar, beyin cevheri ve boşluklar; sağ-sol ayrımı. Tarihsel boşluk modeli modern ventrikül işleviyle eşitlenmez.','26'],['Beyin, omurilik, sinirler','Göreceli yapı','Ön beyin daha yumuşak, arka bölüm daha sert; omurilik ve hareket sinirleriyle tarihsel bağlantı. Sertlik kuruluk derecesi değildir.','27–28'],['Beyin ve omurilik zarları','Anatomi','İnce ve kalın örtüler tarif edilir; modern üç zarın her birine ayrı mizaç atanmaz.','28'],['Beyin','İtidal','Duyusal, yönetici ve hareket işlevlerinin dengesi; doğal soğuk-nemli nitelikle çelişmez.','59'],['Beyin','Mizaç değişimi','Galen aktarımı ve İbn Sînâ değerlendirmesi; maddeli ve maddesiz değişimler ayrılır.','60'],['Sinirler','Tarihsel sınıflandırma','Mizaç, yapı ve bütünlük bozuklukları ayrı ele alınır; duyu ve hareket işlevleri tartışılır.','241']];
    const medNerveCanonIIITable=q=>table(['Yapı','Konu','Tarihsel açıklama','Cilt III, 2018, s.'],medNerveCanonIII.filter(r=>r.join(' ').toLocaleLowerCase('tr').includes(q.trim().toLocaleLowerCase('tr'))).map(r=>r.map(esc)));
    const medNerveParacelsus=[["Beyin / baş","Koç","Baş ve beyin, Koç mührü bağlamında ilişkilendirilir; doğal mizaç veya genel gezegen yöneticiliği olarak aktarılmaz.","138"],["Beyin","Kuruluk","Beyin kuruluğu ayrı bir tarihsel konu olarak listelenir; doğal mizaç derecesi doğrulanmadı.","107–108 (içindekiler)"],["Sinir sistemi","Falling-evil","Metin nöbetlerin zamanlamasını ve ön belirtilerini ayırır; modern epilepsi sınıflandırması değildir.","102"],["Beyin / optik sinirler","Vertigo","Metin mide, beyin ve optik sinirler arasında tarihsel buhar açıklaması kurar; modern fizyoloji değildir.","129"],["Sinir sistemi","Palsy","Felç başlığı ayrı olarak listelenir; organ mizacı çıkarılmaz.","109–110 (içindekiler)"]];
    const medNerveParacelsusTable=q=>table(["Yapı","Konu","Tarihsel açıklama","Turner, 1656, s."],medNerveParacelsus.filter(r=>r.join(" ").toLocaleLowerCase("tr").includes(q.trim().toLocaleLowerCase("tr"))).map(r=>r.map(esc)));
    const medNerveTable=q=>table(["Türkçe","İngilizce","Latince","Tarihsel nitelik","El-Kânûn Cilt I","Mevcut Ebertin aktarımı (yeniden doğrulanmadı)"],medNerveAudit.concat(medNerveExpanded).filter(r=>r.join(" ").toLocaleLowerCase("tr").includes(q.trim().toLocaleLowerCase("tr"))).map(r=>r.map(esc)));
    const medAuditAliases={Beyin:['büyük beyin'],Akciğer:['akciğerler'],Böbrek:['böbrekler'],Kemik:['iskelet'],Kas:['kaslar'],Sinirler:['sinir'],Göz:['sağ göz']};
    const medAuditTable=q=>{const norm=x=>x.toLocaleLowerCase('tr');const canon=medInterpret52.canonOrgans().rows;const ranks=medInterpret52.canonOrganRanks().groups;return table(['Sistem','Organ / yapı','Ebertin mevcut kayıt','İbn Sînâ mevcut kayıt','Otomatik karşılaştırma'],medAuditInventory.filter(r=>norm(r.join(' ')).includes(norm(q.trim()))).map(([g,n])=>{const keys=[norm(n),...(medAuditAliases[n]||[])];const eb=medLibrary.filter(r=>r[1].split(',').some(x=>keys.includes(norm(x.trim()))));const ca=canon.find(r=>norm(r[0])===norm(n));const rr=ranks.flatMap(r=>r.items.filter(x=>keys.includes(norm(x))).map(()=>r.quality));return [esc(g),esc(n),esc(eb.length?eb.map(r=>r[0]+' (s. '+r[3]+', '+r[4]+')').join('; '):'Eşleşme yok'),esc([ca?'Temel kayıt':null,...rr].filter(Boolean).join(', ')||'Eşleşme yok'),['Kalp','Beyin','Karaciğer','Kemik','Kan','Et dokusu','Akciğer','Mide'].includes(n)?'Var':'Yok'];}));};
    const medGroups=["Natal konumlar ve ev başlangıçları","Natal açılar, orta noktalar ve ev yerleşimleri","Kozmobiyolojik geometri ve deklinasyon","Grafik efemeris ve yaşam grafiği"];
    let medVisible=[false,false,false,false];
    try{const v=JSON.parse(localStorage.getItem("anMedVisible")||"null");if(Array.isArray(v)&&v.length===4&&v.every(x=>typeof x==="boolean"))medVisible=v;}catch(_){}
    const medRows=q=>medLibrary.filter(r=>r.join(" ").toLocaleLowerCase("tr").includes(q.trim().toLocaleLowerCase("tr"))).map(r=>[esc(r[0]),esc(r[1]),esc(r[2]||"Belirtilmemiş"),"Tablo C · s. "+r[3],esc(r[4])]);
    const medTable=q=>table(["Gösterge","Organ / doku","Tarihsel biyolojik karşılık","Kaynak","Metin durumu"],medRows(q));
    const medTabs=["Astrolojik Göstergeler","Organ ve Sistem Kütüphanesi","Mizaç Teorisi","Mizaç Kaymaları","Besin ve Mizaç Kütüphanesi","Hazırlama ve Kombinasyonlar","Kaynaklar ve Yöntemler"];
    const medDescriptions=["Gezegenler, burçlar, evler, orta noktalar, sabit yıldızlar","Tarihsel anatomik karşılıklar","Dört ve dokuz mizaç, doğuştan ve edinilmiş mizaç","Basit ve bileşik niteliklerin karşılaştırılması","12 besin kategorisi, kaynaklı nitelikler ve dereceler","Pişirme, olgunluk, işleme ve tarihsel bileşimler","Yazar, eser, sayfa ve görüş farklılıkları"];
    const medIcons=["◎","♙","◉","⇄","♧","♨","▤"];
    content+='<div id="medHome" role="navigation" aria-label="Medikal Astroloji bölümleri" style="display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin:12px 0;width:100%;height:auto;overflow:visible">'+medTabs.map((t,i)=>'<button type="button" data-med-tab="'+i+'" aria-expanded="false" style="display:flex;align-items:center;text-align:left;white-space:normal;width:100%;min-width:0;height:auto;min-height:80px;box-sizing:border-box;padding:12px;gap:12px;border:1px solid #d4dfec;border-radius:12px;background:#fff;color:#183752;font:600 15px/1.4 system-ui"><span aria-hidden="true" style="font-size:25px">'+medIcons[i]+'</span><span style="flex:1;min-width:0;overflow-wrap:anywhere"><strong style="font:600 16px/1.4 system-ui;color:inherit">'+esc(t)+'</strong><small style="display:block;margin-top:5px;opacity:.8">'+esc(medDescriptions[i])+'</small></span><span aria-hidden="true">›</span></button>').join('')+'</div><button id="medBack" hidden>‹ Medikal Astroloji menüsü</button>';
    const medOpen=i=>'<section data-med-panel="'+i+'" hidden style="margin-top:16px">'+head(medTabs[i]);
    const medClose='</section>';
    content+=medOpen(4);
    content+=head("Besin kütüphanesi · MED-51")+note(medFoodCatalog.foods.length+" besin. Tarihsel kaynak görüşleri; beslenme veya tedavi önerisi değildir. Doğrulama bekleyen kayıtlar kesin kabul edilmez.")+'<section id="medFoodLibrary"><label>Besin ara <input id="medFoodSearch" type="search"></label> <label>Kategori <select id="medFoodCategory"><option value="">Tümü</option>'+[...new Set(medFoodCatalog.foods.map(f=>f.category))].sort().map(c=>'<option>'+esc(c)+'</option>').join('')+'</select></label> <label>Nitelik <select id="medFoodQuality"><option value="">Tümü</option>'+['Sıcak','Soğuk','Kuru','Nemli'].map(c=>'<option>'+c+'</option>').join('')+'</select></label><div id="medFoodResults">'+medFoodTable('','','')+'</div></section>';
    content+=medClose+medOpen(1);
    content+=head("Türkçe medikal referans kütüphanesi")+note("Reinhold Ebertin · Astrological Healing · Tablo C, basılı s. 372–373. Tarihsel sembolizm; klinik geçerlilik iddiası yoktur.")+'<label>Organ, doku veya gezegen ara <input id="medLibrarySearch" type="search" placeholder="Örn. kalp, Satürn"></label><div id="medLibraryResults">'+medTable("")+'</div>';
    {const h=medInterpret52.canonOrgans();content+=head('İbn Sînâ — Organların doğal mizaçları')+note(esc(h.source))+note(esc(h.limit))+'<div id="medCanonResults">'+table(['Organ / doku','Isı niteliği','Nem niteliği','Kaynak'],h.rows.map(r=>r.map(esc)))+'</div>';}
    const medRankTable=q=>medInterpret52.searchOrganRanks(q).map(g=>'<details'+(q.trim()?' open':'')+'><summary>'+esc(g.quality+' — '+g.source)+'</summary>'+(g.rows.length?table(['Sıra','Organ / doku'],g.rows.map(r=>[String(r.rank),esc(r.name)])):note('Eşleşme yok.'))+'</details>').join('');
    {const r=medInterpret52.canonOrganRanks();content+=head('Organların dört nitelik sıralaması')+note(esc(r.limit))+note(esc(r.context))+'<div id="medRankResults">'+medRankTable('')+'</div>';}
    content+=head('Sinir sistemi — kaynak denetimi')+note('İbn Sînâ §487 (s. 271): uyku baskınlığını soğuk-nemli, uyanıklık baskınlığını sıcak-kuru beyin mizacıyla ilişkilendirir. Bu tarihsel gözlem, uyku bozukluğu tanısı veya astrolojik çıkarım değildir. §50 (s. 68): motor ve duyu sinirlerinin itidali kendi yapılarına göre değerlendirilir. Alt yapılara genel beyin niteliği aktarılmaz.')+note('Sıralama numaraları mizaç derecesi değildir. Tarihsel nitelikler sağlık ölçümü değildir. Ebertin sütunu mevcut aktarımı gösterir; yeni kaynak teyidi değildir.')+'<details><summary>Sinir sistemi kayıtları</summary><div id="medNerveResults">'+medNerveTable('')+'</div></details>';
    content+=head('Dolaşım sistemi — kaynak denetimi')+note('Kan ve tarihsel hıltlar modern kan hücreleriyle eşitlenmez. Sıralama mizaç derecesi değildir. Astrolojik ilişkiler sağlık göstergesi değildir.')+'<details><summary>Dolaşım sistemi kayıtları</summary><div id="medCirculationResults">'+medCirculationTable('')+'</div></details>';
    content+=head('Sinir sistemi — El-Kânûn Cilt III')+note('Tokadî Mustafa Efendi tercümesi, Türkiye Yazma Eserler Kurumu, 2018. Tarihsel açıklamalar modern tanı veya tedavi önerisi değildir.')+'<details><summary>Cilt III kaynak kayıtları</summary><div id="medNerveCanonIIIResults">'+medNerveCanonIIITable('')+'</div></details>';
    content+=head('Sinir sistemi — Paracelsus')+note('Of the Supreme Mysteries of Nature, Robert Turner, 1656. Tarihsel sembolizm; klinik geçerlilik veya tedavi önerisi değildir. İçindekilerden alınan kayıtlar ayrıca işaretlidir.')+'<details><summary>Paracelsus kaynak kayıtları</summary><div id="medNerveParacelsusResults">'+medNerveParacelsusTable('')+'</div></details>';
    content+=head('Organ envanteri — kapsam denetimi')+note('Kontrol listesi anatomik kapsam hedefidir; yeni tarihsel eşleştirme değildir. Eşleşme yok ifadesi kaynakta yok anlamına gelmez. Ebertin kayıtları mevcut aktarım durumuyla gösterilir; eş adlar yalnızca arama amaçlıdır.')+'<details><summary>Envanter denetimi</summary><div id="medAuditResults">'+medAuditTable('')+'</div></details>';
    content+=head('Genel mizaç ve organ karşılaştırması')+note('Seçili A/B/C hesabı otomatik aktarılır; organın sağlık durumu hesaplanmaz.')+'<label>Organ <select id="medOrganChoice">'+['Kalp','Beyin','Karaciğer','Kemik','Kan','Et dokusu','Akciğer','Mide'].map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label><div id="medOrganCompare" aria-live="polite"></div>';
    content+=medClose;
    content+=medOpen(2)+note("Tarihsel mizaç modeli; astrolojik element puanları ile aynı veri değildir.")+table(["Mizaç","Nitelikler","Tarihsel element"],[["Demevî","Sıcak – Nemli","Hava"],["Safravî","Sıcak – Kuru","Ateş"],["Balgamî","Soğuk – Nemli","Su"],["Sevdavî","Soğuk – Kuru","Toprak"],["Sıcak","Sıcak","—"],["Soğuk","Soğuk","—"],["Nemli","Nemli","—"],["Kuru","Kuru","—"],["Mutedil","Dengeli","—"]])+note("Doğuştan ve edinilmiş mizaç: tarihsel kaynak ayrıntıları doğrulama bekliyor.")+head("Element ve Nitelik modülünden alınan sonuçlar")+note("Salt okunur ortak sonuçlar. Konum ve puan değişikliklerini Element ve Nitelik modülünde yapın.")+'<div id="elementFMed"></div>'+head("Astrolojik mizaç hesaplama")+ '<label>Hesaplama yöntemi <select id="medOrb"><option value="A">A — Lilly / Orb A</option><option value="B">B — Lilly / Orb B</option><option value="C">C — Basit astrolojik mizaç</option></select></label>'+note("A: Yükselen, Ay fazı, mevsim, açılar ve otomatik ön aday veya elle seçilen hâkim gezegen; geniş orb tablosu. B: Aynı yöntem, daha dar orb tablosu. C: ASC, Ay, ASC yöneticisi ve Güneş burçlarının elementleri; isteğe bağlı Merkür–Satürn. Faz ve mevsim düzeltmesi yok. A/B deneysel Lilly uyarlamalarıdır; ASC toleransı 3°06′ (örnek haritadan türetilmiş deneysel tercih; genel tarihsel kural değildir), Ay için toplam yarım orb geçici tercihtir.")+'<div id="medLordWrap"><label>Hâkim gezegen <select id="medLord"><option value="auto">Otomatik ön aday</option><option value="-1">Seçilmedi</option><option value="0">Güneş</option><option value="1">Ay</option><option value="2">Merkür</option><option value="3">Venüs</option><option value="4">Mars</option><option value="5">Jüpiter</option><option value="6">Satürn</option></select></label><div id="medLordDetails"></div></div><label id="medExtendedWrap"><input type="checkbox" id="medExtended"> Merkür–Satürn dahil</label><div id="medAstroResult"></div>'+'<button type="button" id="medAstroReset">Varsayılan puanlara dön</button><p id="medAstroProfile" role="status"></p>'+head("Formüller ve puanlama ayarları")+note("Gezegen ve burç nitelikleri karşılaştırılır; karşıtlar iptal edilir. Kalan katkılar ağırlıkla çarpılır. Eksik veri sınıflandırılmaz. Bu model özgün Lilly hesabı olarak doğrulanmamıştır. A/B genel hesapları, III. kitap s. 743–744 örneğini yeniden üreten ayrı denetim fonksiyonundan farklıdır. C modern basit puanlama tercihidir; Lilly yöntemi değildir.")+medClose;
    const medOpp=[['Demevî','Sıcak – Nemli','Soğuk – Kuru'],['Safravî','Sıcak – Kuru','Soğuk – Nemli'],['Balgamî','Soğuk – Nemli','Sıcak – Kuru'],['Sevdavî','Soğuk – Kuru','Sıcak – Nemli'],['Sıcak','Sıcak','Soğuk'],['Soğuk','Soğuk','Sıcak'],['Nemli','Nemli','Kuru'],['Kuru','Kuru','Nemli'],['Mutedil','Dengeli','Tek karşıt yok']];
    content+=medOpen(3)+note("Yalnızca tarihsel nitelik karşılaştırması; kişisel diyet veya tedavi önerisi değildir.")+'<label>Mizaç <select id="medOppSelect">'+medOpp.map((r,i)=>'<option value="'+i+'">'+r[0]+'</option>').join('')+'</select></label><div id="medOppResult"></div>'+head('Mizaç sınıfları arasında değişim yönü')+note('Başlangıç ve sonraki sınıfı örnek olarak seçin. Gerçek sağlık değişimi hesaplanmaz.')+'<label>Başlangıç <select id="medShiftFrom">'+medOpp.map(r=>'<option>'+esc(r[0])+'</option>').join('')+'</select></label><label>Sonraki <select id="medShiftTo">'+medOpp.map(r=>'<option>'+esc(r[0])+'</option>').join('')+'</select></label><div id="medShiftResult" aria-live="polite"></div>'+head('Nitelik puanları arasında değişim')+note('Örnek puanları girin. Aynı yöntem ve ağırlıkları kullanın; sağlık ölçümü değildir.')+['Başlangıç','Sonraki'].map((label,i)=>'<fieldset><legend>'+label+'</legend>'+['Sıcak','Soğuk','Nemli','Kuru'].map((k,j)=>'<label>'+k+' <input type="number" min="0" step="1" id="medShiftScore'+i+j+'" value="'+[[4,5,2,7],[3,6,4,5]][i][j]+'"></label>').join('')+'</fieldset>').join('')+'<div id="medShiftScoreResult" aria-live="polite"></div>'+(()=>{const h=medInterpret52.canonShiftRelations();return '<details><summary>'+esc(h.title)+'</summary>'+table(['Başlangıç','Tarihsel bileşik yön','Açıklama'],h.rows.map(r=>[esc(r.from),esc(r.to),esc(r.text+' ('+r.locator+')')]))+note(esc(h.compound))+note(esc(h.causes))+note(esc(h.limit))+note(esc(h.source))+'</details>';})()+medClose;
    content+=medOpen(5)+note("Hazırlama ve bileşik mizaç kaynak denetimi sürüyor. Dereceler toplanarak yemek mizacı hesaplanmaz.")+table(["Araştırma kaydı","Durum"],[["Arpa tanesi / arpa suyu","Ayrı katalog kayıtları"],["Mercimek / arpa suyu","Kaynak doğrulaması bekliyor"],["Mercimek / Silq","Kaynak ve botanik doğrulaması bekliyor"]])+medClose;
    content+=medOpen(0);
    content+=head("Haritadan veri seç")+note("Varsayılan olarak hesaplama tabloları kapalıdır. Seçimler saklanır.")+medGroups.map((g,i)=>'<label style="display:block"><input type="checkbox" id="medGroup'+i+'" '+(medVisible[i]?'checked':'')+'> '+esc(g)+'</label>').join("")+'<button id="medGroupsApply">Veri seçimini uygula</button>';
    content+=head("Medikal geometri ayarları")+note("Bağımsız deneysel sınırlar: açı "+med.aspect+"°, orta nokta "+med.midpoint+"°. Genel harita orb ayarı değişmez.")+'<label>Açı orb (°) <input id="medAspectOrb" type="number" min="0" max="5" step="0.01" value="'+med.aspect+'"></label> <label>Orta nokta orb (°) <input id="medMidOrb" type="number" min="0" max="5" step="0.01" value="'+med.midpoint+'"></label> <button id="medApply">Uygula</button> <button id="medReset">Varsayılan</button><p id="medStatus" role="status"></p>';
    if(medVisible[0] && natalReady && charts[0]?.[E2]){
      const a=L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus));
      content+=head("1. Natal gezegen ve burç konumları")+table(["Gösterge","Konum"],range(11).map(i=>[body(i),pos(a[i])]));
      content+=head("2. Ev başlangıçları")+(birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?note("Doğum saati bilinmiyor; evler hesaplanmış kabul edilmez."):note(esc(chartTimeNotice(p.birthTimeStatus)||"Seçili ev sistemi"))+table(["Ev","Konum"],range(12).map(i=>[i+1,pos(a[17+i])])));
    }else if(medVisible[0]) content+=note("Natal veriler hazır değil.");
    if(medVisible[1] && natalReady && charts[0]?.[E2]){
      const a=L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus));
      const pairs=[], mids=[];
      for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){
        if(!Number.isFinite(a[i])||!Number.isFinite(a[j]))continue;
        const angle=Math.abs(diff(a[i],a[j])), label=aspect(a[i],a[j]);
        if(label)pairs.push([body(i),body(j),deg(angle),label]);
        const m=shortArcMidpoint(a[i],a[j]);
        mids.push([body(i),body(j),pos(m),Number.isFinite(m)?pos(mod2(m+180)):"Belirsiz"]);
      }
      content+=head("3. Natal açı incelemesi")+note("Genel açı motoru; orb: "+esc(String(orb))+"°. Tıbbi anlam yüklenmez.")+table(["Nokta A","Nokta B","Ayrım","Açı"],pairs.length?pairs:[["—","—","—","Eşleşme yok"]]);
      content+=head("4. Orta nokta geometrisi")+note("On gezegenin kısa yay orta noktaları ve karşıtları. Tam karşıtlıkta tekil kısa yay orta noktası yoktur. Ebertin yorumları doğrulanmadı.")+table(["Nokta A","Nokta B","Orta nokta","Karşıt nokta"],mids);
      const known=birthTimeStatus(p.birthTimeStatus)!=="Bilinmiyor";
      content+=head("5. Natal ev yerleşimleri")+(known?table(["Gezegen","Konum","Ev"],range(10).map(i=>[body(i),pos(a[i]),Number.isFinite(a[i])?home(a[i],a):"Eksik"])):note("Doğum saati bilinmiyor; ev yerleşimleri gösterilmez."));
    }
    if(medVisible[2] && natalReady && charts[0]?.[E2]){
      const a=L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus));
      const ix=[...range(11),...(birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?[]:[29,30])].filter(i=>Number.isFinite(a[i]));
      const nm=i=>i===29?"ASC":i===30?"MC":body(i);
      const fold=(x,n)=>((x%n)+n)%n;
      const nearest=x=>{const d=Math.abs(diff(x,0)),k=Math.round(d/45)*45;return [k,Math.abs(d-k)];};
      const ap=[],mp=[];
      for(let u=0;u<ix.length;u++)for(let v=u+1;v<ix.length;v++){
        const i=ix[u],j=ix[v], [k,r]=nearest(a[i]-a[j]);
        if(r<=med.aspect)ap.push([nm(i),nm(j),k+"°",r.toFixed(4)+"°"]);
        const m=shortArcMidpoint(a[i],a[j]);
        if(!Number.isFinite(m))continue;
        for(const t of ix){if(t===i||t===j)continue;const [q,e]=nearest(a[t]-m);if(e<=med.midpoint)mp.push([nm(t),nm(i)+" / "+nm(j),pos(m),q+"°",e.toFixed(4)+"°"]);}
      }
      content+=head("Ebertin · ayrı geometrik profil")+note("Tarihsel kozmobiyoloji geometrisi. Kullanıcı ayarlı deneysel tarama sınırları; doğrulanmış Ebertin gezegen orb profili değildir. Evler ve varsayımsal gezegenler bu tabloya dahil edilmez.");
      content+=table(["Nokta","Boylam","90° kadran","45° kadran"],ix.map(i=>[nm(i),pos(a[i]),fold(a[i],90).toFixed(4)+"°",fold(a[i],45).toFixed(4)+"°"]));
      const xy=(v,r)=>[300+r*Math.sin(v*Math.PI/45),300-r*Math.cos(v*Math.PI/45)];
      const ticks=range(90).map(v=>{const [x,y]=xy(v,170),[u,w]=xy(v,v%5===0?158:165);return `<line x1="${x}" y1="${y}" x2="${u}" y2="${w}"/>`;}).join("");
      const colors=["#d97706","#64748b","#0891b2","#db2777","#dc2626","#9333ea","#475569","#0d9488","#2563eb","#a16207","#475569"];
      const occupied=[];
      const marks=ix.slice().sort((i,j)=>fold(a[i],90)-fold(a[j],90)).map(i=>{
        const v=fold(a[i],90),[u,w]=xy(v,170),[x,y]=xy(v,148);
        const name=i===29?"ASC":i===30?"MC":(glyph[i]||names[i]||"?");
        const color=colors[i]||"currentColor";
        const minutes=Math.round(v*60)%5400, degree=Math.floor(minutes/60)+"° "+String(minutes%60).padStart(2,"0")+"′";
        let q=0,r=125,pt=xy(v,r);
        while(occupied.some(o=>Math.abs(o[0]-pt[0])<64&&Math.abs(o[1]-pt[1])<32)&&q<120){q++;r=125-28*(q%4);pt=xy(v+Math.ceil(q/4)*3*(q%2?1:-1),r);}
        if(q===120){pt=[490,35+occupied.length*38];}
        occupied.push(pt);
        return `<g stroke="${color}"><title>${esc(i===29||i===30?name:names[i]||name)} ${v.toFixed(4)}°</title><line x1="${u}" y1="${w}" x2="${x}" y2="${y}"/><line x1="${x}" y1="${y}" x2="${pt[0]}" y2="${pt[1]}" opacity=".45"/><circle cx="${x}" cy="${y}" r="2.5" fill="${color}"/><text x="${pt[0]}" y="${pt[1]}" text-anchor="middle" stroke="none" fill="${color}" font-size="21">${esc(name)}</text><text x="${pt[0]}" y="${pt[1]+13}" text-anchor="middle" stroke="none" fill="${color}" font-size="11">${degree}</text></g>`;
      }).join("");
      const labels=range(6).map(k=>{const [x,y]=xy(k*15,190);return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" stroke="none" fill="currentColor">${k*15}°</text>`;}).join("");
      content+=head("90° kadran · geometrik görünüm")+note("Renkli glifler ve katlanmış derece/dakika. Kılavuz çizgileri gerçek açısal konumu gösterir; etiketler çakışmayı azaltmak için kaydırılabilir.")+`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" style="max-width:100%;color:inherit" role="img" aria-label="90 derece kadran"><g stroke="currentColor" fill="none"><circle cx="300" cy="300" r="170"/>${ticks}${marks}${labels}</g></svg>`;
      const dc=[];for(const i of ix.filter(i=>i<10)){try{const v=at(dates[0],i,2048)?.[1];if(Number.isFinite(v)&&Math.abs(v)<=90)dc.push([i,v]);}catch{}}
      const ds=v=>(v>=0?"+":"")+v.toFixed(5)+"°";
      const dp=[],dm=[];for(let u=0;u<dc.length;u++)for(let v=u+1;v<dc.length;v++){const [i,x]=dc[u],[j,y]=dc[v];const d=Math.abs(Math.abs(x)-Math.abs(y));if(d<=1)dp.push([nm(i),nm(j),x*y<0?"Kontra paralel":"Paralel",ds(d)]);dm.push([nm(i),nm(j),ds((x+y)/2)]);}
      content+=head("Deklinasyon · on gezegen")+note("Mevcut ekvatoryal koordinat servisi. Eksik veri sayısı: "+(10-dc.length))+table(["Nokta","Deklinasyon"],dc.map(([i,v])=>[nm(i),ds(v)]));
      content+=head("Paralel ve kontra paralel")+note("Deneysel 1° tarama sınırı; kaynak orb doğrulaması açık.")+table(["A","B","Tür","Fark"],dp);
      content+=head("Deklinasyon orta noktaları")+table(["A","B","İşaretli ortalama"],dm);
      content+=head("Kozmobiyolojik açılar")+table(["A","B","Açı","Orb"],ap);
      content+=head("Orta nokta temasları")+note("Tam karşıt çiftler atlanır; hedef nokta çiftin üyesi olamaz. 180° karşıt orta nokta aynı 45° ailesindedir.")+table(["Hedef","Çift","Orta nokta","Açı","Orb"],mp);
    }
    if(medVisible[3] && natalReady && charts[0]?.[E2]){
      const start=dates[1], natal=dates[0];
      if(Number.isFinite(start)&&Number.isFinite(natal)){
        const graph=(title,base,span,step,scale,description)=>{
          const series=range(10).map(i=>({i,values:[]}));
          for(let k=0;k<=span;k++)for(const s of series){let v=null;try{const q=skyPoint(base+k*step,s.i,E2);if(q&&Number.isFinite(q[0]))v=mod2(q[0])%45;}catch{}s.values.push(v);}
          const palette=["#d97706","#64748b","#0891b2","#db2777","#dc2626","#9333ea","#475569","#0d9488","#2563eb","#a16207"];
          let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 330" width="820" style="max-width:100%" role="img" aria-label="'+esc(title)+'">';
          for(let y=0;y<=45;y+=5){const py=285-y*5.8;svg+=`<line x1="45" x2="795" y1="${py}" y2="${py}" stroke="currentColor" opacity=".18"/><text x="4" y="${py+4}" fill="currentColor" font-size="11">${y}°</text>`;}
          for(let k=0;k<=4;k++){const x=45+750*k/4;svg+=`<text x="${x}" y="310" text-anchor="middle" fill="currentColor" font-size="11">${Math.round(span*k/4)} ${scale}</text>`;}
          for(const s of series){let prev=null,d="";s.values.forEach((v,k)=>{if(v===null){prev=null;return;}d+=(prev===null||Math.abs(v-prev)>22.5?"M":"L")+(45+750*k/span)+" "+(285-v*5.8)+" ";prev=v;});svg+=`<path d="${d}" fill="none" stroke="${palette[s.i]}" stroke-width="1.5"><title>${esc((glyph[s.i]||"")+" "+(names[s.i]||"—"))}</title></path>`;}
          svg+='</svg>';
          return head(title)+note(description)+svg+para(series.map(s=>`<span style="color:${palette[s.i]}">${esc((glyph[s.i]||"")+" "+(names[s.i]||"—"))}</span>`).join(" · "))+para("Eksik örnek: "+series.reduce((n,s)=>n+s.values.filter(v=>v===null).length,0));
        };
        content+=graph("45° grafik efemeris",start,365,1,"gün","Seçili transit tarihinden itibaren 365 gün; günlük örnekleme. Kesin temas veya durağanlaşma taraması değildir.");
        content+=graph("İkincil ilerletim · deneysel yaşam grafiği",natal,100,1,"yıl","Doğumdan itibaren bir efemeris günü = bir yaş yılı; yıllık örnekleme, 45° katlama. Ebertin özgün yaşam diyagramının tam uygulaması değildir. Doğum saati belirsizse özellikle Ay yaklaşık kabul edilir.");
      }
    }
    content+=head("6. İlgili hesaplama modülleri")+"<p>Mevcut hesaplama ekranlarına bağlantılar; medikal yorum veya risk puanı içermez.</p>"+links.map(([n,label])=>'<button data-jump="'+n+'">'+label+'</button>').join("");
    content+=medClose+medOpen(6);
    content+=head("7. Kaynak doğrulama durumu")+table(["Alan","Durum"],[["Burç ve anatomi","Kaynak sayfası doğrulanmadı"],["Gezegen ve fizyoloji","Ebertin Tablo C, s. 372–373; Venüs satır adı teyit bekliyor"],["Evler ve tarihsel sağlık sembolizmi","Kaynak sayfası doğrulanmadı"],["Ebertin orta nokta yorumları","Kaynak sayfası doğrulanmadı"],["Decumbiture","Yöntem doğrulanmadı; hesaplama yok"],["Medikal Horary","Genel Horary erişimi; ayrı yöntem yok"]]);
    content+=head("8. Tarihsel çalışma raporu")+note("Rapor görüntülenen referansları, seçilen geometrik tabloları ve kaynak denetim durumunu içerir. Sağlık değerlendirmesi değildir.")+'<button id="medReportExport">Raporu HTML olarak kaydet</button>';
    content+=medClose;
    html("out",content);$("out").onchange=null;$("out").onkeydown=null;
    const medPanels=[...$("out").querySelectorAll("[data-med-panel]")],medButtons=[...$("out").querySelectorAll("[data-med-tab]")];
    const showMedTab=n=>{medPanels.forEach(el=>{el.hidden=Number(el.dataset.medPanel)!==n;el.style.display=el.hidden?'none':'';});medButtons.forEach(el=>el.setAttribute('aria-expanded',String(Number(el.dataset.medTab)===n)));$("medHome").style.display=n<0?'grid':'none';$("medBack").hidden=n<0;$("medBack").style.display=n<0?'none':'';try{sessionStorage.setItem('anMedTab',String(n));}catch(_){} };
    medButtons.forEach(el=>el.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();showMedTab(Number(el.dataset.medTab));}));$("medBack").addEventListener("click",e=>{e.preventDefault();e.stopPropagation();showMedTab(-1);});let medInitial=-1;try{const v=sessionStorage.getItem('anMedTab');if(v!==null&&/^[0-6]$/.test(v))medInitial=Number(v);}catch(_){}showMedTab(medInitial);
    const medEls=["Ateş","Toprak","Hava","Su"], medPositions=natalReady&&charts[0]?.[E2]?L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus)):[];
    const shared=elementResultH(elementStateH(natalReady&&charts[0]?.[E2]?L(chartTimeFilter(charts[0][E2],p.birthTimeStatus)):[]));
    $("elementFMed").innerHTML=shared.missing||!shared.total?note('Ortak element sonucu eksik. Doğum saati kesin değilse ASC ve MC hesap dışında kalır; Element ve Nitelik ekranında eksik göstergeleri kontrol edin veya puanlarını sıfırlayın.'):table(['Element','Puan','Yüzde'],medEls.map((n,i)=>[n,shared.e[i],(100*shared.e[i]/shared.total).toFixed(1)+'%']))+table(['Nitelik','Puan','Yüzde'],['Öncü','Sabit','Değişken'].map((n,i)=>[n,shared.m[i],(100*shared.m[i]/shared.total).toFixed(1)+'%']));
    let medPrefs={method:'A',weights:{A:{},B:{},C:{}},extended:false,lord:'auto'};
    try{const saved=JSON.parse(localStorage.getItem('anMedMethodsS'));if(saved&&['A','B','C'].includes(saved.method)){medPrefs.method=saved.method;medPrefs.extended=saved.extended===true;if(['auto','-1','0','1','2','3','4','5','6'].includes(saved.lord))medPrefs.lord=saved.lord;for(const k of ['A','B','C'])for(const [id,v] of Object.entries(saved.weights?.[k]||{}))if(Number.isInteger(v)&&v>=0&&v<=1000)medPrefs.weights[k][id]=v;}}catch(_){}
    const saveMedPrefs=()=>{try{localStorage.setItem('anMedMethodsS',JSON.stringify(medPrefs));}catch(_){}};
    $("medOrb").value=medPrefs.method;$("medExtended").checked=medPrefs.extended;$("medLord").value=medPrefs.lord;
    let astroWeights;

    const medTransferStatus={"Biliniyor":"exact","Yaklaşık":"approximate","Bilinmiyor":"unknown","Belirtilmemiş":"unspecified"}[birthTimeStatus(p.birthTimeStatus)];
    const compareAllMed=(current)=>{
      const asc=medPositions[29], ruler=Number.isFinite(asc)?rulers[sign(asc)]:-1;
      const candidate=classicalLordCandidateU(medPositions,lotSect(dates[0],E2,+p.lon,+p.lat),charts[0]?.[E2]?.map(r=>r?.[1]),Object.fromEntries(["Regulus","Spica","Algol"].map(n=>[n,star(n)])));
      const lord=medPrefs.lord==='auto'?(candidate?.selected??-1):Number(medPrefs.lord);
      const houses=Array.from({length:9},(_,i)=>{const x=i<7?medPositions[i]:i===7?medPositions[10]:Number.isFinite(medPositions[10])?(medPositions[10]+180)%360:NaN;return Number.isFinite(x)&&Array.from(medPositions.slice(17,29)).length===12&&Array.from(medPositions.slice(17,29)).every(Number.isFinite)?houseIndex(x,medPositions):null;});
      const inputs=['A','B','C'].map(method=>{if(method===current.method)return current;try{if(method==='C'){const ids=[29,1,ruler,0,...(medPrefs.extended?[2,3,4,5,6]:[])];return medTransfer20.transfer({method,birthTime:medTransferStatus,rows:ids.map((i,j)=>({id:'C-'+j+'-'+i,weight:medPrefs.weights.C[j]??1,quality:Number.isFinite(medPositions[i])?medLillyR.signQuality(medPositions[i]):null}))});}const rows=medLillyR.addLordContributors(medLillyR.chartRows(medPositions,ruler,lord,method,houses,3.1),medPositions,lord,candidate?.rows?.slice().sort((a,b)=>b.total-a.total).map(r=>r.i)??[]).map(r=>({...r,weight:medPrefs.weights[method][r.id]??r.weight??1}));return medTransfer20.transfer({method,rows,birthTime:medTransferStatus,lord:lord>=0?lord:null,lordMode:lord<0?'unselected':medPrefs.lord==='auto'?'numeric-candidate':'manual',ascOrb:3.1});}catch(_){return {method,status:'unavailable'};}});
      const c=medInterpret52.compareMethods(inputs),fmt=x=>x===null?'—':(x>0?'+':'')+x.toFixed(2)+'%';
      return '<details open><summary>A / B / C karşılaştırmalı yorum</summary>'+table(['Yöntem','Sınıf','Isı','Nem','Durum'],c.rows.map(r=>[r.method,esc(r.classification),fmt(r.heat),fmt(r.moisture),r.valid?(r.status==='provisional'?'Geçici':'Hesaplandı'):'Eksik']))+note(esc(c.text))+c.pairs.map(r=>note(esc(r.pair+': '+r.text))).join('')+note(esc(c.limitation))+'</details>';
    };
    const observationsHtml=()=>{const x=medInterpret52.canonObservations();return '<details><summary>'+esc(x.title)+'</summary>'+x.rows.map(r=>'<details><summary>'+esc(r.id+'. '+r.title)+'</summary>'+note(esc(r.text))+note(esc(r.limit))+note(esc(r.locator))+'</details>').join('')+note(esc(x.source))+note(esc(x.limit))+'</details>';};
    const acquiredHtml=data=>{const x=medInterpret52.interpretAcquired(data);return '<details><summary>'+esc(x.title)+'</summary>'+note(esc(x.astro))+note(esc(x.innate))+note(esc(x.acquired))+x.observations.map(t=>note(esc(t))).join('')+note(esc(x.conclusion))+note(esc(x.source))+'</details>';};
    let currentOrganTransfer=null;
    const refreshOrganCompare=()=>{const r=medInterpret52.compareOrganTransfer(currentOrganTransfer,$("medOrganChoice").value);$("medOrganCompare").innerHTML=r.available?note(esc('Yöntem '+r.method+' · '+r.classification+(r.provisional?' · Geçici sonuç':'')))+note(esc(r.profile))+table(['Eksen','Genel','Organ','İlişki'],r.rows.map(x=>[x.axis,x.general,x.organ,x.relation].map(esc)))+note(esc(r.explanation))+note(esc(r.context))+(r.ranks.length?table(['Nitelik','Kaynak sırası','Kaynak'],r.ranks.map(x=>[x.quality,String(x.rank),x.source].map(esc))):note('Doğrudan sıralama kaydı yok.'))+note(esc(r.limit))+note(esc(r.source)):note(esc(r.text));};
    $("medOrganChoice").onchange=refreshOrganCompare;
    const clearOrganTransfer=()=>{currentOrganTransfer=null;refreshOrganCompare();};
    const showTransfer=(data,elementData=shared,labels={})=>{currentOrganTransfer=data;refreshOrganCompare();const el=$("medAstroScore");if(!el)return;const r=medInterpret52.interpret(data);if(!r.available){el.insertAdjacentHTML("beforeend",note(r.text)+acquiredHtml(data)+observationsHtml()+compareAllMed(data));return;}const er=medInterpret52.interpretElements(elementData.missing?null:elementData.e,data,data.method==='C'?'C':'shared');const elementHtml=head(esc(er.title||'Element yorumu'))+note(esc(er.text))+(er.available?er.relations.map(x=>note(esc(x))).join('')+note(esc(er.comparison))+note(esc(er.limitation)):'');const cr=medInterpret52.interpretContributions(data,labels);const contributionHtml=head('Göstergelerin bireysel katkıları')+(cr.available?'<details><summary>Her göstergenin puanı ve etkisi</summary>'+cr.rows.map(x=>note(esc(x.label+': '+x.points.map((v,i)=>['Sıcak','Soğuk','Nemli','Kuru'][i]+' '+v).join(', ')+'. Isı: '+x.heatRole+'; nem: '+x.moistureRole+'.'))).join('')+note('Aynı gezegen farklı gösterge rolleriyle katkı sağlayabilir. Bunlar mevcut hesaplama satırlarıdır, yeni puan eklenmez.')+'</details>':note('Katkı ayrıntıları doğrulanamadı.'));const rr=medInterpret52.interpretRoles(data,labels);const roleHtml=rr.available?head('Temel göstergelerin yorumu')+rr.sections.map(s=>head(esc(s.title))+note(esc(s.text))).join('')+note(esc(rr.lordText))+note(esc(rr.limitation)):'';const mix=medInterpret52.interpretMixture(data);const mixHtml=mix.available?head('Karma eğilim ve karşıtlık analizi')+mix.axes.map(a=>note(esc(a.text))).join('')+note(esc(mix.text))+note(esc(mix.adjacentText))+note(esc(mix.limitation)):'';const canon=medInterpret52.interpretCanon(data);const canonHtml=canon.available?'<details><summary>İbn Sînâ — tarihsel mizaç yorumu</summary>'+head(esc(canon.kind))+note(esc(canon.text))+note(esc(canon.context))+note(esc(canon.limit))+note(esc(canon.source))+'</details>':'';const bars=Object.entries(data.scores).map(([k,v])=>{const labels={hot:'Sıcak',cold:'Soğuk',wet:'Nemli',dry:'Kuru'},colors={hot:'#dc2626',cold:'#2563eb',wet:'#0891b2',dry:'#b7791f'},total=k==='hot'||k==='cold'?data.scores.hot+data.scores.cold:data.scores.wet+data.scores.dry;return '<div style="margin:8px 0">'+labels[k]+' · '+v+'<div style="height:12px;background:#ddd;border-radius:4px"><div style="height:12px;border-radius:4px;background:'+colors[k]+';width:'+(total?100*v/total:0)+'%"></div></div></div>';}).join('');el.insertAdjacentHTML("beforeend",head(esc(r.title))+bars+head('Isı ve nem analizi')+note(esc(r.heatDirection+' · %'+r.heat+' / '+r.moistureDirection+' · %'+r.moisture))+head('Genel mizaç yorumu')+note(esc(r.text))+note(esc(r.description))+head('Baskınlık yapısı')+note(esc(r.profile))+head('Karşıt katkılar')+note(esc(r.counter))+mixHtml+canonHtml+acquiredHtml(data)+observationsHtml()+compareAllMed(data)+elementHtml+roleHtml+contributionHtml+(r.provisional?note('Geçici astrolojik sonuç: yöntem veya veri sınırlamaları mevcut.'):'')+'<details><summary>Kaynak ve yorum sınırları</summary>'+note(esc(r.historical))+'</details>');};
    const refreshMedCalc=()=>{clearOrganTransfer();
      const method=$("medOrb").value;medPrefs.method=method;astroWeights=new Map(Object.entries(medPrefs.weights[method]));$("medLordWrap").hidden=method==='C';$("medExtendedWrap").hidden=method!=='C';$("medLordWrap").style.display=method==='C'?'none':'';$("medExtendedWrap").style.display=method==='C'?'':'none';saveMedPrefs();
      if(birthTimeStatus(p.birthTimeStatus)==='Bilinmiyor'){$("medAstroResult").innerHTML=note('Doğum saati bilinmiyor: ASC modeli hesaplanamaz.');$("medLordDetails").innerHTML="";$("medAstroProfile").textContent="";return;}
      if(method==='C'){
        const asc=medPositions[29],ids=[29,1,Number.isFinite(asc)?rulers[sign(asc)]:-1,0,...($("medExtended").checked?[2,3,4,5,6]:[])];
        $("medAstroResult").innerHTML=table(['Gösterge','Burç','Element','Puan'],ids.map((i,j)=>{const a=medPositions[i],valid=Number.isFinite(a);return [esc(names[i]||'Eksik gösterge'),valid?esc(S2(a)):'Eksik',valid?medEls[sign(a)%4]:'—','<input type="number" min="0" max="1000" step="1" id="medAstroWeight'+j+'" value="'+(astroWeights.get(String(j))??1)+'" style="width:70px">'];}))+'<div id="medAstroScore"></div>';
        const update=()=>{clearOrganTransfer();const weights=ids.map((_,j)=>$("medAstroWeight"+j).valueAsNumber);if(weights.some(w=>!Number.isInteger(w)||w<0||w>1000)){$("medAstroScore").innerHTML=note('Geçersiz puan.');return;}const r=elementTallyF(ids.map((i,j)=>[Number.isFinite(medPositions[i])?sign(medPositions[i]):-1,weights[j]]));weights.forEach((w,j)=>medPrefs.weights.C[j]=w);saveMedPrefs();const t=medTemperScore(r.e);const transferRows=ids.map((i,j)=>({id:"C-"+j+"-"+i,weight:weights[j],quality:Number.isFinite(medPositions[i])?medLillyR.signQuality(medPositions[i]):null}));$("medAstroScore").innerHTML=r.missing?note('Eksik konum: sınıflandırma yapılmadı.'):table(['Element','Puan','Yüzde'],medEls.map((n,i)=>[n,r.e[i],r.total?(100*r.e[i]/r.total).toFixed(1)+'%':'—']))+table(['Sıcak','Soğuk','Nemli','Kuru'],[[t.hot,t.cold,t.wet,t.dry]])+head('Matematiksel sınıf: '+t.result);$("medAstroProfile").textContent=(birthTimeUncertain(p.birthTimeStatus)?"Doğum saati doğrulanmamış; sonuç geçici. ":"")+(weights.some(w=>w!==1)?'Kullanıcı puanlaması':'Varsayılan basit puanlama');showTransfer(medTransfer20.transfer({method:'C',rows:transferRows,birthTime:medTransferStatus}),r,Object.fromEntries(transferRows.map((x,j)=>[x.id,(j===0?"Yükselen":j===2?"ASC yöneticisi / ":"")+(j===0?"":names[ids[j]]||"Eksik")])));};ids.forEach((_,j)=>$("medAstroWeight"+j).oninput=update);update();return;
      }
      const candidate=classicalLordCandidateU(medPositions,lotSect(dates[0],E2,+p.lon,+p.lat),charts[0]?.[E2]?.map(r=>r?.[1]),Object.fromEntries(["Regulus","Spica","Algol"].map(n=>[n,star(n)])));
      const elevation=Array.from({length:7},(_,i)=>r31Altitude(dates[0],i,E2,+p.lon,+p.lat));
      const lord=$("medLord").value==='auto'?(candidate?.selected??-1):Number($("medLord").value);
      $("medLordDetails").innerHTML=note('Ön aday: esas asalet, ev, hareket, hız, yön ve Güneş yakınlığı. Açı, düğüm ve yıldız puanları 1° geçici toleransla dahil. Eksik hız, düğüm veya yıldız varsa otomatik seçim yapılmaz. Kuşatılma: yalnızca boylam komşuluğu adayı, kesin ceza hesaplanmaz. Karşılıklı ağırlama: yönetim +5, yücelim +4, karma belirsiz; en yüksek tek puan gösterilir. İkisi de toplam puana dahil edilmez. mevcut Lilly horary Ptolemaik sınır ve üçlü tablosu kullanılır (kaynak denetimi bekliyor). Ufuk yüksekliği karşılaştırma amaçlıdır; toplam puana eklenmez. Tam Lilly profili değildir. '+(candidate?(candidate.selected>=0?'Otomatik sayısal ön aday: '+names[candidate.selected]+'; ikinci adayla puan farkı: '+candidate.scoreGap+' (tarihsel kesin seçim değildir)':'Otomatik seçim yapılamadı; sayısal adaylar: '+candidate.candidates.map(i=>names[i]).join(' / ')):'Eksik veri'))+(candidate?table(['Gezegen','Esas','Ev puanı','Ev no','Ufuk yüksekliği','Hareket','Hız','Yön','Güneş','Açı','Düğüm','Yıldız','Kuşatma (bilgi)','Ağırlama (bilgi)','Toplam'],candidate.rows.map(r=>[names[r.i],r.essential,r.house,houseIndex(medPositions[r.i],medPositions),Number.isFinite(elevation[r.i])?elevation[r.i].toFixed(2)+'°':'Eksik',r.motion??'Eksik',r.pace??'Eksik',r.orientation,r.solar,r.aspects,r.nodes,r.fixed,r.enclosureCandidate===true?'Aday · doğrulanmadı':r.enclosure??'Belirsiz',r.reception??'Belirsiz',r.total])):'');
      const asc=medPositions[29],baseRows=medLillyR.chartRows(medPositions,Number.isFinite(asc)?rulers[sign(asc)]:-1,lord,$("medOrb").value,Array.from({length:9},(_,i)=>{const x=i<7?medPositions[i]:i===7?medPositions[10]:Number.isFinite(medPositions[10])?(medPositions[10]+180)%360:NaN;return Number.isFinite(x)&&Array.from(medPositions.slice(17,29)).length===12&&Array.from(medPositions.slice(17,29)).every(Number.isFinite)?houseIndex(x,medPositions):null;}),3.1);
      const rows=medLillyR.addLordContributors(baseRows,medPositions,lord,candidate?.rows?.slice().sort((a,b)=>b.total-a.total).map(r=>r.i)??[]);
      const quality=q=>q?[q[0]>0?'Sıcak':q[0]<0?'Soğuk':'',q[1]>0?'Nemli':q[1]<0?'Kuru':''].filter(Boolean).join(' – ')||'Katkı yok':'Eksik';
      $("medAstroResult").innerHTML=note("Ay burcu yöneticisi örnek haritada bulunur; genel kurallarda ayrı sayılmadığından varsayılan 0 puandır. Güney düğümü: ortak kuruluk deneysel varsayımdır. Mars/Satürn kare ve karşıtlık satırlarının ağırlığı düzenlenebilir; kaynak sabit ek puan vermez. Ek hâkim gezegen satırları varsayılan 0 puandır; asalet tablosunu inceleyerek katkıyı elle açabilirsiniz. Hâkim gezegen seçiminde yükselim ve yakın güçteki adaylar ayrıca değerlendirilmelidir (Lilly, s. 531–534).")+table(['Gösterge','Nitelik','Puan'],rows.map((r,j)=>[esc(r.label),quality(r.quality),'<input type="number" min="0" max="1000" step="1" id="medAstroWeight'+j+'" value="'+(astroWeights.get(r.id)??r.weight??1)+'" style="width:70px">']))+'<div id="medAstroScore"></div>';
      const update=()=>{clearOrganTransfer();try{const weighted=rows.map((r,j)=>({...r,weight:$("medAstroWeight"+j).valueAsNumber}));const result=medLillyR.score(weighted);weighted.forEach((r,j)=>{if(r.weight===(rows[j].weight??1))delete medPrefs.weights[method][r.id];else medPrefs.weights[method][r.id]=r.weight;});saveMedPrefs();$("medAstroScore").innerHTML=table(['Sıcak','Soğuk','Nemli','Kuru'],[[result.hot,result.cold,result.wet,result.dry]])+head('Matematiksel sınıf: '+result.result)+note('Dört klasik sınıfa matematiksel eşleme: '+medLillyR.historicalClass(result))+(()=>{const b=medLillyR.balanceReview(result);const fmt=x=>x===null?'Veri yok':(x>0?'+':'')+x.toFixed(1)+'%';return b?table(['Nitelik ekseni','Normalize fark'],[['Sıcak − soğuk',fmt(b.heat)],['Nemli − kuru',fmt(b.moisture)]])+note('Farkın işareti yalnızca matematiksel eğilimi gösterir. Lilly (III, s. 743–744), 7/6/6/7 örneğinde belirgin fazlalık saptamamış ve karma mizaç yorumu yapmıştır. Genel bir eşik tanımlamamıştır. Bu sonuç tıbbi teşhis değildir.'):'';})();$("medAstroProfile").textContent=(birthTimeUncertain(p.birthTimeStatus)?"Doğum saati doğrulanmamış; sonuç geçici. ":"")+(weighted.some((r,j)=>r.weight!==(rows[j].weight??1))?'Kullanıcı puanlaması':'Deneysel varsayılan puanlama');showTransfer(medTransfer20.transfer({method,rows:weighted,birthTime:medTransferStatus,lord:lord>=0?lord:null,lordMode:lord<0?'unselected':$("medLord").value==='auto'?'numeric-candidate':'manual',ascOrb:3.1}),shared,Object.fromEntries(rows.map(x=>[x.id,x.label])));}catch(e){$("medAstroScore").innerHTML=note('Geçersiz puan.');}};
      rows.forEach((_,j)=>$("medAstroWeight"+j).oninput=update);update();
    };
    $("medLord").onchange=()=>{medPrefs.lord=$("medLord").value;refreshMedCalc();};$("medOrb").onchange=refreshMedCalc;$("medExtended").onchange=()=>{medPrefs.extended=$("medExtended").checked;refreshMedCalc();};$("medAstroReset").onclick=()=>{medPrefs.weights[$("medOrb").value]={};refreshMedCalc();};refreshMedCalc();
    const refreshOpp=()=>{const r=medOpp[Number($("medOppSelect").value)];$("medOppResult").innerHTML=table(["İncelenen nitelikler","Tarihsel karşıt"],[[r[1],r[2]]]);};$("medOppSelect").onchange=refreshOpp;refreshOpp();
    const refreshShift=()=>{const r=medInterpret52.compareTemperamentShift($("medShiftFrom").value,$("medShiftTo").value);$("medShiftResult").innerHTML=r.available?table(['Eksen','Değişim'],[['Isı',esc(r.heat)],['Nem',esc(r.moisture)]])+note(esc(r.text))+note(esc(r.limit)):note(esc(r.text));};$("medShiftFrom").onchange=refreshShift;$("medShiftTo").onchange=refreshShift;refreshShift();
    const refreshShiftScores=()=>{const read=i=>Object.fromEntries(['hot','cold','wet','dry'].map((k,j)=>[k,$('medShiftScore'+i+j).valueAsNumber]));const r=medInterpret52.compareTemperamentScores(read(0),read(1));const fmt=v=>(v>0?'+':'')+v.toFixed(2).replace('.',',');$('medShiftScoreResult').innerHTML=r.available?note(esc(r.beforeClass+' → '+r.afterClass))+table(['Eksen','Başlangıç (%)','Sonraki (%)','Fark (yüzde puan)'],[['Isı',fmt(r.heat.before),fmt(r.heat.after),fmt(r.heat.delta)],['Nem',fmt(r.moisture.before),fmt(r.moisture.after),fmt(r.moisture.delta)]])+note(esc(r.heat.text+' '+r.moisture.text))+note(esc(r.text))+note(esc(r.limit)):note(esc(r.text));};for(let i=0;i<2;i++)for(let j=0;j<4;j++)$('medShiftScore'+i+j).oninput=refreshShiftScores;refreshShiftScores();

    const refreshFood=()=>{$("medFoodResults").innerHTML=medFoodTable($("medFoodSearch").value,$("medFoodCategory").value,$("medFoodQuality").value);};
    $("medFoodSearch").oninput=refreshFood;$("medFoodCategory").onchange=refreshFood;$("medFoodQuality").onchange=refreshFood;
    $("medLibrarySearch").oninput=()=>{$("medLibraryResults").innerHTML=medTable($("medLibrarySearch").value);const q=$("medLibrarySearch").value.trim().toLocaleLowerCase("tr");$("medRankResults").innerHTML=medRankTable(q);$("medAuditResults").innerHTML=medAuditTable(q);$("medNerveResults").innerHTML=medNerveTable(q);$("medNerveCanonIIIResults").innerHTML=medNerveCanonIIITable(q);$("medNerveParacelsusResults").innerHTML=medNerveParacelsusTable(q);$("medCirculationResults").innerHTML=medCirculationTable(q);$("medCanonResults").innerHTML=table(["Organ / doku","Isı niteliği","Nem niteliği","Kaynak"],medInterpret52.canonOrgans().rows.filter(r=>r[0].toLocaleLowerCase("tr").includes(q)).map(r=>r.map(esc)));};
    $("medGroupsApply").onclick=()=>{try{localStorage.setItem("anMedVisible",JSON.stringify(medGroups.map((_,i)=>$("medGroup"+i).checked)));}catch(_){$("medStatus").textContent="Seçim kaydedilemedi.";return;}study();};
    const saveMed=v=>{anSessionMedGeometry={...v};study();};
    $("medApply").onclick=()=>{const aspect=$("medAspectOrb").valueAsNumber,midpoint=$("medMidOrb").valueAsNumber;if(!medValid(aspect)||!medValid(midpoint)){$("medStatus").textContent="0 ile 5 arasında geçerli bir değer girin.";return;}saveMed({aspect,midpoint});};
    $("medReset").onclick=()=>saveMed(medDefaults);
    $("medReportExport").onclick=()=>{
      const copy=$("out").cloneNode(true);
      copy.querySelectorAll("[data-med-panel]").forEach(el=>{el.hidden=false;el.style.display="";});
      copy.querySelectorAll("button,input,select,textarea").forEach(el=>el.remove());
      const report='<!doctype html><html lang="tr"><meta charset="utf-8"><title>Astro Nova Pro · Tarihsel çalışma</title><style>body{font:16px system-ui;max-width:1000px;margin:32px auto;padding:16px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:8px;text-align:left}.note{padding:12px;background:#eee}h2,h3{margin-top:24px}</style><h1>Astro Nova Pro · Medikal astroloji</h1><p>Motor: '+esc(eng[E2]||"Belirsiz")+' · Rapor oluşturma: '+esc(new Date().toISOString())+'</p>'+copy.innerHTML+'</html>';
      download("AstroNovaPro-medikal-tarihsel-rapor.html",report,"text/html;charset=utf-8");
    };workBindings();return;
  }
  if(page===74){html("out",head("Nihai kaynaklar")+sourceRegistryPanel());workBindings();$("out").onchange=null;$("out").onkeydown=null;return;}
  let afBind;
  let t2 = page, A2 = L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus)), B = L(charts[1][E2]), [J, T] = dates, asc = A2[29], F = birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?null:lotSect(J,E2,+p.lon,+p.lat), day = F===1, ten = range(10), seven = range(7), all = range(17), N = names.slice(), X = A2.slice(), s2 = "", year = +p.transit.slice(-4), jan = (y) => Date.UTC(y, 0, 1) / 864e5 + 24405875e-1, op = (d) => pos(mod2(d)), dign = ["Yönetim", "Yücelim", "Üçlü", "Sınır", "Yüz"], combine = (a2, b, c) => mod2(a2 + b - c);
  try {
    let ret = function(i2) {
      let from = i2 ? T : jan(year), j = scan(
        (x) => diff(long(x, i2), A2[i2]),
        from,
        i2 ? T + 31 : jan(year + 1),
        i2 ? 0.5 : 2
      )[0];
      if (!j && !i2) {
        let birthday = Date.UTC(year, +p.date.slice(3, 5) - 1, +p.date.slice(0, 2)) / 864e5 + 24405875e-1;
        j = scan(
          (x) => diff(long(x, 0), A2[0]),
          birthday - 4,
          birthday + 4,
          0.25
        )[0];
        if (j)
          s2 += note(
            year + " içinde dönüş yok. Doğum gününe en yakın Güneş dönüşü · " + stampUTC(j) + " UTC"
          );
      }
      if (!j) throw Error("Dönüş bulunmadı");
      return j;
    }, compare = function(V, name, mutual = false) {
      return head(esc(name)) + para(
        "Halkaları ⇄ ile değiştirin · çizgiler orb içindeki ana açılar"
      ) + studioStack([extendRing({name:([26,50,51].includes(page)?"1. Harita · "+relationshipPersonName(1):"Natal"),v:A2},J),extendRing({name,v:V},mutual?jd(cfg.bd??p.transit,cfg.bt??p.tt,cfg.bz??p.tz):null)],[0,1]) + table(
        [
          "Gösterge",
          "Natal",
          "İkinci konum",
          "Natal ev",
          ...mutual ? ["Diğer ev"] : [],
          "Natal açılar"
        ],
        [...all, 29, 30].map((i2) => [
          body(i2),
          pos(A2[i2]),
          pos(V[i2]),
          home(V[i2], A2),
          ...mutual ? [home(A2[i2], V)] : [],
          trig(V[i2], A2)
        ])
      );
    };
    appendLots(N, X, F);
    let lotNames = N.slice(31), lots = X.slice(31);
    const minorNames = [...builtNames, ...userBodies.map((v) => v.n)], minorVals = [17, 38, 40].includes(t2) ? minorNames.map((_2, i2) => skyPoint(J, i2 + 17)?.[0] ?? null) : [], skyNames = names.slice(0, 17).concat(minorNames), skyBody = (i2) => i2 < 17 ? body(i2) : esc(skyNames[i2]);
    if ([1,2,41].includes(t2)) s2+=r33StarScreen(t2,J,T,A2,ten);
    if (t2 === 3)
      s2 += table(
        ["Gezegen", "Konum", "Antisya · 180° − λ", "Kontra · −λ"],
        ten.map((i2) => [body(i2), pos(A2[i2]), op(180 - A2[i2]), op(-A2[i2])])
      );
    if (t2 === 4 || t2 === 10) {
      let dec = ten.map((i2) => at(J, i2, 2048)[1]), limit = sw.swe_calc_ut(J, -1, 2)[0], rows = [];
      for (let i2 of ten)
        for (let j of ten)
          if (j > i2 && Math.abs(Math.abs(dec[i2]) - Math.abs(dec[j])) <= orb)
            rows.push([
              body(i2),
              body(j),
              dec[i2] * dec[j] < 0 ? "Kontra paralel" : "Paralel",
              deg(Math.abs(dec[i2]) - Math.abs(dec[j]))
            ]);
      s2 += para("Tarihin gerçek ekliptik eğikliği ±" + deg(limit)) + table(
        ["Gezegen", "Deklinasyon", "Sınır"],
        dec.map((v, i2) => [
          body(i2),
          deg(v) + (v < 0 ? " G" : " K"),
          Math.abs(v) > limit ? "<span class=red>Dışarıda</span>" : "İçeride"
        ])
      ) + (t2 === 10 ? table(["A", "B", "Açı", "Fark"], rows) + para(rows.length + " eşleşme") : "");
    }
    if (t2 === 5)
      s2 += phase(A2[0], A2[1]) + para(
        "Aydınlık oranı %" + (sw.swe_pheno_ut(J, 1, E2 ? 4 : 2)[1] * 100).toFixed(2) + " · 45° genişliğinde sekiz evre."
      ) + wheel(A2, [A2[1]], ["Ay"]);
    if ([
      11,
      12,
      16,
      27,
      28,
      29,
      31,
      32,
      33,
      35,
      36
    ].includes(t2) && asc == null)
      throw Error("Yükselen bulunamadı. Ev sistemini kontrol edin.");
    if (t2 === 6) {
      s2 += head("Yedi Hermetik nokta · Paulus Alexandrinus")+para(F===null?"Gündüz/gece belirlenemedi; noktalar hesaplanmadı.":(F===1?"Gündüz":"Gece")+" haritası · Güneş’in gerçek ufuk yüksekliği. Paulus, Bölüm 23.");
      s2 += wheel(A2,lots,lotNames)+table(["Nokta","Boylam","Ev","Natal temaslar"],lotDisplayIndices(lots.length).map(i=>[esc(lotNames[i]),pos(lots[i]),Number.isFinite(lots[i])?home(lots[i],A2):"—",Number.isFinite(lots[i])?trig(lots[i],A2):"—"]));
    }
    if (t2 === 7) {
      s2 += note("Kişisel formüller standart Hermetik noktalardan ayrıdır; kullanıcı tanımlıdır ve kaynak doğrulaması yapılmış sayılmaz.")+formulaView(N,X);
      if(lotDisplayIndices(lots.length,"personal").length)s2+=head("Kişisel noktaların haritası")+wheel(A2,lots,lotNames);
    }
    if (t2 === 8 || t2 === 9) {
      let cols = t2 === 8 ? houses : ["Tropikal", "Lahiri", "Fagan-Bradley", "Raman", "Krishnamurti"], rows = range(t2 === 8 ? 14 : 31, t2 === 8 ? 17 : 0).map((i2) => [body(i2)]);
      try {
        cols.forEach((c, k) => {
          let h2 = p.h, z = p.z;
          try {
            if (t2 === 8) p.h = c;
            else {
              p.z = c;
              sw.swe_set_sid_mode([0, 1, 0, 3, 5][k], 0, 0);
            }
            let vals = L(chartDisplayTimeFilter(calc(J, E2),p.birthTimeStatus));
            rows.forEach((r2, i2) => r2.push(pos(vals[i2 + (t2 === 8 ? 17 : 0)])));
          } finally {
            p.h = h2;
            p.z = z;
          }
        });
      } finally {
        sw.swe_set_sid_mode(
          { Lahiri: 1, Raman: 3, Krishnamurti: 5 }[p.z] || 0,
          0,
          0
        );
      }
      s2 += table(["Nokta", ...cols], rows);
    }
    if ([11, 12, 16].includes(t2)) {
      let tally = function(labels, vals) {
        let totals = vals.map((x) => x.length);
        return table(
          ["Grup", "Puan", "Kaynak", "Dağılım"],
          vals.map((o2, i2) => [
            labels[i2],
            o2.length + bar(o2.length / b.length * 100),
            o2.map((i3) => names[i3]).join(", ") || "—",
            !o2.length ? "Eksik" : o2.length === Math.max(...totals) ? "Baskın" : o2.length === Math.min(...totals) ? "En düşük" : ""
          ])
        );
      };
      let e3 = ["Ateş", "Toprak", "Hava", "Su"], m = ["Öncü", "Sabit", "Değişken"], b = t2 === 16 ? cfg.synth ? [0, 1, 29, ...range(5, 2)] : [0, 1, 29] : t2 === 12 ? cfg.temper ? [29, 1, rulers[sign(asc)], 0, ...range(5, 2)] : [29, 1, rulers[sign(asc)], 0] : ten, counts = (n2) => range(n2).map((k) => b.filter((i2) => sign(A2[i2]) % n2 === k)), u = counts(4), v = counts(3);
      if (t2 === 11)
        s2 += para("Güneş–Plüton, her gök cismi bir puan.") + tally(e3, u) + tally(m, v);
      if (t2 === 12) {
        s2 += choose("temper", "Mizaç modeli", ["Dört gösterge", "Dört gösterge + Merkür–Satürn"]) + table(["Gösterge", "Burç", "Sıcaklık", "Nem"], b.map((i2) => [body(i2), S2(A2[i2]), sign(A2[i2]) % 2 ? "Soğuk" : "Sıcak", sign(A2[i2]) % 4 < 2 ? "Kuru" : "Nemli"]));
        let traits = [
          "Sıcak / kuru",
          "Soğuk / kuru",
          "Sıcak / nemli",
          "Soğuk / nemli"
        ];
        s2 += para(
          "Temel dört gösterge · ASC, Ay, yükselen yöneticisi ve Güneş. Aynı gezegen farklı rollerde puan alabilir. Mevsim ve faz düzeltmesi yok."
        ) + tally(
          ["Safravi", "Sevdavi", "Kanlı", "Balgamî"].map(
            (x, i2) => x + " · " + traits[i2]
          ),
          u
        ) + para(
          "Sıcak " + (u[0].length + u[2].length) + " · Soğuk " + (u[1].length + u[3].length) + " · Kuru " + (u[0].length + u[1].length) + " · Nemli " + (u[2].length + u[3].length)
        ) + para(
          "Safravi harekete, sevdavi planlamaya, kanlı sosyal etkileşime, balgamî istikrara yönelimi simgeler."
        );
      }
      if (t2 === 16) {
        s2 += choose("synth", "Sentez modeli", ["Güneş, Ay ve ASC", "Yedi klasik gezegen ve ASC"]);
        let scores = range(12).map((k) => u[k % 4].length + v[k % 3].length);
        s2 += para(
          "Seçilen göstergeler için her element ve nitelik eşleşmesi +1. En yüksek puan sentezi, karşı burç gölgeyi temsil eder. Bu bir yorum modelidir."
        ) + table(
          ["Sentez", "Gölge", "Puan"],
          range(12).filter((k) => scores[k] === Math.max(...scores)).map((k) => [signNames[k], signNames[(k + 6) % 12], scores[k]])
        ) + tally(e3, u) + tally(m, v);
      }
    }
    if (t2 >= 13 && t2 <= 15) {
      if(F===null)throw Error("Gündüz/gece belirlenemedi; sekt asaletleri hesaplanamaz.");
      const tripMode=[0,1,2,3].includes(cfg.tripMode)?cfg.tripMode:0;
      const tripLabels=["Dorotheus · sekt ana yöneticisi","Dorotheus · üç yönetici (her biri tam puan)","Ptolemaios · ana yönetici (su: Mars)","Ptolemaios · su: Mars + sekt ortağı"];
      const dignities=x=>classicalDignities(x,F,tripMode);
      s2+=box(choose("tripMode","Üçlü yöneticilik modeli",tripLabels,tripMode));
      if(!classicalWeights(weights,5))throw Error("Geçersiz asalet puanları; 0–99 tam sayı gerekir.");
      let receptions = [];
      for (let i2 of seven)
        for (let j of seven)
          if (j > i2) {
            let roles = (i3, j2) => dign.filter((_2, k) => dignities(A2[i3])?.[k].includes(j2)).join(", "), u = roles(i2, j), v = roles(j, i2);
            if (u && v) receptions.push([body(i2), body(j), u, v]);
          }
      if (t2 === 15)
        s2 += table(
          ["A", "B", "A, B’nin asaletinde", "B, A’nın asaletinde"],
          receptions
        ) + para(receptions.length + " karşılıklı ağırlama · açı şartı aranmaz." ) + (A2.slice(0,7).every(uValid)?"":note("Eksik gezegen konumu; ağırlama listesi kısmi."));
      else {
        const syzygy=prenatalLunarPhase(J,[0,180],long);
        const z=syzygy?.t;
        N.push("SZGY"); X.push(syzygy?.moon??null);
        if(cfg.single===34)cfg.single=29;
        const lotOptions=N.slice();delete lotOptions[34];
        const idx=Number.isInteger(cfg.single)&&cfg.single>=0&&cfg.single<N.length?cfg.single:0;
        const syz=X.length-1;
        const list=[0,1,29,31,...(sz?[syz]:[])];
        const label=i2=>i2===syz?"Syzygy":i2===31?"Şans Noktası":N[i2];
        const valid=i2=>i2!=null&&uValid(X[i2]);
        const score=i2=>classicalDignityScore(X[i2],F,tripMode,weights);
        const winners = (xs) => Math.max(...xs) > 0 ? seven.filter((i2) => xs[i2] === Math.max(...xs)) : [];
        const win = (xs) => winners(xs).map((i2) => names[i2]).join(" • ") || "Pozitif puan yok";
        const full = cfg.bonus !== 0;
        const bonus = cfg.afBonus || classicalDefaultBonus();
        if(!classicalWeights(bonus,14))throw Error("Geçersiz ev/gün/saat puanları; 0–99 tam sayı gerekir.");
        const titlesAF = ["Yönetici", "Yücelim", "Üçlü yönetici", "Terim (sınır)", "Dekan (yüz)"];
        const key2 = JSON.stringify([J,p.lat,p.lon,p.h,p.z,p.node,p.engine,p.birthTimeStatus,A2,F,tripMode,weights,bonus,!!sz,full]);
        if (cfg.afKey !== key2) {
          cfg.afKey = key2;
          cfg.afCells = {};
          cfg.afMode = 0;
        }
        const manual=cfg.afMode===1,edits=cfg.afCells&&typeof cfg.afCells==="object"?cfg.afCells:(cfg.afCells={});
        const rows = [], missing = [];
        const add = (id, name, position, auto, why) => {
          if (!auto) missing.push(name);
          rows.push({ id, name, position, auto, why });
        };
        for (const i2 of list) {
          const ok = valid(i2);
          add("p" + i2, label(i2), ok ? classicalPosition(X[i2]) : "Eksik", ok ? score(i2) : null, (k) => titlesAF.flatMap((t3, j) => dignities(X[i2])?.[j].includes(k) ? [t3 + " +" + weights[j]] : []).join(" · ") || "Bu derecede puan veren asalet yok.");
        }
        if (full) {
          const hp=classicalHousePoints(A2,bonus),hours=birthHour(J);
          add("ev","Ev puanı","",hp?.points??null,k=>hp.houses[k]+". ev · "+hp.points[k]+" puan");
          for (const [id, n2, k, w] of [["gun", "Gün", hours?.lord, 12], ["saat", "Saat", hours?.ruler, 13]]) {
            const ok = seven.includes(k);
            add(id, ok ? n2 + " · " + names[k] : n2, ok && w === 13 ? hours.hour + 1 + ". saat" : "", ok ? seven.map((q) => q === k ? bonus[w] : 0) : null, () => n2 + " yöneticisi " + names[k] + " · +" + bonus[w]);
          }
        }
        const matrix=classicalMatrixTotals(rows,edits,manual),tot=matrix.totals,changes=[];
        const cells = rows.map((r2,ri) => [esc(r2.name) + (r2.position ? "<br><small>" + r2.position + "</small>" : ""), ...seven.map((k) => {
          const id = r2.id + "_" + k, custom2 = manual && Object.hasOwn(edits, id);
          const base = r2.auto?.[k], v = matrix.values[ri][k];
          if (custom2) changes.push(r2.name + " / " + names[k] + " · " + (base ?? "eksik") + " → " + v);
          const desc = r2.name + " · " + names[k];
          return '<button type=button class="afCell' + (custom2 ? " afOverride" : "") + '" data-af="' + id + '" aria-label="' + esc(desc + " · " + (v ?? "Eksik")) + '">' + (v ?? "—") + "</button>";
        })]);
        const best=matrix.complete?winners(tot):[];
        const headers = seven.map((i2) => '<span class=afPlanet style="color:' + colors[i2] + '">' + glyph[i2] + "︎</span> " + names[i2]);
        const core = weights.concat(bonus);
        const params = titlesAF.concat(range(12).map((i2) => i2 + 1 + ". ev"), ["Gün", "Saat"]);
        const fieldAF = (i2) => "<label>" + params[i2] + '<input type=number min=0 max=99 step=1 required data-afweight="' + i2 + '" value="' + core[i2] + '"></label>';
        s2 += box(choose("bonus", "Figuris yöntemi", ["Temel asaletler", "Asalet + ev + gün + saat (uygulama modeli)"], 1) + choose("afMode", "Puanlama", ["Otomatik", "Manuel düzeltme"]) + "<label><input type=checkbox id=sz " + (sz ? "checked" : "") + "> Syzygy dahil</label>");
        s2 += "<div class=afResult><small>ALMUTEN FIGURIS · " + (manual ? "MANUEL" : "OTOMATİK") + (!matrix.complete ? " · EKSİK VERİ" : "") + (!sz?" · 4 NOKTA":"") + (birthTimeStatus(p.birthTimeStatus)!=="Biliniyor"?" · VARSAYIMSAL":"") + "</small><h3>" + (matrix.complete?win(tot)+" · "+Math.max(...tot)+" puan":"Almuten belirlenemedi")+"</h3>" + (best.length > 1 ? "Eşit puanlı gezegenler" : "") + "</div>";
        if(!matrix.complete)s2+=note("Eksik veya geçersiz veri"+(missing.length?" · "+missing.join(", "):"")+". Kısmi toplamdan kazanan belirlenmez; manuel giriş eksik astronomik veriyi doğrulamaz.");
        s2 += para("Puanın kaynağını görmek için hücreye dokunun. Hesaplama modeli veya ağırlıklar değişirse önceki manuel hücre düzeltmeleri sıfırlanır." + (manual ? " Düzeltilen puanlar turuncu gösterilir." : ""));
        s2 += "<div id=figuris class=afMatrix>" + table(["Gösterge / derece", ...headers], [...cells, [matrix.complete?"Toplam":"Kısmi toplam", ...tot.map((v, k) => best.includes(k) ? "<b class=afBest>" + v + "</b>" : v)]]) + "</div>";
        if (changes.length) s2 += para("Manuel değişiklikler · " + changes.join(" | "));
        if (Object.keys(edits).length) s2 += button("afClear", "Manuel puanları temizle");
        s2 += "<details class=afParams><summary>Asalet, ev, gün ve saat puanları</summary><div class=afGrid>" + range(5).map(fieldAF).join("") + "</div><div class=afGrid>" + range(14, 5).map(fieldAF).join("") + "</div>" + box(button("afApply", "Puanları uygula") + button("afDefault", "İbn Ezra ev puanlarına dön")) + "</details>";
        s2 += para("Yönetici / Yücelim / Üçlü / Terim / Dekan · " + weights.join(" / ") + (full ? " · Evler 1–12 · " + bonus.slice(0, 12).join(", ") + " · Gün +" + bonus[12] + " · Saat +" + bonus[13] : ""));
        s2+=para((day?"Gündüz":"Gece")+" haritası · Mısır sınırları, Kalde yüzleri · "+tripLabels[tripMode]+". Sekt: Güneş merkezinin gerçek yüksekliği ≥0° ise gündüz. Gün ve gezegen saati, yerel görünür gün doğumunda başlar. Ev puanı seçili ev sisteminde boylamla (5° kuralı yok).");
        s2+=para("Syzygy: doğumdan kesin önceki son yeniay/dolunayın Ay boylamı · "+(syzygy?(syzygy.phase===0?"Yeniay":"Dolunay")+" · "+stampUTC(z)+" UTC · "+classicalPosition(syzygy.moon):"Eksik")+". Asalet hesabı tam boylamla; konum gösterimi saniyeye aşağı kesilir.");
        s2+=note("İbn Ezra kaynaklı beş nokta ve asalet/ev puanları; tam tarihsel yeniden üretim değildir (dış gezegenlerin Güneş fazı ek puanları dahil değildir). İbn Ezra ev puanlarında 8. ev +5, 9. ev +4. Üçlü model ve puan ayarları seçime bağlıdır."+(!sz?" Syzygy dışarıda: dört noktalı özel model.":""));

        const detail2 = (i2) => valid(i2) ? [classicalPosition(X[i2]), ...dignities(X[i2]).map(ks=>ks.map(k=>names[k]).join(" / ")||"—"), win(score(i2)), Math.max(...score(i2))] : Array(8).fill("—");
        const cols = ["Konum", ...dign, "Almuten", "Puan"];
        s2 += head("Nokta Almuten’i") + para("Nokta ve ev tablolarında yalnızca temel asaletler kullanılır. Manuel puanlar Figuris tablosuna özeldir.") + box(choose("single", "Gösterge", lotOptions, idx));
        if (valid(idx)) s2 += table(cols, [detail2(idx)]) + table(names.slice(0, 7), [score(idx)]);
        else s2 += note("Konum eksik");
        s2 += head("12 evin Almuten’i") + "<div class=afHouses>" + table(["Ev", ...cols], range(12).map((i2) => [i2 + 1 + ". ev", ...detail2(17 + i2)])) + "</div>";
        s2 += head("Asalet dökümü") + table(["Gösterge", ...cols], list.map((i2) => [label(i2), ...detail2(i2)]));
        afBind = () => {
          const refresh = () => {
            const x = $("figuris").querySelector(".scroll").scrollLeft;
            study();
            $("figuris").querySelector(".scroll").scrollLeft = x;
          };
          $("figuris").onclick = (e3) => {
            const b = e3.target.closest("[data-af]");
            if (!b) return;
            const id = b.dataset.af, [tag, k] = id.split("_"), r2 = rows.find((a2) => a2.id === tag), idx2 = +k, base = r2.auto?.[idx2];
            show(r2.name + " · " + names[idx2], para(r2.position) + para(r2.auto ? r2.why(idx2) : "Kaynak veri eksik.") + head("Otomatik puan · " + (base ?? "—")) + (manual ? '<label>Manuel puan<input id=afValue type=number min=0 max=999 step=1 required value="' + (edits[id] ?? base ?? "") + '"></label>' + box(button("afSave", "Uygula") + button("afUndo", "Otomatiğe dön")) : para("Puanı değiştirmek için Manuel düzeltme seçin.")));
            if (manual) {
              $("afSave").onclick = () => {
                if (!$("afValue").reportValidity()) return;
                edits[id] = +$("afValue").value;
                close();
                refresh();
              };
              $("afUndo").onclick = () => {
                delete edits[id];
                close();
                refresh();
              };
            }
          };
          if ($("afClear")) $("afClear").onclick = () => {
            cfg.afCells = {};
            refresh();
          };
          $("afApply").onclick = () => {
            const inputs = [...$("out").querySelectorAll("[data-afweight]")];
            if (inputs.some((el) => !el.reportValidity())) return;
            weights = inputs.slice(0, 5).map((el) => +el.value);
            cfg.afBonus = inputs.slice(5).map((el) => +el.value);
            refresh();
          };
          $("afDefault").onclick = () => {
            weights = [5, 4, 3, 2, 1];
            delete cfg.afBonus;
            refresh();
          };
        };
      }
    }
    if (t2 === 17) {
      s2 += uranian(A2, B, J, T, N, X, minorNames, minorVals);
      const d = scales[cfg.dial] || 90;
      s2 += head("Kadran temasları · " + d + "°") + choose("dialFocus", "Natal odak", names.slice(0, 11)) + table(["Transit", "Kadran konumu", "En kısa fark", "Durum"], range(11).filter(i2 => Number.isFinite(B[i2]) && Number.isFinite(A2[cfg.dialFocus || 0])).map(i2 => [i2, mod2(B[i2], d), mod2(B[i2] - A2[cfg.dialFocus || 0] + d / 2, d) - d / 2]).sort((a2, b) => Math.abs(a2[2]) - Math.abs(b[2])).map(([i2, x, f2]) => [body(i2), deg(x), (f2 < 0 ? "−" : "+") + deg(f2), Math.abs(f2) <= orb ? "Orb içinde" : "—"]));
    }
    let progress = J + (T - J) / 365.2422, arc = () => solarArcSigned(A2[0],long(progress, 0)), shift = (v, k) => solarArcShift(v,k);
    if (t2 === 18) {
      s2 += box(
        inp("eYear", "Başlangıç yılı", year) + choose("eSpan", "Süre", ["1 yıl", "2 yıl", "3 yıl"])
      );
      year = Number(cfg.eYear ?? year);
      if (!Number.isInteger(year) || year < 1801 || year > 2398)
        throw Error("1801–2398 arası bir yıl girin");
      let rows = [];
      for (let k of [0, 1]) {
        let x = jan(year);
        for (let n2 = 0; n2 < 24; n2++) {
          let eclipse = k ? sw.swe_lun_eclipse_when(x, E2 ? 4 : 2, 0, false) : sw.swe_sol_eclipse_when_glob(x, E2 ? 4 : 2, 0, false), j = eclipse[0];
          if (j >= jan(Math.min(2399, year + 1 + (cfg.eSpan || 0)))) break;
          let v = long(j, k), type = eclipse.flags;
          rows.push([
            j,
            (k ? "Ay" : "Güneş") + " · " + (type & 32 ? "Hibrit" : type & 4 ? "Tam" : type & 8 ? "Halkalı" : type & 16 ? "Parçalı" : type & 64 ? "Yarı gölgeli" : "Belirsiz"),
            v,
            home(v, A2),
            trig(v, A2)
          ]);
          x = j + 10;
        }
      }
      rows.sort((a2, b) => a2[0] - b[0]);
      s2 += para(
        year + "–" + Math.min(2398, year + (cfg.eSpan || 0)) + " · küresel maksimum anı. Yerel görünürlük aşağıdaki ayrı tablodadır."
      ) + wheel(
        A2,
        rows.map((r2) => r2[2]),
        rows
      ) + table(
        ["No", "UTC", "Tutulma", "Boylam", "Ev", "Temas"],
        rows.map(([j, n2, v, h2, l2], i2) => [
          i2 + 1,
          '<button data-time="' + j + '">' + stampUTC(j) + "</button>",
          n2,
          pos(v),
          h2,
          l2
        ])
      );
    }
    if (t2 === 18) {
      const hits = localEclipses(sw, jan(year), jan(Math.min(2399, year + 1 + (cfg.eSpan || 0))), E2 ? 4 : 2, +p.lon, +p.lat);
      s2 += head("Yerel tutulmalar · " + esc(p.place)) + para(hits.length + " görünür olay · deniz seviyesi, engelsiz ufuk. Güneş için çap oranı, Ay için gölge büyüklüğü. Görünür aralık doğuş veya batışla sınırlanabilir.") + table(["Tür", "Başlangıç UTC", "Yerel maksimum UTC", "Bitiş UTC", "Büyüklük", "Yükseklik", "Natal ev", "Temas"], hits.map((v) => [v.lunar ? v.pen ? "Ay · yarı gölge" : "Ay" : "Güneş", v.first ? stampUTC(v.first) : "—", '<button data-time="' + v.j + '">' + stampUTC(v.j) + "</button>", v.last ? stampUTC(v.last) : "—", v.mag.toFixed(4), v.alt.toFixed(2) + "°", home(long(v.j, +v.lunar), A2), trig(long(v.j, +v.lunar), A2)]));
    }
    if ([19, 20, 39, 42].includes(t2)) {
      let start = cfg.now && t2 === 19 ? 24405875e-1 + Date.now() / 864e5 : T, V = L(calc(start, E2)), cnt = [7, 30, 90][cfg.period || 0], rows = [];
      s2 += box(
        (t2 === 19 ? choose("now", "Gökyüzü", ["Transit tarihi", "Şimdi"]) : "") + (t2===42?"":choose("period", "Aralık", ["7 gün", "30 gün", "90 gün"]))
      ) + para(stampUTC(start) + " UTC · " + esc(p.place));
      if (t2 === 20) s2 += compare(V, "Transit");
      if (t2 === 42)
        s2 += inp("question", "Soru", "") + head(esc(cfg.question || "Soru anı")) + para(
          "Transit tarihi, saati ve seçilen konum kullanılır. Yedi klasik gezegen ve ana açılar; geometrik temas ve burç sürekliliği ayrıdır."
        ) + wheel(V);
      if (t2 === 19)
        s2 += wheel(V) + table(
          ["Gezegen", "Konum", "Hız °/gün"],
          ten.map((i2) => [
            body(i2),
            pos(V[i2]),
            point(start, i2, E2)[1].toFixed(5)
          ])
        );
      if (t2 === 39)
        s2 += table(
          ["UTC", ...ten.map((i2) => names[i2])],
          range(cnt).map((k) => [
            stampUTC(start + k),
            ...ten.map((i2) => {
              let [x, v] = point(start + k, i2, E2);
              return pos(x) + (v < 0 ? " ℞" : "");
            })
          ])
        );
      if(t2===19||t2===42){
        const pol=t2===42?(cfg.horaryOrb??1):0;
        if(t2===42)s2+=choose("horaryOrb","Açı orb politikası",["Genel sabit orb","Lilly · dar (s.107/110)","Lilly · geniş (s.107)"],1);
        s2+=r29AspectScreen(start,t2===42?seven:ten,pol,orb,(t,i)=>precisionPoint(t,i,E2));
      }
      if (t2 === 42) {
        if(!seven.every(i=>r29Valid(V[i])))throw Error("Klasik gezegen verisi eksik; horary hesaplanmadı.");
        s2 += choose(
          "questionHouse",
          "Soru evi",
          range(12, 1).map((x) => x + ". ev"),
          6
        );
        if (V[17] != null) {
          const solar = seven.slice(1).map((i2) => {
            const sep = Math.abs(diff(V[i2], V[0]));
            return [body(i2), deg(sep), !r29Valid(V[i2])||!r29Valid(V[0])?"Eksik":sep <= 17 / 60 ? "Cazimi" : sep < 8.5 && sign(V[i2])===sign(V[0]) ? "Yanık" : sep <= 17 ? "Işın altında" : "Serbest"];
          });
          s2 += head("Güneş yakınlığı") + para("Boylam farkı · 17′ cazimi, aynı burçta <8°30′ yanıklık (Lilly s.113), 17° ışın altı. Enlem ve diğer hüküm koşulları ayrıca incelenir.") + table(["Cisim", "Uzaklık", "Durum"], solar);
          let a2 = rulers[sign(V[17])], b = rulers[sign(V[17 + (cfg.questionHouse ?? 6)])];
          s2 += table(
            ["Rol", "Yönetici", "Konum", "Ev"],
            [
              ["Soran", body(a2), pos(V[a2]), home(V[a2], V)],
              ["Konu", body(b), pos(V[b]), home(V[b], V)]
            ]
          ) + para(
            a2 === b ? "İki evin yöneticisi ortak." : aspect(V[a2], V[b]) || "Orb içinde ana açı yok."
          );
        }
        if(r29Valid(V[17])&&r29Valid(V[17+(cfg.questionHouse??6)])){
          const a2=rulers[sign(V[17])],b=rulers[sign(V[17+(cfg.questionHouse??6)])];
          s2+=r30HoraryScreen(T,E2,a2,b,cfg.horaryOrb??1,orb);
        }else s2+=note("Geçerli soru evi ve ASC gerekli; Horary zinciri hesaplanmadı.");
        s2 += head("Temel asaletler · burç ve yücelim") + table(["Gezegen", "Yöneticisi", "Yücelim yöneticisi"], seven.map((i2) => [body(i2), body(rulers[sign(V[i2])]), names[[0, 1, -1, 5, -1, 2, 6, -1, -1, 4, -1, 3][sign(V[i2])]] || "—"]));
        s2+=r29VocScreen(T,E2)+r30MoonOrbScreen(T,E2,cfg.horaryOrb??1)+r29LillyScreen(T,E2,cfg.horaryOrb??1);
        let rec = [];
        for (let i2 of seven)
          for (let j of seven)
            if (i2 < j && rulers[sign(V[i2])] === j && rulers[sign(V[j])] === i2)
              rec.push([body(i2), body(j)]);
        s2 += head("Yönetim resepsiyonu · " + rec.length) + table(["A", "B"], rec);
      } else {
        if(t2===19||t2===20){
          const cusps=t2===20?(birthTimeUncertain(p.birthTimeStatus)?Array(12).fill(null):A2.slice(17,29)):null;
          let warned=false;
          for(const i2 of ten){
            try{
              const res=transitBoundaryEvents(t=>precisionPoint(t,i2,E2),start,start+cnt,.25,cusps,i2,E2);
              if(res.houseMissing&&!warned){s2+=note("Natal ev başlangıçları eksik veya kusp dizisi geçersiz; ev girişleri hesaplanmadı.");warned=true;}
              if(res.missing)s2+=note("Durağan nokta taraması eksik · "+esc(names[i2]));
              for(const h of res.events)rows.push([h.t,body(i2),h.type==="sign"?signNames[h.index]+" burcuna giriş":h.type==="house"?h.index+". natal eve giriş":h.retro?"Retro başlangıcı":"İleri dönüş",h.window??null]);
            }catch(e){s2+=note("Geçiş taraması eksik · "+esc(names[i2])+" · "+esc(e.message));}
          }
        }
        if (t2 === 20 || t2 === 19) {
          const opts = [...names.slice(0, 11), "On gezegen"];
          s2 += box(choose("tr", "Kesin temas gezegeni", opts) + choose("interval", "Adım", ["3 saat", "1 saat", "15 dakika"]) + choose("trSet", "Açı seçimi", ["Ana", "Ana ve minör", "Uranyen · 22,5° katları"]) + (t2 === 20 ? choose("trCusps", "Natal hedefler", ["Gezegenler, düğüm, eksenler", "12 ev başlangıcı"]) : ""));
          const chosen = cfg.tr || 0, step = [1 / 8, 1 / 24, 1 / 96][cfg.interval || 0];
          const memo = /* @__PURE__ */ new Map();
          const read = (x, i2) => {
            const key2 = x + "@" + i2;
            if (!memo.has(key2)) memo.set(key2, precisionPoint(x, i2, E2));
            return memo.get(key2);
          };
          for (const i2 of chosen === 11 ? ten : [chosen]) {
            for (const n2 of t2 === 19 ? ten : cfg.trCusps ? range(12, 17) : [...range(11), 29, 30]) {
              if (t2 === 19 && (n2 === i2 || chosen === 11 && n2 < i2)) continue;
              if (t2 === 20 && (precisionNodeBlocked(n2) || A2[n2] == null || (n2>=17&&n2<=30&&birthTimeUncertain(p.birthTimeStatus)))) {
                s2 += note("Eksik natal hedef · " + names[n2]);
                continue;
              }
              const sample = (x) => {
                let a2 = read(x, i2), b = t2 === 19 ? read(x, n2) : [A2[n2], 0];
                return a2 && b ? [a2[0] - b[0], a2[1] - b[1]] : null;
              };
              try{for (let { t: j, angle: a2 } of crossings(sample, aspectGrid(cfg.trSet), start, start + cnt, step)) {
                rows.push([j, body(i2), (t2 === 20 ? "Natal " : "Gökyüzü ") + names[n2] + " · " + Math.abs(a2) + "° · " + pos(read(j, i2)[0])]);
              }}catch(e){s2+=note("Kesin temas taraması eksik · "+esc(names[i2])+" / "+esc(names[n2])+" · "+esc(e.message));}
            }
          }
        }
        s2 += head("Olaylar · " + rows.length) + table(
          ["UTC", "Gösterge", "Olay"],
          rows.sort((a2, b) => a2[0] - b[0]).map(([j,b,description,window]) => [window?stationWindowText(window):'<button data-time="' + j + '">' + stampUTC(j) + "</button>",b,description])
        ) + para(
          "R24: Burç/ev girişleri ve durağan noktalar 6 saatlik ana adımın 1/64 alt adımıyla; kesin temaslar seçilen adımın 1/64 alt adımıyla taranır. Başlangıç dahil, bitiş hariç. Alt örnekten kısa dönüşler kesin olarak garanti edilmez. UTC saatine basarak transit haritasını açın." + (p.engine==="Moshier"?" Moshier Plüton durağan anı için sayısal geçiş aralığı gösterilir; diğer hassas olaylar için Swiss Ephemeris önerilir.":"")
        );
      }
    }
    if (t2 === 21 || t2 === 23) {
      if (t2 === 21) {
        s2 += inp("srYear", "Dönüş yılı", year);
        year = Number(cfg.srYear ?? year);
        if (!Number.isInteger(year) || year < 1801 || year > 2398)
          throw Error("1801–2398 arası bir yıl girin");
      }
      let j = ret(t2 === 21 ? 0 : 1);
      s2 += para(
        t2 === 21 ? "Güneş dönüşü · hedef yıl " + year : "Transit anından sonraki ilk Ay dönüşü"
      ) + compare(L(calc(j, E2)), stampUTC(j) + " UTC · " + p.place);
    }
    if (t2 === 22) {
      const a=arc();
      if(!Number.isFinite(a))throw Error("Güneş yayı hesaplanamadı.");
      const rows=kind=>lotSolarArcRows(lots,lotNames,lotDisplayIndices(lots.length,kind),a,esc,op,x=>trig(x,A2));
      s2+=compare(shift(A2,a),"Güneş yayı "+a.toFixed(6)+"°")+table(["Nokta","Yönelim","Natal temaslar"],rows("standard"));
      if(lotDisplayIndices(lots.length,"personal").length)s2+=head("Kişisel formüller · Güneş yayı")+table(["Kişisel nokta","Yönelim","Natal temaslar"],rows("personal"));
    }
    if (t2 === 24 || t2 === 25) {
      s2 += box(
        choose("ageMode", "Hedef", ["Transit tarihi", "Yaş"]) + (cfg.ageMode ? inp("age", "Yaş", "30") : "")
      );
      let years2 = cfg.ageMode ? Number((cfg.age ?? "30").replace(",", ".")) : progress - J;
      if (!Number.isFinite(years2)) throw Error("Yaş geçersiz");
      if (t2 === 25) s2 += choose("minorMonth", "Ay ölçeği", ["Yıldız ayı", "Sinodik ay · deneysel"]);
      let j = J + years2 * (t2 === 24 ? 1 : cfg.minorMonth ? 29.530589 : 27.321661);
      if (j < 2378862 || j > 2597275)
        throw Error("İlerletilmiş tarih efemeris dışında");
      let v = L(calc(j, E2));
      s2 += para(
        "Bir tropik yıl = " + (t2 === 24 ? "1 gün" : cfg.minorMonth ? "29,530589 gün (sinodik ay)" : "27,321661 gün (yıldız ayı)") + " · hedef " + (cfg.ageMode ? years2 + " yaş" : p.transit)
      ) + phase(v[0], v[1]) + compare(v, stampUTC(j) + " UTC");
    }
    if (t2 === 26) {
      s2 += partnerFields();
      let la = +(cfg.bl ?? p.lat), lo = +(cfg.bo ?? p.lon);
      if (!(Math.abs(la) < 90 && Math.abs(lo) <= 180))
        throw Error("Koordinat geçersiz");
      let old = p, V;
      try {
        p = { ...p, lat: la, lon: lo };
        V = L(calc(jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz), E2));
      } finally {
        p = old;
      }
      const [ua,ub]=relationshipTimeFlags(), RA=relationshipTimeFilter(A2,ua); V=relationshipTimeFilter(V,ub);
      if(ua||ub)s2+=note("Doğum saati güvenilir değil: ilgili evler ve eksenler dışlandı; gezegen konumları ve zamanlama yaklaşık.");
      s2 += compare(V, "2. Harita · "+relationshipPersonName(2), true) + relationshipTable(RA, V) + contactCosmogramTable(RA,V,T,E2,J,jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz)) + relationshipUranianTable(RA,V,J,jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz),E2) + relationshipMinorTable(RA,V,J,jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz)) + head("1. Harita · "+esc(relationshipPersonName(1))+" · öngörü") + relationshipForecast(RA,T,E2,J) + head("2. Harita · "+esc(relationshipPersonName(2))+" · öngörü") + relationshipForecast(V,T,E2,jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz),false)
    }
    if (t2 === 27)
      s2 += compare(shift(A2, -A2[10]), "Kuzey düğümü 0° Koç · " + p.node) + astroPair(A2, shift(A2, -A2[10]));
    if(t2>=28&&t2<=36)s2+=r34VedicScreen(t2,J,T);
    if (t2 === 37) {
      let sr = ret(0), lr = ret(1), views = [
        A2,
        B,
        L(calc(progress, E2)),
        shift(A2, arc()),
        L(calc(sr, E2)),
        L(calc(lr, E2)),
        shift(A2, -A2[10])
      ];
      s2 += studioStack(views.map((v, j) => ({ v, name: ["Natal", "Transit", "Progres (İkincil İlerletim)", "Solar Arc", "Güneş dönüşü", "Ay dönüşü", "Drakonik"][j] })), [0, 2, 1]);
      s2 += para(
        "Güneş dönüşü " + stampUTC(sr) + " · Ay dönüşü " + stampUTC(lr) + " UTC"
      ) + table(
        [
          "Gösterge",
          "Natal",
          "Transit",
          "Progres (İkincil İlerletim)",
          "Solar Arc",
          "Solar Return",
          "Lunar Return",
          "Drakonik"
        ],
        range(31).map((i2) => [body(i2), ...views.map((v) => pos(v[i2]))])
      );
    }
    if (t2 === 38) {
      let cat = [
        ten,
        range(6, 11).concat(range(minorVals.length, N.length + 16)),
        lotDisplayIndices(lots.length).map(i=>31+i),
        range(16, N.length),
        [10, 29, 30],
        range(12, 17),lotDisplayIndices(lots.length,"personal").map(i=>31+i)
      ], list = [...behen, "Fomalhaut"], values = X.concat(list.map(star), minorVals), labels = N.concat(
        list,
        minorNames.map((n2) => n2 + " (cisim)")
      ), types = ["Gezegen", "Küçük cisim", "Hermetik nokta", "Yıldız", "Düğüm ve eksenler", "Ev başlangıçları","Kişisel formül"], allowed = [0, 60, 90, 120, 180, 30, 45, 72, 135, 144, 150], rows = [];
      s2 += box(
        choose("aspectBand", "Orb sınırı", ["Genel orb", "En fazla 0,5°", "En fazla 1°", "En fazla 2°"]) + choose("g1", "A", types) + choose("g2", "B", types, 3) + choose("asp", "Açı", ["Ana", ...allowed.map((a2) => a2 + "°"), "Ana ve minör"])
      );
      for (let i2 of cat[cfg.g1 || 0])
        for (let j of cat[cfg.g2 ?? 3]) {
          if (i2 === j || (cfg.g1 || 0) === (cfg.g2 ?? 3) && i2 > j) continue;
          if (values[i2] == null || values[j] == null) continue;
          const sep = Math.abs(diff(values[i2], values[j]));
          const ceiling = Math.min(orb, [orb, 0.5, 1, 2][cfg.aspectBand || 0]);
          const set = cfg.asp === 12 ? allowed : cfg.asp ? [allowed[cfg.asp - 1]] : allowed.slice(0, 5);
          const hit = set.slice().sort((a3, b) => Math.abs(a3 - sep) - Math.abs(b - sep))[0];
          const a2 = hit + "° ± " + deg(hit - sep);
          if (Math.abs(hit - sep) <= ceiling)
            rows.push([
              esc(labels[i2]),
              pos(values[i2]),
              esc(labels[j]),
              pos(values[j]),
              a2
            ]);
        }
      s2 += para(
        rows.length + " eşleşme · yıldız grubu 15 Behennyan ve Fomalhaut. Eksik küçük cisim sayısı: " + minorVals.filter((x) => x == null).length + "."
      ) + table(["A", "Konum", "B", "Konum", "Açı"], rows);
    }
    if (t2 === 40) {
      s2 += head("Küçük cisim kataloğu · " + (88 + userBodies.length) + " · 88 yerleşik") + para(
        "Ek Swiss .se1 asteroit dosyaları yalnızca bu oturumda kullanılır. En fazla 66 farklı ek cisim. Çemberde her sayfada en fazla 22 seçim görünür. Yalnızca güvenilir efemeris dosyalarını kullanın."
      ) + '<input id=bodyFiles type=file accept=".se1" multiple>';
      let values = A2.slice(11, 17).concat(minorVals), labels = names.slice(11, 17).concat(minorNames), list = range(labels.length).filter((i2) => cfg["ast" + i2] ?? i2 < 8);
      const pages = Math.ceil(list.length / 22);
      cfg.astPage = Math.min(cfg.astPage || 0, Math.max(0, pages - 1));
      const offset = 22 * cfg.astPage;
      s2 += box(button("astAll", "Tümünü seç") + button("astDefault", "İlk 8") + button("astNone", "Seçimi temizle") + (pages > 1 ? choose("astPage", "Çember", range(pages).map((i2) => i2 * 22 + 1 + "–" + Math.min(i2 * 22 + 22, list.length))) : ""));
      s2 += para(
        "Kart için isme veya çember numarasına dokunun. Haritaya eklemek için kutuyu işaretleyin. Geçerlilik aralıkları dosyaya bağlıdır. Veri yoksa konum eksik gösterilir. Eros burada 433 numaralı asteroittir."
      ) + '<input id=astSearch type=search placeholder="Asteroit adı veya numarası" aria-label="Asteroit ara">' + box(
        range(labels.length).map(
          (i2) => '<span class="minorPick"><input aria-label="' + esc(labels[i2]) + ' seç" type=checkbox data-ast="' + i2 + '" ' + (list.includes(i2) ? "checked" : "") + ">" + infoButton(i2, labels[i2]) + "</span>"
        ).join("")
      ) + wheel(
        A2,
        list.slice(offset, offset + 22).map((i2) => values[i2]),
        list,
        360,
        [],
        offset
      ) + para("Çemberdeki numaralar tablo sırasını gösterir. Tabloda tüm seçimler yer alır. Ek asteroitler Swiss dosyasından hesaplanır. Hız °/gün, ℞ geri hareket.") + table(["No", "Cisim", "Natal", "Ev", "Natal hız", "Transit", "Natal ev", "Transit hız", "Natalle açı"], list.map((i2, j) => {
        const n2 = skyPoint(J, i2 + 11), v = skyPoint(T, i2 + 11), speed = (a2) => a2 ? a2[1].toFixed(5) + (a2[1] < 0 ? " ℞" : "") : "Eksik";
        return [j + 1, infoButton(i2, labels[i2]), pos(values[i2]), home(values[i2], A2), speed(n2), pos(v?.[0]), home(v?.[0], A2), speed(v), v ? trig(v[0], A2) : "Eksik"];
      })) + head("Hareket değişimleri · 30 gün") + choose("astStation", "Seçili küçük cisimler", ["Taramayı kapat", "Durağan anları bul"]) + (cfg.astStation ? table(["Cisim", "UTC", "Konum", "Yeni hareket"], list.flatMap((i2) => {
        const scan = motionStations(x => skyPoint(x, i2 + 11)?.[1], T, T + 30);
        const rows = scan.events.map(({t,retro}) => [infoButton(i2,labels[i2]),stampUTC(t),pos(skyPoint(t,i2+11)?.[0]),retro?"Retro":"İleri"]);
        if(scan.missing) rows.push([esc(labels[i2]),"Eksik","—","—"]);
        return rows;
      })) : "") + head("Natal küçük cisimlerin gezegenlerle açıları") + table(["Cisim", "Temaslar"], list.map((i2) => [infoButton(i2, labels[i2]), values[i2] == null ? "Eksik" : trig(values[i2], A2)]));
    }
    if(t2===43)s2+=timeLordScreen(J,T,asc,F,lots);
    if (t2 === 44) s2+=r33AstroMap();
    if (t2 >= 46) {
      const link = (n2, label = titles[n2 - 1]) => '<button data-jump="' + n2 + '">' + esc(label) + "</button>", span = [7, 30, 90, 365][cfg.span ?? 1], period = choose(
        "span",
        "Süre",
        ["7 gün", "30 gün", "90 gün", "365 gün"],
        1
      ), angles = [0, 30, 45, 60, 72, 90, 120, 135, 144, 150, 180], major = [0, 60, 90, 120, 180], ang = angles[cfg.angleX || 0], dir = (a2) => a2 === 0 || a2 === 180 ? [a2] : [a2, -a2], distance = (x, y) => Math.abs(diff(x, y)), coords = (lat, lon, j) => {
        if (!(Math.abs(lat) < 90 && Math.abs(lon) <= 180))
          throw Error("Koordinatları kontrol edin");
        let old = p;
        try {
          p = { ...p, lat, lon };
          return L(calc(j, E2));
        } finally {
          p = old;
        }
      }, num = (k, v) => Number(String(cfg[k] ?? v).replace(",", ".")), startInfo = para(
        "Başlangıç · " + stampUTC(T) + " UTC · " + esc(p.place)
      ), contact = (f2, a2, l2, h2, step) => dir(a2).flatMap((v) => scan((x) => diff(f2(x), v), l2, h2, step)).sort((x, y) => x - y), eventButton = (j) => '<button data-time="' + j + '">' + stampUTC(j) + "</button>", solar = (j,i2,k) => r31Rise(sw,j,i2,E2,+p.lon,+p.lat,k&15,(k&768)!==0), stamp = (x) => x == null ? "Eksik" : stampUTC(x);
      // R31 retained stamp alias
      
      if (t2 === 46) {
        s2 += link(74,"Nihai kaynaklar")+link(73,"Motor testleri")+rcOverview();
        let groups = [
          ["MASTER-FINAL", [74, 73, 70, 71, 72]],
          ["Harita ve hareket", [61, 66, 53, 52, 65, 64, 27, 8, 9]],
          ["Öngörü ve araştırma", [69, 47, 48, 49, 62, 63, 67, 68, 18, 20, 43]],
          ["İlişki", [26, 50, 51]],
          ["Dönüşler ve gökyüzü", [21, 23, 54, 55, 56, 57, 58, 39]],
          ["Teknik inceleme", [59, 60, 17, 13, 14, 38, 40, 41, 44, 45]]
        ];
        s2 += para(
          "Bir araç seçin. Tarihler ve konum Harita ayarlarından gelir. Olay saatine tıklayarak natal ve transit haritalarını açabilirsiniz."
        ) + "<div class=worklinks>" + groups.map(
          ([g, ls]) => "<section>" + head(g) + box(ls.map((n2) => link(n2)).join("")) + "</section>"
        ).join("") + "</div>" + head("Araç kapsamı") + note(
          "Bu ekran seçili işlev ailelerini izler. "
        ) + table(
          ["İşlev", "Durum", "Sınır"],
          [
            [
              "Dinamik raporlar",
              "Kısmi",
              "Tek cisim ve gruplar · ana, minör ve 22,5° katları · 365 güne kadar"
            ],
            [
              "Harita türleri",
              "Kısmi",
              "Kompozit, Davison, harmonik ve dönüş seçenekleri sınırlı"
            ],
            [
              "Seçim araması",
              "Kısmi",
              "Örnekleme temelli. Tam koşul düzenleyici yok"
            ],
            [
              "Uranyen",
              "Kısmi",
              "Dört kadran, orta noktalar ve sekiz varsayımsal nokta"
            ],
            [
              "Asteroitler",
              "Kısmi",
              "88 yerleşik küçük cisim ve yüklü dosyalarla dönüş araması. Veri tarih aralığı dosyaya bağlı."
            ],
            [
              "Yer ve zaman atlası",
              "Kısmi",
              "Şehir araması ve IANA saat dilimi. Tarayıcı verisine bağlı. ACS Atlas bağlı değil."
            ],
            [
              "Primer direksiyonlar",
              "Kısmi",
              "Eksenlere zodyakal ve mundan yöntemler. Gezegen çiftleri için deneysel ekvator yayı."
            ],
            [
              "Dosya uyumu",
              "Kısmi",
              "SFcht v3 okuma mevcut. Özel türler ve geri yazma yok"
            ],
            [
              "Tasarım ve raporlama",
              "Kısmi",
              "Sıralanabilir rapor bölümleri, not, tablo ve grafik seçimi var. Serbest koordinatlı tasarım eksik"
            ],
            [
              "Gökyüzü ve haritalama",
              "Kısmi",
              "45 gezegen çifti için geometrik paran taraması. Kırılma ve paralaks yok"
            ],
            [
              "Doğrulama",
              "Bekliyor",
              "CL referansları girilmeli."
            ]
          ]
        );
      }
      if (t2 === 47 || t2 === 67) {
        const kind = t2 === 67 ? 0 : cfg.motion || 0, cache = /* @__PURE__ */ new Map(), rows = [], missing = /* @__PURE__ */ new Set();
        const natalKeys = [...range(11), 29, 30, ...range(6, 11)], targetNames = natalKeys.map((k) => names[k]);
        const targets = t2 === 67 ? [cfg.other ?? 5] : cfg.to ? [natalKeys[cfg.to - 1]] : natalKeys.slice(0, 13);
        const movers = [[cfg.mover ?? 4], ten, range(7), range(6, 11), range(5, 5)][cfg.batch || 0];
        const wanted = cfg.set === 12 ? angles : cfg.set === 13 ? range(9).map((x) => 22.5 * x) : cfg.set ? [angles[cfg.set - 1]] : major, step = [1 / 8, 1 / 24, 1 / 96][cfg.fine || 0];
        s2 += startInfo + box(period + choose("batch", "Hareketli grup", ["Tek cisim", "On gezegen", "Yedi klasik", "Altı küçük cisim", "Jüpiter–Plüton"]) + (!cfg.batch ? choose("mover", "Hareketli", skyNames, 4) : "") + (t2 === 47 ? choose("motion", "Yöntem", ["Transit", "Progres (İkincil İlerletim)", "Solar Arc"]) + choose("to", "Natal", ["Gezegenler, düğüm ve eksenler", ...targetNames]) : choose("other", "Gökyüzü", skyNames, 5)) + choose("set", "Açı", ["Beş ana açı", ...angles.map((v) => v + "°"), "Ana ve minör", "22,5° katları"]) + choose("fine", "Tarama adımı", ["3 saat", "1 saat", "15 dakika"]) + choose("order", "Sıra", ["Tarihe göre", "Açıya göre", "Cisme göre"]));
        s2 += para("UTC · Aralık başlangıcı dahil, bitişi hariç. R24: seçilen adımın 1/64 alt örneklemesi; hız yön değişiminde aralık bölünür, kök kalıntısı denetlenir. Alt örnekten kısa birden çok dönüş kaçabilir. Ek asteroitler Swiss dosyalarını kullanır.");
        const read = (j, i2) => {
          const k = i2 + "@" + j;
          if (!cache.has(k)) cache.set(k, precisionSkyPoint(j, i2));
          return cache.get(k);
        };
        for (const i2 of movers) {
          let moving2 = function(j) {
            if (!kind) return read(j, i2);
            const v = read(J + (j - J) / 365.2422, kind === 2 ? 0 : i2);
            if (!v || kind === 2 && (!natal||!uValid(A2[0])||!uValid(v[0]))) return null;
            return [kind === 2 ? uNorm(natal[0] + solarArcSigned(A2[0],v[0])) : v[0], v[1] / 365.2422];
          };
          cache.clear();
          const natal = kind === 2 ? read(J, i2) : null;
          for (const k of targets) {
            let sample = function(j) {
              let a2 = moving2(j), b = t2 === 67 ? read(j, k) : [precisionNodeBlocked(k)||(k>=17&&k<=30&&birthTimeUncertain(p.birthTimeStatus))?null:A2[k], 0];
              return a2 && b && Number.isFinite(b[0]) ? [a2[0] - b[0], a2[1] - b[1]] : null;
            };
            if (t2 === 67 && i2 === k) {
              if (movers.length === 1) s2 += note("İki farklı gök cismi seçin.");
              continue;
            }
            try {
              for (const hit of crossings(sample, wanted.flatMap(dir), T, T + span, step)) {
                let j = hit.t, a2 = moving2(j), q = sample(j);
                rows.push({ j, i: i2, k, x: a2[0], angle: Math.abs(hit.angle), speed: a2[1], error: Math.abs(diff(q[0], hit.angle)) * 3600 });
              }
            } catch (e3) {
              missing.add(skyNames[i2] + " / " + (t2 === 67 ? skyNames[k] : names[k]) + " · " + e3.message);
            }
          }
        }
        rows.sort((a2, b) => (cfg.order === 1 ? a2.angle - b.angle : cfg.order === 2 ? a2.i - b.i : 0) || a2.j - b.j);
        if (missing.size) s2 += note("Eksik taramalar · " + [...missing].map(esc).join("<br>"));
        s2 += head(rows.length + " kesin temas") + '<div id="exactReport">' + table(["UTC", "Hareketli", "Konum", "Açı", "Hedef", "Hız °/gün", "Kalan fark ″"], rows.map((r2) => [eventButton(r2.j), skyBody(r2.i), pos(r2.x), r2.angle + "°", t2 === 67 ? skyBody(r2.k) : body(r2.k), r2.speed.toFixed(6) + (r2.speed < 0 ? " ℞" : ""), r2.error.toFixed(6)])) + "</div>";
      }
      if (t2 === 48) {
        let m = [360, 90, 45, 22.5][cfg.modulo || 0], sel2 = [
          ten,
          [0, 1, 2, 3, 4],
          [5, 6, 7, 8, 9, 10],
          [11, 12, 13, 14, 15, 16],
          [cfg.graphBody ?? 17]
        ][cfg.track || 0], rate = [1, 4, 8, 24][cfg.rate || 0];
        s2 += startInfo + box(
          period + choose("modulo", "Ölçek", ["360°", "90°", "45°", "22,5°"]) + choose("track", "Gösterge", [
            "Gezegenler",
            "Hızlılar",
            "Dış gezegenler ve düğüm",
            "Küçük cisimler",
            "Tek cisim"
          ]) + (cfg.track === 4 ? choose("graphBody", "Cisim", skyNames, 17) : "") + choose("rate", "Örnekleme", ["Günlük", "6 saat", "3 saat", "Saatlik"])
        );
        let g = '<svg viewBox="0 0 860 420" style="width:100%;min-width:620px;background:#fafcff">', data2 = range(span * rate + 1).map((k) => sel2.map((i2) => skyPoint(T + k / rate, i2)));
        const stations = [];
        if (data2.some((row) => row.some((v) => !v))) s2 += note("Verisi eksik cisimlerin çizgileri kesilir. Ek asteroitler Swiss dosyalarını kullanır.");
        for (let k of range(9)) {
          let y = 370 - k * 43;
          g += '<path d="M64 ' + y + 'H830" stroke="#d8e2f1"/><text x="2" y="' + (y + 5) + '" font-size="12">' + m * k / 8 + "°</text>";
        }
        for (let k of range(6)) {
          let x = 64 + k * 153;
          g += '<text x="' + x + '" y="400" text-anchor="middle" font-size="12">' + stampUTC(T + Math.round(span * k / 5)).slice(0, 10) + "</text>";
        }
        sel2.forEach((i2, q) => {
          let prev, path = "";
          const scan = qualifiedMotionStations(x=>precisionSkyPoint(x,i2)?.[1],T,T+span,1/rate,i2,E2);
          if(scan.missing) s2+=note(esc(skyNames[i2])+" · Durağanlaşma taramasında veri eksik.");
          for(const {t:when,retro,window} of scan.events){
            const p2=skyPoint(when,i2); if(!p2) continue;
            stations.push([when,skyNames[i2],pos(p2[0]),retro?"Retro başlangıcı":"İleri dönüş",window]);
            g += '<circle cx="'+(64+(when-T)*765/span)+'" cy="'+(370-(p2[0]%m)*344/m)+'" r="4" fill="#b53935"><title>'+esc(skyNames[i2])+' · '+(window?stationWindowText(window):stampUTC(when))+'</title></circle>';
          }
          data2.forEach((row, k) => {
            if (row[q] == null) {
              prev = null;
              return;
            }
            let v = row[q][0] % m;
            path += (prev == null || Math.abs(prev - v) > m / 2 ? "M" : "L") + (64 + k * 765 / (span * rate)) + " " + (370 - v * 344 / m);
            prev = v;
          });
          g += '<path fill="none" stroke="' + (colors[i2] || element[i2 % 4]) + '" stroke-width="1.8" d="' + path + '"><title>' + skyNames[i2] + "</title></path>";
        });
        s2 += "<div class=scroll>" + g + "</svg></div>" + box(
          sel2.map(
            (i2) => '<b style="color:' + (colors[i2] || element[i2 % 4]) + '">' + skyNames[i2] + "</b>"
          ).join("")
        ) + para(
          "Örnekleme " + 24 / rate + " saat · Kırmızı işaretler hızın yön değiştirdiği anları gösterir. Ölçek sınırında çizgi kesilir. Durağanlaşma ayrı ve en çok 22,5 dakikalık adımlarla taranır; daha yakın dönüşler atlanabilir."
        ) + head("Durağanlaşma · " + stations.length) + table(
          ["UTC", "Cisim", "Konum", "Hareket"],
          stations.sort((a2, b) => a2[0] - b[0]).map(([j,n,x,h,window]) => [window?stationWindowText(window):eventButton(j),n,x,h])
        ) + table(
          ["UTC", ...sel2.map((i2) => skyNames[i2])],
          data2.map((r2, k) => [eventButton(T + k / rate), ...r2.map((v) => v ? pos(v[0]) + (v[1] < 0 ? " ℞" : "") : "Eksik")])
        );
      }
      if(t2===49)s2+=r31ElectionScreen(T,E2,angles);
      if (t2 === 50 || t2 === 51) {
        s2 += partnerFields();
        let j = jd(cfg.bd ?? p.transit, cfg.bt ?? p.tt, cfg.bz ?? p.tz), lat = num("bl", p.lat), lon = num("bo", p.lon), V = coords(lat, lon, j), mid = (x, y) => x == null || y == null ? null : mod2(x + diff(y, x) / 2), C;
        const [ua,ub]=relationshipTimeFlags(), RA=relationshipTimeFilter(A2,ua); V=relationshipTimeFilter(V,ub);
        if(ua||ub)s2+=note("Doğum saati güvenilir değil: gezegen konumları yaklaşık; evler ve eksenler dışlandı.");
        if (t2 === 50) {
          const result=compositeChart(RA,V,cfg.comHouse||0); C=result.positions;
          s2 += choose("comHouse","Ev modeli",["Bağımsız orta noktalar","Kompozit ASC ile eşit ev","Kompozit ASC ile tam burç"]);
          s2 += note("Kısa yay orta noktası; tam karşıtlıkta tekil orta nokta belirlenemez.");
          if(!result.valid) s2 += note("Evler eksik veya sırasız: ev çizgileri hesaplanmadı. ASC geçerliyse eşit ev veya tam burç seçilebilir.");
          if(result.ambiguous.length) s2 += note("Tam karşıtlık nedeniyle belirsiz gösterge sayısı: "+result.ambiguous.length);
        } else {
          s2 += choose("davGeo","Konum",["Koordinat ortası","Büyük daire ortası","A konumu","B konumu"]);
          try {
            const q=davisonInputs(J,j,+p.lat,+p.lon,lat,lon,Number(cfg.davGeo||0));
            C=relationshipTimeFilter(coords(q.lat,q.lon,q.jd),ua||ub);
            s2 += para("Düzeltilmemiş Davison · " + stampUTC(q.jd) + " UTC · " + q.lat.toFixed(4) + "°, " + q.lon.toFixed(4) + "°");
          } catch(err) { s2 += note(esc(err.message)); C=null; }
        }
        if(C) s2 += studioStack([{name:titles[t2-1],v:C}],[0]) + compare(C, titles[t2 - 1] + " · " + relationshipPersonName(1)+" / "+relationshipPersonName(2)) + relationshipForecast(C,T,E2,t2===51?J+(j-J)/2:null,true,t2===50?{A:RA,B:V,J,K:j}:null);
      }
      if (t2 === 52) {
        s2 += box(
          choose("ageH", "Harmonik", [
            "Sabit",
            "Kesirli yaş",
            "Tamamlanmış yaş"
          ]) + inp("harm", "Katsayı", 9) + choose("harmOrigin", "Başlangıç", ["Koç 0°", "Natal ASC", "Natal Güneş"])
        );
        let k = cfg.ageH === 1 ? (T - J) / 365.2422 : cfg.ageH === 2 ? Math.floor((T - J) / 365.2422) : num("harm", 9);
        if (!(k > 0 && k <= 1e4))
          throw Error("Katsayı 0–10000 arasında olmalı.");
        const origin=[0, A2[29], A2[0]][cfg.harmOrigin || 0];
        if(!Number.isFinite(origin)|| (Number(cfg.harmOrigin||0)===1 && birthTimeUncertain(p.birthTimeStatus))) throw Error("Harmonik: seçilen başlangıç noktası güvenilir değil veya eksik.");
        let v = relationshipTimeFilter(A2,birthTimeUncertain(p.birthTimeStatus)).map(
          (x, i2) => !Number.isFinite(x) || i2 >= 17 && i2 <= 28 ? null : mod2(mod2(x - origin) * k)
        );
        s2 += para(
          "Başlangıçtan ileri yay × " + k.toFixed(6) + " · 360° kalanı. Ev başlangıçları dönüştürülmez."
        ) + compare(v, "Harmonik");
      }
      if (t2 === 53) s2+=r33Relocation(J,A2);
      if ([54, 55, 56].includes(t2)) {
        let i2 = cfg.rplanet ?? 3, daysR = [31, 366, 1100, 4500][cfg.rdays ?? 1], l2 = T, h2 = T + daysR, step = i2 === 1 ? 0.125 : 0.5, fn = (x) => long(x, i2) - A2[i2];
        if (t2 === 54) {
          s2 += startInfo + box(
            choose("returnDir", "Hareket", ["Tümü", "İleri", "Retro"]) + choose("rplanet", "Cisim", skyNames, 3) + choose(
              "rdays",
              "Arama süresi",
              ["31 gün", "366 gün", "1100 gün", "4500 gün"],
              1
            )
          );
          s2 += para("Ek asteroitler Swiss dosyasıyla hesaplanır. Dönüş anında natal boylamla fark ve hareket yönü gösterilir.");
          if (!skyPoint(J, i2)) throw Error("Natal konum eksik");
        } else {
          let phases = [mod2(A2[1] - A2[0]), 0, 90, 180, 270, 45, 135, 225, 315];
          s2 += choose("phaseR", "Faz", [
            "Natal faz",
            "Yeniay",
            "İlk dördün",
            "Dolunay",
            "Son dördün",
            "45°",
            "135°",
            "225°",
            "315°"
          ]);
          fn = (x) => long(x, 1) - long(x, 0) - phases[cfg.phaseR || 0];
          if (t2 === 56) {
            s2 += choose("preDays", "Doğum öncesi aralık", ["32 gün", "90 gün", "180 gün", "365 gün"]);
            l2 = J - [32, 90, 180, 365][cfg.preDays || 0];
            h2 = J;
          } else h2 = T + 32;
          step = 0.25;
        }
        if (h2 > jan(2399)) h2 = jan(2399);
        const natal = t2 === 54 ? precisionSkyPoint(J, i2) : null;
        if(t2===54&&!natal)throw Error(precisionNodeBlocked(i2)?precisionNodeWarning():"Natal dönüş konumu eksik.");
        let events = t2 === 54 ? crossings((x) => {
          const p2 = precisionSkyPoint(x, i2);
          return p2 ? [p2[0] - natal[0], p2[1]] : null;
        }, [0], l2, h2, step).map((r2) => r2.t) : scan((x) => diff(fn(x), 0), l2, h2, step);
        if (t2 === 54 && cfg.returnDir) events = events.filter((x) => (skyPoint(x, i2)[1] < 0 ? 2 : 1) === cfg.returnDir);
        if (t2 === 54) s2 += table(["Dönüş UTC", "Cisim", "Natal", "Dönüş", "Fark ″", "Hareket"], events.map((j) => {
          let v = skyPoint(j, i2);
          return [eventButton(j), skyBody(i2), pos(natal[0]), pos(v[0]), (3600 * Math.abs(diff(v[0], natal[0]))).toFixed(5), Math.abs(v[1]) < 1e-7 ? "Durağan" : v[1] < 0 ? "Retro" : "İleri"];
        }));
        if (t2 === 56) {
          events = events.filter((x) => x < J - 1e-7).reverse();
          s2 += table(["Önceki faz UTC", "Doğuma gün", "Ay", "Natal ev", "Natal açı"], events.map((j) => {
            const v = long(j, 1);
            return [eventButton(j), (J - j).toFixed(3), pos(v), home(v, A2), trig(v, A2)];
          }));
        }
        s2 += para(
          "Aralık " + stamp(l2) + " – " + stamp(h2) + " UTC · " + events.length + " eşleşme. Çok yakın retro geçişler atlanabilir."
        );
        if (events.length) {
          let n2 = Math.min(cfg.returnN || 0, events.length - 1);
          cfg.returnN = n2;
          s2 += choose("returnN", "Olay UTC", events.map(stamp)) + compare(L(calc(events[n2], E2)), stamp(events[n2]) + " UTC");
        }
      }
      if (t2 === 57 || t2 === 58) {
        let day0 = jd(p.transit, "00:00", p.tz);
        s2 += para(
          p.transit + " · " + esc(p.place) + " · deniz seviyesi, standart atmosfer · zamanlar UTC"
        );
        if (t2 === 57) {
          s2 += choose("riseRule", "Ufuk", ["Standart", "Merkez · kırılmasız"]) + choose("horizonDays", "Takvim", ["1 gün", "7 gün", "30 gün"]) + para("Takvim sabit transit UTC farkını kullanır. Çizgi, olayın o gün bulunmadığını veya verinin alınamadığını gösterir.");
          const count = [1, 7, 30][cfg.horizonDays || 0];
          let events = [];
          s2 += table(
            ["Yerel gün", "Cisim", "Doğuş", "Üst geçiş", "Batış", "Alt geçiş"],
            range(count).flatMap((offset) => ten.map((i2) => [
              stampUTC(jd(p.transit, "00:00", "+00:00") + offset).slice(0, 10),
              body(i2),
              ...[1, 4, 2, 8].map((k, n2) => {
                let j = solar(day0 + offset, i2, k + (cfg.riseRule && k <= 2 ? 768 : 0));
                if (!j || j < day0 + offset || j >= day0 + offset + 1) return "—";
                events.push([
                  j,
                  names[i2] + " · " + ["Doğuş", "Üst geçiş", "Batış", "Alt geçiş"][n2]
                ]);
                return eventButton(j);
              })
            ]))
          );
          events.sort((a2, b) => a2[0] - b[0]);
          if (events.length) {
            let n2 = Math.min(cfg.horizon || 0, events.length - 1);
            cfg.horizon = n2;
            s2 += choose(
              "horizon",
              "Olay haritası",
              events.map((v) => stamp(v[0]) + " · " + v[1])
            ) + compare(L(calc(events[n2][0], E2)), stamp(events[n2][0]) + " UTC");
          }
        } else {
          s2+=r31HourScreen(T,E2,day0);
        }
      }
      if (t2 === 59) {
        s2 += box(
          choose("matrix", "Karşılaştırma", [
            "Natal × Natal",
            "Transit × Natal",
            "Transit × Transit"
          ]) + choose("minorAsp", "Açılar", ["Ana", "Ana ve minör", "22,5° katları"]) + choose("pointSet", "Noktalar", [
            "Gezegenler",
            "Gezegenler ve eksenler",
            "Gezegenler ve küçük cisimler",
            "Tüm küçük cisimler",
            "Gezegenler ve ev başlangıçları"
          ])
        );
        let v = cfg.matrix ? B : A2, w = cfg.matrix === 2 ? B : A2, ls = cfg.pointSet === 3 ? range(skyNames.length - 11, 11) : cfg.pointSet === 4 ? [...ten, ...range(12, 17)] : cfg.pointSet === 2 ? all : cfg.pointSet === 1 ? [...range(11), 29, 30] : ten;
        const matrixBody = (i2) => cfg.pointSet === 3 ? skyBody(i2) : body(i2);
        if (cfg.pointSet === 3) {
          const natal = skyNames.map((_2, i2) => skyPoint(J, i2)?.[0]), trans = skyNames.map((_2, i2) => skyPoint(T, i2)?.[0]);
          v = cfg.matrix ? trans : natal;
          w = cfg.matrix === 2 ? trans : natal;
          s2 += para("Ek cisimler Swiss dosyalarından alınır. Eksik konumlar hesaplamaya katılmaz.");
        }
        s2 += table(
          ["Satır / sütun", ...ls.map((i2) => cfg.pointSet === 3 ? esc(skyNames[i2]) : names[i2])],
          ls.map((i2) => [
            matrixBody(i2),
            ...ls.map((j) => {
              if (v[i2] == null || w[j] == null) return "Eksik";
              if (v === w && j >= i2) return "—";
              let sep = distance(v[i2], w[j]), hit = (cfg.minorAsp === 2 ? range(9).map((k) => k * 22.5) : cfg.minorAsp ? angles : major).slice().sort((a2, b) => Math.abs(sep - a2) - Math.abs(sep - b))[0];
              return Math.abs(hit - sep) <= orb ? '<b class="' + ([90, 180, 45, 135].includes(hit) ? "red" : "green") + '">' + hit + "°</b> " + deg(hit - sep) : "";
            })
          ])
        );
      }
      if(t2===60){if(cfg.pattern===3){year=Number(cfg.srYear??year);if(!Number.isInteger(year)||year<1801||year>2398)throw Error("1801–2398 arası bir yıl girin");}s2+=r29PatternScreen(J,T,A2,B,E2,ret,progress);}
      if (t2 === 61) {
        s2 += startInfo + box(
          choose(
            "stepAnim",
            "Adım",
            ["1 dakika", "1 saat", "1 gün", "7 gün"],
            2
          ) + button("minusT", "Geri") + button("playT", "Oynat") + button("plusT", "İleri") + button("zeroT", "Başlangıç")
        ) + '<input type=range aria-label="Transit zamanı" id=scrub min=-180 max=180 value="' + (cfg.frame || 0) + '" style="width:100%;max-width:none"><div class=timeHint>← Geri · Haritayı yatay sürükleyin · İleri →</div><div id=animated></div>';
      }
      if (t2 === 62) {
        s2+=r29VocScreen(T,E2);
        let l2 = jan(year), r2 = jan(year + 1), rows = [];
        for (let i2 of range(4))
          for (let j of scan(
            (x) => diff(long(x, 1) - long(x, 0), 90 * i2),
            l2,
            r2,
            0.5
          ))
            rows.push([j, i2, long(j, 1)]);
        s2 += para(year + " · Ay ve Güneş boylam farkı 0°, 90°, 180°, 270°") + table(
          ["UTC", "Faz", "Ay", "Natal ev", "Temas"],
          rows.sort((a2, b) => a2[0] - b[0]).map(([j, i2, x]) => [
            eventButton(j),
            ["Yeniay", "İlk dördün", "Dolunay", "Son dördün"][i2],
            pos(x),
            home(x, A2),
            trig(x, A2)
          ])
        );
      }
      if (t2 === 63) {
        let width = [15, 30, 60, 120][cfg.widthR ?? 1], step = [1, 2, 5, 10, 0.5, 0.25][cfg.stepR ?? 2];
        s2 += box(
          choose("widthR", "± dakika", ["15", "30", "60", "120"], 1) + choose("stepR", "Adım", ["1", "2", "5", "10", "0,5", "0,25"], 2) + choose("sens", "Gösterge", names.slice(0, 17))
        ) + note(
          'Saat duyarlılığı taraması. <a href="#analiz-69">Hayat olaylarıyla puanlama</a>'
        ) + table(
          ["Sapma dk", "UTC", "ASC", "MC", "Ev", "ASC farkı", "MC farkı", "Ev değiştirenler"],
          range(2 * Math.floor(width / step) + 1).map((k) => {
            let n2 = (k - Math.floor(width / step)) * step, j = J + n2 / 1440, v = L(calc(j, E2));
            return [
              n2,
              stamp(j),
              pos(v[29]),
              pos(v[30]),
              home(v[cfg.sens || 0], v),
              v[29] == null || asc == null ? "Eksik" : deg(diff(v[29], asc)),
              v[30] == null || A2[30] == null ? "Eksik" : deg(diff(v[30], A2[30])),
              v[17] == null || A2[17] == null ? "Eksik" : range(11).filter((i2) => home(v[i2], v) !== home(A2[i2], A2)).map((i2) => names[i2] + " " + home(A2[i2], A2) + "→" + home(v[i2], v)).join(", ") || "—"
            ];
          })
        );
      }
      if (t2 === 64) {
        let j = J + (T - J) / 27.321661;
        s2 += para("Tersiyer I · bir yıldız ayına bir efemeris günü") + compare(L(calc(j, E2)), stamp(j) + " UTC");
      }
      if (t2 === 65) {
        s2 += box(
          choose("dirKey", "Anahtar", [
            "1° / yıl",
            "Naibod · 0°59′08,33″ / yıl",
            "Özel"
          ]) + choose("sense", "Yön", ["Direkt", "Konvers"]) + (cfg.dirKey === 2 ? inp("degYear", "° / yıl", 1) : "")
        );
        let delta = (T - J) / 365.2422 * (cfg.sense ? -1 : 1) * [1, 3548.33 / 3600, num("degYear", 1)][cfg.dirKey || 0];
        if (!Number.isFinite(delta)) throw Error("Anahtar geçersiz");
        s2 += para("Sembolik boylam yöneltmesi · primer direksiyon uygulanmaz.") + compare(shift(A2, delta), "Yay " + delta.toFixed(6) + "°");
      }
      if (t2 === 66) {
        let options = [
          "Natal",
          "Transit",
          "Progres (İkincil İlerletim)",
          "Solar Arc",
          "Drakonik",
          "Güneş dönüşü",
          "Ay dönüşü"
        ], get = (i2) => [
          () => A2,
          () => B,
          () => L(calc(progress, E2)),
          () => shift(A2, arc()),
          () => shift(A2, -A2[10]),
          () => L(calc(ret(0), E2)),
          () => L(calc(ret(1), E2))
        ][i2](), v = [];
        s2 += box(
          range(4).map((i2) => choose("pane" + i2, "Harita " + (i2 + 1), options, i2)).join("")
        );
        s2 += "<div class=twocol>" + range(4).map((i2) => {
          let k = cfg["pane" + i2] ?? i2, x = get(k);
          v.push([options[k], x]);
          return "<div>" + head(options[k]) + wheel(x) + "</div>";
        }).join("") + "</div>" + table(
          ["Gösterge", ...v.map((a2) => a2[0])],
          range(31).map((i2) => [body(i2), ...v.map((q) => pos(q[1][i2]))])
        );
      }
      if (t2 === 68) {
        s2 += box(
          button("backup", "Profil yedeği indir") + button("restoreFile", "Yedeği aç") + "<input type=file hidden id=readbackup accept=.json>" + inp("findName", "Ad veya CL kodu", "") + choose("findPlanet", "Nokta", names) + choose("findSign", "Burç", ["Tümü", ...signNames]) + choose("findHouse", "Ev", ["Tümü", ...range(12, 1)])
        );
        let matches = [], old = p;
        try {
          for (let [i2, c] of cases.entries()) {
            if (!c.name.toLocaleLowerCase("tr").includes((cfg.findName || "").toLocaleLowerCase("tr")))
              continue;
            p = c.p;
            sw.swe_set_sid_mode(
              { Lahiri: 1, Raman: 3, Krishnamurti: 5 }[p.z] || 0,
              0,
              0
            );
            let v = L(calc(jd(p.date, p.time, p.zone), eng.indexOf(p.engine))), x = v[cfg.findPlanet || 0], h2 = home(x, v);
            if (cfg.findSign && (x == null || sign(x) !== cfg.findSign - 1) || cfg.findHouse && h2 !== cfg.findHouse)
              continue;
            matches.push([
              '<button data-case="' + i2 + '">' + esc(c.name) + "</button>",
              p.date,
              p.time,
              esc(p.place),
              pos(x),
              h2
            ]);
          }
        } finally {
          p = old;
          sw.swe_set_sid_mode(
            { Lahiri: 1, Raman: 3, Krishnamurti: 5 }[p.z] || 0,
            0,
            0
          );
        }
        s2 += para(
          matches.length + " kayıt. Her kişi kendi zodyakı ve ev sistemiyle taranır."
        ) + table(["Kişi", "Tarih", "Saat", "Yer", "Konum", "Ev"], matches);
      }
    }
    if (t2 === 69) s2 += rectView();
    if (t2 === 70) s2 += kernelScreen();
    if (t2 === 71) s2 += primaryScreen(J);
    if (t2 === 72) s2 += paranScreen(J);
    if (t2 === 73) s2 += rcOverview() + precisionPanel() + masterPanel();
    if (t2 === 45)
      s2 += para(
        "Her analizde Yazdır / PDF ve Excel kullanılabilir. Arşiv için Harita bölümünden kişiyi kaydedin. Kişi Doğum Haritaları ve özel formüller bu tarayıcıda tutulur. Analizi kaydet ile seçenekleri saklayın. Formüller ortak kullanılır."
      ) + button("archive", "Kişi Doğum Haritalarını aç") + wheel(A2, B) + table(
        ["Gösterge", "Natal", "Transit", "Ev"],
        range(31).map((i2) => [body(i2), pos(A2[i2]), pos(B[i2]), home(A2[i2], A2)])
      ) + head("Kapsam · "+titles.length+" ekran") + table(
        ["Analiz", "Durum"],
        titles.map((v, i2) => [
          v,
          referenceProfile(i2+1)?.status||"Kaynak profili açık"
        ])
      );
  } catch (err) {
    s2 += note("Hesaplanamadı · " + esc(err.message));
    console.error(err);
  }
  html(
    "out",
    head(titles[t2 - 1]) + (progressNotes()[t2] ? para("" + progressNotes()[t2]) : "") + (partial.includes(t2) ? "<span class=warn>Kısmi kapsam</span> " : "") + "<span class=chip>Bağımsız doğrulama bekliyor</span>" + sourceProfileSummary(t2) + (precisionNodeWarning()?note(precisionNodeWarning()):"") + (birthTimeUncertain(p.birthTimeStatus)?note(birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?"Doğum saati bilinmiyor. Natal evler, eksenler ve bunlara bağlı noktalar kesin değildir; mümkün olan bölümlerde gizlendi. Ay ve zamanlama sonuçları varsayılan saate göre yaklaşıktır.":"Doğum saati belirtilmemiş veya yaklaşık: evler, eksenler ve zaman duyarlı sonuçlar geçicidir."):"") + s2 + para("Astrolojik yorumlar geleneksel ve semboliktir.")
  );
  workBindings();
  afBind?.();
  if ($("partner17")) bindPartner();
  if ($("points17")) bind17?.();
  $("out").onchange = (e3) => {
    let el = e3.target, d = el.dataset;
    if (d.key?.startsWith("branch") || d.key === "yearD") for (let n2 = d.key === "yearD" ? 0 : Number(d.key.slice(-1)) + 1; n2 < 4; n2++) delete cfg["branch" + n2];
    if (d.key?.startsWith("zr")) {
      for (let j = 1; j <= 3; j++) if (j > Number(d.key.slice(-1) || 0) || d.key === "zr") delete cfg["zrLevel" + j];
    }
    if (["person", "bd", "bt", "bz", "bl", "bo"].includes(d.text)) {
      delete cfg.partnerSource;
      delete cfg.partnerPlace;
      delete cfg.partnerBirthTimeStatus;
      cfg.contactUnknownB=1;
    }
    if (d.key) cfg[d.key] = +el.value;
    else if (d.text) cfg[d.text] = el.value;
    else if (d.weight != null)
      weights[d.weight] = Math.max(0, Math.min(99, +el.value || 0));
    else if (d.ast) cfg["ast" + d.ast] = el.checked;
    else if (el.id === "sz") sz = el.checked;
    else return;
    study();
  };
  $("out").onkeydown = (e3) => {
    if (e3.key === "Enter") e3.target.blur();
  };
  if ($("archive")) $("archive").onclick = () => records(false);
  if ($("addF")) bindFormulas();
}
var scales = [90, 22.5, 45, 360];
var scaleName = (d) => String(d).replace(".", ",") + "°";
function showDial(i2 = 0) {
  if (!charts) return msg("Hesaplama motoru hazır değil.");
  page = 17;
  cfg.dial = i2;
  openStudio(true);
}
var shortcut = document.createElement("button");
shortcut.id = "uranav";
shortcut.hidden = true;
shortcut.style.display = "none";
shortcut.innerHTML = icon("clock") + " Uranyen";
$("nav").append(shortcut);
shortcut.onclick = () => showDial(cfg.dial || 0);
function directDial() {
  if (location.hash.startsWith("#uranyen"))
    showDial(Math.max(0, scales.indexOf(Number(location.hash.split("-")[1]))));
}
window.addEventListener("hashchange", directDial);
