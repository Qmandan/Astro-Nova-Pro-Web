let calculatedZone = "";
function rectKey() {
  return JSON.stringify([p.date, p.time, p.zone, p.lat, p.lon, p.place, calculatedZone]);
}
function rectCategoryLabel(c){return c==='career'?'Meslek / statü':c==='personal'?'Kişisel / beden':'Genel';}
function rectEventAxes(c,axes){return c==='career'?[30]:c==='personal'?[29]:axes;}
function rectMidpoints(values, offset=5){const out=[];for(let i=0;i<values.length;i++)for(let j=i+1;j<values.length;j++){if(!Number.isFinite(values[i])||!Number.isFinite(values[j]))continue;const d=((values[j]-values[i]+540)%360)-180;out.push({v:((values[i]+d/2)%360+360)%360,pair:[i+offset,j+offset]});}return out;}
function rectPictureContact(natal, transit, h, axes, aries=0) {
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  const norm=x=>((x%360)+360)%360;
  const gap=(a,b)=>Math.abs(((a-b+11.25)%22.5+22.5)%22.5-11.25);
  let best={gap:Infinity,m:7,i:0,a:0,ax:null,v:NaN,label:"—"};
  const both=axes.includes(29)&&axes.includes(30);
  const targets=axes.map(ax=>({v:h[ax-29],ax,label:ax===29?"ASC":ax===30?"MC":"Vertex"})).filter(t=>valid(t.v));
  if(both) targets.push(...[[0,"Güneş"],[1,"Ay"],[10,"Kuzey Düğümü"]].map(([i,label])=>({v:natal[i],ax:null,label})).filter(t=>valid(t.v)),...(valid(aries)?[{v:aries,ax:null,label:"Koç noktası"}]:[]));
  const check=(v,t,label)=>{if(!valid(v)||!valid(t.v))return;const g=gap(v,t.v);if(g<best.gap)best={gap:g,m:7,i:0,a:Math.round(Math.abs(((v-t.v+540)%360)-180)/22.5)*22.5,ax:t.ax,v:norm(v),label:label+" ↔ "+t.label};};
  for(let i=0;i<10;i++)for(let j=i+1;j<10;j++)for(let k=0;k<10;k++)if(k!==i&&k!==j&&[transit[i],transit[j],transit[k]].every(valid))for(const t of targets)check(norm(transit[i]+transit[j]-transit[k]),t,`T${i}+T${j}−T${k}`);
  // A midpoint-to-midpoint model is independent of a specific horizon/meridian.
  // Only include it in the general ASC+MC model, and never label it an ASC contact.
  if(both){
    const np=rectMidpoints(natal.slice(0,10),0),tp=rectMidpoints(transit.slice(0,10),0);
    for(const a of tp)for(const b of np)check(a.v,{v:b.v,ax:null,label:"N"+b.pair.join("/")},"T"+a.pair.join("/"));
  }
  return best;
}
function rectChanceControl(arr,ev) {
  if(arr.length<2||new Set(ev.map(e=>e.j)).size<3)return null;
  const total=ev.reduce((s,e)=>s+e.w,0), n=arr.length;
  if(!(total>0))return null;
  const ordered=arr.slice().sort((a,b)=>a.n-b.n), index=new Map(ev.map((e,i)=>[e,i]));
  const matrix=ordered.map(r=>{const row=new Float64Array(ev.length);for(const d of r.details){const i=index.get(d.e);if(i!==undefined)row[i]+=d.score;}return row;});
  let seed=582026;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const observed=ordered.reduce((m,r)=>Math.max(m,r.score),-Infinity)*100/total;
  let exceed=0,max=-Infinity;const trials=24;
  for(let k=0;k<trials;k++){const shifts=ev.map(()=>Math.floor(random()*n));let peak=-Infinity;
    for(let i=0;i<n;i++){let sum=0;for(let j=0;j<ev.length;j++)sum+=matrix[(i+shifts[j])%n][j];peak=Math.max(peak,sum);}
    peak=100*peak/total;max=Math.max(max,peak);if(peak>=observed-1e-9)exceed++;
  }return {trials,exceed,max,observed};
}
function rectChanceView(arr,ev){const r=rectChanceControl(arr,ev);return head("Tesadüfi uyum stres testi (deneysel)")+note(r?"24 deterministik döngüsel aday kaydırması: "+r.exceed+"/"+r.trials+" kontrol gözlenen en iyi puana ulaştı veya geçti. Kontrol maksimumu: "+r.max.toFixed(3)+" / 100. Olay tarihleri değiştirilmez; bu bir istatistiksel anlamlılık veya doğum saati doğruluğu testi değildir.":"En az üç farklı olay anı ve iki aday gerekli.");}
function rectReliability(arr,ev) {
  const unique=new Set(ev.map(e=>e.j)).size;
  const best=Math.max(...arr.map(r=>r.pct));
  const near=arr.filter(r=>best-r.pct<=1);
  const spans=ev.map(e=>{let lo=Infinity,hi=-Infinity;for(const r of arr){const v=100*r.details.reduce((s,d)=>s+(d.e===e?d.score:0),0)/e.w;lo=Math.min(lo,v);hi=Math.max(hi,v);}return {event:e,span:hi-lo};});
  return {unique,near:near.length,range:Math.max(...near.map(r=>r.n))-Math.min(...near.map(r=>r.n)),spans,held:unique>=3?rectCrossValidate(arr,ev):[]};
}
function rectReliabilityView(arr,ev) {
 const r=rectReliability(arr,ev);
 return head("Aday ayrıştırma denetimi (deneysel)")+note("Otomatik doğum saati önerisi yok. Bu ölçüler astrolojik uyum puanını inceler; doğruluk olasılığı değildir.")+para("Farklı olay anı: "+r.unique+" · En iyi puana 1 puan içinde kalan aday: "+r.near+" · Bu adayların saat açıklığı: "+r.range+" saniye.")+table(["Olay","Tarama boyunca puan değişimi / 100","Duyarlılık"],r.spans.map(x=>[esc(x.event.what),x.span.toFixed(3),x.span<1?"Düşük (deneysel eşik)":"Değişken"]))+para(r.unique<3?"En az üç farklı olay anı gerekli; bağımsızlık ayrıca doğrulanmalı.":"Olay dışarıda bırakma en düşük uyumu: "+Math.min(...r.held.map(x=>x.held)).toFixed(3)+" / 100. Aday kaydırma stres testi aşağıdadır.");
}
function rectCrossValidate(arr, ev) {
  if(ev.length < 3) return [];
  return ev.map((event,k)=>{
    const scores=r=>r.details.reduce((s,d)=>s+(d.e===event?d.score:0),0);
    const train=r=>r.score-scores(r);
    const best=arr.reduce((a,b)=>train(b)>train(a)+1e-10 || (Math.abs(train(b)-train(a))<=1e-10 && Math.abs(b.n)<Math.abs(a.n))?b:a);
    const ties=arr.filter(r=>Math.abs(train(r)-train(best))<=1e-10).length;
    return {event,k,n:best.n,j:best.j,train:100*train(best)/ev.reduce((s,e)=>s+(e===event?0:e.w),0),held:100*scores(best)/event.w,ties};
  });
}
function rectQuestionsDefault() {
  return [{"q": "İlk evlilik tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "İkinci evlilik tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Boşanma tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Nişan tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Önemli ilişkinin başlangıcı?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "Ayrılık tarihi?", "c": "personal", "g": "İlişkiler", "w": "1", "active": true}, {"q": "İlk çocuğun doğumu?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "İkinci çocuğun doğumu?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "Üçüncü çocuğun doğumu?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "Evlat edinme tarihi?", "c": "personal", "g": "Çocuklar", "w": "1", "active": true}, {"q": "Okula başlangıç?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Lise mezuniyeti?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Üniversite başlangıcı?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Üniversite mezuniyeti?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "Önemli sınav sonucu?", "c": "career", "g": "Eğitim", "w": "1", "active": true}, {"q": "İlk işe giriş?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "Terfi tarihi?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İş değişikliği?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İşten ayrılma?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İş kurma tarihi?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "Emeklilik tarihi?", "c": "career", "g": "Meslek", "w": "1", "active": true}, {"q": "İlk taşınma?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Yurt dışına taşınma?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Ülkeye dönüş?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Ev satın alma?", "c": "general", "g": "Yerleşim", "w": "1", "active": true}, {"q": "Ameliyat tarihi?", "c": "personal", "g": "Sağlık", "w": "1", "active": true}, {"q": "Hastaneye yatış?", "c": "personal", "g": "Sağlık", "w": "1", "active": true}, {"q": "Önemli kaza tarihi?", "c": "personal", "g": "Sağlık", "w": "1", "active": true}, {"q": "Anne kaybı tarihi?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Baba kaybı tarihi?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Kardeş doğumu?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Yakın aile kaybı?", "c": "general", "g": "Aile", "w": "1", "active": true}, {"q": "Önemli gelir artışı?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Önemli maddi kayıp?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Miras tarihi?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Büyük yatırım tarihi?", "c": "general", "g": "Maddi", "w": "1", "active": true}, {"q": "Önemli ödül tarihi?", "c": "general", "g": "Diğer", "w": "1", "active": true}, {"q": "Vatandaşlık tarihi?", "c": "general", "g": "Diğer", "w": "1", "active": true}, {"q": "Diğer önemli yaşam olayı?", "c": "general", "g": "Diğer", "w": "1", "active": true}];
}
function rectQuestionMove(rows,i,delta) { const next=rows.slice(), j=i+delta; if(Number.isInteger(i)&&i>=0&&i<next.length&&j>=0&&j<next.length) [next[i],next[j]]=[next[j],next[i]]; return next; }
function rectQuestionsLoad() {
  const raw=localStorage.getItem("astro.rect.questions.v1");
  return raw===null?rectQuestionsDefault():JSON.parse(raw).map(r=>({...r,g:r.g||rectQuestionGroup(r.c)}));
}
function rectQuestionGroup(c) { return ({general:"Genel",career:"Meslek",personal:"Kişisel"})[c]||"Genel"; }
function rectQuestionsSave(rows) { localStorage.setItem("astro.rect.questions.v1",JSON.stringify(rows)); }
function rectQuestionsView() {
  return head("Soru kütüphanesi")+'<details><summary>Soru ekle / düzenle</summary><form id=rectQForm class=bar><input type=hidden name=idx value="-1"><label>Soru<input name=q required maxlength=70></label><label>Özel kategori<input name=g maxlength=50 placeholder="Örn. Aile"></label><label>Hesaplama kategorisi<select name=c><option value=general>Genel</option><option value=career>Meslek</option><option value=personal>Kişisel</option></select></label><label>Ağırlık<select name=w><option>1</option><option>2</option><option>3</option></select></label><button>Kaydet</button><button type=reset>Yeni soru</button></form><div id=rectQList></div></details><label>Hazır soru<select id=rectQPick></select></label><div id=rectQError class=red></div>';
}
function rectQuestionsBind(form) {
  const f=$("rectQForm"), list=$("rectQList"), pick=$("rectQPick"), error=$("rectQError");
  let rows;
  try { rows=rectQuestionsLoad(); } catch(e) { error.textContent="Soru kütüphanesi okunamadı: "+e.message; return; }
  const render=()=>{
    list.innerHTML=rows.map((r,i)=>'<div class=bar>'+esc(r.q)+' · '+esc(r.g||rectQuestionGroup(r.c))+' · '+esc(rectCategoryLabel(r.c))+' <button data-qmove="'+i+':-1">↑</button><button data-qmove="'+i+':1">↓</button><button data-qedit="'+i+'">Düzenle</button><button data-qtoggle="'+i+'">'+(r.active?'Pasifleştir':'Aktifleştir')+'</button><button data-qdelete="'+i+'">Sil</button></div>').join('');
    pick.innerHTML='<option value="">Soru seçin</option>'+rows.map((r,i)=>r.active?'<option value="'+i+'">'+esc((r.g||rectQuestionGroup(r.c))+' — '+r.q)+'</option>':'').join('');
  };
  const commit=(next)=>{try{rectQuestionsSave(next);rows=next;f.reset();render();error.textContent="";}catch(e){error.textContent=e.message;}};
  f.onsubmit=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));const q=v.q.trim();if(!q)return;const i=Number(v.idx),next=rows.slice(),r={q,c:v.c,g:v.g.trim()||rectQuestionGroup(v.c),w:v.w,active:i<0?true:rows[i].active};if(i<0)next.push(r);else next[i]=r;commit(next);};
  list.onclick=e=>{const d=e.target.dataset;if(d.qmove!==undefined){const [i,delta]=d.qmove.split(":").map(Number);commit(rectQuestionMove(rows,i,delta));}else if(d.qedit!==undefined){const i=Number(d.qedit),r=rows[i];for(const [k,v] of Object.entries({idx:i,q:r.q,c:r.c,g:r.g||rectQuestionGroup(r.c),w:r.w}))f.elements[k].value=v;}else if(d.qtoggle!==undefined){const i=Number(d.qtoggle);commit(rows.map((r,j)=>j===i?{...r,active:!r.active}:r));}else if(d.qdelete!==undefined){commit(rows.filter((r,i)=>i!==Number(d.qdelete)));}};
  pick.onchange=()=>{if(pick.value==='')return;const r=rows[Number(pick.value)];form.elements.what.value=r.q;form.elements.category.value=r.c;form.elements.weight.value=r.w;};
  render();
}
function rectEventDate(v,birth,read=jd) {
  const mode=v.precision||"day", clock=v.clock.trim();
  let start=v.when.trim(), end=start;
  if(mode==="year") {if(!/^\d{4}$/.test(start)) throw Error("yyyy girin."); end="31.12."+start; start="01.01."+start;}
  else if(mode==="month") {const m=/^(\d{2})\.(\d{4})$/.exec(start); if(!m||+m[1]<1||+m[1]>12) throw Error("aa.yyyy girin."); end=String(new Date(Date.UTC(+m[2],+m[1],0)).getUTCDate()).padStart(2,"0")+"."+start; start="01."+start;}
  else if(mode==="range") end=(v.until||"").trim();
  else if(mode!=="day") throw Error("Tarih hassasiyeti geçersiz.");
  if(mode!=="day"&&clock) throw Error("Saat yalnızca kesin gün için girilebilir.");
  const a=read(start,clock||"00:00",v.offset), b=read(end,clock||"23:59:59",v.offset);
  if(b<a||b<birth) throw Error("Tarih aralığı geçersiz veya doğumdan önce.");
  if(mode==="day"&&a<birth&&clock) throw Error("Olay doğumdan önce olamaz.");
  const eligible=mode==="day"&&!!clock;
  return {...v,precision:mode,start,end,j:eligible?a:(a+b)/2,eligible,w:eligible?Number(v.weight):0};
}
function rectEventLabel(e) {return e.precision ? (e.start===e.end?e.start:e.start+" – "+e.end)+(e.clock?" "+e.clock:" · saat belirsiz") : e.when+" "+(e.clock||"saat belirsiz");}
function rectEligible(e) {return e.eligible!==false && !!e.clock;}
function rectBodyValid(i) {return Number.isInteger(i)&&(i>=0&&i<=9||i>=40&&i<=47||[29,30,60,61,62].includes(i));}
function rectModelRead(j,i) {if(i===60)return sid()?((360-sw.swe_get_ayanamsa_ex_ut(j,E2?4:2))%360+360)%360:0;if(i===61||i===62){const flag=E2?4:2;const a=sw.swe_calc_ut(j,11,flag+256+sid());if(!Number.isFinite(a[0])||a[0]<0||a[0]>=360||(a[6]&7)!==flag||!(a[6]&256)||(a[6]&65536)!==sid())throw Error("Ay düğümü hesaplanamadı.");return (a[0]+(i===62?180:0))%360;}if(i<40)return long(j,i);const flag=E2?4:2;const a=sw.swe_calc_ut(j,i,flag+256+sid());if((a[6]&7)!==flag||!(a[6]&256)||(a[6]&65536)!==sid()||!Number.isFinite(a[0])||a[0]<0||a[0]>=360)throw Error('Uranyen efemeris sonucu geçersiz.');return a[0];}
function rectFixedRule(v) {
  if(!v.ruleMethod || v.ruleMethod==='global') return null;
  const m=Number(v.ruleMethod), i=Number(v.ruleBody), ax=Number(v.ruleAxis), a=Number(v.ruleAngle), other=v.ruleOther==='none'||v.ruleOther==null?null:Number(v.ruleOther);
  if(![0,1,2].includes(m)||!rectBodyValid(i)||![29,30].includes(ax)||![0,22.5,45,60,90,120,135,180].includes(a)||(other!==null&&(!rectBodyValid(other)||other===i && (v.ruleLayerA||'default')===(v.ruleLayerB||'default')))) throw Error('Geçersiz olay modeli.');
  const kind=v.ruleKind||'mid', third=Number(v.ruleThird), fourth=Number(v.ruleFourth);
  if(!['mid','triple','quad'].includes(kind)||kind!=='mid'&&(other===null||!rectBodyValid(third)||kind==='quad'&&(!rectBodyValid(fourth))))throw Error('Geçersiz gezegen modeli.');
  const layers=['A','B','C','D'].map(k=>v['ruleLayer'+k]||'default');
  if(layers.some(x=>!['default','natal','transit','solar','progressed'].includes(x)))throw Error('Geçersiz faktör katmanı.');
  const factors=kind==='quad'?[i,other,third,fourth]:kind==='triple'?[i,other,third]:[i,other];
  factors.forEach((k,n)=>{const mode=layers[n]==='default'?m:({natal:3,transit:0,solar:1,progressed:2})[layers[n]];if([29,30].includes(k)&&![1,3].includes(mode))throw Error("ASC/MC için Natal veya Solar Arc seçin.");if(k===60&&mode!==3)throw Error("Koç noktası için Natal seçin.");});
  return {m,i,ax,a,other,kind,third,fourth,layers};
}
function rectFixedContact(rule,j,t,h,read) {
  const {m,i,ax,a,other}=rule, pr=j+(t-j)/365.2422;
  const wrap=x=>((x%360)+360)%360, delta=(x,y)=>wrap(x-y+180)-180;
  const layers=rule.layers||[];
  let shift;
  const value=(k,index)=>{const layer=layers[index]||'default', mode=layer==='default'?m:({natal:3,transit:0,solar:1,progressed:2})[layer];
    if(mode===1&&shift===undefined){const u=read(pr,0),v=read(j,0);if(!Number.isFinite(u)||!Number.isFinite(v))throw Error("Güneş efemerisi eksik.");shift=delta(u,v);}
    const x=k===29||k===30?h[k-29]:read(mode===0?t:mode===2?pr:j,k), off=mode===1?shift:0;
    if(!Number.isFinite(x)||!Number.isFinite(off))throw Error("Efemeris verisi eksik.");return wrap(x+off);};
  let v=value(i,0); if(other!==null)v=wrap(v+delta(value(other,1),v)/2);
  if(rule.kind==='triple')v=wrap(value(i,0)+value(other,1)-value(rule.third,2));
  if(rule.kind==='quad')v=wrap(value(i,0)+value(other,1)-value(rule.third,2)-value(rule.fourth,3));
  const target=rule.kind==='quad'?0:h[ax-29];
  if(!Number.isFinite(target)||target<0||target>=360)throw Error('Hedef eksen hesaplanamadı.');
  const signed=delta(v,target), gap=Math.abs(Math.abs(signed)-a);
  if(!Number.isFinite(gap))throw Error('Model hesaplanamadı.');
  return {m,i,ax,a,v,gap,signed,pair:other===null?undefined:[i,other]};
}
async function rectRangePreview(e,j,h,read,dateRead,control=()=>true) {
  const checkpoint=async pct=>{await new Promise(resolve=>setTimeout(resolve,0));if(!control(pct))throw Error("Tarama iptal edildi.");};
  const rule=e.rule;if(!rule)throw Error('Önce sabit olay modeli seçin.');
  const start=dateRead(e.start||e.when,e.clock||'00:00',e.offset), end=dateRead(e.end||e.when,e.clock||'23:59:59',e.offset);
  if(start<j||end<start||end-start>366.01)throw Error('Aralık doğumdan sonra ve en fazla 366 gün olmalı.');
  const count=Math.max(1,Math.ceil((end-start)*96));let best=null;const contacts=[],turns=[],points=[];
  const at=t=>({...rectFixedContact(rule,j,t,h,read),t});
  const add=r=>{if(!contacts.some(x=>Math.abs(x.t-r.t)*86400<0.2))contacts.push(r);};
  const delta=(a,b)=>((a-b+540)%360)-180;
  for(let k=0;k<=count;k++){if(k%64===0)await checkpoint(40*k/count);points.push(at(start+(end-start)*k/count));}
  // Detect sampled extrema of unwrapped angular motion, then refine locally.
  for(let k=1;k<points.length-1;k++){if(k%64===1)await checkpoint(40+30*k/points.length);const a=points[k-1],b=points[k],c=points[k+1],d1=delta(b.signed,a.signed),d2=delta(c.signed,b.signed);if(d1*d2>0 || (d1===0&&d2===0))continue;
    let l=a.t,u=c.t;const sign=Math.sign(d1||-d2),f=t=>sign*delta(at(t).signed,b.signed);
    for(let n=0;n<60&&(u-l)*86400>0.05;n++){const x=l+(u-l)/3,y=u-(u-l)/3;if(f(x)<f(y))l=x;else u=y;}
    turns.push(at((l+u)/2));}
  const nodes=points.concat(turns).sort((a,b)=>a.t-b.t);
  for(let k=0;k<nodes.length;k++){if(k%64===0)await checkpoint(70+30*k/nodes.length);const r=nodes[k];if(!best||r.gap<best.gap)best=r;if(r.gap<1e-8 && !(k&&nodes[k-1].gap<1e-8))add(r);if(!k)continue;
    for(const target of new Set([rule.a,-rule.a])){const f=x=>delta(x.signed,target);let l=nodes[k-1],u=r,fl=f(l),fu=f(u);if(fl*fu<0&&Math.abs(fl-fu)<180){for(let n=0;n<50&&(u.t-l.t)*86400>0.1;n++){const mid=at((l.t+u.t)/2),fm=f(mid);if(fl*fm<=0)u=mid;else{l=mid;fl=fm;}}const hit=at((l.t+u.t)/2); if(hit.gap<0.0001){add(hit);if(hit.gap<best.gap)best=hit;}}}}
  await checkpoint(100);contacts.sort((a,b)=>a.t-b.t);return {...best,samples:count+1,contacts,turns};
}
function rectView() {
  if (cfg.lifeOwner !== rectKey()) {
    cfg.lifeOwner = rectKey();
    cfg.life = [];
    cfg.chosenTime = null;
  }
  let life = cfg.life;
  return note(
    "Deneysel rektifikasyon · Bu puan yalnızca seçilen açı kurallarına uyumu ölçer. Gerçek doğum saatini kanıtlamaz. IERS C04/hızlı/tahmin UT1 verisi tarih kapsamındaysa kullanılır; saniye düzeyinde mutlak doğum saati doğruluğu onaylanmadı. Olaylar yalnızca Analizi kaydet ile bu tarayıcıda saklanır."
  ) + head("Manuel rektifikasyon") + '<div class=bar><label>Referansa göre saniye<input id=rectOffset type=number min=-7200 max=7200 step=1 value=0></label><button id=rectMinus>−1 sn</button><button id=rectPlus>+1 sn</button><button id=rectReset>Referans</button><button id=rectShow>Haritaları karşılaştır</button></div><div id=rectManual></div>' + box(choose("r32RectShow","Primer aday duyarlılığı",["Kapalı","Açık · primer ekranının ayarları"])) + note("Otomatik kesin saat önerisi kapalı. Deneysel tarama yalnızca açıkça başlatıldığında çalışır.") + rectQuestionsView() + head("Hayat olayları") + para(
    "Kesin gün ve saat, ay, yıl veya tarih aralığı girin. Belirsiz olaylar zaman çizelgesinde saklanır; deneysel puanlamaya katılmaz. UTC farkı olay tarihine ait olmalıdır."
  ) + '<form id=lifeForm class=bar><label>Olay adı<input required maxlength=70 name=what placeholder="Örn. taşınma"></label><label>Hassasiyet<select name=precision><option value=day>Kesin gün</option><option value=month>Ay</option><option value=year>Yıl</option><option value=range>Tarih aralığı</option></select></label><label>Tarih / başlangıç<input required name=when placeholder="gg.aa.yyyy / aa.yyyy / yyyy"></label><label>Aralık bitişi<input name=until placeholder="gg.aa.yyyy"></label><label>Saat<input name=clock placeholder="ss:dd veya boş"></label><label>UTC<input required name=offset value="' + esc(p.tz) + '"></label><label>Kategori<select name=category><option value=general>Genel</option><option value=career>Meslek / statü</option><option value=personal>Kişisel / beden</option></select></label><label>Ağırlık<select name=weight><option>1</option><option>2</option><option>3</option></select></label><label>Olay yöntemi<select name=ruleMethod><option value=global>Genel ayar</option><option value=0>Transit</option><option value=1>Solar Arc</option><option value=2>Progres</option></select></label><label>Gezegen<select name=ruleBody><option value=0>Güneş</option><option value=1>Ay</option><option value=2>Merkür</option><option value=3>Venüs</option><option value=4>Mars</option><option value=5>Jüpiter</option><option value=6>Satürn</option><option value=7>Uranüs</option><option value=8>Neptün</option><option value=9>Plüton</option><option value=40>Cupido</option><option value=41>Hades</option><option value=42>Zeus</option><option value=43>Kronos</option><option value=44>Apollon</option><option value=45>Admetos</option><option value=46>Vulkanus</option><option value=47>Poseidon</option><option value=29>ASC</option><option value=30>MC</option><option value=60>Tropikal Koç noktası</option><option value=61>Kuzey gerçek Ay düğümü</option><option value=62>Güney gerçek Ay düğümü</option></select></label><label>A katmanı<select name=ruleLayerA><option value=default>Olay yöntemi</option><option value=natal>Natal</option><option value=transit>Transit</option><option value=solar>Solar Arc</option><option value=progressed>Progres</option></select></label><label>Orta nokta ikinci gezegen<select name=ruleOther><option value=none>Yok</option><option value=0>Güneş</option><option value=1>Ay</option><option value=2>Merkür</option><option value=3>Venüs</option><option value=4>Mars</option><option value=5>Jüpiter</option><option value=6>Satürn</option><option value=7>Uranüs</option><option value=8>Neptün</option><option value=9>Plüton</option><option value=40>Cupido</option><option value=41>Hades</option><option value=42>Zeus</option><option value=43>Kronos</option><option value=44>Apollon</option><option value=45>Admetos</option><option value=46>Vulkanus</option><option value=47>Poseidon</option><option value=29>ASC</option><option value=30>MC</option><option value=60>Tropikal Koç noktası</option><option value=61>Kuzey gerçek Ay düğümü</option><option value=62>Güney gerçek Ay düğümü</option></select></label><label>B katmanı<select name=ruleLayerB><option value=default>Olay yöntemi</option><option value=natal>Natal</option><option value=transit>Transit</option><option value=solar>Solar Arc</option><option value=progressed>Progres</option></select></label><label>Model<select name=ruleKind><option value=mid>Gezegen / orta nokta</option><option value=triple>A+B−C = hedef</option><option value=quad>A+B = C+D (hedef kullanılmaz)</option></select></label><label>C<select name=ruleThird><option value=0>Güneş</option><option value=1>Ay</option><option value=2>Merkür</option><option value=3>Venüs</option><option value=4>Mars</option><option value=5>Jüpiter</option><option value=6>Satürn</option><option value=7>Uranüs</option><option value=8>Neptün</option><option value=9>Plüton</option><option value=40>Cupido</option><option value=41>Hades</option><option value=42>Zeus</option><option value=43>Kronos</option><option value=44>Apollon</option><option value=45>Admetos</option><option value=46>Vulkanus</option><option value=47>Poseidon</option><option value=29>ASC</option><option value=30>MC</option><option value=60>Tropikal Koç noktası</option><option value=61>Kuzey gerçek Ay düğümü</option><option value=62>Güney gerçek Ay düğümü</option></select></label><label>C katmanı<select name=ruleLayerC><option value=default>Olay yöntemi</option><option value=natal>Natal</option><option value=transit>Transit</option><option value=solar>Solar Arc</option><option value=progressed>Progres</option></select></label><label>D<select name=ruleFourth><option value=0>Güneş</option><option value=1>Ay</option><option value=2>Merkür</option><option value=3>Venüs</option><option value=4>Mars</option><option value=5>Jüpiter</option><option value=6>Satürn</option><option value=7>Uranüs</option><option value=8>Neptün</option><option value=9>Plüton</option><option value=40>Cupido</option><option value=41>Hades</option><option value=42>Zeus</option><option value=43>Kronos</option><option value=44>Apollon</option><option value=45>Admetos</option><option value=46>Vulkanus</option><option value=47>Poseidon</option><option value=29>ASC</option><option value=30>MC</option><option value=60>Tropikal Koç noktası</option><option value=61>Kuzey gerçek Ay düğümü</option><option value=62>Güney gerçek Ay düğümü</option></select></label><label>D katmanı<select name=ruleLayerD><option value=default>Olay yöntemi</option><option value=natal>Natal</option><option value=transit>Transit</option><option value=solar>Solar Arc</option><option value=progressed>Progres</option></select></label><label>Hedef<select name=ruleAxis><option value=29>ASC</option><option value=30>MC</option></select></label><label>Açı<select name=ruleAngle><option>0</option><option>22.5</option><option>45</option><option>60</option><option>90</option><option>120</option><option>135</option><option>180</option></select></label><button class=primary id=rectEventSave>Olay ekle</button><button type=button id=rectEventCancel hidden>İptal</button></form><div id=lifeError class=red></div><div id=rectRangeResult></div>' + (life.length ? table(
    ["Olay", "Yerel tarih", "UTC farkı", "Ağırlık", "Kategori", ""],
    life.map((e,i)=>({e,i})).sort((a,b)=>a.e.j-b.e.j).map(({e:e3,i:i2}) => [
      esc(e3.what),
      esc(rectEventLabel(e3)),
      esc(e3.offset),
      rectEligible(e3)?e3.w:"Puan dışı",
      rectCategoryLabel(e3.category),
      (e3.rule?'<button data-rect-range="'+i2+'">Modeli incele</button> ':'')+'<button data-rect-edit="'+i+'">Düzenle</button> <button data-drop="' + i2 + '">Kaldır</button>'
    ])
  ) : "") + head("Doğum saati aralığı") + box(
    choose("radius", "± dakika", ["10", "30", "60", "120"], 1) + choose(
      "stride",
      "Adım",
      ["15 saniye", "30 saniye", "1 dakika", "2 dakika", "5 dakika", "1 saniye"],
      2
    ) + choose("how", "Yöntem", [
      "Transit",
      "Solar Arc",
      "Progres (İkincil İlerletim)",
      "Üç yöntem", "Uranyen transit orta noktaları", "Dört yöntem", "Uranyen Solar Arc orta noktaları (22,5°)", "Deneysel gezegen modelleri (22,5°)"
    ]) + choose("angleRule", "Açılar", [
      "0° · 90° · 180°",
      "Beş ana açı",
      "0° · 45° · 90° · 135° · 180°"
    ]) + choose("axisRule", "Eksen", ["ASC ve MC", "ASC", "MC", "ASC, MC ve Vertex", "Vertex"])
  ) + para(
    "Transit için Jüpiter–Plüton, Solar Arc ve ikincil ilerletim için Güneş–Plüton taranır. Meslek kategorisi MC, kişisel kategori ASC eksenini seçer (deneysel kural; genel kategori seçili eksenleri korur). Uranyen yöntemi Jüpiter–Plüton transit orta noktalarını 45° ekseninde tarar. Yeni ayrı yöntem natal Güneş–Plüton orta noktalarını gerçek Güneş yayıyla ilerletir ve seçili kişisel eksenlere 22,5° katlarında bakar. Her olayda her yöntem ayrı puanlanır; yöntemlerin eşit ağırlıklı ortalaması alınır. Katkı = ağırlık × (1 − fark / orb). Orb dışı sıfırdır. Puan, toplam ağırlığa göre normalize edilir; olasılık değildir."
  ) + '<button id=rectScan>Deneysel taramayı başlat</button><div id=ranked></div>';
}
function rectBind() {
  let form = $("lifeForm"), ev = cfg.life;
  rectQuestionsBind(form);
  let editing=-1;
  const cancelEdit=()=>{editing=-1;form.reset();$("rectEventSave").textContent="Olay ekle";$("rectEventCancel").hidden=true;$("lifeError").textContent="";};
  $("rectEventCancel").onclick=cancelEdit;
  $("out").querySelectorAll("[data-rect-edit]").forEach(b=>b.onclick=()=>{editing=Number(b.dataset.rectEdit);const r=ev[editing];form.reset();for(const el of form.elements){if(el.name && r[el.name]!=null)el.value=r[el.name];}$("rectEventSave").textContent="Değişiklikleri kaydet";$("rectEventCancel").hidden=false;$("lifeError").textContent="";form.scrollIntoView({block:"nearest"});});
  form.onsubmit = (e3) => {
    e3.preventDefault();
    try {
      let v = Object.fromEntries(new FormData(form));
      v.what = v.what.trim();
      v.clock = v.clock.trim();
      if (!v.what) throw Error("Olay adı girin.");
      const record=rectEventDate(v,dates[0]); record.rule=rectFixedRule(v);
      if (ev.some((r,i)=>i!==editing && r.what===record.what && r.j===record.j)) throw Error("Aynı olay zaten ekli.");
      if(editing<0)ev.push(record);else ev[editing]=record;
      cfg.chosenTime = null;
      study();
    } catch (err) {
      $("lifeError").textContent = err.message;
    }
  };
  $("out").querySelectorAll("[data-drop]").forEach(
    (b) => b.onclick = () => {
      cancelEdit();
          ev.splice(+b.dataset.drop, 1);
      cfg.chosenTime = null;
      study();
    }
  );
  $("out").querySelectorAll("[data-rect-range]").forEach(b=>b.onclick=async()=>{const panel=$("rectRangeResult");if(panel.dataset.busy)return;panel.dataset.busy="1";let cancelled=false;const signature=()=>JSON.stringify([p,cfg,dates,$("rectOffset")?.value]);const initial=signature();html("rectRangeResult",'<progress max="100" value="0"></progress> <span>0%</span> <button type="button">Taramayı iptal et</button>');panel.querySelector("button").onclick=()=>{cancelled=true;};const active=()=>$("rectRangeResult")===panel&&signature()===initial;try{const j=dates[0]+rectManualOffset($("rectOffset").value,0)/86400,h=sw.swe_houses_ex(j,sid(),+p.lat,+p.lon,"PKEWRC"[houses.indexOf(p.h)]).ascmc,r=await rectRangePreview(ev[+b.dataset.rectRange],j,h,rectCachedRead(rectModelRead),jd,pct=>{if(cancelled||!active())return false;panel.querySelector("progress").value=pct;panel.querySelector("span").textContent=Math.floor(pct)+"%";return true;});html("rectRangeResult",note("15 dakikalık örnekleme · en yakın hesaplanan temas: "+rectLocal(r.t,null,jd(ev[+b.dataset.rectRange].start||ev[+b.dataset.rectRange].when,"00:00","+00:00")-jd(ev[+b.dataset.rectRange].start||ev[+b.dataset.rectRange].when,"00:00",ev[+b.dataset.rectRange].offset))+" · fark "+deg(r.gap)+" · "+r.samples+" örnek. Puanlamaya katılmaz. Geçiş kökleri (UTC): "+(r.contacts.map(c=>rectLocal(c.t,null,0)).join(", ")||"yok")+". Örneklerden saptanan dönüşler: "+r.turns.map(c=>rectLocal(c.t,null,0)).join(", ")+". Tüm teğet ve çift geçişler garanti edilmez."));}catch(err){if($("rectRangeResult")===panel)html("rectRangeResult",note(esc(err.message)));}finally{delete panel.dataset.busy;}});
  const manual = (delta) => {
    try {
      const n = rectManualOffset($("rectOffset").value, delta);
      $("rectOffset").value = n;
      const J = dates[0], j = J+n/86400, off=jd(p.date,p.time,"+00:00")-J;
      html("rectManual",head("Referans · "+rectLocal(J,calculatedZone,off))+wheel(L(calc(J,E2)))+head("Manuel aday · "+rectLocal(j,calculatedZone,off))+wheel(L(calc(j,E2)))+para("Yalnızca önizleme; kayıtlı doğum saati değişmedi.")+(cfg.r32RectShow===1?r32RectComparison(J,j):""));
    } catch(err) { html("rectManual",note(esc(err.message))); }
  };
  $("rectMinus").onclick=()=>manual(-1);
  $("rectPlus").onclick=()=>manual(1);
  $("rectReset").onclick=()=>{ $("rectOffset").value=0; manual(0); };
  $("rectShow").onclick=()=>manual(0);
  $("rectScan").onclick=()=>rectScanRun(ev);
}
function rectManualOffset(value,delta) {
  if(String(value).trim()==="" || !Number.isInteger(Number(value))) throw Error("Tam saniye girin.");
  const n=Number(value)+delta;
  if(!Number.isInteger(n)||Math.abs(n)>7200) throw Error("Aralık ±7200 saniye.");
  return n;
}
function rectCachedRead(read,limit=4096) {
  const cache=new Map();
  return (j,i)=>{const key=j+":"+i;if(cache.has(key))return cache.get(key);const v=read(j,i);if(cache.size>=limit)cache.clear();cache.set(key,v);return v;};
}
async function rectScanRun(ev) {
  const excluded=ev.filter(e=>!rectEligible(e)).length;
  ev=ev.filter(rectEligible);
  if(excluded && !ev.length) {html("ranked",para("Kesin saatli olay yok; belirsiz olaylar puanlanmaz."));return;}
  if (!ev.length) {
    html(
      "ranked",
      para(
        "Sıralama ilk olay eklendiğinde görünür. Birden fazla bağımsız olayla karşılaştırın."
      )
    );
    return;
  }
  const panel=$("ranked"), trigger=$("rectScan"), signature=()=>JSON.stringify([p,cfg,dates,orb]);
  if(trigger.disabled)return;
  const initial=signature(), read=rectCachedRead(long), modelRead=rectCachedRead(rectModelRead);
  let cancelled=false;
  trigger.disabled=true;
  html("ranked",'<progress id="rectProgress" max="100" value="0"></progress> <span id="rectProgressText">0%</span> <button id="rectStop">Taramayı iptal et</button>');
  $("rectStop").onclick=()=>{cancelled=true;};
  const active=()=>$("ranked")===panel && $("rectScan")===trigger && signature()===initial;
  try {
  let J = dates[0], width = [10, 30, 60, 120][cfg.radius ?? 1] * 60, step = [15, 30, 60, 120, 300, 1][cfg.stride ?? 2], angles = [
    [0, 90, 180],
    [0, 60, 90, 120, 180],
    [0, 45, 90, 135, 180]
  ][cfg.angleRule || 0], axes = [[29, 30], [29], [30], [29, 30, 32], [32]][cfg.axisRule || 0], total = ev.reduce((s2, e3) => s2 + e3.w, 0), methods = cfg.how === 5 ? [0, 1, 2, 4] : cfg.how === 3 ? [0, 1, 2] : [cfg.how || 0], times = ev.map((e3) => range(5, 5).map((i2) => read(e3.j, i2))), zoneOffset = jd(p.date, p.time, "+00:00") - J, arr = [];
    let inspect = function(r2) {
      cfg.chosenTime = r2.n;
      html(
        "scoreInfo",
        head(local(r2) + " · " + r2.pct.toFixed(3) + " / 100") + table(
          ["Olay", "Yöntem", "Gösterge", "Açı", "Fark", "Katkı"],
          r2.details.map((v) => [
            esc(v.e.what),
            ["Transit", "Solar Arc", "Progres (İkincil İlerletim)", "", "Uranyen orta nokta", "", "Uranyen Solar Arc orta nokta", "Gezegen modelleri"][v.m],
            (v.label || (v.pair ? v.pair.map(i=>names[i]).join("/") : names[v.i])) + " " + pos(v.v),
            v.a + "° " + (v.ax===null?"Kişisel nokta / orta nokta":v.ax===32?"Vertex":names[v.ax]),
            deg(v.gap),
            v.score.toFixed(4) + " / " + (v.e.w / (v.e.rule?1:methods.length)).toFixed(4)
          ])
        ) + box(button("previewCandidate", "Aday haritayı göster")) + "<div id=candidate></div>"
      );
      $("previewCandidate").onclick = () => html(
        "candidate",
        wheel(L(calc(r2.j, E2))) + para("Önizleme · ana harita saati değiştirilmedi.")
      );
    };
    for (let n2 = -width; n2 <= width; n2 += step) {
      if(Math.round((n2+width)/step)%8===0){
        const pct=Math.floor(100*(n2+width)/(2*width));
        if(!active())return;
        $("rectProgress").value=pct;$("rectProgressText").textContent=pct+"%";
        await new Promise(resolve=>setTimeout(resolve,0));
        if(!active())return;
        if(cancelled){html("ranked",note("Tarama iptal edildi; kısmi sonuç kullanılmadı."));return;}
      }
      let j = J + n2 / 86400;
      if (ev.some((e3) => j > e3.j)) continue;
      let h2;
      try {
        h2 = sw.swe_houses_ex(
          j,
          sid(),
          +p.lat,
          +p.lon,
          "PKEWRC"[houses.indexOf(p.h)]
        ).ascmc;
      } catch {
        continue;
      }
      let natal = (methods.includes(1)||methods.includes(6)||methods.includes(7)) ? range(methods.includes(7)?11:10).map((i2) => read(j, i2)) : null;
      let details = ev.map((e3, k) => {
        let best = { gap: Infinity }, methodRows = [], pr = j + (e3.j - j) / 365.2422;
        if(e3.rule){const r=rectFixedContact(e3.rule,j,e3.j,h2,modelRead);return [{...r,e:e3,score:e3.w*(orb===0?+(r.gap===0):Math.max(0,1-r.gap/orb))}];}
        for (let m of methods) {
          const eventAxes = rectEventAxes(e3.category, axes);
          if(m===7){const r=rectPictureContact(natal,range(10).map(i=>read(e3.j,i)),h2,eventAxes,uranianAries(j,E2));methodRows.push({...r,score:e3.w/methods.length*(orb===0?+(r.gap===0):Math.max(0,1-r.gap/orb)),e:e3});continue;}
          const arc6=m===6?diff(read(pr,0),natal[0]):0;
          const pairs = m === 4 ? rectMidpoints(times[k]) : m === 6 ? rectMidpoints(natal,0).map(x=>({...x,v:mod(x.v+arc6)})) : null;
          best = { gap: Infinity, m, i: 0, a: 0, ax: eventAxes[0], v: NaN };
          let shift = m === 1 ? diff(read(pr, 0), natal[0]) : 0;
          let values = (m === 4 || m === 6) ? pairs.map(x=>x.v) : m === 0 ? times[k] : m === 1 ? natal.map((x) => mod2(x + shift)) : range(10).map((i2) => read(pr, i2));
          for (let [i2, v] of values.entries())
            for (let ax of eventAxes) {
              if (!Number.isFinite(v)) continue;
              let sep = Math.abs(diff(v, h2[ax - 29]));
              for (let a2 of (m === 6 ? [0,22.5,45,67.5,90,112.5,135,157.5,180] : m === 4 ? [0,45,90,135,180] : angles)) {
                let gap = Math.abs(sep - a2);
                if (gap < best.gap)
                  best = { gap, m, i: i2 + (m === 0 ? 5 : 0), a: a2, ax, v, pair: pairs?.[i2]?.pair };
              }
            }
          const contribution = e3.w / methods.length * (orb === 0 ? +(best.gap === 0) : Math.max(0, 1 - best.gap / orb));
          methodRows.push({...best, score: contribution, e: e3});
        }
        return methodRows;
      });
      details = details.flat();
      let score = details.reduce((s2, r2) => s2 + r2.score, 0);
      arr.push({ j, n: n2, h: h2, details, score, pct: 100 * score / total });
    }
    if(!active())return;
    if (!arr.length) throw Error("Bu aralıkta eksenler hesaplanamadı.");
    let ranked = arr.slice().sort((a2, b) => b.score - a2.score || Math.abs(a2.n) - Math.abs(b.n)), top = ranked[0], local = (r2) => rectLocal(r2.j, calculatedZone, zoneOffset), points = arr.map(
      (r2, i2) => 25 + 650 * i2 / Math.max(1, arr.length - 1) + "," + (145 - r2.pct * 1.25)
    ).join(" ");
    html(
      "ranked",
      rectReliabilityView(arr,ev) + rectChanceView(arr,ev) + head("Olay dışarıda bırakma testi") + (ev.length<3 ? note("En az üç ayrı olay gerekli. İki olay eğitim ve doğrulama için yetersiz kabul edilir.") : table(["Dışarıda bırakılan olay","Eğitimden seçilen saat","Eğitim uyumu / 100","Dış olay uyumu / 100","Eşit aday"],rectCrossValidate(arr,ev).map(x=>[esc(x.event.what),local(x),x.train.toFixed(3),x.held.toFixed(3),x.ties])) + para("Her turda bir olay puanlamadan çıkarılır. Kalan olaylarla seçilen saat, çıkarılan olayla sınanır. Bu test gerçek doğum saatini kanıtlamaz.")) + head("Aday saatler · " + arr.length + " · ilk 200 gösterilir") + note(ev.length < 2 ? "Tek olay: bağımsız doğrulama yok. Yüksek puan doğum saatinin doğruluğunu göstermez." : "Çoklu olay uyumu bağımsız doğrulama değildir; ayrı olaylarla sınayın.") + para(
        (calculatedZone ? "Tarihsel saat dilimi: " + calculatedZone : "Elle girilen sabit UTC" + p.zone) + " · " + (top.score === 0 ? "Hiçbir aday orb içinde değil." : ranked.filter((r2) => Math.abs(r2.score - top.score) < 1e-8).length + " aday en yüksek puanda.")
      ) + '<svg viewBox="0 0 700 172" style="width:100%;background:#f5f8fd" aria-label="Zamana göre puan"><path d="M25 20H675 M25 82H675 M25 145H675" stroke="#cad7e7"/><polyline points="' + points + '" fill="none" stroke="#2559b4" stroke-width="2"/><text x="25" y="165">' + local(arr[0]).slice(11,19) + '</text><text x="675" y="165" text-anchor="end">' + local(arr.at(-1)).slice(11,19) + "</text></svg><div id=scoreInfo></div>" + table(
        ["Yerel saat", "Sapma sn", "ASC", "MC", "Kural uyumu / 100"],
        ranked.slice(0, 200).map((r2) => [
          '<button data-rank="' + r2.n + '">' + local(r2) + "</button>",
          r2.n,
          pos(r2.h[0]),
          pos(r2.h[1]),
          r2.pct.toFixed(3) + bar(r2.pct)
        ])
      )
    );
    html("scoreInfo",note("Bir aday seçin. Otomatik saat önerisi yok."));
    $("ranked").querySelectorAll("[data-rank]").forEach(
      (b) => b.onclick = () => {
        inspect(arr.find((r2) => r2.n === +b.dataset.rank));
        $("scoreInfo").scrollIntoView({ block: "nearest" });
      }
    );
  } catch (err) {
    if(active())html("ranked", note(esc(err.message)));
  } finally {trigger.disabled=false;}
}
function kernelScreen() {
  let s2 = para(
    "Bir JPL DE440 .bsp dosyası seçin. Dosya tarayıcı belleğinde açılır ve sunucuya aktarılmaz. Yenileme sonrasında yeniden seçilir."
  ) + box(
    '<input type=file id=kernelInput accept=".bsp">' + button("clearKernel", "Bellekten kaldır") + choose("kernelDate", "Zaman", ["Natal", "Transit"])
  ) + "<div id=kernelStatus></div>";
  s2 += note(
    "Bağımsız geometrik kontrol · Dünya merkezli, J2000 sabit ekliptiği. Işık zamanı, sapma ve nutasyon uygulanmaz. TDB yaklaşık hesaplanır. Ana haritanın görünür boylamlarıyla doğrudan karşılaştırmayın."
  );
  if (!kernel)
    return s2 + para("Dosya seçilmedi. JPL sonucu yok.") + head("Paket doğrulaması · sabit test verileri") + para(
      "Aşağıdaki kayıtlar kullanıcı haritasından bağımsızdır. Kaynak dosya pakete gömülmedi."
    ) + table(
      ["Jülyen günü UT", "Gök cismi", "En büyük mutlak fark"],
      [
        ["2451545", "10", "0,0078″"],
        ["2461391", "10", "0,0369″"]
      ]
    );
  let j = dates[cfg.kernelDate || 0], results = compareKernel(sw, kernel, j);
  return s2 + head(esc(kernelLabel)) + choose("bspTolerance", "Fark eşiği", ["1″", "0,1″", "0,01″", "0,001″"]) + para("Eşik üstü " + results.filter((v) => !v.error && Math.abs(v.delta) > [1, 0.1, 0.01, 1e-3][cfg.bspTolerance || 0]).length + " · eksik " + results.filter((v) => v.error).length) + para(
    stampUTC(j) + " UTC · SPK tip 2 · Mars ve dış gezegenler için sistem kütle merkezleri."
  ) + table(
    ["Cisim", "NAIF", "BSP °", "Swiss °", "BSP − Swiss"],
    results.map((v, i2) => [
      body(i2),
      v.id,
      v.error ? "Eksik" : v.a.toFixed(8),
      v.error ? "—" : v.b.toFixed(8),
      v.error ? esc(v.error) : v.delta.toFixed(5) + "″" + (Math.abs(v.delta) > [1, 0.1, 0.01, 1e-3][cfg.bspTolerance || 0] ? " ⚠" : "")
    ])
  );
}
// R32: fixed natal significator; rotate promissor with the apparent diurnal
// motion (H increases westwards). All arguments degrees, tropical of date.
const R32_RAD=Math.PI/180,R32_NAIBOD=3548.33/3600,R32_YEAR=365.2422;
const r32Norm=x=>((x%360)+360)%360;
const r32Signed=x=>r32Norm(x+180)-180;
const r32Sin=x=>Math.sin(x*R32_RAD),r32Cos=x=>Math.cos(x*R32_RAD),r32Tan=x=>Math.tan(x*R32_RAD);
const r32Asin=x=>Math.asin(Math.max(-1,Math.min(1,x)))/R32_RAD;
function r32EQok(q){return Array.isArray(q)&&q.length>=2&&q.slice(0,2).every(Number.isFinite)&&Math.abs(q[1])<90;}
function r32Obliquity(eq){return Number.isFinite(eq)&&eq>0&&eq<90;}
function r32Eq(lon,lat,eps){
  if(![lon,lat,eps].every(Number.isFinite)||Math.abs(lat)>=90||!r32Obliquity(eps))return null;
  const x=r32Cos(lat)*r32Cos(lon),y=r32Cos(lat)*r32Sin(lon),z=r32Sin(lat);
  return [r32Norm(Math.atan2(y*r32Cos(eps)-z*r32Sin(eps),x)/R32_RAD),r32Asin(y*r32Sin(eps)+z*r32Cos(eps))];
}
function r32Semi(dec,phi){
  if(![dec,phi].every(Number.isFinite)||Math.abs(dec)>=90||Math.abs(phi)>=90)return null;
  const u=r32Tan(phi)*r32Tan(dec);
  // Tangency is not a distinct rise and set. No artificial arc.
  return Math.abs(u)<1-1e-12?90+r32Asin(u):null;
}
function r32Axes(q,ramc,phi){
  if(!r32EQok(q)||!Number.isFinite(ramc)||!Number.isFinite(phi)||Math.abs(phi)>=90)return [null,null,null,null];
  const [ra,d]=q,S=r32Semi(d,phi);
  return [S===null?null:ra-S-ramc,ra-ramc,S===null?null:ra+S-ramc,ra+180-ramc];
}
// Placidus-classic / proportional semi-arcs. On each quadrant, preserve
// the significator's fraction of the relevant diurnal/nocturnal semi-arc.
function r32PlacArc(q,s,ramc,phi){
  if(!r32EQok(q)||!r32EQok(s)||!Number.isFinite(ramc))return null;
  const P=r32Semi(q[1],phi),S=r32Semi(s[1],phi);if(P===null||S===null)return null;
  const H=r32Signed(ramc-s[0]),h=Math.abs(H),f=h<=S?h/S:(180-h)/(180-S);
  const targetH=(H<0?-1:1)*(h<=S?f*P:180-f*(180-P));
  return q[0]+targetH-ramc;
}
// Regiomontanus: local coordinates (west, up). The circle through the
// fixed target and North/South horizon points is the plane spanned by
// that target and the N-S axis. Select the SAME oriented semicircle.
// Conservative domain: bodies with distinct rise/set; polar branches
// (which can have zero or multiple solutions) are not presented as precise.
function r32RegioArc(q,s,ramc,phi){
  if(!r32EQok(q)||!r32EQok(s)||!Number.isFinite(ramc)||r32Semi(q[1],phi)===null||r32Semi(s[1],phi)===null)return null;
  const H=ramc-s[0],W=r32Cos(s[1])*r32Sin(H),U=r32Cos(phi)*r32Cos(s[1])*r32Cos(H)+r32Sin(phi)*r32Sin(s[1]);
  if(Math.hypot(W,U)<1e-10)return null;
  // U*west_p - W*up_p = 0, a sin H + b cos H = c.
  const a=U*r32Cos(q[1]),b=-W*r32Cos(phi)*r32Cos(q[1]),c=W*r32Sin(phi)*r32Sin(q[1]),m=Math.hypot(a,b);
  if(m<1e-12||Math.abs(c)>=m*(1-1e-12))return null;
  const alpha=Math.atan2(b,a)/R32_RAD,x=r32Asin(c/m);
  const candidates=[x-alpha,180-x-alpha].filter(h=>{
    const w=r32Cos(q[1])*r32Sin(h),u=r32Cos(phi)*r32Cos(q[1])*r32Cos(h)+r32Sin(phi)*r32Sin(q[1]);
    return W*w+U*u>1e-10;
  });
  return candidates.length===1?q[0]+candidates[0]-ramc:null;
}
function r32Arc(q,s,ramc,phi,method){
  if(method===0)return r32RegioArc(q,s,ramc,phi);
  if(method===1)return r32PlacArc(q,s,ramc,phi);
  // Declination-free diagnostic only, not a full planetary primary method.
  if(method===2&&r32EQok(q)&&r32EQok(s))return q[0]-s[0];
  return null;
}
function r32Sense(raw,sense){
  if(!Number.isFinite(raw)||![1,-1].includes(sense))return null;
  const a=r32Norm(sense*raw);
  return a<1e-10||360-a<1e-10?0:a;
}
function r32Key(which){return which===0?R32_NAIBOD:which===1?1:null;}
function r32Projection(J,arc,key){
  const k=r32Key(key);if(![J,arc].every(Number.isFinite)||arc<0||arc>=360||!k)return null;
  const age=arc/k;return {age,date:J+age*R32_YEAR};
}
function r32Coordinates(j,read,epsilon,mode,aspect=0){
  // Zodiacal: ecliptic ray in longitude. Body latitude retained only for
  // conjunction in mode 2; all non-conjunction rays zero latitude.
  // Mundane conjunction uses real equatorial RA/Dec, no zodiac rays.
  if(mode===1&&aspect!==0)return null;
  const a=read(j,mode===1?2048:0);
  if(!r32EQok(a))return null;
  if(mode===1)return [r32Norm(a[0]),a[1]];
  if(mode!==0&&mode!==2)return null;
  return r32Eq(a[0]+aspect,mode===2&&aspect===0?a[1]:0,epsilon);
}
function r32Model(J,read,ramc,eps,phi,opt){
  if(![J,ramc,eps,phi].every(Number.isFinite)||!r32Obliquity(eps)||Math.abs(phi)>=90)throw Error("Primer direksiyon: koordinat / derece verisi eksik.");
  const {method=0,mode=0,key=0,target=0,aspects=0,sense=0,limit=90,prom=0}=opt;
  if(![0,1,2].includes(method)||![0,1,2].includes(mode)||!r32Key(key)||!Number.isInteger(target)||target<0||target>11||!Number.isInteger(prom)||prom<0||prom>11||![0,1,2].includes(sense)||![60,90,120].includes(limit))throw Error("Primer direksiyon: geçersiz seçenek.");
  const missing=new Set(),all=[];
  const get=(i,a)=>{try{const q=r32Coordinates(J,(t,f)=>read(t,i,f),eps,mode,a);if(q)return q;}catch{} missing.add(i);return null;};
  const s=target?get(target-1,0):null;
  const aa=mode===1||!aspects?[0]:[0,60,-60,90,-90,120,-120,180];
  const add=(i,a,t,raw)=>{
    if(!Number.isFinite(raw)){missing.add(i+":"+t);return;}
    for(const v of [1,-1]){
      if(sense&&sense!==(v===1?1:2))continue;
      const arc=r32Sense(raw,v),projection=r32Projection(J,arc,key);
      if(projection)all.push({id:[i,a,t,v].join(':'),i,a,t,v,arc,...projection});
    }
  };
  if(!target||s)for(let i=0;i<11;i++){
    if((prom&&i!==prom-1)||(target&&i===target-1))continue;
    for(const a of aa){
      const q=get(i,a);if(!q)continue;
      if(target)add(i,a,target+3,r32Arc(q,s,ramc,phi,method));
      else r32Axes(q,ramc,phi).forEach((v,t)=>add(i,a,t,v));
    }
  }
  const rows=all.filter(q=>q.age<=limit+1e-10).sort((a,b)=>a.age-b.age||a.id.localeCompare(b.id));
  return {rows,all,missing:[...missing],ramc,eps,opt:{method,mode,key,target,aspects,sense,limit,prom}};
}

// R32 screen and shared candidate chart comparison. Never silently change
// ephemeris, selected chart time, or the configured mathematical method.
function r32Settings(){
 return {method:cfg.r32Method??0,mode:cfg.pm??0,key:cfg.pkey??0,target:cfg.primaryTarget??0,aspects:cfg.pasp??0,sense:cfg.psense??0,limit:[60,90,120][cfg.plimit??1],prom:cfg.r32Prom??0};
}
function r32Current(J,opt=r32Settings()){
 const ramc=r32Norm(sw.swe_sidtime(J)*15+Number(p.lon));
 const eps=sw.swe_calc_ut(J,-1,0)[0];
 return r32Model(J,(t,i,f)=>{if(precisionNodeBlocked(i,E2))return null;return checkedEphemeris(t,ids()[i],E2,f);},ramc,eps,+p.lat,opt);
}
const r32Methods=["Regiomontanus · konum çemberi","Placidus klasik · orantılı yarı-yay (Ptolemaios)","RA farkı · yalnız karşılaştırma"];
function r32TargetName(t){return t<4?["ASC","MC","DSC","IC"][t]:names[t-4];}
function r32ArcLabel(a){return a===0?"Kavuşum":(a>0?"+":"−")+Math.abs(a)+"°";}
function r32MissingLabel(x){if(typeof x==="number")return names[x];const [i,t]=x.split(":").map(Number);return names[i]+" → "+r32TargetName(t);}
function r32Profile(opt){return (opt.target?r32Methods[opt.method]:"Dört eksen · ortak astronomik geometri")+" · "+["Zodyakal, enlem 0°","Mundan, gerçek RA/δ","Zodyakal, yalnız kavuşum gerçek enlem"][opt.mode]+" · "+(opt.key?"Ptolemaios 1°/yıl":"Naibod 0°59′08,33″/yıl");}
function primaryScreen(J){
 const opt=r32Settings(),controls=box(
   choose("primaryTarget","Sabit hedef",["Dört eksen",...names.slice(0,11)])+
   (opt.target?choose("r32Method","Geometri",r32Methods):"")+
   choose("r32Prom","Hareketli nokta",["Tümü",...names.slice(0,11)])+
   choose("pm","Koordinat",["Zodyakal · enlem sıfır","Mundan · gerçek RA/δ (kavuşum)","Zodyakal · kavuşum gerçek enlem, diğer ışınlar 0°"])+
   (opt.mode!==1?choose("pasp","Promisör ışını",["Kavuşum","Kavuşum ve ana açılar"]):"")+
   choose("pkey","Zaman anahtarı",["Naibod","Ptolemaios · 1° / yıl"])+
   choose("psense","Yön",["İki yön","Direkt (günlük dönüş)","Konvers (ters dönüş)"])+
   choose("plimit","Yaş sınırı",["60","90","120"],1));
 const info=note("Primer direksiyon, sekonder progres ve Solar Arc değildir. Sabit natal hedefe göre gökkürenin ekvator yayı. Direkt günlük dönüş, konvers aynı sabit hedefe ters dönüş; rol değiştirme yapılmaz. Zodyakal açı ışını ekliptik boylamda; mundan kip yalnız gerçek konum kavuşumudur. Yıllar sembolik (365,2422 gün); Ay’ın ikincil hareketi, dinamik anahtarlar ve diğer mundan açılar kapsam dışı.");
 if(birthTimeUncertain(p.birthTimeStatus))return controls+info+note("Doğum saati yaklaşık veya bilinmiyor: hassas primer direksiyon tablosu üretilmez. Rektifikasyon ekranında manuel aday duyarlılığı ayrıca incelenebilir.");
 try{
  const q=r32Current(J,opt);
  return controls+info+para(esc(r32Profile(opt))+" · RAMC "+deg(q.ramc)+" · gerçek ekliptik eğikliği "+q.eps.toFixed(6)+"° · "+q.rows.length+" kayıt. Fiziksel ekvator tropikal; sideral ekran ayarı koordinat çerçevesini değiştirmez.")+
  (opt.target&&opt.method===2?note("RA farkı yalnız referans karşılaştırmasıdır; gezegen hedefi için tam primer yöntem değildir."):"")+
  (q.missing.length?note("Hesaplanamayan veri / tanımsız kutupsal geometri: "+esc(q.missing.map(r32MissingLabel).join(", "))+". Bu sonuçlar tabloya alınmadı."): "")+
  '<div id="r32Primary">'+table(["Yaş (yıl)","Sembolik tarih UTC","Promisör","Işın","Sabit hedef","Yön","Ekvator yayı"],q.rows.map(z=>[z.age.toFixed(4),stampUTC(z.date),names[z.i],r32ArcLabel(z.a),r32TargetName(z.t),z.v===1?"Direkt":"Konvers",deg(z.arc)]))+'</div>'+
  (!q.rows.length?note("Seçili aralık ve kuralda hesaplanabilir kayıt yok."):"");
 }catch(e){return controls+info+note("Primer direksiyon hesaplanamadı: "+esc(e.message));}
}
function r32RectComparison(J,j){
 try {
  const opt=r32Settings(),a=r32Current(J,opt),b=r32Current(j,opt),by=new Map(b.all.map(q=>[q.id,q]));
  // Compare the same direction, not the nearest unrelated row; age-window
  // changes are explicit. A candidate is not a verified birth time.
  const rows=a.rows.slice(0,15).map(q=>{
   const c=by.get(q.id),jump=c?Math.abs(c.arc-q.arc):NaN;
   return [names[q.i]+" "+r32ArcLabel(q.a)+" → "+r32TargetName(q.t),q.v===1?"Direkt":"Konvers",deg(q.arc),c?deg(c.arc):"Eksik",c&&jump<180?(c.age-q.age>0?"+":"")+((c.age-q.age)*R32_YEAR).toFixed(1):"Belirsiz / 0° sınırı",c&&c.age>opt.limit?"Yaş aralığı dışında":c?"Aday":"Eksik"];
  });
  return head("Primer direksiyon · manuel aday duyarlılığı")+note("Yalnız aynı matematiksel kayıtların karşılaştırması; ilk 15 referans kaydı. Otomatik puana katılmaz, yaşam olayından doğum saati çıkarmaz. "+esc(r32Profile(opt)))+
  (a.missing.length||b.missing.length?note("Bir veya iki adayda eksik/tanımsız veri var."): "")+
  '<div id="r32RectComparison">'+table(["Aynı kayıt","Yön","Referans yayı","Aday yayı","Sembolik yaş farkı (gün)","Durum"],rows)+'</div>';
 }catch(e){return note("Primer aday karşılaştırması yok: "+esc(e.message));}
}

function r33GeoNames(){return [...names.slice(0,10),...starNames.map(n=>"✦ "+n)];}
function r33GeoEq(J,i){
 if(!Number.isInteger(i)||i<0||i>=10+starNames.length)return null;
 try{return i<10?at(J,i,2048).slice(0,3):r33StarAt(starNames[i-10],J,E2,2048)?.eq??null;}catch{return null;}
}
function r33GeoIdentity(i){
 if(!Number.isInteger(i)||i<0||i>=10+starNames.length)return null;
 if(i<10)return "P:"+i;
 const id=r33StarIdentity(r33Catalog,starNames[i-10]);
 return id?"S:"+id:null;
}
function r33GeoLabel(i){return r33GeoNames()[i]??"Eksik";}
function r33TimeBlocked(transit){return !transit&&birthTimeUncertain(p.birthTimeStatus);}
const r33Fmt=x=>Number.isFinite(x)?x.toFixed(5)+"°":"—";
function r33MapCoast(){return land.map(poly=>poly[0].map(([x,y],i)=>(i?"L":"M")+(x+180)+" "+(90-y)).join(" ")+"Z").join(" ");}
function r33StarScreen(t2,J,T,A2,ten){
 const extra=starNames.filter(n=>!behen.includes(n)),q=(cfg.search||"").toLowerCase(),list=t2===1?royal:t2===2?[...behen,...(cfg.extra&&extra[cfg.extra-1]?[extra[cfg.extra-1]]:[])]:starNames.filter(n=>n.toLowerCase().includes(q)).slice(0,20);
 const epoch=cfg.starEpoch??0,now=epoch?T:J,blocked=birthTimeUncertain(p.birthTimeStatus),method=cfg.r33StarContact??0;
 let s=box(choose("starEpoch","Yıldız konum tarihi",["Natal","Transit"])+choose("r33StarContact","Natal temas ölçüsü",["Zodyakal boylam farkı","Fiziksel küresel uzaklık"]));
 if(t2===2)s+=para("Geleneksel 15 yıldız ve isteğe bağlı ek yıldız. Ülker için Alcyone kullanılır.")+choose("extra","16. yıldız",["Seçilmedi",...extra]);
 if(t2===41)s+=inp("search","Ad ile ara","")+para(starNames.length+" katalog adı · ilk 20 eşleşme. Aramayı Enter ile uygulayın.");
 const vals=list.map(name=>{
  const zodiac=r33StarAt(name,now,E2,sid()),physical=r33StarAt(name,now,E2,2048);
  return zodiac&&physical?{zodiac,physical}:null;
 });
 const planets=method&&!blocked?ten.map(i=>{try{return at(J,i,2048).slice(0,3);}catch{return null;}}):[];
 const dist=(z,i)=>!z||blocked?null:method?r33Separation(z.physical.eq,planets[i]):Number.isFinite(A2[i])?Math.abs(r33Signed(z.zodiac.longitude-A2[i])):null;
 s+=para(stampUTC(now)+" UTC · "+(epoch?"Transit yıldız konumu / natal gezegen referansı":"Natal yıldız ve gezegen referansı")+". "+(method?"Fiziksel küresel uzaklık (RA/δ), ekliptik boylam kavuşumuyla aynı değildir.":"Zodyakal boylam farkı; fiziksel gökküre uzaklığı değildir.")+" Orb ±"+orb+"°.");
 if(blocked)s+=note("Doğum saati yaklaşık veya bilinmiyor: natal temaslar ve ev atamaları gösterilmez; yıldız konumu girilen referans anına aittir.");
 const missing=vals.filter(x=>!x).length;
 if(missing)s+=note(missing+" katalog adı eksik, tekil olmayan veya doğrulanamayan efemeris nedeniyle atlandı. Yanlış yıldız / alternatif efemeris otomatik seçilmez.");
 s+=wheel(blocked?chartTimeFilter(A2,"Bilinmiyor"):A2,vals.map(v=>v?.zodiac.longitude??null),list);
 s+='<div id="r33StarTable">'+table(["Yıldız","Katalog kimliği","Konum","Ekliptik enlem","RA","δ","Natal ev","En yakın natal","Temas ≤ orb","Tema"],list.map((n,k)=>{
  const v=vals[k],dists=ten.map(i=>({i,d:dist(v,i)})).filter(z=>Number.isFinite(z.d)).sort((a,b)=>a.d-b.d),best=dists[0];
  return [esc(n),v?esc(v.zodiac.canonical):"Eksik",v?pos(v.zodiac.longitude):"—",r33Fmt(v?.zodiac.latitude),r33Fmt(v?.physical.eq[0]),r33Fmt(v?.physical.eq[1]),v&&!blocked?home(v.zodiac.longitude,A2):"—",best?names[best.i]+" "+best.d.toFixed(3)+"°":"—",dists.filter(z=>z.d<=orb).map(z=>names[z.i]).join(", ")||"—",themes2[behen.indexOf(n)]||(n==="Fomalhaut"?"İdealler ve yaratıcılık":"—")];
 }))+'</div>'+note("Swiss Ephemeris · sefstars 2018. Katalog gök cisimleri ve geleneksel temalar ayrı. Temas ölçüsü değişse de çizilen dış halka zodyakal boylamdır.");
 return s;
}
function r33AstroMap(){
 const transit=cfg.mapTime??0,i=cfg.map??0,visible=!!cfg.mapHorizon;
 let s=box(choose("mapTime","Harita anı",["Natal","Transit"])+choose("mapHorizon","Ufuk",["Geometrik · merkez","Görünür · merkez (yaklaşık)"])+choose("map","Gezegen / yıldız",r33GeoNames())+button("openParan","Paran kesişimlerini aç"));
 if(r33TimeBlocked(transit))return s+note("Doğum saati yaklaşık veya bilinmiyor: natal coğrafi hatlar üretilmez. Transit anı seçilebilir.");
 const J=dates[transit],eq=r33GeoEq(J,i),gst=r33Norm(sw.swe_sidtime(J)*15),lat=+p.lat,lon=+p.lon;
 if(!eq)return s+note("Seçilen cisim için doğrulanmış fiziksel konum yok.");
 const loc=r33Horizontal(eq,gst,lat,lon),here=r33Lines(eq,gst,lat,visible);
 if(!loc||!here)return s+note("Konum/ekvator verisi geçersiz.");
 const colors=["#2664b4","#813fb5","#c85024","#008664","#b78821","#907c51"];
 const rows=[["MC",here.MC],["IC",here.IC],["ASC",here.ASC],["DSC",here.DSC]];
 const samples=Array.from({length:359},(_,i)=>-89.5+i*.5),paths=[
  [[here.MC,-89.999],[here.MC,89.999]],[[here.IC,-89.999],[here.IC,89.999]],
  ...["ASC","DSC"].map(k=>samples.map(y=>{const x=r33Lines(eq,gst,y,visible)?.[k];return x==null?null:[x,y];})),
  ...[0,180].map(back=>Number.isFinite(loc.az)?Array.from({length:361},(_,k)=>r33Destination(lat,lon,loc.az+back,k/2)):[])
 ];
 s+=para(esc(r33GeoLabel(i))+" · "+stampUTC(J)+" UTC · RA "+r33Fmt(eq[0])+" · δ "+r33Fmt(eq[1])+" · GAST "+r33Fmt(gst)+" · fiziksel tropikal ekvator.");
 s+='<svg id="r33Map" viewBox="0 0 360 180" style="background:#eef6fa;width:100%"><path fill="#bdceda" d="'+r33MapCoast()+'"/>'+paths.map((p,k)=>'<path data-axis="'+["MC","IC","ASC","DSC","LS-ileri","LS-ters"][k]+'" fill="none" stroke-width=".8" stroke="'+colors[k]+'" '+(k===5?'stroke-dasharray="2 1"':'')+' d="'+r33MapPath(p)+'"/>').join("")+'<circle r="1.8" fill="black" cx="'+(180+lon)+'" cy="'+(90-lat)+'"/></svg>'+box(["MC","IC","ASC","DSC","Local Space ileri","Local Space ters"].map((n,i)=>'<b style="color:'+colors[i]+'">'+n+'</b>').join(""));
 s+='<div id="r33MapTable">'+table(["Hat","Seçili enlemde boylam (Doğu +)"],rows.map(([k,x])=>[k,r33Fmt(x)]))+'</div>'+
 para("Yerel geometrik yükseklik "+r33Fmt(loc.alt)+" · kuzeyden saat yönünde azimut "+r33Fmt(loc.az)+". "+(loc.az===null?"Zenit/nadirde yön tanımsız.":"Local Space iki ayrı büyük daire yarısı."))+
 note((visible?"Görünür ufuk: merkez −0,56° standart kırılma ve küresel deniz seviyesi paralaks modeli. Yükseklik, basınç ve gerçek ufuk dikkate alınmaz.":"Geometrik ufuk: kırılma ve paralaks yok.")+" MC/IC meridyen; kutuplar hariç. Teğet/kutup durumunda ASC/DSC yok. Paran geometrik ve sabit anlıdır. Zodyak projeksiyonu değil, fiziksel RA/δ.");
 return s;
}
function paranScreen(J){
 const i=cfg.parA??0,j=cfg.parB??1,scope=cfg.parScope??0,transit=cfg.parTime??0,kind=cfg.parKind??0,rad=[null,250,500,1000,2500][cfg.parRadius??0],mode=cfg.r33ParDistance??0;
 const controls=box(choose("parRadius","Yarıçap",["Dünya","250 km","500 km","1000 km","2500 km"])+choose("r33ParDistance","Uzaklık ölçüsü",["Kesişim noktasına","Paran enlem bandına"])+choose("parScope","Tarama",["Seçilen çift","Bir cisim × 10 gezegen","45 gezegen çifti"])+(scope===2?"":choose("parA","Birinci",r33GeoNames()))+(!scope?choose("parB","İkinci",r33GeoNames()):"")+choose("parTime","An",["Natal","Transit"])+choose("parKind","Eksen",["Tümü","Ufuk × ufuk","Ufuk × meridyen"]));
 if(r33TimeBlocked(transit))return controls+note("Doğum saati yaklaşık veya bilinmiyor: natal paran üretilmez. Transit anı seçilebilir.");
 if(!scope&&(i===j||r33GeoIdentity(i)!==null&&r33GeoIdentity(i)===r33GeoIdentity(j)))return controls+note("İki farklı fiziksel cisim seçin; katalog takma adları aynı cisim olabilir.");
 const time=transit?dates[1]:J,gst=r33Norm(sw.swe_sidtime(time)*15),label=["ASC","MC","DSC","IC"],pts=[],missing=new Set(),cache=new Map(),get=i=>{
  if(!cache.has(i)){const q=r33GeoEq(time,i);cache.set(i,q);if(!q)missing.add(i);}return cache.get(i);
 };
 const aa=scope===2?range(10):[i],bb=scope?range(10):[j];
 for(const a of aa)for(const b of bb){
  if(a===b||scope===2&&a>b||r33GeoIdentity(a)!==null&&r33GeoIdentity(a)===r33GeoIdentity(b))continue;
  const A=get(a),B=get(b);if(!A||!B)continue;
  for(const hit of r33Parans(A,B,gst)){
   if(kind&&kind!==1+hit.a%2+hit.b%2)continue;
   const km=r33Distance(+p.lat,+p.lon,hit.latitude,hit.longitude),band=Math.abs(+p.lat-hit.latitude)*R33_D*R33_R;
   if(km===null)continue;
   const value=mode?band:km;if(rad!==null&&value>rad)continue;
   pts.push({...hit,first:a,second:b,km,band,value});
  }
 }
 pts.sort((a,b)=>a.value-b.value);
 return controls+para(stampUTC(time)+" UTC · fiziksel RA/δ, geometrik sabit zamanlı kesişim. "+(mode?"Enlem bandına dik kuzey-güney uzaklık":"Kesişim noktasına küresel uzaklık")+" ile sıralı.")+
 (missing.size?note("Eksik cisimler: "+esc([...missing].map(r33GeoLabel).join(", "))+". Sonuçlar eksik kapsamdadır."):"")+
 '<svg id="r33ParanMap" viewBox="0 0 360 180" style="background:#edf5fc;width:100%"><path fill="#bdceda" d="'+r33MapCoast()+'"/>'+
 (mode?pts.map(v=>'<path fill="none" stroke="#7089b8" stroke-width=".25" d="M0 '+(90-v.latitude).toFixed(3)+' L360 '+(90-v.latitude).toFixed(3)+'"/>').join(""):"")+
 pts.map((v,k)=>'<circle r="2" cx="'+(180+v.longitude)+'" cy="'+(90-v.latitude)+'" fill="#265baf"/>'+(pts.length<=30?'<text x="'+(180+v.longitude)+'" y="'+(90-v.latitude+.9)+'" fill="white" font-size="2.6" text-anchor="middle">'+(k+1)+'</text>':"")).join("")+'</svg>'+
 '<div id="r33ParanTable">'+table(["No","Birinci","İkinci","Kesişim km","Enlem bandı km","Enlem °","Boylam °"],pts.map((v,k)=>[k+1,esc(r33GeoLabel(v.first))+" "+label[v.a],esc(r33GeoLabel(v.second))+" "+label[v.b],v.km.toFixed(1),v.band.toFixed(1),v.latitude.toFixed(5),v.longitude.toFixed(5)]))+'</div>'+
 para(pts.length+" kesişim · doğu/kuzey pozitif.")+note("Kutuplar, teğet ufuklar ve çakışan düzlemler ayrı nokta üretmez. MC/IC × MC/IC tekil kutup-dışı nokta değildir. Enlem bandı aynı sabit RA/δ'yı döndüren geometrik yaklaşım; gün içinde gezegen hareketli gerçek olay eşzamanlılığı değil.");
}
function r33InputCoord(v){
 if(typeof v==="string"&&!v.trim())return null;
 const n=Number(String(v).replace(",","."));return Number.isFinite(n)?n:null;
}
function r33Relocation(J,A2){
 const controls=box(inp("rel","Yer","Ankara")+inp("rla","Enlem",39.9334)+inp("rlo","Boylam",32.8597));
 if(birthTimeUncertain(p.birthTimeStatus))return controls+note("Doğum saati yaklaşık veya bilinmiyor: relokasyonun ev/eksen haritası hesaplanmaz.");
 const lat=r33InputCoord(cfg.rla??39.9334),lon=r33InputCoord(cfg.rlo??32.8597);
 if(!r33Location(lat,lon))return controls+note("Enlem ve boylamı geçerli sayısal koordinat olarak girin.");
 let v=null,old=p;try{p={...p,lat,lon};v=L(calc(J,E2));}finally{p=old;}
 if(!v)return controls+note("Relokasyon hesaplanamadı.");
 const good=v.slice(17,31).every(Number.isFinite)&&houseIndex(0,v)!==null,shown=good?v:chartTimeFilter(v,"Bilinmiyor");
 return controls+para("Aynı doğum anı · "+stampUTC(J)+" UTC · "+esc(cfg.rel??"Ankara")+". Yer adı etikettir; hesap koordinatlardan yapılır. Gezegenlerin jeosantrik boylamları sabit, eksen ve evler yeni konuma göre.")+
 (!good?note("Bu enlem/ev sisteminde geçerli ev/eksen verisi eksik. Eksik değerler kullanılmaz."):"")+wheel(shown)+
 '<div id="r33Relocation">'+table(["Gösterge","Natal","Yeni yer","Natal ev","Yeni ev"],range(31).map(i=>[body(i),pos(A2[i]),pos(shown[i]),home(A2[i],A2),good?home(v[i],v):"—"]))+'</div>';
}

function relationshipTimeFilter(v,uncertain){return uncertain?chartTimeFilter(v,'Bilinmiyor'):v;}
function relationshipTimeFlags(){return [birthTimeUncertain(p.birthTimeStatus)||Number(cfg.contactUnknownA||0)===1,birthTimeUncertain(cfg.partnerBirthTimeStatus)||Number(cfg.contactUnknownB||0)===1];}
function compositeChart(A,B,model=0){
 const norm=x=>((x%360)+360)%360;
 const mid=(a,b)=>{if(!Number.isFinite(a)||!Number.isFinite(b))return null;const d=norm(b-a+180)-180;return Math.abs(Math.abs(d)-180)<1e-9?null:norm(a+d/2)};
 const C=A.map((a,i)=>mid(a,B[i]));
 if(model===1||model===2){const asc=C[29];for(let i=0;i<12;i++)C[17+i]=Number.isFinite(asc)?norm((model===2?Math.floor(asc/30)*30:asc)+30*i):null;}
 const h=C.slice(17,29);const gaps=h.map((v,i)=>norm(h[(i+1)%12]-v));
 const valid=h.length===12&&h.every(Number.isFinite)&&gaps.every(v=>v>1e-8)&&Math.abs(gaps.reduce((a,b)=>a+b,0)-360)<1e-6;
 if(!valid)C.fill(null,17,29);
 return {positions:C,valid,ambiguous:A.map((a,i)=>Number.isFinite(a)&&Number.isFinite(B[i])&&Math.abs(norm(B[i]-a)-180)<1e-9?i:null).filter(i=>i!==null)};
}
function relationshipAspects(A,V,indices,limit){
 const rows=[];
 for(const i of indices)for(const j of indices){
  if(!Number.isFinite(A[i])||!Number.isFinite(V[j]))continue;
  const d=Math.abs(((A[i]-V[j]+180)%360+360)%360-180);
  for(const angle of [0,60,90,120,180]){const residual=d-angle;if(Math.abs(residual)<=limit)rows.push({i,j,angle,residual});}
 }
 return rows.sort((a,b)=>Math.abs(a.residual)-Math.abs(b.residual)||a.i-b.i||a.j-b.j||a.angle-b.angle);
}
function relationshipForecastRows(base,moving,limit,angles=[0,60,90,120,180]){
 const rows=[];for(let i=0;i<11;i++)for(const j of [0,1,2,3,4,5,6,7,8,9,10,29,30]){
 if(!Number.isFinite(moving[i])||!Number.isFinite(base[j]))continue;
 const d=Math.abs(((moving[i]-base[j]+180)%360+360)%360-180);
 for(const a of angles)if(Math.abs(d-a)<=limit)rows.push({i,j,a,orb:d-a});}
 return rows.sort((a,b)=>Math.abs(a.orb)-Math.abs(b.orb));
}
function relationshipExactRows(base,movers,from,to,step=0.125){
 const targets=new Map(),events=[],missing=[];
 const norm=x=>((x%360)+360)%360;
 for(const j of [0,1,2,3,4,5,6,7,8,9,10,29,30])if(Number.isFinite(base[j]))for(const a of [0,60,90,120,180])for(const sign of (a===0||a===180?[1]:[1,-1])){const k=norm(base[j]+sign*a);if(!targets.has(k))targets.set(k,[]);targets.get(k).push({j,a});}
 for(const m of movers){try{const staged=[];for(const h of crossings(m.read,[...targets.keys()],from,to,step)){const v=m.read(h.t);if(!v||!v.every(Number.isFinite))throw Error('Konum veya hız eksik');if(Math.abs(norm(v[0]-h.angle+180)-180)>1e-6)throw Error('Kesin temas kalıntısı toleransı aştı');for(const r of targets.get(h.angle))staged.push({...r,i:m.i,t:h.t,speed:v[1]});}events.push(...staged);}catch(e){missing.push(m.i);}}
 return {events:events.sort((a,b)=>a.t-b.t),missing};
}
function relationshipExtraTargets(base,extras,dial,axes){
 const norm=x=>((x%360)+360)%360, targets=new Map();
 const add=(x,n,a)=>{const k=norm(x);if(!targets.has(k))targets.set(k,[]);if(!targets.get(k).some(r=>r.n===n&&r.a===a))targets.get(k).push({n,a});};
 const points=[0,1,2,3,4,5,6,7,8,9,10,29,30].filter(i=>uValid(base[i])).map(i=>({n:String(i),x:base[i]})).concat(extras.filter(e=>uValid(e.x)));
 if(axes){
  if(!uDial(dial))return targets;
  for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
    const a=points[i],b=points[j],g=uMidpointGeometry(a.x,b.x,dial);
    if(!g)continue;
    for(const m of g.axes)for(const t of uAxisTargets(m,dial))add(t,a.n+' / '+b.n+(g.equal?' (eşit eksen)':''),g.equal?0:uNorm(t-g.base));
  }
 }
 else for(const e of points)for(const a of [0,60,90,120,180])for(const sign of a===0||a===180?[1]:[1,-1])add(e.x+sign*a,e.n,a);
 return targets;
}
function relationshipExtraScan(targets,movers,from,to,step=0.125){
 const events=[],missing=[],angles=[...targets.keys()];
 const seen=new Set();
 for(const m of movers){try{const staged=[];for(const h of crossings(m.read,angles,from,to,step)){const v=m.read(h.t);if(!v||!v.every(Number.isFinite))throw Error('Konum veya hız eksik');if(Math.abs(((v[0]-h.angle+180)%360+360)%360-180)>1e-6)throw Error('Kesin temas kalıntısı toleransı aştı');for(const r of targets.get(h.angle)){const key=JSON.stringify([m.n,r.n,r.a,h.t]);if(!seen.has(key)){seen.add(key);staged.push({...r,m:m.n,t:h.t,speed:v[1]});}}}events.push(...staged);}catch{missing.push(m.n);}}return {events:events.sort((a,b)=>a.t-b.t),missing};
}
function relationshipCompositeExtras(a,b){
 const lookup=new Map(b.map(e=>[e.n,e.x]));
 return a.map(e=>{const y=lookup.get(e.n),d=((y-e.x+180)%360+360)%360-180;return {n:e.n,x:Number.isFinite(e.x)&&Number.isFinite(y)&&Math.abs(Math.abs(d)-180)>1e-9?((e.x+d/2)%360+360)%360:null};});
}
function relationshipExtraExact(base,T,engine,epoch,mode,showControls,days,pair=null){
 const controls=showControls?box(choose('relExtraExact','Ek kesin temaslar',['Kapalı','Asteroid transitleri','Uranyen eksen transitleri'],0)):'';
 const choice=Number(cfg.relExtraExact||0);if(!choice)return controls;
 if(mode!==0||(!pair&&!Number.isFinite(epoch)))return controls+note('Ek tarama yalnızca transit için uygulanır.');
 const entries=ringMinorEntries(),readExtras=j=>entries.map(e=>({n:e.n,x:skyPoint(j,e.j+11)?.[0]})),extras=pair?relationshipCompositeExtras(readExtras(pair.J),readExtras(pair.K)):readExtras(epoch);
 const dial=[360,90,45,22.5][cfg.relUDial??1]??90;
 if(choice===2){extras.length=0;extras.push(...(pair?relationshipCompositeExtras(uranianExtraPoints(pair.J,engine),uranianExtraPoints(pair.K,engine)):uranianExtraPoints(epoch,engine)));}
 const targets=relationshipExtraTargets(precisionNatal(base,engine),extras,dial,choice===2);
 const movers=choice===1?entries.map(e=>({n:e.n,read:t=>skyPoint(t,e.j+11)})):uranianSelectedScanBodies({ids:Array.from({length:11},(_,i)=>i)}).map(b=>({n:b.n,read:t=>uranianScanRead(t,b,engine)}));
 if(days>7||targets.size>4000||movers.length>40||targets.size*movers.length>80000)return controls+note('Ek tarama sınırı: 7 gün, 4000 hedef, 40 hareketli gösterge, 80000 hedef-gösterge çifti. Seçimi azaltın.');
 const r=relationshipExtraScan(targets,movers,T,T+days);
 if(choice===1){
 const asteroidTargets=relationshipExtraTargets([],extras,dial,false);
 const planets=Array.from({length:11},(_,i)=>({n:names[i],read:t=>precisionPoint(t,i,engine)}));
 const reverse=relationshipExtraScan(asteroidTargets,planets,T,T+days);
 r.events.push(...reverse.events);r.events.sort((a,b)=>a.t-b.t);r.missing.push(...reverse.missing);
 }
 const label=n=>n.split(' / ').map(x=>/^\d+$/.test(x)?names[Number(x)]??x:x).join(' / ');
 return controls+head('Ek kesin transit temasları')+para(r.events.length+' temas · UTC · '+targets.size+' hedef')+table(['UTC','Hareketli','Sabit hedef','Açı / eksen','Hız'],r.events.slice(0,250).map(e=>[stampUTC(e.t),esc(e.m),esc(label(e.n)),e.a+'°',e.speed.toFixed(8)]))+(r.events.length>250?note('İlk 250 temas gösteriliyor.'): '')+(r.missing.length?note('Eksik tarama: '+esc(r.missing.join(', '))):'')+(extras.some(e=>!Number.isFinite(e.x))?note('Bazı sabit asteroid konumları eksik.'): '');
}
function relationshipExactTable(base,T,engine,epoch,mode,showControls,customMovers=null,pair=null){
 const controls=showControls?box(inp('relExactDays','Kesin temas tarama süresi (1–90 gün)',7)+choose('relExactRun','Kesin temas taraması',['Kapalı','Çalıştır'],0)):'';
 if(Number(cfg.relExactRun)!==1)return controls;
 const days=Number(cfg.relExactDays??7);if(!Number.isInteger(days)||days<1||days>90)return controls+note('Tarama süresi 1–90 tam gün olmalı.');
 const sun=!customMovers&&mode===1?point(epoch,0,engine)?.[0]:null;
 const movers=customMovers??Array.from({length:11},(_,i)=>({i,read:mode===0?t=>point(t,i,engine):mode===1?uranianSolarMover(base[i],sun,epoch,t=>point(t,0,engine)):uranianProgressMover(epoch,t=>point(t,i,engine))}));
 const safeMovers=movers.map(m=>precisionNodeBlocked(m.i,engine)?{...m,read:()=>null}:m);
 const r=relationshipExactRows(precisionNatal(base,engine),safeMovers,T,T+days,mode===0?0.125:1);
 const extra=relationshipExtraExact(base,T,engine,epoch,mode,showControls,days,pair);
 return controls+extra+head('Kesin ilişki temasları')+para(stampUTC(T)+' – '+stampUTC(T+days)+' · UTC · '+r.events.length+' temas')+table(['UTC','Hareketli','Sabit','Açı','Hız °/gün'],r.events.slice(0,250).map(e=>[stampUTC(e.t),body(e.i),body(e.j),e.a+'°',e.speed.toFixed(8)]))+(r.events.length>250?note('İlk 250 temas gösteriliyor.'):'' )+(r.missing.length?note('Eksik tarama: '+r.missing.map(i=>names[i]).join(', ')):'' );
}
// Progress each natal chart independently, then combine corresponding positions.
function compositeProgressMover(a,b){
 return t=>{const x=a(t),y=b(t);if(!x||!y||![...x,...y].every(Number.isFinite))return null;
 const d=((y[0]-x[0]+180)%360+360)%360-180;
 if(Math.abs(Math.abs(d)-180)<1e-9)return null;
 return [((x[0]+d/2)%360+360)%360,(x[1]+y[1])/2];};
}
function compositeForecastMovers(pair,engine,mode,read=point){
 return Array.from({length:11},(_,i)=>{const individual=(epoch,natal)=>mode===1?uranianSolarMover(natal[i],read(epoch,0,engine)?.[0],epoch,t=>read(t,0,engine)):uranianProgressMover(epoch,t=>read(t,i,engine));return {i,read:compositeProgressMover(individual(pair.J,pair.A),individual(pair.K,pair.B))};});
}
function relationshipForecast(base,T,engine,epoch=null,showControls=true,pair=null){
 const controls=showControls?box(choose('relForecastMode','Öngörü yöntemi',['Transit','Solar Arc','Sekonder progresyon'])+inp('relForecastOrb','Öngörü orb (0–5°)',1)):'';
 const mode=Number(cfg.relForecastMode||0),limit=Number(String(cfg.relForecastOrb??1).replace(',','.'));
 if(!Number.isFinite(limit)||limit<0||limit>5)return controls+note('Orb 0–5° olmalıdır.');
 if(mode!==0&&!pair&&!Number.isFinite(epoch))return controls+note('Kompozit için tek doğum anı yoktur; bu yöntem burada uygulanmaz.');
 if(pair&&mode!==0){const movers=compositeForecastMovers(pair,engine,mode),moving=movers.map(m=>m.read(T)?.[0]??null),rows=relationshipForecastRows(base,moving,limit);
 return controls+head('Kompozit · '+(mode===1?'Solar Arc':'Sekonder progresyon'))+note('Her kişinin haritası kendi doğum anından ilerletilir; ardından kısa yay orta noktaları alınır.')+para('Hedef UTC: '+stampUTC(T))+table(['Hareketli','Sabit','Açı','Orb farkı'],rows.map(r=>[body(r.i),body(r.j),r.a+'°',r.orb.toFixed(6)+'°']))+(moving.some(x=>!Number.isFinite(x))?note('Eksik veya belirsiz orta noktalar dışlandı.'): '')+relationshipExactTable(base,T,engine,null,mode,showControls,movers);}
 const j=mode===0?T:epoch+(T-epoch)/365.2422;
 let moving=Array.from({length:11},(_,i)=>point(j,i,engine)?.[0]??null);
 if(mode===1){const sun=point(epoch,0,engine)?.[0];const arc=solarArcSigned(sun,moving[0]);moving=solarArcShift(base.slice(0,11),arc);}
 const rows=relationshipForecastRows(base,moving,limit);
 return head('İlişki öngörüsü · '+['Transit','Solar Arc','Sekonder progresyon'][mode])+controls+para('Hedef UTC: '+stampUTC(T)+' · '+rows.length+' temas · hareketli gezegen → sabit harita')+table(['Hareketli','Sabit','Açı','Orb farkı'],rows.map(r=>[body(r.i),body(r.j),r.a+'°',r.orb.toFixed(6)+'°']))+(moving.some(x=>!Number.isFinite(x))?note('Eksik efemeris konumları dışlandı.'):'' )+relationshipExactTable(base,T,engine,epoch,mode,showControls,null,pair);
}
// R26: Ebertin, Contact Cosmogram (1974) pp.9–11,25,28.
// The DISPLAY is always 90°; CONTACT family defaults to 45° multiples,
// since odd multiples of 45° are opposed across the dial.
function contactIds(){return [0,1,2,3,4,5,6,7,8,9,10,29,30];}
function contactCheck(limit,period){
 if(!Number.isFinite(limit)||limit<0||limit>1)throw Error('Orb 0–1° olmalıdır.');
 if(![45,90].includes(period))throw Error('Temas ailesi 45° veya 90° olmalıdır.');
}
function contactTargets(V,onlyMid=false){
 const p=contactIds().filter(i=>uValid(V?.[i])).map(i=>({j:i,k:null,x:V[i],equal:false})),out=onlyMid?[]:p.slice();
 for(let a=0;a<p.length;a++)for(let b=a+1;b<p.length;b++){
  const g=uMidpointGeometry(p[a].x,p[b].x,90);
  out.push({j:p[a].j,k:p[b].j,x:g.base,equal:g.equal});
 }
 return out;
}
function contactHit(x,y,limit,period){
 if(!uValid(x)||!uValid(y))return null;
 const sep=Math.abs(uGap(x,y,360)),angle=Math.round(sep/period)*period,error=Math.abs(sep-angle);
 return error<=limit+1e-10?{angle,error}:null;
}
function contactAxisLabel(r){
 return (r.k===null?r.angle:r.angle%180)+'°'+(r.k===null?'':r.equal?' · eşit eksen':' eksen');
}
function contactMissingNote(A,B){
 const rows=[A,B].map((v,i)=>({i,missing:contactIds().filter(j=>!uValid(v?.[j]))})).filter(r=>r.missing.length);
 return rows.length?note('Eksik göstergeler temas hesabından çıkarıldı: '+rows.map(r=>esc(relationshipPersonName(r.i+1))+': '+r.missing.map(j=>esc(names[j])).join(', ')).join(' · ')+'. Boş sonuç kesin temas yokluğu anlamına gelmez.'): '';
}
function contactCosmogramRows(A,B,limit=1,period=45){
 contactCheck(limit,period);
 const a=contactTargets(A),b=contactTargets(B),aa=a.filter(p=>p.k===null),bb=b.filter(p=>p.k===null),rows=[];
 const add=(side,src,dst)=>{const h=contactHit(src.x,dst.x,limit,period);if(h)rows.push({side,i:src.j,j:dst.j,k:dst.k,equal:dst.equal,...h});};
 for(const x of aa)for(const y of b)add('AB',x,y);
 for(const x of bb)for(const y of a)if(y.k!==null)add('BA',x,y);
 return rows.sort((a,b)=>a.error-b.error||a.side.localeCompare(b.side)||a.i-b.i||a.j-b.j||(a.k??-1)-(b.k??-1));
}

function contactCosmogramDial(A,B){
 const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30], colors=['#2563eb','#c2410c'];
 const xy=(d,r)=>[180+r*Math.sin(d*Math.PI/45),180-r*Math.cos(d*Math.PI/45)];
 const line=(a,b,color,w=1)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${w}"/>`;
 const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}"/>`;
 let svg='<svg viewBox="0 0 360 360" role="img" aria-label="Ebertin 90 derece iki kişi kadranı" style="width:100%;max-width:520px;height:auto;color:inherit">';
 for(const r of [140,108,76])svg+=circle(180,180,r,'currentColor');
 for(let d=0;d<90;d++){svg+=line(xy(d,d%5===0?131:136),xy(d,140),'currentColor');if(d%15===0){const [x,y]=xy(d,154);svg+=`<text x="${x}" y="${y}" fill="currentColor" font-size="10" text-anchor="middle" dominant-baseline="middle">${d}°</text>`;}}
 const rows=[];
 for(const [side,v] of [A,B].entries())for(const i of ids){if(!uValid(v[i]))continue;const d=uNorm(v[i],90),r=side===0?108:76;const [x,y]=xy(d,r);svg+=line(xy(d,r-7),xy(d,r+7),colors[side],2)+`<circle cx="${x}" cy="${y}" r="3" fill="${colors[side]}"><title>${esc(relationshipPersonName(side+1))} · ${esc(String(names[i]))}</title></circle>`;const m=Math.round(d*60)%5400;rows.push([esc(relationshipPersonName(side+1)),body(i),Math.floor(m/60)+'° '+String(m%60).padStart(2,'0')+'′']);}
 svg+='<text x="180" y="175" fill="currentColor" text-anchor="middle" font-size="13">90°</text><text x="180" y="193" fill="currentColor" text-anchor="middle" font-size="10">Contact Cosmogram</text></svg>';
 return head('Contact Cosmogram · 90° kadran')+para('<span style="color:#2563eb">Dış halka: '+esc(relationshipPersonName(1))+'</span> · <span style="color:#c2410c">İç halka: '+esc(relationshipPersonName(2))+'</span>')+svg+para('İşaretler gerçek kadran konumundadır; çakışan göstergeler aşağıdaki listede ayrı ayrı görünür.')+table(['Kişi','Gösterge','90° kadran konumu'],rows);
}
function contactPersonalRows(V,limit=1,period=45){
 return contactCosmogramRows(V,V,limit,period).filter(r=>r.side==='AB'&&r.k!==null&&r.i!==r.j&&r.i!==r.k);
}
function contactPersonalTable(A,B,limit,period){
 return [A,B].map((v,i)=>{const rows=contactPersonalRows(v,limit,period);return head('Kişisel orta noktalar · '+esc(relationshipPersonName(i+1)))+para(rows.length+' temas · aynı kişinin doğum haritası')+table(['Gösterge','Orta nokta','Eksen açısı','Orb farkı'],rows.map(r=>[body(r.i),body(r.j)+' / '+body(r.k),contactAxisLabel(r),(r.error*60).toFixed(3)+'′']));}).join('');
}
function contactTransitRows(A,B,moving,limit=1,period=45){
 contactCheck(limit,period);const [a,b]=[contactTargets(A),contactTargets(B)],rows=[];
 for(let i=0;i<11;i++){
  if(!uValid(moving?.[i]))continue;
  const hits=ts=>ts.flatMap(t=>{const h=contactHit(moving[i],t.x,limit,period);return h?[{...t,...h}]:[]});
  const aa=hits(a),bb=hits(b);if(aa.length&&bb.length)rows.push({i,a:aa,b:bb});
 }
 return rows;
}

function contactTransitTable(A,B,T,engine,limit,period){
 if(!Number.isFinite(T))return para('Transit tarihi geçersiz.');
 const moving=Array.from({length:11},(_,i)=>point(T,i,engine)?.[0]??null), rows=contactTransitRows(A,B,moving,limit,period);
 const fmt=t=>body(t.j)+(t.k===null?'':' / '+body(t.k))+' ('+contactAxisLabel(t)+' · '+(t.error*60).toFixed(3)+'′)';
 return head('Ebertin · Ortak transit tetiklemeleri')+para('Hedef UTC: '+stampUTC(T)+' · Her iki kişide aynı transit göstergesinin '+period+'° katları ailesine teması. Anlık tarama; kesin temas zamanı değildir.')+table(['Transit',esc(relationshipPersonName(1)),esc(relationshipPersonName(2)),'Ortak natal eksen (≤1°)'],rows.map(r=>[body(r.i),r.a.map(fmt).join('<br>'),r.b.map(fmt).join('<br>'),contactJointPairs(r,Math.min(limit,1),period).map(t=>fmt(t.a)+' ↔ '+fmt(t.b)+' · '+(t.error*60).toFixed(3)+'′').join('<br>')||'Yok — ayrı tetiklemeler']))+(moving.some(x=>!Number.isFinite(x))?para('Eksik efemeris konumları dışlandı.'):'');
}
// True solar arc = ecliptic motion of the secondary progressed Sun;
// Naibod is a different, fixed mean key. Both preserve all angular separations.
function solarArcSigned(natal,progressed){return uValid(natal)&&uValid(progressed)?uGap(progressed,natal,360):null;}
function solarArcShift(V,arc){return V.map(x=>uValid(x)&&Number.isFinite(arc)?uNorm(x+arc):null);}
function contactSolarArc(V,epoch,T,readSun,method=0){
 if(!Number.isFinite(epoch)||!Number.isFinite(T)||T<epoch||![0,1].includes(method))return null;
 const age=(T-epoch)/365.2422;
 let arc;
 if(method===1)arc=age*(3548.33/3600);
 else {
  // For standard human lifetimes one sample pair suffices; unwrap physically
  // compatible forward Sun motion in <= 90 progressed-day chunks for longer spans.
  const a=readSun(epoch)?.[0];if(!uValid(a))return null;
  let prev=a;arc=0;
  const steps=Math.max(1,Math.ceil(age/90));if(steps>100)return null;
  for(let i=1;i<=steps;i++){const x=readSun(epoch+age*i/steps)?.[0];if(!uValid(x))return null;
   const d=solarArcSigned(prev,x);if(d< -1e-10)return null;arc+=d;prev=x;}
 }
 if(!Number.isFinite(arc))return null;
 return {arc,positions:solarArcShift(V,arc)};
}

function contactSolarTable(A,B,J,K,T,engine,limit,period){
 const read=t=>point(t,0,engine),method=Number(cfg.contactSolarMethod??0),aa=contactSolarArc(A,J,T,read,method),bb=contactSolarArc(B,K,T,read,method);
 const title=head('Ebertin · Solar Arc direksiyonları')+box(choose('contactSolarMethod','Güneş yayı yöntemi',['Gerçek Güneş yayı','Naibod · ortalama Güneş yayı'],0));
 if(![0,1].includes(method))return title+para('Geçersiz Güneş yayı yöntemi.');
 const fmt=(r)=>body(r.j)+(r.k===null?'':' / '+body(r.k));
 const names2=[esc(relationshipPersonName(1)),esc(relationshipPersonName(2))];
 let out=title+para('Hedef UTC: '+stampUTC(T)+' · Her kişi için bağımsız '+(method===0?'gerçek Güneş yayı; 1 gün / 365,2422 gün':'Naibod: 59′ 8,33″ / tropik yıl')+'. Tüm natal boylamlar (ASC/MC dahil, güvenilir ise) aynı yayla döndürülür. Anlık temas; kesin zaman değildir.');
 for(const [i,d] of [aa,bb].entries()){
 if(!d){out+=note(names2[i]+' · Doğum öncesi hedef tarih veya eksik Güneş efemerisi; direksiyon atlandı.');continue;}
 const m=Math.round(d.arc*60);
 out+=head(names2[i]+' · Solar Arc '+Math.floor(m/60)+'° '+String(m%60).padStart(2,'0')+'′');
 for(const [j,natal] of [A,B].entries()){
 const rows=contactCosmogramRows(d.positions,natal,limit,period).filter(r=>r.side==='AB');
 out+=para(names2[i]+' → '+names2[j]+' · '+(i===j?'Kişisel':'Karşılıklı')+' · '+rows.length+' temas')+table(['Direksiyon göstergesi','Natal gösterge / orta nokta','Eksen açısı','Orb farkı'],rows.map(r=>[body(r.i),fmt(r),contactAxisLabel(r),(r.error*60).toFixed(3)+'′']));
 }
 }
 return out;
}
function contactGraphSamples(T,days,read){
 if(!Number.isFinite(T)||![30,90,180].includes(days))throw Error('Grafik aralığı geçersiz');
 return Array.from({length:days+1},(_,d)=>({t:T+d,positions:Array.from({length:11},(_,i)=>{const x=read(T+d,i)?.[0];return uValid(x)?uNorm(x,45):null;})}));
}
function contactGraphSegments(samples,i){
 const out=[];let prev=null;
 for(let d=0;d<samples.length;d++){const y=samples[d].positions[i];if(!Number.isFinite(y)||y<0||y>=45){prev=null;continue;}if(prev){const delta=y-prev.y;if(Math.abs(delta)<=22.5)out.push([prev.d,prev.y,d,y]);else{const end=delta>0?0:45,other=45-end,dy=delta>0?delta-45:delta+45,f=(end-prev.y)/dy;if(Number.isFinite(f)&&f>=0&&f<=1){out.push([prev.d,prev.y,prev.d+f,end],[prev.d+f,other,d,y]);}}}prev={d,y};}return out;
}
function contactGraphMovingPoint(t,i,k,read){
 const a=read(t,i)?.[0];if(!uValid(a))return null;
 if(k===null)return [a];if(i===k)return null;
 const b=read(t,k)?.[0],g=uMidpointGeometry(a,b,45);return g?[g.base]:null;
}
function contactGraphTable(A,B,T,engine){
 const days=Number(cfg.contactGraphDays??90),i=Number(cfg.contactGraphPlanet??6),mode=Number(cfg.contactGraphTargets??0),movingMode=Number(cfg.contactGraphMoving??0),k=Number(cfg.contactGraphSecond??8);
 const controls=head('Ebertin · 45° grafik efemeris')+box(inp('contactGraphDays','Gün (30, 90 veya 180)',90)+choose('contactGraphMoving','Hareketli gösterge',['Gezegen','Orta nokta'])+choose('contactGraphPlanet','Transit gezegeni / ilk gösterge',names.slice(0,11))+choose('contactGraphSecond','Orta nokta ikinci gösterge',names.slice(0,11))+choose('contactGraphTargets','Natal seviyeler',['Gezegenler','Gezegenler ve orta noktalar']));
 if(![30,90,180].includes(days)||!Number.isInteger(i)||i<0||i>10||!Number.isFinite(T)||![0,1].includes(mode)||![0,1].includes(movingMode)||(movingMode===1&&(!Number.isInteger(k)||k<0||k>10||k===i)))return controls+para('Grafik ayarları geçersiz.');
 const samples=contactGraphSamples(T,days,(t,j)=>j===i?contactGraphMovingPoint(t,i,movingMode===1?k:null,(u,v)=>point(u,v,engine)):null),segments=contactGraphSegments(samples,i),X=d=>55+d/days*650,Y=y=>250-y/45*220;
 let svg='<svg viewBox="0 0 740 285" role="img" aria-label="45 derece grafik efemeris" style="width:100%;height:auto">';
 const line=(x,y,u,v,c,w=1,opacity=1)=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" opacity="${opacity}"/>`;
 for(let y=0;y<=45;y+=5){svg+=line(55,Y(y),705,Y(y),'currentColor',.5,.35)+`<text x="48" y="${Y(y)+4}" text-anchor="end" fill="currentColor" font-size="11">${y}°</text>`;}
 for(let d=0;d<=days;d+=days/6){svg+=line(X(d),30,X(d),250,'currentColor',.5,.3)+`<text x="${X(d)}" y="268" text-anchor="middle" fill="currentColor" font-size="10">+${d}g</text>`;}
 const ids=contactIds();
 for(const [side,v] of [A,B].entries()){const color=side?'#c2410c':'#2563eb',pts=ids.filter(j=>uValid(v[j]));const target=(x,label)=>{const y=((x%45)+45)%45;svg+=`<g><title>${esc(relationshipPersonName(side+1))} · ${esc(label)}</title>`+line(55,Y(y),705,Y(y),color,.7,.45)+'</g>';};for(const j of pts)target(v[j],String(names[j]));if(mode===1)for(let a=0;a<pts.length;a++)for(let b=a+1;b<pts.length;b++){const j=pts[a],k=pts[b];target(uMidpointGeometry(v[j],v[k],45).base,names[j]+' / '+names[k]);}}
 for(const [d,y,e,z] of segments)svg+=line(X(d),Y(y),X(e),Y(z),'#16834b',2);
 return controls+para('Başlangıç UTC: '+stampUTC(T)+' · '+days+' gün · '+body(i)+(movingMode===1?' / '+body(k):'')+' · günlük örnekleme; 0°, 45°, 90°, 135° ve 180° aynı grafik seviyesinde katlanır. Kesin temas zamanı değildir.')+para('Mavi: '+esc(relationshipPersonName(1))+' · Turuncu: '+esc(relationshipPersonName(2))+' · Yeşil: transit')+svg+'</svg>'+para('Eksik günlük konum: '+samples.filter(s=>s.positions[i]===null).length+' / '+samples.length+'. Kadran sınırında çizgi bölünür.');
}

function contactMidpointPairs(A,B,limit=1,period=45){
 contactCheck(limit,period);
 const rows=[];for(const a of contactTargets(A,true))for(const b of contactTargets(B,true)){const h=contactHit(a.x,b.x,limit,period);if(h)rows.push({a,b,...h});}return rows.sort((a,b)=>a.error-b.error||a.a.j-b.a.j||a.a.k-b.a.k||a.b.j-b.b.j||a.b.k-b.b.k);
}
function contactMidpointPairTable(A,B,limit,period){
 const rows=contactMidpointPairs(A,B,limit,period);
 return head('Karşılıklı orta nokta eksenleri')+para(rows.length+' temas · Ebertin, Contact Cosmogram, s. 25')+table([esc(relationshipPersonName(1)),esc(relationshipPersonName(2)),'Eksen açısı','Orb farkı'],rows.map(r=>[body(r.a.j)+' / '+body(r.a.k),body(r.b.j)+' / '+body(r.b.k),(r.angle%180)+'°',(r.error*60).toFixed(3)+'′']));
}
function contactJointPairs(row,limit=1,period=45){
 contactCheck(limit,period);
 const out=[];for(const a of row.a)for(const b of row.b){const h=contactHit(a.x,b.x,limit,period);if(h)out.push({a,b,...h});}return out;
}
function contactBirthTimeFilter(V,unknown){
 const out=V.slice(); if(unknown){out[29]=null;out[30]=null;} return out;
}
function contactCosmogramTable(A,B,T,engine,J,K){
 const [unknownA,unknownB]=relationshipTimeFlags();
 A=contactBirthTimeFilter(A,unknownA); B=contactBirthTimeFilter(B,unknownB);

 const raw=String(cfg.contactCosmoOrb??1).trim().replace(',','.');const limit=Number(raw),period=Number(cfg.contactFamily??0)===1?90:45;
 const controls=head('Ebertin · Contact Cosmogram (ön sürüm)')+box(inp('contactCosmoOrb','Temas orb (0–1°)',1)+choose('contactFamily','Temas ailesi',['Ebertin · 0°, 45°, 90°, 135°, 180°','Yalnız 90° katları'],0)+choose('contactUnknownA','1. kişi doğum saati',['Girilen saat','Bilinmiyor / varsayımsal'])+choose('contactUnknownB','2. kişi doğum saati',['Girilen saat','Bilinmiyor / varsayımsal']))+(unknownA||unknownB?note('Varsayımsal saat: ilgili kişinin ASC/MC değerleri Contact Cosmogram ve bağlı tablolardan çıkarıldı. Ay dahil gezegen konumları ve zamanlama yaklaşık; girilen saat otomatik değiştirilmez. Bu seçim diğer ilişki ekranlarını etkilemez.'):'');
 if(!raw||!Number.isFinite(limit)||limit<0||limit>1)return controls+para('Orb 0–1° olmalıdır.');
 const rows=contactCosmogramRows(A,B,limit,period),name=s=>esc(relationshipPersonName(s));
 const label=r=>r.k===null?body(r.j):body(r.j)+' / '+body(r.k);
 const render=(title,list)=>head(title)+para(list.length+' temas')+table(['Kişi','Gösterge','Karşı kişi','Gösterge / orta nokta','Açı (eksen)','Orb farkı'],list.map(r=>[name(r.side==='AB'?1:2),body(r.i),name(r.side==='AB'?2:1),label(r),contactAxisLabel(r), (r.error*60).toFixed(3)+'′']));
 return controls+contactMissingNote(A,B)+contactCosmogramDial(A,B)+para('90° kadran: kavuşum, kare ve karşıt aynı konumda; 45° ve 135° kadranın karşı noktasında aranır (Ebertin, The Contact Cosmogram, 1974, s. 9–11). Yalnız 90° katları seçilirse 45°/135° listeden çıkar. 45° grafik her iki aileyi üst üste gösterir. Orta noktalar iki yönlü eksen olarak değerlendirilir. Doğum saati bilinmiyorsa Ay ve Ay içeren orta noktalar yaklaşık olabilir; ASC/MC yalnız güvenilir doğum saatiyle yorumlanmalıdır. Astrolojik sembolik yöntemdir.')+render('Karşılıklı göstergeler',rows.filter(r=>r.k===null))+render('1. kişi → 2. kişi orta noktaları',rows.filter(r=>r.k!==null&&r.side==='AB'))+render('2. kişi → 1. kişi orta noktaları',rows.filter(r=>r.k!==null&&r.side==='BA'))+contactMidpointPairTable(A,B,limit,period)+contactPersonalTable(A,B,limit,period)+contactTransitTable(A,B,T,engine,limit,period)+contactSolarTable(A,B,J,K,T,engine,limit,period)+contactGraphTable(A,B,T,engine);
}

function relationshipTable(A,V){
 const indices=[0,1,2,3,4,5,6,7,8,9,10,29,30];
 const rows=relationshipAspects(A,V,indices,orb);
 return head("Sinastri · karşılıklı ana açılar")+table(["Kişi A","Kişi B","Açı","Orb farkı"],rows.map(r=>[body(r.i),body(r.j),r.angle+"°",Math.abs(r.residual).toFixed(6)+"°"]))+para(rows.length+" temas · ortak orb ±"+orb+"°")+head("Karşılıklı ev yerleşimleri")+table(["Gösterge","A → B evi","B → A evi"],indices.map(i=>[body(i),home(A[i],V),home(V[i],A)]));
}
function relationshipMinorRows(A,B,entries,limit){
 const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30], minor=new Set(entries.map(e=>e.i));
 return relationshipAspects(A,B,[...new Set([...ids,...minor])],limit).filter(r=>minor.has(r.i)||minor.has(r.j));
}
function relationshipMinorTable(A,B,J,K){
 const entries=ringMinorEntries();
 const raw=String(cfg.relMinorOrb??2).trim().replace(',','.');
 const limit=Number(raw);
 const controls=box(inp('relMinorOrb','Asteroid orb (0–15°)',2));
 if(!raw||!Number.isFinite(limit)||limit<0||limit>15)return controls+note('Asteroid orb değeri 0–15° olmalıdır.');
 if(!entries.length)return controls+para('Asteroid analizi için harita katmanlarından asteroid seçin.');
 const a=A.slice(),b=B.slice();
 for(const e of entries){a[e.i]=skyPoint(J,e.j+11)?.[0]??null;b[e.i]=skyPoint(K,e.j+11)?.[0]??null;}
 const label=i=>{const e=entries.find(e=>e.i===i);return e?infoButton(e.j,e.n):body(i)};
 const rows=relationshipMinorRows(a,b,entries,limit);
 const missing=entries.filter(e=>!Number.isFinite(a[e.i])||!Number.isFinite(b[e.i]));
 return head('Sinastri · asteroid açıları')+controls+para(rows.length+' temas · '+entries.length+' seçili asteroid · ±'+limit+'°')+(missing.length?note('Eksik efemeris: '+missing.map(e=>esc(e.n)).join(', ')):'')+table(['Kişi A','Kişi B','Açı','Orb farkı'],rows.map(r=>[label(r.i),label(r.j),r.angle+'°',Math.abs(r.residual).toFixed(6)+'°']))+head('Asteroidlerin karşılıklı evleri')+table(['Asteroid','A → B evi','B → A evi','Kişisel / kaynak temaları'],entries.map(e=>[label(e.i),home(a[e.i],B),home(b[e.i],A),esc(minorPersonal(e.id)??(minorInfo(e.j)?.words||[]).join(', '))]));
}
function mapHorizonAngle(eq,lat,visible){return r33HourAngle(eq,lat,visible)??NaN;}
function astroPair(A2, V) {
  let rows = [];
  for (let i2 of range(11))
    for (let j of range(11)) {
      let a2 = aspect(A2[i2], V[j]);
      if (a2)
        rows.push([
          body(i2),
          body(j),
          a2,
          Math.abs(Math.abs(diff(A2[i2], V[j])) - parseInt(a2))
        ]);
    }
  return head("Haritalar arası ana açılar") + table(
    ["Natal", "İkinci", "Açı"],
    rows.sort((a2, b) => a2[3] - b[3]).map((r2) => r2.slice(0, 3))
  ) + para(rows.length + " temas · orb ±" + orb + "°");
}
// R30: Lilly CA I, XVIII–XIX (pp. 101–113), XXI (pp.124–127).
// Mathematical contact chronology is independent of the traditional candidate rule.
const R30_IDS=[0,1,2,3,4,5,6],R30_EPS=1/86400;
const R30_DIGNITY=["Yönetim","Yücelim","Üçlü","Terim","Yüz"];
// Lilly printed Ptolemaic terms; not the Egyptian table used elsewhere.
const R30_TERMS=[
 [[5,6],[3,14],[2,21],[4,26],[6,30]],[[3,8],[2,15],[5,22],[6,26],[4,30]],
 [[2,7],[5,14],[3,21],[6,25],[4,30]],[[4,6],[5,13],[2,20],[3,27],[6,30]],
 [[6,6],[2,13],[3,19],[5,25],[4,30]],[[2,7],[3,13],[5,18],[6,24],[4,30]],
 [[6,6],[3,11],[5,19],[2,24],[4,30]],[[4,6],[5,14],[3,21],[2,27],[6,30]],
 [[5,8],[3,14],[2,19],[6,25],[4,30]],[[3,6],[2,12],[5,19],[4,25],[6,30]],
 [[6,6],[2,12],[3,20],[5,25],[4,30]],[[3,8],[5,14],[2,20],[4,26],[6,30]]
];
function r30Dignities(x,sect){
  if(!r29Valid(x)||![0,1,null].includes(sect))throw Error("Resepsiyon konumu / sekt bilgisi geçersiz.");
  const k=Math.floor(x/30),ex=[0,1,-1,5,-1,2,6,-1,-1,4,-1,3][k];
  const tri=[[5,1,2,4],[0,3,6,4]];
  return [rulers[k],ex<0?null:ex,sect===null?(k%4===3?4:null):tri[sect][k%4],R30_TERMS[k].find(v=>x-k*30<v[1])[0],[4,0,3,2,1,6,5][Math.floor(x/10)%7]];
}
function r30Reception(receiver,visitor,sect){
  return r30Dignities(visitor,sect).flatMap((id,k)=>id===receiver?[R30_DIGNITY[k]]:[]);
}
function r30Timeline(read,T,days=7,policy=1,fixed=6){
  if(!Number.isFinite(T)||!Number.isFinite(days)||days<=0||days>30||r29Orb(0,1,policy,fixed)===null)throw Error("Horary tarama girdisi geçersiz.");
  const from=T-7,to=T+days,cache=new Map(),pairCache=new Map(),bodyCache=new Map(),planCache=new Map();
  const get=(t,i)=>{
    const k=t+":"+i;if(!cache.has(k)){
      const p=read(t,i);if(!p||!r29Valid(p[0])||!Number.isFinite(p[1])||Math.abs(p[1])>30)throw Error("Horary konum/hız eksik · "+i);
      cache.set(k,p);
    }return cache.get(k);
  };
  const p=R30_IDS.map(i=>get(T,i)),speed=i=>Math.abs(p[i][1]);
  const sample=(i,j)=>t=>{const a=get(t,i),b=get(t,j);return [a[0]-b[0],a[1]-b[1]];};
  const key=(i,j)=>i<j?i+":"+j:j+":"+i;
  function contacts(i,j){
    if(i===j)return [];
    const k=key(i,j),a=Math.min(i,j),b=Math.max(i,j);
    if(!pairCache.has(k))pairCache.set(k,crossings(sample(a,b),R29_SIGNED,from,to,1).map(q=>({...q,i:a,j:b})));
    // Normalize target relative to the order of the requested bodies.
    return i===a?pairCache.get(k):pairCache.get(k).map(q=>({...q,i,j,angle:-q.angle,direction:-q.direction}));
  }
  function bounds(i){
    if(!bodyCache.has(i)){
      const ing=crossings(t=>get(t,i),Array.from({length:12},(_,k)=>k*30),from,to,1).filter(e=>e.direction!==0);
      const st=motionStations(t=>get(t,i)[1],T,to,1);
      if(st.missing)throw Error("Gezegen yön değişimi doğrulanamadı · "+i);
      bodyCache.set(i,{ing,stations:st.events});
    }return bodyCache.get(i);
  }
  const state=(i,j)=>i===j?null:r29Closest(p[i],p[j],r29Orb(i,j,policy,fixed));
  function plan(i,j){
    const k=i+":"+j;if(planCache.has(k))return planCache.get(k);
    const h=state(i,j),events=contacts(i,j).filter(e=>e.t>T);
    let out={i,j,state:h,events,status:"Orb içinde yaklaşan bağlantı yok",exact:null,break:null,complete:false};
    if(h?.phase==="Kesin")out={...out,status:"Hedef an kesin temas",exact:{t:T,angle:h.angle,i,j},complete:h.sameSignRelation};
    else if(h?.phase==="Yaklaşan"){
      const branch=r29Wrap(p[i][0]-p[j][0]-h.gap),exact=events.find(e=>r29Dist(e.angle,branch)<1e-5)??null;
      out.exact=exact;
      if(!h.sameSignRelation)out.status="Burç ilişkisi ayrışık";
      else{
        const ingress=[...bounds(i).ing.map(e=>({...e,i,kind:"Burç değişimi"})),...bounds(j).ing.map(e=>({...e,i:j,kind:"Burç değişimi"}))].filter(e=>e.t>T).sort((a,b)=>a.t-b.t)[0];
        // Relative-speed reversal, not an individual station alone, breaks applying continuity.
        const rel=motionStations(t=>sample(i,j)(t)[1],T,to,1);
        if(rel.missing)throw Error("Bağıl yön değişimi doğrulanamadı.");
        const turn=rel.events.find(e=>e.t>T);
        let reversal=null;
        if(turn){
          // E.g. Mars slows below Saturn before Mars itself becomes retrograde.
          // Link only a retro station of a body which initially contributed to closure, during the same
          // uninterrupted relative reversal (before next turn, sign ingress, or exact touch).
          const nextTurn=rel.events.find(e=>e.t>turn.t+R30_EPS)?.t??to;
          const stop=Math.min(nextTurn,ingress?.t??to,exact?.t??to);
          const linked=[i,j].filter(a=>h.gap*(a===i?p[i][1]:-p[j][1])<0).flatMap(a=>bounds(a).stations
            .filter(e=>e.t>T&&e.t<stop&&e.retro).map(e=>({...e,i:a}))).sort((a,b)=>Math.abs(a.t-turn.t)-Math.abs(b.t-turn.t))[0];
          reversal={...turn,kind:linked?"Retro dönüş / refranation adayı":"Bağıl yön dönüşü",station:linked??null};
        }
        out.break=[ingress,reversal].filter(Boolean).sort((a,b)=>a.t-b.t)[0]??null;
        if(exact&&exact.t-T<=R30_EPS)out.status="Temas hedef ana 1 saniyeden yakın · sıra belirsiz";
        else if(exact&&out.break&&Math.abs(exact.t-out.break.t)<=R30_EPS)out.status="Eşzamanlı sınır · belirsiz";
        else if(out.break&&(!exact||out.break.t<exact.t))out.status=out.break.kind+" önce";
        else if(exact){out.status="Mevcut uygulama geometrik olarak kesinleşiyor";out.complete=true;}
        else out.status="Tarama süresinde kesinleşme bulunmadı";
      }
    }
    planCache.set(k,out);return out;
  }
  return {T,days,from,to,p,get,speed,contacts,bounds,state,plan};
}
function r30Horary(read,T,A,B,sect,days=7,policy=1,fixed=6){
  if(!R30_IDS.includes(A)||!R30_IDS.includes(B))throw Error("Klasik gösterge seçimi geçersiz.");
  const c=r30Timeline(read,T,days,policy,fixed),p=c.p;
  if(A===B)return {same:true,A,B};
  const direct=c.plan(A,B),other=R30_IDS.filter(i=>i!==A&&i!==B),earlier=[],blocks=[],light=[];
  const recept=(a,b)=>r30Reception(a,p[b][0],sect),speed=c.speed;
  const reception={ab:recept(A,B),ba:recept(B,A)};
  // All exact contacts earlier than the direct exact are listed, regardless of traditional status.
  if(direct.exact&&direct.exact.t>T+R30_EPS){
    for(const x of other)for(const i of [A,B])for(const e of c.contacts(i,x))if(e.t>T+R30_EPS&&e.t<=direct.exact.t+R30_EPS)earlier.push({...e,tie:Math.abs(e.t-direct.exact.t)<=R30_EPS});
    earlier.sort((a,b)=>a.t-b.t);
  }
  const [fast,slow]=speed(A)>speed(B)?[A,B]:[B,A];
  const before=(x,y)=>x&&y&&x.t<y.t-R30_EPS;
  const applying=q=>q?.state?.phase==="Yaklaşan"&&q.complete;
  if(direct.complete&&direct.state?.phase==="Yaklaşan"&&direct.state.angle===0&&speed(fast)>speed(slow)){
    for(const x of other){
      const f=c.plan(x,fast),s=c.plan(x,slow);
      // Ch.XIX printed conjunctional and aspectual cases: faster third catches the first then second.
      if(speed(x)>speed(fast)&&applying(f)&&applying(s)&&f.state.angle===s.state.angle&&before(f.exact,s.exact)&&before(s.exact,direct.exact))
        blocks.push({type:f.state.angle===0?"Bedensel engelleme (prohibition)":"Açısal engelleme (prohibition)",x,events:[f.exact,s.exact]});
      if(speed(x)<speed(slow)&&applying(s)&&s.state.angle===0&&before(s.exact,direct.exact))
        blocks.push({type:"Frustrasyon (frustration)",x,events:[s.exact]});
    }
  }
  for(const x of other){
    for(const [i,j] of [[A,B],[B,A]]){
      const a=c.state(x,i),b=c.state(x,j);
      if(a?.phase!=="Uzaklaşan"||!a.sameSignRelation||b?.phase!=="Yaklaşan"||!b.sameSignRelation||speed(x)<=Math.max(speed(i),speed(j)))continue;
      const q=c.plan(x,j),branch=r29Wrap(p[x][0]-p[i][0]-a.gap),past=c.contacts(x,i).filter(e=>e.t<T-R30_EPS&&r29Dist(e.angle,branch)<1e-5).at(-1)??null;
      const received=recept(i,x).filter(v=>["Yönetim","Üçlü","Terim"].includes(v));
      const interposed=past&&q.exact?R30_IDS.filter(k=>k!==x).flatMap(k=>c.contacts(x,k)).filter(e=>e.t>past.t+R30_EPS&&e.t<=q.exact.t+R30_EPS&&!(e.j===j&&Math.abs(e.t-q.exact.t)<=R30_EPS)).sort((a,b)=>a.t-b.t):[];
      const signBreak=past&&[x,i].some(k=>c.bounds(k).ing.some(e=>e.t>past.t+R30_EPS&&e.t<T));
      const pastMotion=past?motionStations(t=>c.get(t,x)[1]-c.get(t,i)[1],past.t,T,1):null;
      const sourceClean=past&&!signBreak&&pastMotion&&!pastMotion.missing&&!pastMotion.events.some(e=>e.t>past.t+R30_EPS);
      // Simultaneous third contact at source or target is not a clean source-to-target chain.
      if(past&&q.exact)for(const e of R30_IDS.filter(k=>k!==x&&k!==i).flatMap(k=>c.contacts(x,k)))
        if(Math.abs(e.t-past.t)<=R30_EPS)interposed.push(e);
      const separated=direct.state?.phase==="Uzaklaşan"&&direct.state.sameSignRelation&&[0,60,120].includes(direct.state.angle);
      const ok=!!(sourceClean&&applying(q)&&received.length&&!interposed.length&&separated);
      light.push({kind:"Işık aktarımı",i,j,x,ok,past,future:q.exact,received,interposed,reason:[!sourceClean?"Önceki aynı dal teması / süreklilik doğrulanmadı":null,!applying(q)?q.status:null,!received.length?"Kaynak aracı gezegeni yönetim/üçlü/terimle almıyor":null,interposed.length?"Araya kesin temas giriyor":null,!separated?"Ana göstergeler 0°/60°/120° uzaklaşması koşulunda değil":null].filter(Boolean)});
    }
    const a=c.state(A,x),b=c.state(B,x);
    if(a?.phase==="Yaklaşan"&&a.sameSignRelation&&b?.phase==="Yaklaşan"&&b.sameSignRelation&&speed(x)<Math.min(speed(A),speed(B))){
      const f=c.plan(A,x),s=c.plan(B,x),ra=recept(A,x),rb=recept(B,x);
      // Strict "do not behold": no Ptolemaic aspect between their signs (including conjunction).
      const behold=R29_MAJOR.includes(r29Dist(Math.floor(p[A][0]/30)*30,Math.floor(p[B][0]/30)*30));
      const ok=!behold&&!direct.state&&applying(f)&&applying(s)&&ra.length>0&&rb.length>0;
      light.push({kind:"Işık toplanması",i:A,j:B,x,ok,past:null,future:f.exact,second:s.exact,received:ra,receivedB:rb,interposed:[],reason:[behold||direct.state?"Ana göstergeler arasında burç/açı bağlantısı var":null,!applying(f)?f.status:null,!applying(s)?s.status:null,!ra.length||!rb.length?"İki ana gösterge de aracıyı asaletinde almıyor":null].filter(Boolean)});
    }
  }
  return {same:false,A,B,direct,reception,earlier,blocks,light,sect};
}
// Exact thresholds for current lunar sign. Distinct from modern last-exact calendar and full historical judgment.
function r30MoonOrbs(read,T,policy=1,fixed=6){
  const c=r30Timeline(read,T,4,policy,fixed);
  const ing=c.bounds(1).ing.filter(e=>e.direction===1),start=ing.filter(e=>e.t<=T).at(-1)?.t,end=ing.find(e=>e.t>T)?.t;
  if(!Number.isFinite(start)||!Number.isFinite(end))throw Error("Ay burç sınırları eksik.");
  const cuts=[start,end],ids=R30_IDS.filter(i=>i!==1);
  for(const i of ids){
    const lim=r29Orb(1,i,policy,fixed),sample=t=>{const a=c.get(t,1),b=c.get(t,i);if(a[1]-b[1]<=0)throw Error("Ay bağıl hareketi doğrulanamadı.");return [a[0]-b[0],a[1]-b[1]];};
    cuts.push(...crossings(sample,R29_SIGNED.flatMap(x=>[x,x-lim,x+lim]),start,end,1).map(e=>e.t));
    cuts.push(...c.bounds(i).ing.filter(e=>e.t>start&&e.t<end).map(e=>e.t));
  }
  const state=t=>{
    const a=c.get(t,1);let apply=0,sep=0,exact=0;
    for(const i of ids){const b=c.get(t,i),h=r29Closest(a,b,r29Orb(1,i,policy,fixed));if(!h?.sameSignRelation)continue;
      if(h.phase==="Yaklaşan")apply++;else if(h.phase==="Uzaklaşan")sep++;else if(h.phase==="Kesin")exact++;
    }return {apply,sep,exact,kind:apply||exact?"Yaklaşan/kesin orb":sep?"Yalnız ayrılan orb":"Hiç orb bağlantısı yok"};
  };
  const ts=[...new Set(cuts)].sort((a,b)=>a-b),periods=[];
  for(let k=0;k<ts.length-1;k++){
    const a=ts[k],b=ts[k+1];if(b-a<1e-9)continue;
    const kind=state((a+b)/2).kind,prev=periods.at(-1);
    if(prev?.kind===kind)prev.end=b;else periods.push({start:a,end:b,kind});
  }
  return {start,end,periods,current:state(T)};
}

// R31 · local solar days, unequal hours, selected Dorothean inception diagnostics.
const R31_ORDER=[6,5,4,0,3,2,1],R31_WEEK=[0,1,4,2,5,3,6],R31_EPOCH=2440587.5;
const R31_TOPICS=[[],[2],[3],[6,5],[5],[0,5]];
const R31_BEAM=17; // explicit Lilly-style longitude convention, not Dorotheus' exact visibility model.
const R31_SEC=1/86400;
function r31CivilDay(T,off){
  if(![T,off].every(Number.isFinite)||Math.abs(off)>14/24+1e-9)throw Error("Yerel UTC farkı veya tarih geçersiz.");
  // Snap the civil midnight at sub-millisecond numerical error, not an entire second.
  const d=T+off-R31_EPOCH,n=Math.round(d),day=Math.abs(d-n)<1e-9?n:Math.floor(d);
  return R31_EPOCH+day-off;
}
function r31Weekday(T,off){
  const d=r31CivilDay(T,off)+off-R31_EPOCH;
  return ((Math.round(d)+4)%7+7)%7;
}
function r31Rise(sw,T,i,engine,lon,lat,kind,center=false){
  if(![T,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90||![0,1].includes(engine)||!Number.isInteger(i)||i<0||i>9||![1,2,4,8].includes(kind))return null;
  const ef=engine?4:2;
  try{
    // rise_trans returns a time, not its calculation flags; check selected ephemeris on both ends.
    const valid=t=>{const a=sw.swe_calc_ut(t,i,ef);return a&&Number.isInteger(a[6])&&(a[6]&7)===ef&&a.slice(0,3).every(Number.isFinite);};
    if(!valid(T))return null;
    const j=sw.swe_rise_trans(T,i,null,ef,kind+(center&&kind<=2?768:0),[lon,lat,0],0,15);
    return Number.isFinite(j)&&j>=T&&j<T+2&&valid(j)?j:null;
  }catch{return null;}
}
function r31SolarDay(riseFn,day0,offset){
  if(![day0,offset].every(Number.isFinite))return null;
  const rise=riseFn(day0,1);
  if(!Number.isFinite(rise)||rise<day0||rise>=day0+1)return null;
  // One-second offset avoids returning the identical event. A pathological missing
  // daily rise, or no intervening sunset, must never manufacture planetary hours.
  const set=riseFn(rise+R31_SEC,2),adjacent=riseFn(rise+R31_SEC,1),next=riseFn(day0+1,1);
  // Canonical next civil day's sunrise makes adjoining tables share the identical
  // floating point boundary (the search start otherwise shifts roots by milliseconds).
  if(![set,next,adjacent].every(Number.isFinite)||next<day0+1||next>=day0+2||
     Math.abs(next-adjacent)>R31_SEC||!(rise<set&&set<next&&next-rise>.8&&next-rise<1.2))return null;
  const weekday=r31Weekday(rise,offset),lord=R31_WEEK[weekday],first=R31_ORDER.indexOf(lord);
  const rows=Array.from({length:24},(_,k)=>{
    const a=k<12?rise:set,b=k<12?set:next,n=k%12;
    return {index:k,start:n===0?a:a+(b-a)*n/12,end:n===11?b:a+(b-a)*(n+1)/12,ruler:R31_ORDER[(first+k)%7],night:k>=12};
  });
  return {rise,set,next,weekday,lord,rows,day0};
}
function r31HourEngine(sw,engine,lon,lat,offset){
  const memo=new Map(),get=day0=>{
    const k=Math.round(day0+offset-R31_EPOCH);
    if(!memo.has(k))memo.set(k,r31SolarDay((t,kind)=>r31Rise(sw,t,0,engine,lon,lat,kind),R31_EPOCH+k-offset,offset));
    return memo.get(k);
  };
  const at=T=>{
    const day0=r31CivilDay(T,offset);
    for(const d of [day0,day0-1]){
      const day=get(d);
      if(day&&day.rise<=T&&T<day.next){
        const row=day.rows.find(x=>x.start<=T&&T<x.end);
        if(row)return {...row,lord:day.lord,hour:row.index,day};
      }
    }return null;
  };
  return {get,at};
}
function r31Offset(date,zone){return Math.round((jd(date,"00:00","+00:00")-jd(date,"00:00",zone))*86400)/86400;}
function r31HoursAt(T,engine,lon,lat,offset){return r31HourEngine(sw,engine,lon,lat,offset).at(T);}
// Zodiacal elongation is directed from the Sun to the Moon, not circular absolute distance.
function r31Lunar(read,T,policy=1,fixed=6){
  const q=R30_IDS.map(i=>read(T,i)),prev=read(T-1,1),next=read(T+1,1);
  if([...q,prev,next].some(v=>!v||!r29Valid(v[0])||!Number.isFinite(v[1])))throw Error("Klasik seçim konum/hız verisi eksik.");
  const elong=r29Norm(q[1][0]-q[0][0]),arc= r29Norm(next[0]-q[1][0]),pastArc=r29Norm(q[1][0]-prev[0]);
  if(!(arc>0&&arc<24&&pastArc>0&&pastArc<24&&q[1][1]>0&&q[1][1]<24))throw Error("Ay günlük hareket sınırı doğrulanamadı.");
  const moon=q[1][0],sign=Math.floor(moon/30),twelfth=r29Norm(sign*30+(moon-sign*30)*12);
  const atPhase=elong<1e-6||360-elong<1e-6?"Yeniay":Math.abs(elong-180)<1e-6?"Dolunay":elong<180?"Büyüyen":"Küçülen";
  const links=R30_IDS.filter(i=>i!==1).map(i=>{
    const limit=r29Orb(1,i,policy,fixed),h=r29Closest(q[1],q[i],limit);
    return h&&h.sameSignRelation?{...h,i,limit}:null;
  }).filter(Boolean);
  return {q,elong,phase:atPhase,arc,pastArc,slow:arc<12,slowing:arc<pastArc,underRays:r29Dist(q[0][0],moon)<=R31_BEAM,
    burnt:sign===6||sign===7,twelfth,twelfthLord:rulers[Math.floor(twelfth/30)],moonLord:rulers[sign],links,
    applying:links.filter(h=>h.phase==="Yaklaşan"||h.phase==="Kesin"),malefics:links.filter(h=>[4,6].includes(h.i))};
}
// Exact event selection uses the common signed root solver, not a sampled position tolerance.
function r31ExactCandidates(read,T,days,A,B,angle){
  if(![T,days,angle].every(Number.isFinite)||days<=0||days>30||A===B||angle<0||angle>180)throw Error("Kesin seçim taraması geçersiz.");
  return crossings(t=>{const a=read(t,A),b=read(t,B);if(!a||!b||!r29Valid(a[0])||!r29Valid(b[0])||![a[1],b[1]].every(Number.isFinite))throw Error("Kesin seçim verisi eksik.");return [a[0]-b[0],a[1]-b[1]];},angle===0||angle===180?[angle]:[angle,-angle],T,T+days,1).map(q=>q.t);
}
function r31MoonCalendar(read,T,days){
  const periods=r29VocCalendar(read,T-4,T+days,R30_IDS.filter(i=>i!==1));
  const events=periods.flatMap(q=>q.events).sort((a,b)=>a.t-b.t);
  const ing=new Map();
  const getIng=i=>{
    if(!ing.has(i))ing.set(i,crossings(t=>read(t,i),Array.from({length:12},(_,k)=>30*k),T-4,T+days+4,1).filter(e=>e.direction!==0));return ing.get(i);
  };
  const at=(t,luna)=>{
    const state=r29VocState(periods,t);if(!state)throw Error("Ay burç dönem sınırı eksik.");
    const prev=events.filter(e=>e.t<t-R31_SEC).at(-1)??null,now=state.period.events.find(e=>Math.abs(e.t-t)<=R31_SEC)??null;
    const next=state.period.events.find(e=>e.t>t+R31_SEC)??null;
    // Moon's relative rate is continuously positive by the calendar solver. Check target sign ingress
    // and the active angle branch/physical orb; the mere fact a future contact exists is insufficient.
    let continuous=false;
    if(next&&!now){
      const h=luna?.links?.find(v=>v.i===next.i&&v.angle===next.angle&&v.phase==="Yaklaşan");
      if(h){
        const target=getIng(next.i);
        continuous=!target.some(e=>e.t>t&&e.t<=next.t+R31_SEC)&&next.t<state.period.end-R31_SEC;
      }
    }
    return {prev,now,next,continuous,void:state.void,period:state.period};
  };
  return {periods,at};
}
function r31DignityAt(i,pos,sect){
  if(!r29Valid(pos)||!R30_IDS.includes(i))return [];
  // Dorothean primary day/night triplicity; Egyptian terms, not Lilly Ptolemaic bounds.
  const k=Math.floor(pos/30),d=classicalDignities(pos,sect===null?1:sect,0);
  return d.flatMap((v,n)=>v.includes(i)&&(n!==2||sect!==null)?[R30_DIGNITY[n]]:[]);
}
function r31HouseInfo(cusps,ac,pos){
  if(!r29Valid(ac)||!Array.isArray(cusps)||cusps.length!==12||!cusps.every(r29Valid))return null;
  const hs=houseIndex(pos,[...Array(17),...cusps]);if(!Number.isInteger(hs)||hs<1||hs>12)return null;
  return {selected:hs,whole:(Math.floor(pos/30)-Math.floor(ac/30)+12)%12+1,angular:[1,4,7,10].includes(hs)};
}
function r31TopicState(q,topic,sect,ac,cusps){
  if(!Array.isArray(R31_TOPICS[topic]))throw Error("Seçim konusu geçersiz.");
  return R31_TOPICS[topic].map(i=>{
    const [pos,v]=q[i],under=i!==0&&r29Dist(pos,q[0][0])<=R31_BEAM;
    const house=r31HouseInfo(cusps,ac,pos),dignities=r31DignityAt(i,pos,sect);
    return {i,under,direct:v>1e-7,retro:v< -1e-7,house,dignities};
  });
}
function r31Altitude(t,i,engine,lon,lat){
  if(![t,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90)return null;
  try{const f=engine?4:2,a=sw.swe_calc_ut(t,i,f);if((a[6]&7)!==f||!a.slice(0,3).every(Number.isFinite))return null;const v=sw.swe_azalt(t,0,[lon,lat,0],0,15,a.slice(0,3))[1];return Number.isFinite(v)&&Math.abs(v)<=90?v:null;}catch{return null;}
}
function r31Houses(t){
  const sys="PKEWRC"[houses.indexOf(p.h)];
  if(!sys)throw Error("Seçili ev sistemi geçersiz.");
  const h=sw.swe_houses_ex(t,sid(),+p.lat,+p.lon,sys),cusps=h.cusps.slice(1),ac=h.ascmc[0];
  if(!r31HouseInfo(cusps,ac,ac))throw Error("Evler/ASC doğrulanamadı; seçim verisi eksik.");
  return {cusps,ac};
}

function r31HourScreen(T,engine,day0){
  const off=r31Offset(p.transit,p.tz),hours=r31HourEngine(sw,engine,+p.lon,+p.lat,off),current=hours.at(T);
  const day=cfg.r31HourDay===1?hours.get(day0):current?.day;
  const stamp=t=>'<button data-time="'+t+'">'+stampUTC(t)+'</button>',local=t=>stampUTC(t+off);
  let s=choose("r31HourDay","Saat tablosu",["Hedef anın gezegen günü","Seçilen takvim gününün doğuşu"])+para("Lilly, Christian Astrology II, bölüm XCVII: gün doğuşundan batışa ve batıştan ertesi doğuşa 12 eşit parça; gezegen sırası kesintisiz. Görünür üst Güneş kenarı, standart atmosfer, deniz seviyesi. Yerel saat UTC"+p.tz+" (sabit); DST otomatik ileri tarihe uygulanmaz.");
  if(current)s+=head("Etkin gezegen saati")+para("Gezegen günü: "+local(current.day.rise).slice(0,10)+" · "+names[current.lord]+" · "+(current.night?"Gece ":"Gündüz ")+(current.hour%12+1)+" · "+names[current.ruler]+" · "+local(current.start)+" – "+local(current.end));
  else s+=note("Hedef anı saran ardışık doğuş/batış yok veya veri eksik; gezegen saati belirlenmedi.");
  if(!day)return s+note("Bu gezegen günü için 24 saatlik bölünme hesaplanamadı (kutup gündüzü/gecesi veya eksik veri).");
  return s+'<div id="r31Hours">'+para("Doğuş "+local(day.rise)+" · Batış "+local(day.set)+" · Ertesi doğuş "+local(day.next)+" · Gündüz saati "+((day.set-day.rise)*120).toFixed(3)+" dk / gece "+((day.next-day.set)*120).toFixed(3)+" dk.")+
    table(["Saat","Yönetici","Başlangıç UTC","Bitiş UTC","Yerel başlangıç–bitiş","Hedef"],day.rows.map(r=>[(r.night?"Gece ":"Gündüz ")+(r.index%12+1),body(r.ruler),stamp(r.start),stamp(r.end),local(r.start)+" – "+local(r.end),T>=r.start&&T<r.end?"Etkin":""]))+"</div>";
}
function r31ElectionScreen(T,engine,angles){
  const days=[1,7,30][cfg.edays??1]??7,step=[15,30,60,180][cfg.stepE??2]/1440,i2=cfg.elA??3,j=cfg.elB??5;
  const topic=cfg.r31Topic??0,topicGate=cfg.r31TopicGate??0,off=r31Offset(p.transit,p.tz),policy=cfg.r31ElOrb??1;
  const read=(t,i)=>precisionPoint(t,i,engine),hours=r31HourEngine(sw,engine,+p.lon,+p.lat,off);
  const stamp=t=>'<button data-time="'+t+'">'+stampUTC(t)+'</button>';
  const orbName=["Sabit orb","Lilly dar","Lilly geniş"][policy];
  let s=para(stampUTC(T)+" UTC · "+esc(p.place))+box(
    choose("sunE","Güneş",["Serbest","Ufuk üstü","Ufuk altı"])+choose("edays","Gün",["1","7","30"],1)+choose("stepE","Dakika",["15","30","60","180"],2)+
    choose("moonS","Ay",["Tüm burçlar",...signNames])+choose("ascS","ASC",["Tüm burçlar",...signNames])+
    choose("elA","A",names.slice(0,10),3)+choose("elB","B",names.slice(0,10),5)+choose("eleAsp","Açı",["Serbest",...angles.map(a=>a+"°")])+
    choose("retroE","Merkür",["Serbest","İleri","Retro"])+choose("approach","Açı evresi",["Serbest","Yaklaşan","Uzaklaşan","Kesin","Bağıl durağan"])+
    choose("eVoc","Ay boşlukta",["Serbest","Hariç tut · klasik 7","Hariç tut · modern 10","Yalnız boşlukta · klasik 7","Yalnız boşlukta · modern 10"])+
    choose("weekday","Yerel gün",["Her gün","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi","Pazar"])+choose("houseE","A gezegeninin evi",["Tüm evler",...range(12,1).map(h=>h+". ev")])
  );
  s+=head("Klasik seçim filtreleri")+box(
    choose("r31ElOrb","Klasik Ay orb politikası",["Genel sabit","Lilly dar","Lilly geniş"],1)+
    choose("r31Hour","Gezegen saati",["Serbest",...names.slice(0,7)])+choose("r31DayLord","Gezegen günü",["Serbest",...names.slice(0,7)])+
    choose("r31Phase","Ay ışığı",["Serbest","Büyüyen","Küçülen"])+choose("r31Speed","Ay 24 saatlik hareket",["Serbest","En az 12°","12° altında ve yavaşlayan"])+
    choose("r31Beam","Ay Güneş yakınlığı",["Serbest","17° ışın dışında","17° içinde"])+
    choose("r31Burnt","Dorotheus yanık yol · tüm Terazi/Akrep",["Serbest","Hariç tut"])+
    choose("r31MoonMal","Klasik Ay malefik orb bağlantısı",["Serbest","Mars/Satürn bağlantısı yok","Mars/Satürn yaklaşan bağlantısı yok"])+
    choose("r31Next","Ay'ın bir sonraki kesin ana açısı",["Serbest","Venüs/Jüpiter · 0/60/120°","Venüs/Jüpiter · 0/60/120° ve mevcut orb sürekli","Kesin açı var; Mars/Satürn 0/90/180° değil","Mevcut yaklaşan klasik orb ve süreklilik"])+
    choose("r31HouseGate","Köşe ev filtresi",["Serbest","Ay","ASC yöneticisi","Ay ve kendi yöneticisi"])+choose("r31Home","Köşe ev modeli",["Seçili ev sistemi","Tam burç"])+
    choose("r31Topic","Konu gezegenleri (Dorotheus V.30)",["Genel","Ticaret/öğrenim · Merkür","Evlilik/sanat · Venüs","Arazi · Satürn ve Jüpiter","Resmi işler · Jüpiter","Açık işler · Güneş ve Jüpiter"])+
    choose("r31TopicGate","Konu gezegen filtresi",["Yalnız göster","İleri ve ışın dışında","İleri, ışın dışında, kendi asaleti var"])
  )+para("Dorotheus V.5/V.30: Ay, yöneticisi, ASC ve konu gezegeni ayrı; bu filtreler kullanıcı tercihleridir, tam tarihsel hüküm veya başarı puanı değildir. 17° sabit ışın eşiği Lilly profili; gerçek görünürlük modeli değildir. 12° = takip eden 24 saatte gerçek boylam yayı, büyüme/küçülme ışık yönünden ayrıdır. "+orbName+"; burç ilişkisi koşulu. Sabit UTC farkı "+p.tz+".");
  if(i2===j)throw Error("A ve B farklı olmalı.");
  if(cfg.approach&&!cfg.eleAsp)throw Error("Açı evresi için belirli bir açı seçin.");
  if(topicGate&&!topic)throw Error("Konu gezegen filtresi için önce bir konu seçin.");
  const angle=cfg.eleAsp?angles[cfg.eleAsp-1]:null;
  const moonCalendar=r31MoonCalendar(read,T,cfg.r31Next?days:1);
  const voc=cfg.eVoc?r29VocCalendar(read,T,T+days,r29VocIds(cfg.eVoc%2===0?1:0)):null;
  if(voc)s+=para("Ay boşlukta filtresi: son kesin ana açı–burç girişi, "+(cfg.eVoc%2===0?"modern 10":"klasik 7")+"; Lilly'nin orb tanımı değildir.");
  const lunar=r31Lunar(read,T,policy,orb),lc=moonCalendar.at(T,lunar),hs=r31Houses(T),sect=lotSect(T,engine,+p.lon,+p.lat),ascLord=rulers[Math.floor(hs.ac/30)],h0=hours.at(T);
  const htext=(i)=>{const h=r31HouseInfo(hs.cusps,hs.ac,lunar.q[i][0]);return h?h.selected+". ev / "+h.whole+". tam burç":"—";};
  const contact=e=>e?body(e.i)+" "+e.angle+"° · "+stamp(e.t):"—";
  const alt=r31Altitude(T,1,engine,+p.lon,+p.lat);
  s+='<div id="r31Diagnostics">'+head("Seçilen an · kaynak göstergeleri")+table(["Gösterge","Hesap"],[
    ["Ay ışığı / elongasyon",lunar.phase+" · "+lunar.elong.toFixed(4)+"°"],
    ["Ay hareketi (önceki / sonraki 24 saat)",lunar.pastArc.toFixed(4)+"° / "+lunar.arc.toFixed(4)+"° · "+(lunar.slow?"12° altında":"≥12°")+" · "+(lunar.slowing?"Yavaşlıyor":"Hızlanıyor/eşit")],
    ["Işın / yanık yol", (lunar.underRays?"17° içinde":"17° dışında")+" / "+(lunar.burnt?"Terazi/Akrep":"Terazi/Akrep dışında")],
    ["Ay'ın 12. parçası",pos(lunar.twelfth)+" · "+body(lunar.twelfthLord)+(lunar.twelfthLord===4||lunar.twelfthLord===6?" · Mars/Satürn":"")],
    ["Önceki klasik kesin Ay açısı",contact(lc.prev)],["Hedef ana eşzamanlı temas",contact(lc.now)],["Burçtaki sonraki kesin Ay açısı",contact(lc.next)+(lc.continuous?" · mevcut uygulama sürekli":"")],
    ["Klasik malefik orb ilişkileri",lunar.malefics.map(v=>body(v.i)+" "+v.angle+"° "+v.phase).join(" · ")||"Yok"],
    ["Ay / yöneticisi",htext(1)+" · "+body(lunar.moonLord)+" "+htext(lunar.moonLord)],
    ["ASC / ASC yöneticisi",pos(hs.ac)+" · "+body(ascLord)+" "+htext(ascLord)],
    ["Ay geometrik ufuk / sekt",alt===null?"Belirsiz":alt.toFixed(3)+"° (jeosantrik) · "+(sect===1?"Gündüz":sect===0?"Gece":"Belirsiz")],
    ["Gezegen günü/saati",h0?body(h0.lord)+" / "+body(h0.ruler)+" · "+stamp(h0.start)+" – "+stamp(h0.end):"Hesaplanamadı"]
  ])+head("Konu ve temel yöneticilerin asaletleri")+table(["Gezegen","Ev / tam burç","Hareket","Güneş ışınları","Asaletler (Mısır terimi)"],
    [...new Set([1,lunar.moonLord,ascLord,...R31_TOPICS[topic]])].map(i=>[body(i),htext(i),lunar.q[i][1]>1e-7?"İleri":lunar.q[i][1]<-1e-7?"Retro":"Durağan",i===0?"—":r29Dist(lunar.q[i][0],lunar.q[0][0])<=R31_BEAM?"17° içinde":"17° dışında",r31DignityAt(i,lunar.q[i][0],sect).join(" / ")||"—"]))+"</div>";
  // Preserve the sample scan; the exact mode enumerates roots independent of the sample grid.
  const exact=cfg.approach===3,ts=exact?r31ExactCandidates(read,T,days,i2,j,angle):Array.from({length:Math.round(days/step)},(_,k)=>T+k*step);
  let count=0,rows=[],missingHours=0,missingSect=0,missingHouses=0;
  const needsLunar=cfg.r31Phase||cfg.r31Speed||cfg.r31Beam||cfg.r31Burnt||cfg.r31MoonMal||cfg.r31Next||cfg.r31HouseGate||topicGate;
  const needsHour=cfg.r31Hour||cfg.r31DayLord;
  for(const x of ts){
    if(voc){const state=r29VocState(voc,x);if(!state)throw Error("Ay boşlukta sınırı eksik.");if(state.void!==(cfg.eVoc>=3))continue;}
    const m=read(x,1),a=read(x,i2),b=read(x,j),mer=read(x,2);
    if([m,a,b,mer].some(v=>!v||!r29Valid(v[0])||!Number.isFinite(v[1])))throw Error("Seçim gezegen konumu/hızı eksik; tarama durduruldu.");
    if(cfg.moonS&&Math.floor(m[0]/30)!==cfg.moonS-1)continue;
    const sep=r29Dist(a[0],b[0]);if(!exact&&angle!==null&&Math.abs(sep-angle)>orb)continue;
    if(cfg.weekday&&(r31Weekday(x,off)||7)!==cfg.weekday)continue;
    const phase=angle===null?null:r29AspectState(a,b,angle);
    if(cfg.approach&&phase?.phase!==["","Yaklaşan","Uzaklaşan","Kesin","Bağıl durağan"][cfg.approach]){if(exact)throw Error("Kesin açı kökü doğrulanamadı.");continue;}
    if(cfg.retroE&&(cfg.retroE===1?mer[1]<=1e-7:mer[1]>=-1e-7))continue;
    let h=needsHour?hours.at(x):null;if(needsHour&&!h){missingHours++;continue;}
    if(cfg.r31Hour&&h.ruler!==cfg.r31Hour-1||cfg.r31DayLord&&h.lord!==cfg.r31DayLord-1)continue;
    let l=needsLunar?r31Lunar(read,x,policy,orb):null;
    if(cfg.r31Phase&&l.phase!==["","Büyüyen","Küçülen"][cfg.r31Phase])continue;
    if(cfg.r31Speed&&(cfg.r31Speed===1?l.slow:!(l.slow&&l.slowing)))continue;
    if(cfg.r31Beam&&l.underRays!==(cfg.r31Beam===2)||cfg.r31Burnt&&l.burnt)continue;
    if(cfg.r31MoonMal&&(cfg.r31MoonMal===1?l.malefics.length:l.malefics.some(v=>v.phase==="Yaklaşan"||v.phase==="Kesin")))continue;
    const nxt=cfg.r31Next?moonCalendar.at(x,l):null;
    if(nxt){
      const e=nxt.next,benef=e&&[3,5].includes(e.i)&&[0,60,120].includes(e.angle),mal=e&&[4,6].includes(e.i)&&[0,90,180].includes(e.angle);
      if(cfg.r31Next===1&&!benef||cfg.r31Next===2&&!(benef&&nxt.continuous)||cfg.r31Next===3&&(!e||mal)||cfg.r31Next===4&&!nxt.continuous)continue;
    }
    let anglesH;try{anglesH=r31Houses(x);}catch{missingHouses++;continue;}
    const {ac,cusps}=anglesH;
    if(cfg.ascS&&Math.floor(ac/30)!==cfg.ascS-1)continue;
    const ah=r31HouseInfo(cusps,ac,a[0]);if(!ah){missingHouses++;continue;}if(cfg.houseE&&ah.selected!==cfg.houseE)continue;
    const se=cfg.sunE||topicGate?lotSect(x,engine,+p.lon,+p.lat):null;
    if((cfg.sunE||topicGate)&&se===null){missingSect++;continue;}
    if(cfg.sunE&&se!==(cfg.sunE===1?1:0))continue;
    if(cfg.r31HouseGate){
      const ang=i=>{const z=r31HouseInfo(cusps,ac,l.q[i][0]);return z&&[1,4,7,10].includes(cfg.r31Home===1?z.whole:z.selected);};
      if(cfg.r31HouseGate===1&&!ang(1)||cfg.r31HouseGate===2&&!ang(rulers[Math.floor(ac/30)])||cfg.r31HouseGate===3&&!(ang(1)&&ang(l.moonLord)))continue;
    }
    if(topicGate){const q=r31TopicState(l.q,topic,se,ac,cusps);if(!q.every(v=>v.direct&&!v.under&&(topicGate!==2||v.dignities.length)))continue;}
    count++;
    if(rows.length<250){h=h??hours.at(x);rows.push([stamp(x),pos(m[0]),pos(ac),deg(sep),phase?.phase??"—",mer[1]>1e-7?"İleri":mer[1]<-1e-7?"Retro":"Durağan",h?body(h.lord)+" / "+body(h.ruler):"—",nxt?contact(nxt.next)+(nxt.continuous?" ✓":""):"—"]);}
  }
  if(missingHours||missingSect||missingHouses)s+=note("Eksik veri nedeniyle eşleşme sayılmayan örnekler · saat "+missingHours+" · sekt "+missingSect+" · ev "+missingHouses+".");
  return s+'<div id="r31Results">'+para(count+" örnek eşleşti. İlk 250 örnek gösterilir. "+(exact?"Kesin kökler; dakika adımına bağlı değildir.":"Örnekleme adımı arasındaki kısa fırsatlar kaçabilir."))+
    table(["UTC","Ay","ASC","A–B uzaklığı","Açı fazı","Merkür","Gün / saat","Sonraki Ay teması"],rows)+"</div>";
}

function r30HoraryScreen(T,engine,A,B,policy,fixed){
  const days=[7,15,30][cfg.r30Days??0]??7,sect=lotSect(T,engine,+p.lon,+p.lat);
  const stamp=t=>Number.isFinite(t)?'<button data-time="'+t+'">'+stampUTC(t)+'</button>':"—";
  const dignity=a=>a?.length?a.join(", "):"—",fmt=e=>e?stamp(e.t)+" · "+body(e.i)+" / "+body(e.j)+" · "+Math.abs(e.angle)+"°":"—";
  let s=head("R30 · Horary kesinleşme ve ışık zinciri")+choose("r30Days","İleri tarama",[ "7 gün","15 gün","30 gün"])+
  para("Lilly, Christian Astrology (1647), s.110–113 ve 124–127. Kesin astronomik temas ile kaynak koşulu ayrı; 7 günlük geçmiş ve seçilen ileri aralık. Aynı burç ilişkisi ve gerçek hız sürekliliği konservatif kontrol; eşzamanlı olaylar ayrı. UTC. Bu bir olay hükmü değildir.");
  try{
    const r=r30Horary((t,i)=>precisionPoint(t,i,engine),T,A,B,sect,days,policy,fixed);
    if(r.same)return s+note("İki rol aynı klasik gezegende. Ayrı A/B zinciri hesaplanmaz.");
    const d=r.direct;
    s+='<div id="r30Horary">'+head("Soran "+names[A]+" · konu "+names[B])+para(d.status+(d.state?" · "+d.state.angle+"° / "+d.state.phase+" / sapma "+deg(d.state.error):""))+
    table(["Aktif açı dalı","Geometrik temas","Sürekliliği ilk kesen olay"],[[d.state?d.state.angle+"° / "+d.state.phase:"Orb dışında",fmt(d.exact),d.break&&(!d.exact||d.break.t<=d.exact.t+R30_EPS)?d.break.kind+" · "+stamp(d.break.t)+(d.break.station?" · "+body(d.break.station.i)+" "+stamp(d.break.station.t):""):"—"]])+
    head("Kesin geometrik A/B temasları · "+days+" gün")+table(["UTC","Açı"],d.events.map(e=>[stamp(e.t),Math.abs(e.angle)+"°"]))+
    head("Önceki temaslar ve engelleme adayları")+
    (r.blocks.length?table(["Lilly örneğine uyan sıra","Üçüncü gezegen","Temaslar"],r.blocks.map(q=>[q.type,body(q.x),q.events.map(fmt).join(" → ")])):para("Tarama ve mevcut uygulama koşullarında özel prohibition / frustration dizisi doğrulanmadı."))+
    table(["A/B öncesi kesin temas","Sıra"],r.earlier.map(e=>[fmt(e),e.tie?"Eşzamanlı / belirsiz":"Önce"]))+
    para("Her önceki temas engelleme sayılmaz; sınıflandırma s.110–113'teki örneklere benzeyen mevcut orb içi kavuşum uygulamalarıyla sınırlıdır.")+
    head("Yönlü resepsiyon · Lilly tablosu s.104")+para("Sekt: "+(sect===1?"gündüz":sect===0?"gece":"belirsiz; değişken üçlü hesaplanmaz")+". Ptolemaik terimler horary profiline özeldir; Mısır terimleriyle karıştırılmaz.")+
    table(["Alan","Alınan","Alanın asaleti (alınanın boylamında)"],[[body(A),body(B),dignity(r.reception.ab)],[body(B),body(A),dignity(r.reception.ba)]])+
    para(r.reception.ab.length&&r.reception.ba.length?"Karşılıklı asalet bağlantısı var.":"Karşılıklı asalet bağlantısı gösterilemedi.")+
    head("Işık aktarımı / ışık toplanması · s.126")+
    (r.light.length?table(["Aday","Kaynak / aracı / hedef","Temaslar","Yönlü resepsiyon","Koşul kontrolü"],r.light.map(q=>[q.kind,[q.i,q.x,q.j].map(body).join(" → "),[q.past,q.future,q.second].filter(Boolean).map(fmt).join(" → "),dignity(q.received)+(q.receivedB?" / "+dignity(q.receivedB):""),q.ok?"Sınırlı s.126 profili koşulları uyumlu":esc(q.reason.join("; "))+(q.interposed.length?" · "+q.interposed.map(fmt).join(", "):"")])):para("Seçilen iki gösterge için anlık orb ve hız geometrisine uyan aday yok."))+
    para("Aktarım: kaynak aracı gezegeni yönetim/üçlü/terimle alır; aracı önceki gerçek temastan sonra hedefe araya başka kesin temas girmeden ulaşır; s.126 ana gösterge ayrılığı kontrol edilir. Toplanma: iki gösterge, kendilerinden ağır (anlık mutlak hızla daha yavaş) aracıyı kendi asaletlerinde alır; burçça birbirini görmeme kontrolü konservatiftir. Ev gücü ve tam horary hükmü ayrıca değerlendirilir.")+"</div>";
  }catch(e){s+=note("R30 zincir hesaplanamadı; eksik veriden hüküm yok: "+esc(e.message));}
  return s;
}
function r30MoonOrbScreen(T,engine,policy){
 let s=head("Ay · klasik orb bağlantı saatleri")+para("Lilly s.112 / Deborah Houlding. Hedef burcun tamamında yaklaşan, yalnız ayrılan ve tüm orb bağlantılarının koptuğu süreler. Aynı burç ilişkisi koşulu kullanılır; bu tablo tek başına tarihsel boşluk hükmü değildir. Modern son-kesin-açı takviminden ayrıdır; UTC.");
 try{
   const q=r30MoonOrbs((t,i)=>precisionPoint(t,i,engine),T,policy,orb),stamp=t=>'<button data-time="'+t+'">'+stampUTC(t)+'</button>';
   s+='<div id="r30MoonOrbs">'+para("Hedef an: "+q.current.kind)+table(["Başlangıç UTC","Bitiş UTC","Orb durumu","Süre"],q.periods.map(v=>[stamp(v.start),stamp(v.end),v.kind,((v.end-v.start)*24).toFixed(3)+" saat"]))+"</div>";
 }catch(e){s+=note("Klasik orb dönemleri belirlenmedi: "+esc(e.message));}
 return s;
}

function r29AspectScreen(J,ids,policy,fixed,read){
  const result=r29Pairs(read,J,ids,policy,fixed);
  return head("Yaklaşan / uzaklaşan açılar")+para("İşaretli boylam farkı ve iki cismin gerçek bağıl hızı. Kesin açı, bağıl durağanlık ve belirsiz yön ayrıdır. Açıya yaklaşmak, gelecekte mutlaka kesinleşeceğini göstermez. Burç ilişkisi uyuşmazsa ayrışık açı olarak gösterilir. Lilly seçeneğinde klasik olmayan cisimler genel sabit orb ile değerlendirilir.")+
    (result.missing.length?note("Konum/hız eksik: "+result.missing.map(i=>esc(names[i])).join(", ")):"")+
    '<div class="r29AspectRows">'+table(["A","B","Açı","Sapma","Bağıl hız °/gün","Durum","Burç ilişkisi","Orb"],result.rows.map(r=>[body(r.i),body(r.j),r.angle+"°",deg(r.error),r.rate.toFixed(6),r.phase,r.sameSignRelation?"Uyumlu":"Ayrışık",r.limit.toFixed(2)+"°"]))+"</div>";
}
function r29VocIds(mode){return mode===1?[0,2,3,4,5,6,7,8,9]:[0,2,3,4,5,6];}
function r29VocScreen(T,engine){
  const local=cfg.vocClock===1,offset=local?jd(p.transit,"00:00","+00:00")-jd(p.transit,"00:00",p.tz):0,clock=local?"UTC"+p.tz:"UTC";
  const stamp=j=>stampUTC(j+offset),eventButton=j=>'<button data-time="'+j+'">'+stamp(j)+'</button>';
  const mode=cfg.vocBodies===1?1:0,days=[1,7,30][cfg.vocDays??1]??7;
  let s=head("Ay boşlukta · saat takvimi")+box(choose("vocBodies","Gezegen ailesi",["Klasik 7 gezegen","Modern 10 gezegen"])+choose("vocDays","Takvim",[ "1 gün","7 gün","30 gün"],1)+choose("vocClock","Saat",["UTC","Hedefin yerel UTC farkı"]))+
    para("Modern kesinleşme kuralı: Ay'ın burçtaki son kesin 0°, 60°, 90°, 120° veya 180° açısından sonraki burca girişine kadar. Hiç açı yoksa bütün burç süresi boşlukta. Klasik gezegen seçimi yalnız cisim ailesini değiştirir; Lilly'nin orb/ışık aktarımı tanımı bu saat takvimiyle aynı değildir. Seçili zodyak ve motor.");
  try{
    const a=r29VocCalendar((t,i)=>precisionPoint(t,i,engine),T,T+days,r29VocIds(mode)),v=r29VocState(a,T);
    if(!v)throw Error("Hedef burç dönemi hesaplanamadı.");
    s+=head(v.void?"Ay boşlukta · hedef an":"Ay boşlukta değil · hedef an")+para("Ay "+signNames[v.period.sign]+" · gerçek aralık "+stamp(v.period.start)+" — "+stamp(v.period.end)+" "+clock+". "+(v.next?"Sonraki kesin açı: "+names[v.next.i]+" "+v.next.angle+"° · "+stamp(v.next.t):"Bir sonraki burca kadar kesin açı yok."));
    s+=para("Saat gösterimi: "+clock+(local?" · sabit hedef UTC farkı; sonraki DST geçişleri ayrıca çözülmez.":".")) +'<div id="r29Voc">'+table(["Ay burcu","Boşluk başlangıcı "+clock,"Son kesin açı","Bitiş "+clock,"Süre","Hedef"],a.filter(q=>q.end>T&&q.start<T+days).map(q=>[signNames[q.sign],eventButton(q.start),q.last?body(q.last.i)+" · "+q.last.angle+"°":"Burçta kesin açı yok",eventButton(q.end),((q.end-q.start)*24).toFixed(2)+" saat",q.start<=T&&T<q.end?"Etkin":""]))+"</div>";
    s+=head("Hedef burçtaki tüm kesin Ay açıları")+table([clock,"Gezegen","Açı","Hedefe göre"],v.period.events.map(q=>[eventButton(q.t),body(q.i),q.angle+"°",q.t<T?"Önce":q.t===T?"Tam":"Sonra"]));
  }catch(e){s+=note("Ay boşlukta durumu belirlenmedi: "+esc(e.message));}
  return s;
}
function r29LillyScreen(T,engine,policy){
  const read=(t,i)=>precisionPoint(t,i,engine),fixed=orb,rs=r29Pairs(read,T,[0,1,2,3,4,5,6],policy,fixed),moon=rs.rows.filter(v=>v.i===1||v.j===1),light=r29LightCandidates(read,T,policy,fixed);
  let s=head("Klasik orb ve ışık bağlantıları · anlık")+para("Lilly s.107–112: iki yarı orb, yaklaşan ve ayrılan açı birlikte incelenir. Aşağıda yalnızca mevcut orb ve hız geometrisi; burç değişimi, engelleme, geri dönüş ve resepsiyon bütünlüğü ayrıca incelenmelidir.");
  if(rs.missing.length)return s+note("Klasik veriler eksik; hüküm üretilmez.");
  const apply=moon.filter(v=>v.phase==="Yaklaşan"&&v.sameSignRelation),sep=moon.filter(v=>v.phase==="Uzaklaşan"&&v.sameSignRelation),exact=moon.filter(v=>v.phase==="Kesin"&&v.sameSignRelation);
  s+=para("Ay: "+apply.length+" yaklaşan, "+sep.length+" uzaklaşan, "+exact.length+" kesin burç-uyumlu orb bağlantısı. "+(!apply.length&&!exact.length?"Şu an yeni uygulayan orb yok; bu tek başına Lilly'nin bütün boşluk hükmü değildir.":"Mevcut orb bağlantıları bulunuyor."));
  return s+table(["Geometrik aday","Kaynak A","Aracı","Hedef B","Açı A","Açı B"],(light??[]).map(v=>[v.type,body(v.i),body(v.mid),body(v.j),v.a.angle+"° / "+v.a.phase,v.b.angle+"° / "+v.b.phase]))+note("Adaylar kesin hüküm veya olay öngörüsü değildir. R30 yukarıdaki seçilmiş göstergelerin süreklilik ve resepsiyon denetimini ayrı verir; tam horary hükmü açık.");
}
// One panel and overlay for the main wheel and every 360-degree studioStack.
const R40_PALETTE=["#007b89","#a23aad","#c05a16","#3157b6","#a53662","#348343"];
const r40States=new WeakMap(),r40Mounted=new Set();
function r40Orbs(){
 
 const base=[1,3,6,8,10][cfg.patternOrb??2]??6;
 return Object.fromEntries(R40_ANGLES.map(a=>[a,Number.isFinite(cfg.r40Orbs?.[a])&&cfg.r40Orbs[a]>=0&&cfg.r40Orbs[a]<=15?cfg.r40Orbs[a]:R40_MINOR.has(a)?Math.min(base,2):base]));
}
function r40Source(k){const s=R40_SRC[k];return s?'<a target="_blank" rel="noopener noreferrer" href="'+esc(s[1])+'">'+esc(s[0])+'</a>':"";}
function r40PointName(p,layers){return (layers.length>1?esc(layers[p.track]?.name??"")+" · ":"")+body(p.i);}
function r40Degree(x){return deg(x);}
function r40Render(root){
 const st=r40States.get(root);if(!st)return;
 const panel=st.main?root:root.querySelector(".r40Panel"),svg=st.main?$("wheel")?.querySelector("svg"):root.querySelector(".stackImg svg");
 if(!panel||!svg)return;
 const {layers}=st,modern=cfg.patternFamily!==1,orbs=r40Orbs();if(!layers[+st.scope]&&st.scope!=="mixed"||st.scope==="mixed"&&layers.length!==2)st.scope="0";
 panel.innerHTML='<button type="button" class="r40Toggle" data-r40="open" aria-expanded="'+st.open+'">Açı Kalıpları / Harita Şekilleri '+(st.open?"▾":"▸")+'</button>';
 if(!st.open){r40Paint(svg,st,[],[]);return;}
 const pts=r40Points(layers,st.scope,modern),rows=r40Patterns(pts,orbs,modern,st.scope==="mixed"),types=st.scope==="mixed"?null:r29ChartTypes(layers[+st.scope].v);
 const shapeRows=(types?.candidates??[]).map(q=>({...q,groups:q.groups.map(g=>({...g,points:g.points.map(p=>({...p,track:+st.scope}))})),handles:q.handles.map(p=>({...p,track:+st.scope})),points:types.points.map(p=>({...p,track:+st.scope}))}));
 const active=st.selected,activeShape=st.shapes;
 if(st.auto&&rows.length&&!active.size){active.add(rows[0].key);st.auto=false;}
 const patternHtml=rows.map((r,n)=>{
  const name=r40PointName,sel=active.has(r.key),c=R40_PALETTE[n%R40_PALETTE.length];
  const counts={};r.edges.forEach(e=>counts[e.angle]=(counts[e.angle]??0)+1);
  return '<div class="r40Result"><div class="r40ResultHead"><label><input type="checkbox" data-r40-key="'+esc(r.key)+'" '+(sel?"checked":"")+'><span style="color:'+c+'">●</span> <b>'+esc(r.label)+'</b></label><button type="button" data-r40-focus="'+esc(r.key)+'">Vurgula</button></div><small>'+r.points.map(p=>name(p,layers)).join(" · ")+' · maks. orb '+r40Degree(r.error)+'</small><details '+(st.detail===r.key?"open":"")+'><summary>Geometri ve orb</summary><p>'+Object.entries(counts).map(([a,n])=>n+" × "+a+"°").join(" · ")+' · '+r40Source(r.src)+(r.id==="boomerang"?" · sıkı geometrik tanım: Yod + karşıt + iki 30°":"")+'</p>'+table(["Gezegen","Konum"],r.points.map(p=>[name(p,layers),pos(p.x)]))+table(["Kenar","İdeal","Gerçek","Orb / sınır"],r.edges.map(e=>[name(e.a,layers)+" ↔ "+name(e.b,layers),e.angle+"°",r40Degree(e.actual),r40Degree(e.orb)+" / "+e.limit+"°"]))+'</details></div>';
 }).join("");
 const shapeHtml=shapeRows.map(q=>'<div class="r40Result"><div class="r40ResultHead"><label><input type="checkbox" data-r40-shape="'+esc(q.key)+'" '+(activeShape.has(q.key)?"checked":"")+'> <b>'+esc(q.label)+'</b></label><button type="button" data-r40-shapefocus="'+esc(q.key)+'">Vurgula</button></div><small>'+esc(q.reason)+'</small><details '+(st.detail===q.key?"open":"")+'><summary>Gruplar ve kaynak</summary><p>'+r40Source(q.src)+(q.id==="doublebucket"?" · Çift Kova adı bağımsız geometri olarak doğrulanmadı.":"")+'</p>'+(q.groups.length?q.groups:[{span:types.span,points:q.points}]).map((g,i)=>'<p>Grup '+(i+1)+' · '+r40Degree(g.span)+' · '+g.points.map(p=>r40PointName(p,layers)+" "+pos(p.x)).join(" · ")+'</p>').join("")+(q.handles.length?'<p>Sap: '+q.handles.map(p=>r40PointName(p,layers)+" "+pos(p.x)).join(" · ")+'</p>':"")+'</details></div>').join("");
 panel.innerHTML+='<div class="r40Body"><div class="r40Settings"><label>Hal­ka <select data-r40-scope>'+layers.map((l,i)=>'<option value="'+i+'" '+(st.scope===String(i)?"selected":"")+'>'+esc(l.name)+'</option>').join("")+(layers.length===2?'<option value="mixed" '+(st.scope==="mixed"?"selected":"")+'>İki halka · karma açılar</option>':"")+'</select></label>'+(!st.dedicated?'<label>Gezegen / açı ailesi <select data-r40-family><option value="0" '+(modern?"selected":"")+'>Modern · 10</option><option value="1" '+(!modern?"selected":"")+'>Klasik aile · 7</option></select></label>':"")+'<label><input type="checkbox" data-r40-ordinary '+(st.ordinary?"checked":"")+'> Diğer açılar</label></div><details '+(st.orbOpen?"open":"")+' data-r40-settings><summary>Açı toleransları (orb)</summary><p>Her kenar ayrı sınanır. Ana varsayılan 6°, özel açılarda en çok 2°; düzenlenebilir (0–15°). Bu sınırlar evrensel kural değil, uygulama profilidir.</p><div class="r40Orbs">'+R40_ANGLES.map(a=>'<label>'+a+'° <input type="number" min="0" max="15" step="0.1" value="'+orbs[a]+'" data-r40-orb="'+a+'"></label>').join("")+'</div><button type="button" data-r40="reset">Varsayılana dön</button></details><div class="r40Title"><b>Açı Kalıpları ('+rows.length+')</b><button type="button" data-r40="all">Tümünü göster</button><button type="button" data-r40="none">Tümünü gizle</button></div><div '+(st.dedicated?'id="r29Patterns"':"")+' class="r40Results">'+(pts.length<(modern?10:7)*(st.scope==="mixed"?2:1)?note("Eksik gezegenler var; sonuçlar kısmi."):"")+(patternHtml||note("Seçili toleranslarla kalıp bulunmadı."))+'</div><div class="r40Title"><b>Harita Şekilleri ('+shapeRows.length+')</b><button type="button" data-r40="shapeall">Tümünü göster</button><button type="button" data-r40="shapenone">Tümünü gizle</button></div><div '+(st.dedicated?'id="r29ChartType"':"")+' class="r40Results">'+(types?'<p>En küçük dolu yay '+r40Degree(types.span)+' · en büyük boşluk '+r40Degree(types.gaps[0])+'. 10 gezegen; Jones’un nitel tipleri için yaklaşık eşikler, bunlar kesin sınıflandırmalar değildir.</p>'+ (shapeHtml||note("Açık bir tip adayı yok.")):note(st.scope==="mixed"?"Harita şekli tek bir haritanın 10 gezegen dağılımıdır. Bir halka seçin.":"10 gezegenin tamamı gerekli."))+'</div><small>Gezegen yerleri gerçek haritadan; ASC, düğümler ve asteroidler bu yöntemin varsayılan kapsamı dışında. Gezegen görünürlüğü tespiti değiştirmez. '+r40Source("types")+'</small></div>';
 panel.onclick=e=>{
  const b=e.target.closest("button");if(!b)return;
  const action=b.dataset.r40;if(action==="open"){st.open=!st.open;return r40Render(root);}
  if(action==="all")rows.forEach(r=>active.add(r.key));
  else if(action==="none")active.clear();
  else if(action==="shapeall")shapeRows.forEach(r=>activeShape.add(r.key));
  else if(action==="shapenone")activeShape.clear();
  else if(action==="reset"){delete cfg.r40Orbs;cfg.patternOrb=2;const preset=document.querySelector('[data-key="patternOrb"]');if(preset)preset.value="2";st.orbOpen=true;r40Refresh();return;}
  else if(b.dataset.r40Focus){active.clear();activeShape.clear();active.add(b.dataset.r40Focus);st.detail=b.dataset.r40Focus;svg.scrollIntoView?.({block:"center",behavior:"smooth"});}
  else if(b.dataset.r40Shapefocus){active.clear();activeShape.clear();activeShape.add(b.dataset.r40Shapefocus);st.detail=b.dataset.r40Shapefocus;svg.scrollIntoView?.({block:"center",behavior:"smooth"});}
  else return;
  e.stopPropagation();st.auto=false;st.orbOpen=panel.querySelector("[data-r40-settings]")?.open;r40Render(root);
 };
 panel.onchange=e=>{
  const b=e.target,d=b.dataset;
  if(d.r40Scope!==undefined){st.scope=b.value;active.clear();activeShape.clear();st.auto=true;st.detail=null;}
  else if(d.r40Family!==undefined){cfg.patternFamily=+b.value;const family=document.querySelector('[data-key="patternFamily"]');if(family)family.value=b.value;st.auto=false;e.stopPropagation();r40Refresh();return;}
  else if(d.r40Ordinary!==undefined)st.ordinary=b.checked;
  else if(d.r40Key!==undefined){b.checked?active.add(d.r40Key):active.delete(d.r40Key);st.auto=false;}
  else if(d.r40Shape!==undefined){b.checked?activeShape.add(d.r40Shape):activeShape.delete(d.r40Shape);st.auto=false;}
  else if(d.r40Orb!==undefined){if(b.value===""||!Number.isFinite(+b.value)||+b.value<0||+b.value>15){b.value=orbs[+d.r40Orb];return;}cfg.r40Orbs={...cfg.r40Orbs,[+d.r40Orb]:+b.value};st.orbOpen=true;e.stopPropagation();r40Refresh();return;}
  else return;
  e.stopPropagation();st.orbOpen=panel.querySelector("[data-r40-settings]")?.open;r40Render(root);
 };
 r40Paint(svg,st,rows.filter(r=>active.has(r.key)),shapeRows.filter(q=>activeShape.has(q.key)),rows);
}
function r40Mount(root,layers,main=false){
 if(!root||!layers?.length||layers.some(q=>!Array.isArray(q?.v)))return;
 let st=r40States.get(root);if(!st){const dedicated=!main&&page===60;st={main,dedicated,open:dedicated,scope:"0",auto:true,ordinary:true,selected:new Set(),shapes:new Set(),detail:null};r40States.set(root,st);}
 if(st.layers&&st.layers.map(q=>q.name).join("|")!==layers.map(q=>q.name).join("|")){const prev=st.layers[+st.scope]?.name,found=layers.findIndex(q=>q.name===prev);st.scope=found>=0?String(found):"0";st.selected.clear();st.shapes.clear();st.auto=true;st.detail=null;}
 st.layers=layers;r40Mounted.add(root);
 // Closed panels still need their toggle wired; avoid calculating on every animation frame.
 r40Render(root);
 const panel=main?root:root.querySelector(".r40Panel");
 if(!st.open&&panel)panel.onclick=e=>{if(e.target.closest('[data-r40="open"]')){st.open=true;r40Render(root);}};
}
function r40MountStack(root){if(!root)return;try{const views=JSON.parse(decodeURIComponent(root.dataset.views)),order=root.dataset.order.split(",").map(Number);r40Mount(root,order.map(i=>views[i]));}catch(e){console.warn("R40 panel",e);}}
function r40MountStacks(){document.querySelectorAll("#out .stack").forEach(r40MountStack);for(const r of r40Mounted)if(!r.isConnected)r40Mounted.delete(r);}
function r40Refresh(){for(const r of r40Mounted){if(!r.isConnected){r40Mounted.delete(r);continue;}r40Render(r);const st=r40States.get(r);if(!st.open){const p=st.main?r:r.querySelector(".r40Panel");if(p)p.onclick=e=>{if(e.target.closest('[data-r40="open"]')){st.open=true;r40Render(r);}};}}}
function r29PatternScreen(J,T,A,B,engine,ret,progress){
 const k=Math.max(0,Math.min(6,cfg.pattern??0)),modern=cfg.patternFamily!==1,ids=range(modern?10:7);
 let s=box(choose("pattern","Harita",["Natal","Transit","Progres (İkincil ilerletim)","Güneş dönüşü","Ay dönüşü","Sinastri","Kompozit"])+choose("patternFamily","Gezegen / açı ailesi",["Modern 10 · ana ve özel açılar","Klasik aile · 7 / ana açılar"])+choose("patternOrb","Kalıp orb ana profil",["1°","3°","6°","8°","10°"],2));
 let views=[{name:"Natal",v:A}],epoch=J;
 if(k===1){views=[{name:"Transit",v:B}];epoch=T;}
 if(k===3)s+=inp("srYear","Dönüş yılı",Number(cfg.srYear??p.transit.slice(-4)));
 if(k>=2&&k<=4){epoch=k===2?progress:ret(k-3);views=[{name:["Progres (İkincil ilerletim)","Güneş dönüşü","Ay dönüşü"][k-2],v:L(calc(epoch,engine))}];}
 if(k>=5){
  s+=partnerFields();
  const la=+(cfg.bl??p.lat),lo=+(cfg.bo??p.lon);if(!(Math.abs(la)<90&&Math.abs(lo)<=180))throw Error("Koordinat geçersiz");
  const j=jd(cfg.bd??p.transit,cfg.bt??p.tt,cfg.bz??p.tz),old=p;let v;
  try{p={...p,lat:la,lon:lo};v=L(calc(j,engine));}finally{p=old;}
  const [ua,ub]=relationshipTimeFlags(),RA=relationshipTimeFilter(A,ua),V=relationshipTimeFilter(v,ub);
  if(ua||ub)s+=note("Doğum saati güvenilir değil; gezegen konumları yaklaşık, eksenler ve evler dışlandı.");
  if(k===5)views=[{name:"Natal · "+relationshipPersonName(1),v:RA},{name:"Sinastri · "+relationshipPersonName(2),v:V}];
  else{s+=choose("comHouse","Ev modeli",["Bağımsız orta noktalar","Kompozit ASC ile eşit ev","Kompozit ASC ile tam burç"]);views=[{name:"Kompozit",v:compositeChart(RA,V,cfg.comHouse||0).positions}];}
 }else s+=para(stampUTC(epoch)+" UTC · "+esc(p.place));
 s+=para("Her kenar gerçek boylamdan doğrulanır. Klasik aile yalnızca yedi gezegen ve ana açılardır; modern adlar tarihsel hüküm değildir.")+studioStack(views,views.map((_,i)=>i));
 if(k<2){s+=choose("patternAspectOrb","Tekil açı orb",["Genel sabit orb","Lilly · dar (s.107/110)","Lilly · geniş (s.107)"])+r29AspectScreen(epoch,ids,cfg.patternAspectOrb??0,orb,(t,i)=>precisionPoint(t,i,engine));}
 return s;
}

function r29ProfLayers(keys,J,T,date,asc,xy,edge){
  if(!keys.has("profYear")&&!keys.has("profMonth"))return {svg:"",labels:[]};
  const prof=tlProfections(J,T,date,asc);
  if(!prof)return {svg:"",labels:["Profeksiyon: geçerli doğum saati ve hedef gerekir."]};
  let svg="",labels=[];
  for(const [key,v,r,color,name] of [["profYear",prof,edge-2,"#b06b0b","Yıllık"],["profMonth",prof.months[prof.active],edge-9,"#087d93","Aylık"]]){
    if(!keys.has(key)||!v)continue;
    const [x1,y1]=xy(v.i*30,r),[x2,y2]=xy((v.i+1)*30,r),label=name+" profeksiyon · "+v.house+". tam burç evi · "+signNames[v.i]+" / "+names[rulers[v.i]];
    svg+='<path data-profection="'+key+'" data-sign="'+v.i+'" data-house="'+v.house+'" d="M'+x1+' '+y1+' A'+r+' '+r+' 0 0 0 '+x2+' '+y2+'" fill="none" stroke="'+color+'" stroke-width="5" stroke-linecap="butt"><title>'+esc(label)+'</title></path>';
    labels.push('<span style="color:'+color+';font-weight:bold">'+esc(label)+'</span>');
  }
  return {svg,labels};
}

function timeLordScreen(J,T,asc,sect,lots){
  if(![J,T].every(Number.isFinite)||T<J)return note("Hedef doğumdan önce; zaman lordu hesaplanmaz.");
  if(birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor")return note("Doğum saati bilinmiyor; ASC, sekt ve lotlara bağlı zaman lordları hesaplanmaz.");
  let s="";
  if(birthTimeUncertain(p.birthTimeStatus))s+=note("Doğum saati yaklaşık veya belirtilmemiş: aşağıdaki zaman lordları geçici sonuçlardır.");
  s+=para("Hedef: "+stampUTC(T)+" UTC · "+esc(p.z)+" zodyak. Dönemler başlangıç dahil, bitiş hariçtir.");
  const signLord=i=>signNames[i]+" / "+names[rulers[i]];
  const displayLord=i=>i===10?"Kuzey Ay Düğümü":i===11?"Güney Ay Düğümü":body(i);
  const activeMark=(v,i)=>v===i?"★ Etkin":"";
  const prof=tlProfections(J,T,p.date,asc);
  s+=head("Yıllık ve aylık profeksiyonlar");
  if(!prof)s+=note("Yıllık profeksiyon için geçerli yükselen ve doğum tarihi gerekir.");
  else{
    const m=prof.months[prof.active];
    s+=head("Yıllık profeksiyon · "+signLord(prof.i))+
      para("Tamamlanan yaş "+prof.age+" · yaşamın "+(prof.age+1)+". yılı · "+prof.house+". tam burç evi. "+stampUTC(prof.start)+" — "+stampUTC(prof.end)+" UTC.")+
      para("Başlangıç, doğum tarihinin sabit doğum UTC farkıyla yıllık dönümü (29 Şubat, artık olmayan yılda 1 Mart). Tam burç sayımı; seçili çizim ev sisteminden bağımsızdır. Natal haritada Astrolojik Göstergeler → Profeksiyon · tam burç evleri grubundan yıllık ve aylık yayı açabilirsiniz.")+
      head("Aylık profeksiyon · "+signLord(m.i))+
      para("Aylık model: yıllık dönüm aralığını 12 eşit parçaya ayırır; bir ayda bir burç. Valens/Paulus işaret sayımı; başlangıç tarihlerinin bu eşit bölümü modern uygulama seçimidir, lunasyon veya Güneş burç giriş hesabı değildir.")+
      '<div id="tlProfections">'+table(["Ay","Tam burç evi","Burç","Yönetici","Başlangıç UTC","Bitiş UTC","Hedef"],prof.months.map((v,i)=>[v.num,v.house,signNames[v.i],body(rulers[v.i]),stampUTC(v.start),stampUTC(v.end),activeMark(prof.active,i)]))+"</div>";
  }
  s+=head("Firdaria")+box(choose("firdarNodes","Gece düğüm sırası",["Ebû Ma‘şer · Merkür’den sonra (70–75)","Alternatif · Mars’tan sonra (39–44)"]));
  const mode=[0,1].includes(cfg.firdarNodes)?cfg.firdarNodes:0;
  const f=tlFirdaria(J,T,sect,mode);
  if(!f)s+=note("Sekt belirlenemedi; Firdaria hesaplanamaz.");
  else{
    const row=f.rows[f.active],sub=row.parts[f.sub];
    s+=para((sect===1?"Gündüz":"Gece")+" · "+(sect===0&&mode===1?"Mars sonrası düğümler (alternatif)":"Ebû Ma‘şer · düğümler sonda")+
      " · 365,2422 gün/yıl · "+(f.cycle+1)+". döngü. "+(f.cycle?"75 yıl sonrası tekrar yazılım uzatmasıdır.":""));
    s+=head("Etkin: "+displayLord(row.i)+(sub?" / "+displayLord(sub.i):" · alt dönem yok"));
    s+='<div id="tlFirdaria">'+table(["Ana yönetici","Döngü yılı","Başlangıç UTC","Bitiş UTC","Hedef"],f.rows.map((v,i)=>[displayLord(v.i),(v.age-f.cycle*75)+"–"+(v.endAge-f.cycle*75),stampUTC(v.start),stampUTC(v.end),activeMark(f.active,i)]))+"</div>";
    s+=head("Firdaria alt dönemleri")+para("Ana gezegenin süresi yedi eşit parçadır. İlk alt yönetici kendisi, sonraki alt yöneticiler Kalde sırasındaki gezegenlerdir. Düğümler alt dönem almaz ve diğer alt dönemlere katılmaz.");
    s+='<div id="tlFirdariaSub">'+table(["Ana","Alt","Başlangıç UTC","Bitiş UTC","Hedef"],f.rows.flatMap((v,i)=>v.parts.length?v.parts.map((q,j)=>[displayLord(v.i),displayLord(q.i),stampUTC(q.start),stampUTC(q.end),i===f.active?activeMark(f.sub,j):""]):[[displayLord(v.i),"Alt dönem yok",stampUTC(v.start),stampUTC(v.end),activeMark(f.active,i)]]))+"</div>";
  }
  s+=head("Zodiacal Releasing · L1–L4")+box(choose("zr","Başlangıç noktası",["Şans · Valens","Ruh · Valens","Eros · modern genişletme"]));
  const kind=[0,1,2].includes(cfg.zr)?cfg.zr:0,root=tlZRRoot(lots,kind);
  if(!root)return s+note("Geçerli Şans ve seçilen lot konumu bulunamadı.");
  const context=JSON.stringify([J,T,p.z,p.engine,kind,root.i,root.fortune,root.raw]);
  if(cfg.zrContext!==context){cfg.zrContext=context;for(let l=1;l<=3;l++)delete cfg["zrLevel"+l];}
  const zr=tlZRLevels(J,T,root,[cfg.zrLevel1,cfg.zrLevel2,cfg.zrLevel3]);
  if(!zr)return s+note("Zodiacal Releasing dönemleri belirlenemedi.");
  const originLabel=["Şans","Ruh","Eros"][kind];
  s+=para(originLabel+" · natal "+signNames[root.raw]+" · hesap başlangıcı "+signNames[root.i]+
    (root.shifted?" (Şans ve Ruh aynı burç: Valens IV.4 gereği Ruh başlangıcı bir burç ileri alınır; natal lot değişmez).":"."));
  s+=para("Valens: 360 gün/yıl, 30 gün/ay, L3 birimi 2,5 gün, L4 birimi 5 saat. Alt düzey 12 burcu bitirirse karşıt burçtan devam eder (bağ çözülmesi). Üst dönem sonunda kesilir."+
    (kind===2?" Eros Valens IV.4'teki iki temel lotun dışındaki modern kullanım seçeneğidir.":"")+
    (zr.cycle?" 211 yıllık ilk toplamın ötesini tekrar etmek yazılım uzatmasıdır.":""));
  const chain=[];
  s+='<div id="tlZR">';
  for(let l=0;l<4;l++){
    const {rows,active,chosen}=zr.levels[l];const picked=rows[chosen];chain.push(signNames[picked.i]);
    s+=head("L"+(l+1)+" · "+chain.join(" → "))+ (l<3?choose("zrLevel"+(l+1),"Alt dönemleri aç",["Hedef tarih / ilk dönem",...rows.map(v=>signNames[v.i]+" · "+stampUTC(v.start))]):"");
    if(active<0)s+=para("Açılan üst dönem hedef tarihi içermiyor.");
    s+='<div class="zrTable">'+table(["Burç","Yönetici","Şans’a göre ev","Başlangıç UTC","Bitiş UTC","Durum"],rows.map((v,i)=>{
      const h=tlFortuneHouse(v.i,root.fortune);
      return [signNames[v.i],body(rulers[v.i]),h+([1,4,7,10].includes(h)?" · açısal":""),stampUTC(v.start),stampUTC(v.end),[activeMark(active,i),v.bond?"Bağ çözülmesi":v.opposite?"Karşıt burç":"",v.cut?"Üst sınır":"",i===chosen&&l<3?"Açık":""].filter(Boolean).join(" · ")];
    }))+"</div>";
  }
  s+="</div>";
  return s;
}

// R34 screen adapter: independent Vedik ayanamsha; only classical grahas,
// Rahu/Ketu and Lagna in the divisional chart. Avoid Ceres/Ketu index collision.
const R34_VI=[0,1,4,2,5,3,6,10,11,29];
const R34_VN=["Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn","Rahu","Ketu","Ascendant"];
function r34Nm(i){return i===10?"Rahu":i===11?"Ketu":names[i];}
function r34House(x,asc){const a=r34Sign(x),b=r34Sign(asc);return a===null||b===null?"—":r34Mod(a-b,12)+1;}
function r34Pos(x){
 const s=r34Sign(x);if(s===null)return "—";
 // Do not round across an actual nakshatra / varga border.
 const z=Math.max(0,Math.min(107999,Math.floor((x-s*30)*3600)));
 return signNames[s]+" "+Math.floor(z/3600)+"° "+pad(Math.floor(z/60)%60)+"′ "+pad(z%60)+"″";
}
// Nominal guide boundaries use integer arcseconds, rather than truncating
// a binary floating approximation to e.g. 3°20′ as 3°19′59″.
function r34PadaLabel(index){
 const v=index*12000,s=Math.floor(v/108000),z=v%108000;
 return signNames[s]+" "+Math.floor(z/3600)+"° "+pad(Math.floor(z/60)%60)+"′ 00″";
}
function r34Circular(W,d){
 // Use local classical glyphs and options. The shared svgLayers adapter merges
 // global Western aspect/layer options and cannot be used for a Varga chart.
 const n=names.slice(),g=glyph.slice(),c=colors.slice();
 n[10]="Rahu";n[11]="Ketu";g[11]="☋";c[11]="#704eb1";
 return ringSvg({layers:[{name:"D"+d+" · Vedik",v:W}],list:range(7).concat([10,11]),glyph:g,names:n,signs,element,colors:c,aspect:false,orb:0,labels:true,rounded:false,view:{retro:false}});
}
function r34Grid(res,asc,d){
 const sa=r34Sign(asc),rows=range(12).map(s=>{
  const list=R34_VI.map((i,k)=>({i,v:res[i]})).filter(q=>q.v?.sign===s);
  return '<div style="border:1px solid #aab6cc;border-radius:4px;padding:7px;min-height:64px"><b>'+signNames[s]+(sa!==null?' · '+(r34Mod(s-sa,12)+1)+'. ev':'')+'</b>'+list.map(q=>'<div style="font-size:12px;color:'+(q.i===11?'#704eb1':colors[q.i]||'#38547a')+'">'+esc(r34Nm(q.i))+' '+(Math.floor(q.v.degree*1e4)/1e4).toFixed(4).replace(".",",")+'°</div>').join("")+'</div>';
 });
 return '<div id="r34VargaChart" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px">'+rows.join("")+'</div>';
}
// R35 · explicit Rao/Parasara AV tables (ch.12 tables 19–26), source order
// Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Lagna.
// Offsets are 1-based inclusive houses, never ecliptic degrees.
const R35_AV_IDS=[0,1,4,2,5,3,6,29];
const R35_AV_TOTAL=[48,49,39,54,56,52,39,49];
const R35_AV_RULES=[
 [[1,2,4,7,8,9,10,11],[3,6,10,11],[1,2,4,7,8,9,10,11],[3,5,6,9,10,11,12],[5,6,9,11],[6,7,12],[1,2,4,7,8,9,10,11],[3,4,6,10,11,12]],
 [[3,6,7,8,10,11],[1,3,6,7,9,10,11],[2,3,5,6,10,11],[1,3,4,5,7,8,10,11],[1,2,4,7,8,10,11],[3,4,5,7,9,10,11],[3,5,6,11],[3,6,10,11]],
 [[3,5,6,10,11],[3,6,11],[1,2,4,7,8,10,11],[3,5,6,11],[6,10,11,12],[6,8,11,12],[1,4,7,8,9,10,11],[1,3,6,10,11]],
 [[5,6,9,11,12],[2,4,6,8,10,11],[1,2,4,7,8,9,10,11],[1,3,5,6,9,10,11,12],[6,8,11,12],[1,2,3,4,5,8,9,11],[1,2,4,7,8,9,10,11],[1,2,4,6,8,10,11]],
 [[1,2,3,4,7,8,9,10,11],[2,5,7,9,11],[1,2,4,7,8,10,11],[1,2,4,5,6,9,10,11],[1,2,3,4,7,8,10,11],[2,5,6,9,10,11],[3,5,6,12],[1,2,4,5,6,7,9,10,11]],
 [[8,11,12],[1,2,3,4,5,8,9,11,12],[3,4,6,9,11,12],[3,5,6,9,11],[5,8,9,10,11],[1,2,3,4,5,8,9,10,11],[3,4,5,8,9,10,11],[1,2,3,4,5,8,9,11]],
 [[1,2,4,7,8,10,11],[3,6,11],[3,5,6,10,11,12],[6,8,9,10,11,12],[5,6,11,12],[6,11,12],[3,5,6,11],[1,3,4,6,10,11]],
 [[3,4,6,10,11,12],[3,6,10,11,12],[1,3,6,10,11],[1,2,4,6,8,10,11],[1,2,4,5,6,7,9,10,11],[1,2,3,4,5,8,9],[1,3,4,6,10,11],[3,6,10,11]]
];
const R35_RASI_MULT=[7,10,8,4,10,6,7,8,9,5,11,12],R35_GRAHA_MULT=[5,5,8,5,10,7,5];
const R35_PAIRS=[[0,7],[1,6],[2,5],[8,11],[9,10]];
const r35Sum=x=>x.reduce((a,b)=>a+b,0);
function r35AVRow(v){return Array.isArray(v)&&v.length===12&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=8);}
function r35Trikona(row){
 if(!r35AVRow(row))return null;
 const v=row.slice();
 for(let i=0;i<4;i++){const ids=[i,i+4,i+8],m=Math.min(...ids.map(j=>v[j]));for(const j of ids)v[j]-=m;}
 return v;
}
function r35CoOwned(row,occupied){
 if(!r35AVRow(row)||!Array.isArray(occupied)||occupied.length!==12||!occupied.every(x=>typeof x==='boolean'))return null;
 const v=row.slice();
 for(const [a,b] of R35_PAIRS){
  if(!v[a]||!v[b]||occupied[a]&&occupied[b])continue;
  if(!occupied[a]&&!occupied[b])v[a]=v[b]=v[a]===v[b]?0:Math.min(v[a],v[b]);
  else{const x=occupied[a]?a:b,y=occupied[a]?b:a;v[y]=v[y]<=v[x]?0:v[x];}
 }
 return v;
}
function r35Pinda(row,signs){
 if(!r35AVRow(row)||!Array.isArray(signs)||signs.length!==7||!signs.every(x=>Number.isInteger(x)&&x>=0&&x<12))return null;
 const rasi=r35Sum(row.map((x,i)=>x*R35_RASI_MULT[i])),graha=r35Sum(signs.map((x,i)=>row[x]*R35_GRAHA_MULT[i]));
 return {rasi,graha,total:rasi+graha};
}
function r35Ashtakavarga(longitudes,occupancy=0){
 if(!Array.isArray(longitudes)||longitudes.length!==8||!longitudes.every(r34Valid)||![0,1].includes(occupancy))return null;
 const signs=longitudes.map(r34Sign),occupied=Array.from({length:12},(_,i)=>signs.slice(0,occupancy?8:7).includes(i));
 const pav=R35_AV_RULES.map(refs=>refs.map((offsets,i)=>Array.from({length:12},(_,j)=>+offsets.includes(r34Mod(j-signs[i],12)+1))));
 const bav=pav.map(refs=>Array.from({length:12},(_,j)=>r35Sum(refs.map(r=>r[j]))));
 const totals=bav.map(r35Sum);
 if(totals.some((x,i)=>x!==R35_AV_TOTAL[i]))return null;
 const sav=Array.from({length:12},(_,j)=>r35Sum(bav.slice(0,7).map(row=>row[j])));
 if(r35Sum(sav)!==337)return null;
 const trikona=bav.map(r35Trikona),reduced=trikona.map(row=>r35CoOwned(row,occupied)),pindas=reduced.map(row=>r35Pinda(row,signs.slice(0,7)));
 return {signs,occupied,occupancy,pav,bav,totals,sav,trikona,reduced,pindas};
}
// Rao §10.2–3 and BPHS 8, 26; only full sign-based planetary aspects.
// Graha IDs use global body IDs, not Rao's order; nodes have no agreed Graha profile here.
function r35GrahaDrishti(i,sign){
 if(!Number.isInteger(sign)||sign<0||sign>11||!Number.isInteger(i)||i<0||i>6)return null;
 return [6,...({4:[3,7],5:[4,8],6:[2,9]}[i]||[])].map(a=>(sign+a)%12).sort((a,b)=>a-b);
}
function r35RashiDrishti(sign){
 if(!Number.isInteger(sign)||sign<0||sign>11)return null;
 return Array.from({length:12},(_,i)=>i).filter(j=>j!==sign&&(sign%3===2?j%3===2:j%3===1-sign%3&&![1,11].includes(r34Mod(j-sign,12))));
}
// BPHS ch.27.1,7 & Raman ex.3,14–15,52. Longitudes are sidereal;
// angular axes are geometric ASC/MC and antipodes, NOT whole-sign cusps.
const R35_EXALT=[10,33,298,165,95,357,200];
const R35_NATURAL_RANK=[7,6,2,3,4,5,1];
function r35VirupaArc(a,b){
 if(!r34Valid(a)||!r34Valid(b))return null;
 const d=Math.abs(a-b);return Math.min(d,360-d)/3;
}
function r35StrengthParts(longitudes,asc,mc){
 if(!Array.isArray(longitudes)||longitudes.length!==7||!longitudes.every(r34Valid))return null;
 const axes=r34Valid(asc)&&r34Valid(mc)?[r34Mod(mc+180),mc,r34Mod(mc+180),r34Mod(asc+180),r34Mod(asc+180),mc,asc]:null;
 return longitudes.map((x,i)=>({uchcha:r35VirupaArc(x,r34Mod(R35_EXALT[i]+180)),naisargika:60*R35_NATURAL_RANK[i]/7,dig:axes?r35VirupaArc(x,axes[i]):null,powerless:axes?.[i]??null}));
}

// R35 · shared auditable calculations, separate views; native source profiles.
function r35AVScreen(V){
 const occupancy=cfg.r35AVOccupancy===1?1:0,view=Number.isInteger(cfg.r35AVView)&&cfg.r35AVView>=0&&cfg.r35AVView<=3?cfg.r35AVView:0,selected=Number.isInteger(cfg.r35AVBody)&&cfg.r35AVBody>=0&&cfg.r35AVBody<8?cfg.r35AVBody:0;
 const a=r35Ashtakavarga(R35_AV_IDS.map(i=>V[i]),occupancy),nm=R35_AV_IDS.map(r34Nm);
 if(!a)return note("Ashtakavarga katkılarının tamamı doğrulanamadı. Eksik veya toplamı tutmayan tablo gösterilmez.");
 let s=box(choose("r35AVView","Görünüm",["BAV / SAV özeti","PAV kaynak katkıları","Shodhana indirgemeleri","Pinda"]));
 s+=para("Rao · §12.2–7 (BPHS 66–69 geleneği). D1 burçları. 1 = olumlu katkı (rekha), 0 = katkı yok (bindu); diğer kitaplarda işaret adları ters olabilir. Rahu/Ketu katkı tablosu yok.");
 if(view===0){
  s+='<div id="r35AVSummary">'+head("Bhinna ve Sarva Ashtakavarga")+para("Ham 7 gezegen BAV toplamı: "+r35Sum(a.sav)+" / 337 · Lagna 49 ayrı, SAV içine katılmaz.")+table(["Burç","Ev",...nm,"SAV"],[...signNames.map((n,k)=>[n,r34House(k*30,V[29]),...a.bav.map(row=>row[k]),a.sav[k]+bar(a.sav[k]*2)]),["Toplam","—",...a.totals,r35Sum(a.sav)]])+'</div>';
 }
 if(view===1){
  s+=box(choose("r35AVBody","Hedef",nm));
  const rows=a.pav[selected];
  s+='<div id="r35PAV">'+head(nm[selected]+" · Prastara Ashtakavarga")+table(["Kaynak",...signNames,"Toplam"],[...rows.map((row,k)=>[nm[k]+" · "+signNames[a.signs[k]],...row,r35Sum(row)]),["BAV",...a.bav[selected],a.totals[selected]]])+'</div>';
 }
 if(view===2||view===3){
  s+=box(choose("r35AVOccupancy","İndirgemede dolu burç",["7 klasik gezegen (metin kuralı)","7 gezegen + Lagna (Rao örnek 22 uyumu)"]));
  s+=para("Sadece indirgeme için: "+(occupancy?"Lagna da dolu sayılır.":"Yalnız klasik 7 gezegen doluluk oluşturur.")+" Ham BAV/SAV değişmez. Rahu/Ketu ve dış gezegenler dahil değil.");
 }
 if(view===2){
  s+=box(choose("r35AVBody","Hedef",nm));
  s+='<div id="r35Shodhana">'+head(nm[selected]+" · Trikona → Ekadhipatya")+table(["Burç","Dolu","BAV","Trikona","SoAV"],signNames.map((n,k)=>[n,a.occupied[k]?"Evet":"Hayır",a.bav[selected][k],a.trikona[selected][k],a.reduced[selected][k]]))+'</div>'+para("Üçlülerde minimum çıkarılır. Ortak yöneticilikte, sıfır veya iki dolu burç varsa değişiklik yok; iki boş pozitif burçta eşitse sıfır, farklıysa düşük sayı; bir dolu burçta boş değer düşük/eşitse sıfır, yüksekse dolu değeri.");
 }
 if(view===3){
  s+='<div id="r35Pinda">'+head("Sodhya Pinda · 7 klasik gezegen")+table(["Gezegen","Rashi Pinda","Graha Pinda","Toplam"],a.pindas.slice(0,7).map((q,i)=>[nm[i],q.rasi,q.graha,q.total]))+para("Rashi çarpanları (Koç→Balık): "+R35_RASI_MULT.join(", ")+". Graha çarpanları (Güneş→Satürn): "+R35_GRAHA_MULT.join(", ")+".")+'</div>'+note("Rao Tablo 28–29 çarpanları uygulanır. Alıştırma 22'nin yayımlanmış Rashi Pinda satırlarında aritmetik tutarsızlık bulunmuştur; basılı sonuçlara zorla eşitlenmez.");
 }
 return s;
}
function r35DrishtiScreen(V){
 const ids=[0,1,4,2,5,3,6,10,11],mode=cfg.r35Drishti===1?1:0,asc=r34Sign(V[29]);
 let s=box(choose("r35Drishti","Bakış sistemi",["Graha · tam gezegen bakışı","Rashi · burç bakışı"]));
 s+=para(mode?"BPHS 8, Rao §10.3 · öncü–sabit (komşu hariç), değişken–değişken. Karşılıklıdır.":"Rao §10.2 · yedi klasik gezegen 7.; Mars 4/8, Jüpiter 5/9, Satürn 3/10. Yönlüdür; hassas boylam gücü/Drik Bala veya Batı orb açısı değildir. Düğümlerin graha bakışı bu profilde hesaplanmaz.");
 return s+'<div id="r35Drishti">'+table(["Gösterge","Kaynak burç","Bakılan burçlar","Evler","Bakılan cisimler"],ids.map(i=>{
  const z=r34Sign(V[i]),d=mode?r35RashiDrishti(z):r35GrahaDrishti(i,z);
  return [r34Nm(i),z===null?"—":signNames[z],d?d.map(j=>signNames[j]).join(", "):"—",d&&asc!==null?d.map(j=>r34Mod(j-asc,12)+1).join(", "):"—",d?ids.filter(j=>d.includes(r34Sign(V[j]))).map(r34Nm).join(", ")||"—":"—"];
 }))+'</div>';
}
// R36 — Raman, Graha and Bhava Balas: source-specific, no unverified total.
// Body order Su Mo Ma Me Ju Ve Sa. All longitudes valid [0,360), never coerce missing.
const R36_D=[1,2,3,7,9,12,30],R36_IDS=R35_AV_IDS.slice(0,7);
const R36_LORD=[2,5,3,1,0,3,5,2,4,6,6,4],R36_MOOL=[4,1,0,5,8,6,10];
const R36_NAT=[
 [null,1,1,0,1,-1,-1],
 [1,null,0,1,0,0,0],
 [1,1,null,-1,1,0,0],
 [1,-1,0,null,0,1,0],
 [1,1,1,-1,null,-1,0],
 [-1,-1,0,1,0,null,1],
 [-1,-1,-1,1,0,1,null]
];
const R36_VALUES=[1.875,3.75,7.5,15,22.5],R36_REL=['Büyük düşman','Düşman','Nötr','Dost','Büyük dost'];
const r36Mod=(x,n=360)=>{const r=x%n;return r<0?r+n:r===0?0:r;};
const r36Valid=v=>Array.isArray(v)&&v.length===7&&v.every(r34Valid);
const r36Signed=x=>r36Mod(x+180)-180;
const r36Array=f=>Array.from({length:7},(_,i)=>f(i));
const r36Sum=x=>x.every(Number.isFinite)?x.reduce((a,b)=>a+b,0):null;
function r36Relations(v){
 if(!r36Valid(v))return null;
 const signs=v.map(r34Sign);
 return r36Array(i=>r36Array(j=>{
  if(i===j)return null;
  const offset=r36Mod(signs[j]-signs[i],12),temp=[1,2,3,9,10,11].includes(offset)?1:-1;
  return {natural:R36_NAT[i][j],temp,combined:R36_NAT[i][j]+temp};
 }));
}
function r36Sthana(v,asc,mc){
 const rel=r36Relations(v),base=r35StrengthParts(v,asc,mc);if(!rel||!base)return null;
 const lagna=r34Sign(asc);
 return v.map((x,i)=>{
  const parts=R36_D.map(n=>{
   const sign=r34Varga(x,n).sign,lord=R36_LORD[sign],self=i===lord,moola=n===1&&sign===R36_MOOL[i];
   const score=moola?45:self?30:R36_VALUES[rel[i][lord].combined+2];
   return {n,sign,lord,score,relation:moola?'Moolatrikona':self?'Kendi burcu':R36_REL[rel[i][lord].combined+2]};
  });
  const parity=[1,5].includes(i)?1:0,sign=parts[0].sign,d9=parts[4].sign;
  const ojayugma=15*((sign%2===parity?1:0)+(d9%2===parity?1:0));
  const kendra=lagna===null?null:[60,30,15][r36Mod(sign-lagna,12)%3];
  const drekkana=r34Part(x,sign*30,30,3).index===[0,2,0,1,0,2,1][i]?15:0;
  const saptavargaja=r36Sum(parts.map(q=>q.score));
  return {...base[i],parts,saptavargaja,ojayugma,kendra,drekkana,sthana:r36Sum([base[i].uchcha,saptavargaja,ojayugma,kendra,drekkana])};
 });
}
function r36Nathonnata(H){
 if(!Number.isFinite(H))return null;
 const day=(180-Math.abs(r36Signed(H)))/3,night=60-day;
 return [day,night,night,60,day,day,night];
}
function r36Paksha(v,mercury=0){
 if(!r36Valid(v)||![0,1,2].includes(mercury))return null;
 const d=r36Mod(v[1]-v[0]),light=Math.min(d,360-d)/3,dark=60-light,bright=d>=84&&d<276;
 return {elongation:d,bright,values:[dark,2*(bright?light:dark),dark,mercury===0?null:mercury===1?light:dark,light,light,dark]};
}
// Ancient count calibrated by Raman Article 63 and independently his 1918 example.
const R36_EPOCH=2388478.5; // 1827-05-02 midnight UTC (verified below by tests)
const R36_ORDER=[6,4,2,0,5,3,1];
function r36Ahargana(day,offset){
 if(!day||!Number.isFinite(day.day0)||!Number.isFinite(offset)||!Number.isInteger(day.weekday)||day.weekday<0||day.weekday>6)return null;
 const elapsed=day.day0+offset-R36_EPOCH,days=Math.round(elapsed),A=714404096641+days;
 if(Math.abs(elapsed-days)>1e-7||!Number.isSafeInteger(A)||A<1||r36Mod(A-1,7)!==day.weekday)return null;
 const year=r36Mod(Math.floor(A/360)*3,7),month=r36Mod(Math.floor(A/30)*2,7),week=day.weekday;
 return {A,year,month,week,abda:r36Array(i=>i===year?15:0),masa:r36Array(i=>i===month?30:0),vara:r36Array(i=>i===week?45:0)};
}
function r36SolarTime(J,day,offset){
 if(!day||![J,day.rise,day.set,day.next].every(Number.isFinite)||!(day.rise<=J&&J<day.next&&day.rise<day.set&&day.set<day.next)||!Number.isInteger(day.weekday)||day.weekday<0||day.weekday>6)return null;
 const isDay=J<day.set,a=isDay?day.rise:day.set,b=isDay?day.set:day.next;
 const third=J>=a+2*(b-a)/3?2:J>=a+(b-a)/3?1:0;
 const ruler=(isDay?[3,0,6]:[1,5,2])[third],tribhaga=r36Array(i=>i===4||i===ruler?60:0);
 // Equal one-clock-hour intervals from local sunrise, not R31 unequal hours.
 let h=Math.floor((J-day.rise)*24);
 if(h>=0&&h<24){while(h<23&&J>=day.rise+(h+1)/24)h++;while(h>0&&J<day.rise+h/24)h--;}
 const horaLord=h>=0&&h<24?R36_ORDER[r36Mod(R36_ORDER.indexOf(day.weekday)+h,7)]:null;
 return {isDay,third,ruler,tribhaga,horaLord,horaIndex:horaLord===null?null:h,hora:horaLord===null?null:r36Array(i=>i===horaLord?60:0),...r36Ahargana(day,offset)};
}
const R36_KRANTI=[362,341,299,236,150,52];
function r36Kranti(x){
 if(!r34Valid(x))return null;
 const h=r36Mod(x,180),a=Math.min(h,180-h),k=Math.min(6,Math.floor(a/15));
 const arc=R36_KRANTI.slice(0,k).reduce((a,b)=>a+b,0)+(k===6?0:R36_KRANTI[k]*(a-15*k)/15);
 return (x<180?1:-1)*arc/60;
}
function r36Ayana(v){
 if(!r36Valid(v))return null;
 return v.map((x,i)=>{
  const kranti=r36Kranti(x),effective=[1,6].includes(i)?-kranti:i===3?Math.abs(kranti):kranti;
  return {kranti,bala:(24+effective)*60/48*(i===0?2:1)};
 });
}
function r36WarCandidates(v){
 if(!r36Valid(v))return null;
 const out=[];for(let i=2;i<7;i++)for(let j=i+1;j<7;j++){
  const distance=Math.abs(r36Signed(v[j]-v[i]));if(distance<1)out.push({i,j,distance});
 }
 return out;
}
function r36Drishti(d,source){
 if(!Number.isFinite(d)||d<0||d>=360||!Number.isInteger(source)||source<0||source>6)return null;
 let q=d<30?0:d<60?(d-30)/2:d<90?d-60+15:d<120?(120-d)/2+30:d<150?150-d:d<180?(d-150)*2:d<300?(300-d)/2:0;
 if(source===2&&((d>=90&&d<120)||(d>=210&&d<240)))q+=15;
 if(source===4&&((d>=120&&d<150)||(d>=240&&d<270)))q+=30;
 if(source===6&&((d>=60&&d<90)||(d>=270&&d<300)))q+=45;
 return q;
}
function r36Drik(v,mercury=0){
 if(!r36Valid(v)||![0,1,2].includes(mercury))return null;
 const elong=r36Mod(v[1]-v[0]),signs=[-1,elong>0&&elong<180?1:elong===0||elong===180?null:-1,-1,mercury===0?null:mercury===1?1:-1,1,1,-1];
 const matrix=r36Array(i=>r36Array(j=>{
  if(i===j)return 0;
  const q=r36Drishti(r36Mod(v[i]-v[j]),j);
  return q===0?0:signs[j]===null?null:q*signs[j];
 }));
 return {matrix,signs,values:matrix.map(row=>{const t=r36Sum(row);return t===null?null:t/4;})};
}
function r36Cheshta(trueLon,mean,seeghra){
 if(![trueLon,mean,seeghra].every(r34Valid))return null;
 // shortest circular midpoint; opposite positions have no unique midpoint.
 const arc=r36Signed(mean-trueLon);if(Math.abs(arc)===180)return null;
 const mid=r36Mod(trueLon+arc/2),kendra=Math.abs(r36Signed(seeghra-mid));
 return {mid,kendra,bala:kendra/3};
}
function r36KalaTotals(k){
 if(!k||!k.solar||!k.paksha||!k.ayana||!k.sun||!Array.isArray(k.wars)||k.wars.length||k.paksha.values[3]===null)return null;
 const z=k.solar;const rows=r36Array(i=>r36Sum([k.sun.values[i],k.paksha.values[i],z.tribhaga?.[i],z.abda?.[i],z.masa?.[i],z.vara?.[i],z.hora?.[i],k.ayana[i]?.bala,0]));
 return rows.every(Number.isFinite)?rows:null;
}
function r36KalaAt(J,v,engine,profile,mercury){
 if(!r36Valid(v)||!Number.isFinite(J))return null;
 let sun=null,trop=null,solar=null;const lon=Number(profile.lon),lat=Number(profile.lat);
 if(Number.isFinite(lon)&&Math.abs(lon)<=180){
  try{const eq=checkedEphemeris(J,0,engine,2048),H=r36Signed(sw.swe_sidtime(J)*15+lon-eq[0]);sun={H,values:r36Nathonnata(H)};}catch{}
 }
 try{trop=R36_IDS.map(i=>checkedEphemeris(J,i,engine)[0]);}catch{}
 if(Number.isFinite(lat)&&Math.abs(lat)<90&&Number.isFinite(lon)&&Math.abs(lon)<=180){
  try{const offset=r31Offset(profile.date,profile.zone);const h=r31HoursAt(J,engine,lon,lat,offset);if(h)solar={...r36SolarTime(J,h.day,offset),day:h.day};}catch{}
 }
 const k={sun,trop,ayana:r36Ayana(trop),solar,paksha:r36Paksha(v,mercury),wars:r36WarCandidates(v)};
 return {...k,totals:r36KalaTotals(k)};
}

// R37: Raman / Sripati classical mean-table & disc-diameter profile.
// Consistent mean daily motions reconstructed from Tables IV–IX (degrees/day).
// Order Sun, Mars, Jupiter, Saturn, Mercury-Seeghra, Venus-Seeghra.
const R37_EPOCH=2415020.5-76/360; // 1900-01-01 00:00 Ujjain local mean time (76 E).
const R37_MEAN_RATE=Object.freeze([.985602655,.5240194,.08309633,.03343936,4.092318,1.6021464]);
const R37_MEAN_EPOCH=Object.freeze([257.4568,270.22,220.04,236.74,164,328.51]);
const R37_DISC=Object.freeze([null,null,9.4,6.6,190.4,16.6,158]);
const R37_MIN=Object.freeze([5,6,5,7,6.5,5.5,5]);
const r37Numeric7=v=>Array.isArray(v)&&v.length===7&&v.every(Number.isFinite);
function r37MeanAt(J){
 if(!Number.isFinite(J))return null;
 const elapsed=J-R37_EPOCH;
 // Proleptic Gregorian local mean date at 76 E, independent of user's timezone.
 const year=new Date((J+76/360-2440587.5)*86400000).getUTCFullYear();
 // Deliberately bounded classical extension; no astronomical long-term accuracy claim.
 if(!Number.isInteger(year)||year<1800||year>2100)return null;
 const t=year-1900,correction=[0,0,-(3.33+.0067*t),5+.001*t,6.67-.00133*t,-(5+.0001*t)];
 const model=R37_MEAN_RATE.map((r,i)=>r36Mod(R37_MEAN_EPOCH[i]+elapsed*r+correction[i]));
 const [s,ma,ju,sa,me,ve]=model;
 return {year,elapsed,correction,model,era:year>=1900&&year<=2000,mean:[s,null,ma,s,ju,s,sa],see:[null,null,s,me,s,ve,s]};
}
function r37CheshtaAt(J,v){
 if(!r36Valid(v))return null;
 const q=r37MeanAt(J);if(!q)return null;
 // Raman 1918 and Jain 1981 use their published sidereal true longitude directly
 // with the same 1900 table; it is a classical convention, not modern orbital elements.
 const rows=r36Array(i=>i<2?{mean:q.mean[i],see:null,real:v[i],mid:null,kendra:null,bala:0,notApplicable:true}:
  {mean:q.mean[i],see:q.see[i],real:v[i],...(r36Cheshta(v[i],q.mean[i],q.see[i])??{mid:null,kendra:null,bala:null})});
 return {...q,rows,values:rows.map(r=>r.bala)};
}
function r37PreKala(k){
 if(!k?.solar||!k?.paksha||!k?.sun)return null;
 const z=k.solar;
 return r36Array(i=>r36Sum([k.sun.values?.[i],k.paksha.values?.[i],z.tribhaga?.[i],z.abda?.[i],z.masa?.[i],z.vara?.[i],z.hora?.[i]]));
}
function r37Yuddha(v,base){
 if(!r36Valid(v))return null;
 const pairs=r36WarCandidates(v),values=Array(7).fill(0),detail=[];
 if(!pairs.length)return {pairs:detail,values,complete:true,reason:null};
 const count=Array(7).fill(0);for(const {i,j} of pairs){count[i]++;count[j]++;}
 for(const {i,j,distance} of pairs){
  const diameter=Math.abs(R37_DISC[i]-R37_DISC[j]);
  let reason=null;
  // Sources specify lesser longitude, but do not resolve equality, seam, or
  // overlapping wars. Fail closed there rather than invent winners or double-count.
  if(count[i]>1||count[j]>1)reason='Çoklu/örtüşen gezegen savaşı';
  else if(v[i]===v[j])reason='Eşit boylam; galip belirsiz';
  else if(Math.abs(v[i]-v[j])>180)reason='0°/360° geçişi; kaynak galibi tanımlamıyor';
  else if(!Array.isArray(base)||base.length!==7||![base[i],base[j]].every(Number.isFinite))reason='Sthana/Dig/Hora öncesi güç eksik';
  else if(!(diameter>0))reason='Disk farkı geçersiz';
  if(reason){values[i]=values[j]=null;detail.push({i,j,distance,diameter,winner:null,loser:null,delta:null,reason});continue;}
  const winner=v[i]<v[j]?i:j,loser=winner===i?j:i,delta=Math.abs(base[i]-base[j])/diameter;
  if(!Number.isFinite(delta)){values[i]=values[j]=null;detail.push({i,j,distance,diameter,winner:null,loser:null,delta:null,reason:'Bölme sonucu geçersiz'});continue;}
  values[winner]=delta;values[loser]=-delta;
  detail.push({i,j,distance,diameter,winner,loser,delta,base1:base[i],base2:base[j],reason:null});
 }
 const complete=detail.every(x=>x.reason===null);
 return {pairs:detail,values,complete,reason:complete?null:'Bir veya daha fazla savaş sonucu belirsiz'};
}
function r37Kala(v,sthana,k){
 if(!r36Valid(v)||!Array.isArray(sthana)||sthana.length!==7||!k)return null;
 const pre=r37PreKala(k),base=r36Array(i=>r36Sum([sthana[i]?.sthana,sthana[i]?.dig,pre?.[i]]));
 const war=r37Yuddha(v,base);
 const row=r36Array(i=>r36Sum([pre?.[i],k.ayana?.[i]?.bala,war?.values[i]]));
 // All-or-none aggregate. If any war ambiguity or time component missing do not
 // offer a full partial ranking of Kala or Shadbala.
 const totals=war?.complete&&r37Numeric7(row)?row:null;
 return {...k,pre,base,war,totals};
}
function r37Combine(sthana,dig,kala,cheshta,naisargika,drik){
 if(![sthana,dig,kala,cheshta,naisargika,drik].every(r37Numeric7))return null;
 const rows=r36Array(i=>{
  const total=sthana[i]+dig[i]+kala[i]+cheshta[i]+naisargika[i]+drik[i],rupa=total/60,required=R37_MIN[i],ratio=rupa/required;
  return {total,rupa,required,ratio,adequate:rupa>=required};
 });
 if(rows.some(x=>![x.total,x.rupa,x.ratio].every(Number.isFinite)))return null;
 return rows.map(x=>({...x,rank:1+rows.filter(y=>y.ratio>x.ratio).length}));
}
function r37StrengthAt(J,v,asc,mc,engine,profile,mercury,extended=false){
 if(!r36Valid(v)||!Number.isFinite(J)||![0,1].includes(engine)||![0,1,2].includes(mercury)||!profile||typeof profile!=="object")return null;
 const sthana=r36Sthana(v,asc,mc),k=r36KalaAt(J,v,engine,profile,mercury),kala=r37Kala(v,sthana,k),cheshta=r37CheshtaAt(J,v),drik=r36Drik(v,mercury);
 const eraAllowed=cheshta&&(cheshta.era||extended===true),why=[];
 if(r37Unknown(profile))why.push('Kesin doğum zamanı gerekli');
 if(mercury===0)why.push('Merkür doğası belirlenmeli');
 if(!cheshta)why.push('Cheshta için klasik tablo tarih sınırı dışında');
 else if(!eraAllowed)why.push('1900–2000 dışı klasik tablo uzatımı; açık onay gerekli');
 if(!kala?.totals)why.push('Kala veya Yuddha bileşeni eksik/belirsiz');
 if(!r37Numeric7(sthana?.map(x=>x.sthana))||!r37Numeric7(sthana?.map(x=>x.dig)))why.push('Sthana / Dig verisi eksik');
 if(!r37Numeric7(drik?.values))why.push('Drik bileşeni eksik/belirsiz');
 if(cheshta&&!r37Numeric7(cheshta.values))why.push('Cheshta bileşeni eksik/belirsiz');
 const result=why.length?null:r37Combine(sthana.map(x=>x.sthana),sthana.map(x=>x.dig),kala.totals,cheshta.values,sthana.map(x=>x.naisargika),drik.values);
 return {sthana,kala,cheshta,drik,result,why};
}
function r37Unknown(profile){return !profile||profile.birthTimeStatus!=="Biliniyor"||birthTimeUncertain(profile.birthTimeStatus);}

// R39 · Bhava Bala — Raman IX §§124–133, Jain VIII. Separate from planet Drik.
const R39_TYPES=['Nara (insan)','Jalachara (su)','Chatushpada (dört ayaklı)','Keeta (Akrep)'];
const R39_ZERO=[7,10,4,1],R39_WEIGHTS=[.25,.25,.25,1,1,.25,.25];
// A tiny negative difference can round to 360 in binary floating point.
const r39Mod=x=>{const r=r36Mod(x);return r===360?0:r;};
function r39Madhya(asc,mc){
 if(![asc,mc].every(r34Valid))return null;
 const axes=[asc,r39Mod(mc+180),r39Mod(asc+180),mc,asc];
 const arcs=axes.slice(0,4).map((x,i)=>r39Mod(axes[i+1]-x));
 // Degenerate or reversed cardinal axis geometry is not a usable Sripati chart.
 if(arcs.some(x=>x<=1e-9||x>=180-1e-9)||Math.abs(arcs.reduce((a,b)=>a+b,0)-360)>1e-7)return null;
 const mid=axes.slice(0,4).flatMap((x,i)=>[0,1,2].map(k=>r39Mod(x+arcs[i]*k/3)));
 const start=mid.map((x,i)=>{const prev=mid[(i+11)%12];return r39Mod(prev+r39Mod(x-prev)/2);});
 return {mid,start,arcs};
}
function r39Type(x){
 if(!r34Valid(x))return null;
 const s=r34Sign(x);
 if(s===7)return 3;
 if([3,11].includes(s)||(s===9&&x>=285))return 1;
 if([0,1,4].includes(s)||(s===8&&x>=255)||(s===9&&x<285))return 2;
 return 0;
}
function r39Dig(h,x){
 const type=r39Type(x);
 if(!Number.isInteger(h)||h<1||h>12||type===null)return null;
 const d=Math.abs(h-R39_ZERO[type]);
 return {type,value:10*Math.min(d,12-d)};
}
function r39Bhava(v,asc,mc,totals=null){
 if(!r36Valid(v))return null;
 const geom=r39Madhya(asc,mc);if(!geom)return null;
 // Raman §132 footnote: Mercury is always positive in HOUSE aspects only.
 const elong=r39Mod(v[1]-v[0]),moon=elong>0&&elong<180?1:elong===0||elong===180?null:-1;
 const signs=[-1,moon,-1,1,1,1,-1],haveTotals=r37Numeric7(totals);
 const rows=geom.mid.map((mid,i)=>{
  const sign=r34Sign(mid),lord=R36_LORD[sign],dig=r39Dig(i+1,mid),lordBala=haveTotals?totals[lord]:null;
  const angles=v.map(x=>r39Mod(mid-x)),raw=angles.map((d,j)=>r36Drishti(d,j));
  const aspects=raw.map((q,j)=>!Number.isFinite(q)?null:q===0?0:signs[j]===null?null:q*signs[j]*R39_WEIGHTS[j]);
  const drik=r36Sum(aspects),positive=drik===null?null:aspects.filter(x=>x>0).reduce((a,b)=>a+b,0),negative=drik===null?null:aspects.filter(x=>x<0).reduce((a,b)=>a+b,0);
  const total=r36Sum([lordBala,dig.value,drik]);
  return {house:i+1,mid,start:geom.start[i],sign,lord,type:dig.type,lordBala,dig:dig.value,angles,raw,aspects,positive,negative,drik,total,rupa:total===null?null:total/60,rank:null};
 });
 // No misleading rank when a house is missing a component.
 if(rows.every(x=>Number.isFinite(x.total)))for(const r of rows)r.rank=1+rows.filter(x=>x.total>r.total).length;
 return {geometry:geom,signs,rows,complete:rows.every(x=>Number.isFinite(x.total))};
}
function r39BhavaScreen(V,mc,J,mercury,extended){
 const v=R36_IDS.map(i=>V[i]),nm=R36_IDS.map(r34Nm),fmt=x=>Number.isFinite(x)?x.toFixed(3):"—";
 let s=head("Bhava Bala · Ev gücü")+para("B. V. Raman IX §124–133; V. P. Jain VIII. 12 evin gerçek sideral Sripati merkezleri hesaplanır. Bu hesap, ana haritanın ev sisteminden bağımsızdır. 60 Virupa = 1 Rupa.");
 if(r37Unknown(p))return s+note("Ev güçleri için kesin doğum zamanı gerekli.");
 const geom=r39Madhya(V[29],mc);
 if(!geom)return s+note("Sripati eksen geometrisi geçersiz veya eksik. Ev güçleri hesaplanamaz.");
 const f=r37StrengthAt(J,v,V[29],mc,E2,p,mercury,extended),r=r39Bhava(v,V[29],mc,f?.result?.map(x=>x.total));
 if(!r)return s+note("Yedi klasik gezegenin konumları doğrulanamadı.");
 s+='<div id="r39Bhava">'+table(["Ev","Bhava-madhya","Sandhi (başlangıç)","Yönetici","Yönetici gücü","Yön gücü","Açı gücü","Toplam Virupa","Rupa","Sıra"],r.rows.map(x=>[x.house,r34Pos(x.mid),r34Pos(x.start),nm[x.lord],fmt(x.lordBala),fmt(x.dig),fmt(x.drik),fmt(x.total),fmt(x.rupa),x.rank??"—"]))+'</div>';
 if(!r.complete)s+=note("Tam Bhava Bala ve sıralama kapalı: "+(f?.why?.length?f.why.join(" · "):"Açı veya yönetici gücü belirsiz")+". Bağımsız bileşenler gösterilir; eksik değer sıfır sayılmaz.");
 if(f?.result&&!f.cheshta.era)s+=note("Shadbala klasik tablo uzatımı açık; 1800–2100 için yayımlanmış tam kapsam kabulü yok.");
 s+= '<details class="rcNotes" id="r39Drik"><summary>Ev açı gücü ve yön ayrıntıları</summary>'+table(["Ev","Burç türü",...nm,"Olumlu","Olumsuz","Net"],r.rows.map(x=>[x.house,R39_TYPES[x.type],...x.aspects.map(fmt),fmt(x.positive),fmt(x.negative),fmt(x.drik)]))+'</details>';
 s+=para("Ev yön gücü: insan/su/dört ayaklı/Akrep sınıfı, ev başına 10 Virupa. Yönetici, ev merkezinin bulunduğu burcun klasik yöneticisidir. Ev açı gücünde Merkür ve Jüpiter tam, diğerleri (özel açılar dahil) dörtte bir ağırlıkla alınır. Merkür yalnız ev açısında daima olumlu; yönetici Shadbala hesabında seçilen Merkür doğası aynen korunur. Ay büyüyen/küçülen; tam kavuşum/karşıtlıkta sıfır dışı katkı belirsiz.");
 return s+para("Sıra yalnız eksiksiz ve yuvarlanmamış ev toplamlarıyla hesaplanır. Bu geleneksel nicel güç göstergesidir; gerçekleşecek olay veya başarı garantisi değildir.");
}

// R41 — Raman X §§136–139 and Jain IX. Same Uchcha and five-planet Cheshta
// as existing Raman/Sripati calculations; luminary values are Ishta/Kashta ONLY.
const R41_DASHA_TO_STRENGTH=Object.freeze([null,5,0,1,2,null,4,6,3]);
const r41Power=x=>Number.isFinite(x)&&x>=0&&x<=60;
function r41Pair(uchcha,cheshta){
 if(!r41Power(uchcha)||!r41Power(cheshta))return null;
 const ishta=Math.sqrt(uchcha*cheshta),kashta=Math.sqrt((60-uchcha)*(60-cheshta));
 const excess=ishta-kashta,comparison=Math.abs(uchcha+cheshta-60)<=1e-12?0:uchcha+cheshta>60?1:-1;
 return {uchcha,cheshta,ishta,kashta,excess,comparison};
}
function r41Luminaries(tropSun,sidSun,sidMoon){
 if(![tropSun,sidSun,sidMoon].every(r34Valid))return null;
 const sunKendra=Math.abs(r36Signed(tropSun+90)),moonKendra=Math.abs(r36Signed(sidMoon-sidSun));
 return {sunKendra,moonKendra,sun:sunKendra/3,moon:moonKendra/3};
}
function r41FromInputs(v,tropSun,cheshta){
 if(!r36Valid(v)||!Array.isArray(cheshta)||cheshta.length!==7)return null;
 const u=r35StrengthParts(v,null,null),l=r41Luminaries(tropSun,v[0],v[1]);
 if(!u||!l||!cheshta.slice(2).every(r41Power))return null;
 const movement=[l.sun,l.moon,...cheshta.slice(2)];
 const rows=u.map((a,i)=>r41Pair(a.uchcha,movement[i]));
 if(rows.some(x=>x===null))return null;
 return {rows,tropSun,...l};
}
function r41At(J,v,engine,profile,extended=false){
 const fail=reason=>({ok:false,reason,rows:null});
 if(!Number.isFinite(J)||![0,1].includes(engine)||!r36Valid(v))return fail('Yedi gezegen boylamı veya efemeris girdisi eksik/geçersiz.');
 if(r37Unknown(profile))return fail('Kesin doğum zamanı gerekli; yaklaşık referans anı kesin Phala değeri olarak sunulmaz.');
 const model=r37CheshtaAt(J,v);
 if(!model)return fail('Klasik hareket modeli 1800–2100 tarih aralığı dışında.');
 if(!model.era&&extended!==true)return fail('1900–2000 dışındaki klasik model uzatımı için açık seçim gerekli.');
 let tropSun=null;
 try{const q=checkedEphemeris(J,0,engine,0);tropSun=r34Valid(q[0])?q[0]:null;}catch{}
 if(tropSun===null)return fail('Seçilen efemeriste tropikal Güneş boylamı doğrulanamadı.');
 const out=r41FromInputs(v,tropSun,model.values);
 if(!out)return fail('Uchcha/Cheshta verisi eksik veya 0–60 Virupa aralığı dışında; toplam uydurulmaz.');
 return {ok:true,...out,model,extended:!model.era};
}
const r41ScreenFmt=x=>Number.isFinite(x)?x.toFixed(3):"—";
const r41Cmp=x=>x.comparison===0?"Eşit":x.comparison>0?"Ishta > Kashta":"Kashta > Ishta";
function r41ExtentChoice(){
 return box(choose("r37Extended","Klasik tablo kapsamı",["1900–2000 · varsayılan kaynak dönemi","1800–2100 · açık klasik uzatım"]));
}
function r41Screen(V,J){
 let s=head("Ishta Phala / Kashta Phala · 0–60 Virupa")+para("Raman X §§136–139 (örnek 60–63) · Jain IX, s.62–64. Ishta = √(Uchcha × Cheshta); Kashta = √((60 − Uchcha) × (60 − Cheshta)).")+r41ExtentChoice();
 s+=para("Bu iki geleneksel gösterge ayrı ayrı hesaplanır; toplamları zorunlu olarak 60 değildir. Yüzde, olay olasılığı veya kesin öngörü olarak kullanılmaz. Rahu ve Ketu bu yedi-klasik-gezegen modelinde yoktur.");
 const v=R36_IDS.map(i=>V[i]),q=r41At(J,v,E2,p,cfg.r37Extended===1),fmt=r41ScreenFmt,nm=R36_IDS.map(r34Nm);
 if(!q.ok)return s+note(q.reason);
 if(q.extended)s+=note("Açık klasik uzatım · 1900–2000 dışı; bu dönem gerçek yayımlanmış örneklerle bütünüyle kabul edilmemiştir.");
 s+='<div id="r41Phala">'+table(["Gezegen","Uchcha","Cheshta (Phala)","Ishta Phala","Kashta Phala","Fark I − K","Karşılaştırma"],q.rows.map((x,i)=>[nm[i],fmt(x.uchcha),fmt(x.cheshta),fmt(x.ishta),fmt(x.kashta),fmt(x.excess),r41Cmp(x)]))+'</div>';
 s+='<details class="rcNotes" id="r41Luminaries"><summary>Güneş ve Ay · özel Cheshta hesabı</summary>'+table(["Gösterge","Boylam / ayırma","Kendra","Virupa"],[[nm[0],"Tropikal Güneş "+deg(q.tropSun)+" + 90°",deg(q.sunKendra),fmt(q.sun)],[nm[1],"Sideral Ay − Güneş (kısa yay)",deg(q.moonKendra),fmt(q.moon)]])+para("Yedi gezegenin Uchcha Bala değeri seçili sideral D1 boylamından; Mars, Merkür, Jüpiter, Venüs ve Satürn Cheshta değeri mevcut Raman/Sripati 1900 ortalama hareket modelinden alınır. Güneş ve Ay'ın burada kullanılan özel Phala değeri Shadbala toplamına EKLENMEZ.")+'</details>';
 return s+para("Evler, ASC ve MC bu konumsal Phala hesabına girmez. Merkür doğası, Kala, Yuddha veya Bhava puanı gerekmez. Yalnız hesap göstergesidir; Dasha/Bhukti olay hükmü, Shadbala toplamı veya sağlık/başarı olasılığı değildir.")+para('Kaynaklar: <a href="https://astrojyotish.info/pdf/graha-bhava-balas.pdf#page=107" target="_blank" rel="noopener noreferrer">B. V. Raman, Graha and Bhava Balas, X</a> · <a href="https://pdfcoffee.com/jyotishtext-book-for-shadbala-and-bhavabalavp-jain-pdf-free.html" target="_blank" rel="noopener noreferrer">V. P. Jain, bölüm IX</a>.');
}
function r41Dasha(V,J,levels){
 if(!Array.isArray(levels)||levels.length!==5)return "";
 const q=r41At(J,R36_IDS.map(i=>V[i]),E2,p,cfg.r37Extended===1),fmt=r41ScreenFmt;
 let s='<details id="r41Dasha" class="rcNotes"><summary>Seçili dönem yöneticileri · Ishta / Kashta Phala</summary>'+r41ExtentChoice()+para("Natal göstergeler; seçili dal, hedef zamanda etkin olmayan dönem de olabilir. Dönem tarihleri veya sonuçları bu puanla değiştirilmez.");
 if(!q.ok)return s+note(q.reason)+'</details>';
 if(q.extended)s+=note("Açık klasik tablo uzatımı; tüm tarihlerde kaynak kabulü yok.");
 const labels=["Mahadasha","Antardasha","Pratyantardasha","Sookshma","Prana"];
 s+=table(["Düzey","Yönetici","Ishta","Kashta","Fark"],levels.map(({chosen},i)=>{
  const k=chosen?.k,j=R41_DASHA_TO_STRENGTH[k],r=Number.isInteger(j)?q.rows[j]:null;
  return [labels[i],R34_LORDS[k]??"—",r?fmt(r.ishta):"—",r?fmt(r.kashta):"—",r?fmt(r.excess):"—"];
 }));
 return s+para("Rahu/Ketu için —: bu kaynak profili kapsamında hesaplanmaz. Aynı natal Phala motoru Shadbala → Ishta/Kashta görünümünde ayrıntılıdır.")+'</details>';
}

function r37ShadbalaScreen(V,mc,J){
 const v=R36_IDS.map(i=>V[i]),q=r36Sthana(v,V[29],mc),fmt=x=>Number.isFinite(x)?x.toFixed(3):"—",nm=R36_IDS.map(r34Nm);
 if(!q)return note("Shadbala bileşenleri için gereken gezegen konumları eksik.");
 const view=[0,1,2,3,4,5,6,7].includes(cfg.r36View)?cfg.r36View:0,mercury=[1,2].includes(cfg.r36Mercury)?cfg.r36Mercury:0;
 let s=head("Shadbala · Raman / Sripati profili (Virupa)")+para("60 Virupa = 1 Rupa. B. V. Raman, Graha and Bhava Balas, böl. III–X. Parashara'nın farklı katsayıları bu yöntemle karıştırılmaz.")
 +box(choose("r36View","Görünüm",["Sthana / Dig / Naisargika","Yedi Varga ayrıntısı","Kala (zaman)","Drik (yönlü açı)","Cheshta (hareket)","Shadbala toplamı","Bhava Bala (12 ev gücü)","Ishta / Kashta Phala"]));
 if(view===7)return s+r41Screen(V,J);
 if(!r34Valid(V[29]))return s+note("Geçerli kesin Lagna olmadan ev temelli hesap üretilmez. Ishta / Kashta Phala görünümü ev ekseni kullanmaz.");
 if(view===0){
  s+='<div id="r35Strength">'+table(["Gezegen","Uchcha","Saptavargaja","Ojayugma","Kendra","Drekkana","Sthana","Dig","Naisargika"],q.map((x,i)=>[nm[i],fmt(x.uchcha),fmt(x.saptavargaja),fmt(x.ojayugma),fmt(x.kendra),fmt(x.drekkana),fmt(x.sthana),fmt(x.dig),fmt(x.naisargika)]))+'</div>';
  s+=para("Sthana = beş konumsal bileşenin toplamı. Kendra tam burçtan; Dig gerçek sideral ASC/MC ve karşıt eksenlerden bulunur.");
 }
 if(view===1){
  const k=Number.isInteger(cfg.r36Body)&&cfg.r36Body>=0&&cfg.r36Body<7?cfg.r36Body:0,rel=r36Relations(v);
  s+=box(choose("r36Body","Gezegen",nm))+'<div id="r36Vargas">'+table(["Varga","Burç","Yönetici","İlişki","Virupa"],q[k].parts.map(x=>["D"+x.n,signNames[x.sign],nm[x.lord],x.relation,fmt(x.score)]))+para("Saptavargaja: "+fmt(q[k].saptavargaja))+'</div>';
  s+=table(["Diğer gezegen","Doğal","Geçici","Birleşik"],rel[k].flatMap((x,i)=>x?[[nm[i],x.natural,x.temp,x.combined]]:[]))+para("Geçici dostluk D1'de göreli 2,3,4,10,11,12. Birleşik ilişki doğal ve geçici puanın toplamı. Raman burç temelli Moolatrikona (yalnız D1): 45; kendi burcu 30; büyük dost/dost/nötr/düşman/büyük düşman 22,5/15/7,5/3,75/1,875.");
 }
 if([2,3,5,6].includes(view))s+=box(choose("r36Mercury","Merkür doğası (kaynakta eşlik koşulu)",["Belirlenmedi · bağımlı değerler boş","Olumlu · kullanıcı seçimi","Olumsuz · kullanıcı seçimi"]));
 if(view===2){
  const k=r37Kala(v,q,r36KalaAt(J,v,E2,p,mercury));
  if(!k)return s+note("Kala verileri eksik.");
  const z=k.solar;
  if(z)s+=para("Güneş doğuşu "+stampUTC(z.day.rise)+" UTC · batış "+stampUTC(z.day.set)+" UTC · "+(z.isDay?"gündüz":"gece")+" "+(z.third+1)+". bölüm · Hora "+(z.horaIndex===null?"—":z.horaIndex+1)+" · Ahargana "+(z.A??"—")+".");
  else s+=note("Yerel doğuş/batış sınırları doğrulanamadı; ilgili puanlar boş. Kutup bölgelerinde sahte güneş doğuşu veya 12 saatlik gün kullanılmaz.");
  if(k.sun)s+=para("Güneş görünür saat açısı: "+fmt(k.sun.H)+"° · Nathonnata yerel görünür güneş zamanı.");
  s+='<div id="r36Kala">'+table(["Gezegen","Nathonnata","Paksha","Tribhaga","Abda","Masa","Vara","Hora","Ayana","Yuddha","Kala (Virupa)"],nm.map((n,i)=>[n,fmt(k.sun?.values[i]),fmt(k.paksha?.values[i]),fmt(z?.tribhaga[i]),fmt(z?.abda?.[i]),fmt(z?.masa?.[i]),fmt(z?.vara?.[i]),fmt(z?.hora?.[i]),fmt(k.ayana?.[i]?.bala),fmt(k.war?.values[i]),fmt(k.totals?.[i])]))+'</div>';
  s+=para("Hora: doğuştan eşit 60 dakikalık saatler (R31 eşit olmayan gezegen saatleri değildir). Abda/Masa: 360/30 günlük Raman Ahargana, 02.05.1827 epoku. Ayana: tropikal boylamdan klasik 15° Kranti tablosu, göksel enlem dikkate alınmaz. Paksha Ay eşiği 84° dâhil / 276° hariç; Ay puanı iki kat.");
  if(k.war?.pairs.length){
   s+='<div id="r37War">'+head("Yuddha · gezegen savaşı")+table(["Çift","Boylam farkı","Disk farkı (yay saniyesi)","Galip","Kazanç / kayıp","Durum"],k.war.pairs.map(x=>[nm[x.i]+"–"+nm[x.j],fmt(x.distance)+"°",fmt(x.diameter),x.winner===null?"—":nm[x.winner],x.delta===null?"—":"+"+fmt(x.delta)+" / −"+fmt(x.delta),x.reason??"Raman / Jain"]))+'</div>';
   s+=para("Beş klasik gezegen; boylam farkı 1°’den küçük. Sthana + Dig + Kala (Hora’ya kadar) farkı / klasik disk çapı farkı. Ayana hariç. Küçük boylamlı galibe eklenir, diğerinden aynı miktar çıkarılır.");
   if(!k.war.complete)s+=note("Savaş sonucu belirsiz: Kala ve tam Shadbala toplamı kapalı.");
  }
  else s+=para("Beş klasik savaş gezegeni arasında 1°'den küçük boylam teması yok; Yuddha düzeltmesi sıfır.");
  if(!k.totals)s+=note("Kala toplamı için tüm zaman bileşenleri, açık Merkür doğası ve çözülmüş Yuddha gerekir.");
  else s+=para("Kala toplamı yalnız bu açık Merkür doğası ve dokuz eksiksiz bileşen için geçerlidir; tam Shadbala değildir.");
 }
 if(view===3){
  const d=r36Drik(v,mercury);
  s+='<div id="r36Drik">'+table(["Hedef / Kaynak",...nm,"Drik (Σ / 4)"],d.matrix.map((row,i)=>[nm[i],...row.map((x,j)=>i===j?"—":fmt(x)),fmt(d.values[i])]))+'</div>';
  s+=para("Satırlar etkilenen, sütunlar etkileyen gezegenlerdir. Hedef − kaynak boylamı, 0–360°; Sripati parça fonksiyonu ve özel Mars/Jüpiter/Satürn ekleri. Olumlu/olumsuz yönlü puanlar / 4. Ay doğası burada büyüyen/küçülen (tam kavuşum/karşıtlıkta belirsiz). Batı açı orbu değildir.");
 }
 if(view===4){
  const c=r37CheshtaAt(J,v);
  s+=head("Kişisel Cheshta · kaynak ortalama hareket modeli");
  if(c){
   s+='<div id="r37PersonalCheshta">'+table(["Gezegen","Gerçek","Ortalama","Seeghrochcha","Kendra","Virupa"],c.rows.map((x,i)=>[nm[i],fmt(x.real),fmt(x.mean),fmt(x.see),fmt(x.kendra),x.notApplicable?"— (toplama 0)":fmt(x.bala)]))+'</div>';
   s+=para("76° doğu Ujjain yerel ortalama gece yarısı, 01.01.1900. Geçen gün "+fmt(c.elapsed)+" · Referans yılı "+c.year+". Raman IV–IX tablolarının tutarlı hareket katsayıları ve Jain dönem düzeltmeleri; gerçek boylam seçili Vedik ayanamşadan. Anlık hız, retro etiketi veya modern oskülatör elemanları değil.");
   if(!c.era)s+=note("1900–2000 dışı klasik model uzatımıdır. Doğrulanan örnekler 1918 ve 1981; tam güç toplamı için ayrıca açık uzatım seçimi gerekir.");
  }else s+=note("Klasik ortalama hareket modelinin uygulama aralığı 1800–2100. Bu tarih için kişisel Cheshta verilmez.");
  const names=[2,3,4,5,6],mean=[266.34,181.23,66.91,181.23,111.23],real=[229.50,181.52,84.01,171.16,124.39],see=[181.23,174.49,181.23,158.35,181.23];
  s+='<details class="rcNotes" id="r36Cheshta"><summary>Raman 1918 · kaynak kontrol örneği</summary>'+table(["Gezegen","Gerçek","Ortalama","Seeghrochcha","Kendra","Virupa"],names.map((i,j)=>{const r=r36Cheshta(real[j],mean[j],see[j]);return [nm[i],fmt(real[j]),fmt(mean[j]),fmt(see[j]),fmt(r.kendra),fmt(r.bala)];})) + para("Bu tablo doğum haritanız değil, kaynak kontrol örneğidir.")+'</details>';
 }
 if(view===6){
  const extended=cfg.r37Extended===1;
  s+=box(choose("r37Extended","Klasik tablo kapsamı",["1900–2000 · varsayılan kaynak dönemi","1800–2100 · açık klasik uzatım"]));
  return s+r39BhavaScreen(V,mc,J,mercury,extended);
 }
 if(view===5){
  const extended=cfg.r37Extended===1;
  s+=box(choose("r37Extended","Klasik tablo kapsamı",["1900–2000 · varsayılan kaynak dönemi","1800–2100 · açık klasik uzatım"]));
  const f=r37StrengthAt(J,v,V[29],mc,E2,p,mercury,extended);
  if(f?.result){
   const st=f.sthana,cl=f.kala,ce=f.cheshta,dr=f.drik,rows=f.result;
   s+='<div id="r37Total">'+head("Tam Shadbala toplamı · Raman / Sripati")+table(["Gezegen","Sthana","Dig","Kala","Cheshta","Naisargika","Drik","Virupa","Rupa","Gerekli Rupa","Oran %","Sıra"],rows.map((x,i)=>[nm[i],fmt(st[i].sthana),fmt(st[i].dig),fmt(cl.totals[i]),fmt(ce.values[i]),fmt(st[i].naisargika),fmt(dr.values[i]),fmt(x.total),fmt(x.rupa),fmt(x.required),fmt(x.ratio*100)+"%",x.rank]))+'</div>';
   s+=para("Raman §121–122: altı güç işaretli toplanır; 60 Virupa = 1 Rupa. Oran = Rupa / kaynakta gereken Rupa. Sıra yuvarlanmamış oran üzerinden. Güneş ve Ay için Cheshta bu profilde uygulanmaz (0); Ayana ve Paksha yeniden eklenmez.");
   if(!ce.era)s+=note("Açık kullanıcı seçimiyle klasik tablo uzatımı (1800–2100). Bu tarih aralığı için yayımlanmış tam örnek kabulü yok.");
  }else s+=note("Tam Shadbala toplamı gösterilemiyor: "+(f?.why.join(" · ")||"Gerekli veriler eksik")+". Eksik değer sıfır kabul edilmez.");
 }
 return s+para("Tam Shadbala toplamı ayrı 'Shadbala toplamı' görünümündedir. Klasik kaynak profili koşulludur; farklı Parashara katsayıları veya fiziksel hız modeliyle aynı değildir. — eksik, belirsiz ya da uygulanmaz.");
}

// R38: source-profiled D1 yoga formation; no predictive claims or automatic full-strength verdicts.
// App body order: Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn.
const R38_IDS=Object.freeze([0,1,2,3,4,5,6]);
const R38_LORD=Object.freeze([4,3,2,1,0,2,3,4,5,6,6,5]);
const R38_EX=Object.freeze([0,1,5,11,9,3,6]);
const R38_COMB_D=Object.freeze([null,12,14,10,17,11,16]);
const R38_COMB_R=Object.freeze([null,12,12,8,8,11,16]);
const R38_KENDRA=Object.freeze([0,3,6,9]);
const R38_KAR8=Object.freeze(['AK','AmK','BK','MK','PiK','PK','GK','DK']);
const R38_KAR7=Object.freeze(['AK','AmK','BK','MK/PK','PiK','GK','DK']);
const R38_KARNAME={AK:'Atma · benlik',AmK:'Amatya · danışman',BK:'Bhratri · kardeş',MK:'Matri · anne',PiK:'Pitri · baba',PK:'Putra · çocuk',GK:'Gnati · akraba',DK:'Dara · eş','MK/PK':'Matri/Putra · anne ve çocuk'};
const r38Mod12=x=>((x%12)+12)%12;
const r38Kendra=(a,b)=>R38_KENDRA.includes(r38Mod12(a-b));
const r38Dist=(a,b)=>Math.abs(r36Signed(a-b));
const r38Valid=v=>Array.isArray(v)&&v.length===7&&v.every(r34Valid);
function r38Combust(v,spd,i){
 if(!r38Valid(v)||!R38_IDS.includes(i)||i===0)return null;
 const sep=r38Dist(v[i],v[0]),d=R38_COMB_D[i],r=R38_COMB_R[i],speed=spd?.[i];
 // Santhanam commentary longitude belts; missing or exact stationary velocity
 // with unequal direct/retro limits must not give a false definite result.
 const limit=d===r?d:!Number.isFinite(speed)||speed===0?null:speed<0?r:d;
 const combust=limit!==null?sep<=limit:sep<=Math.min(d,r)?true:sep>Math.max(d,r)?false:null;
 return {sep,limit,combust,direct:d,retro:r};
}
function r38Natural(v,mercury){
 if(!r38Valid(v)||![0,1,2].includes(mercury))return null;
 const d=r34Mod(v[1]-v[0]);
 return [-1,d===0||d===180?null:d<180?1:-1,mercury===0?null:mercury===1?1:-1,1,-1,1,-1];
}
function r38Karaka(v,rahu,mode=0){
 if(!r38Valid(v)||![0,1].includes(mode)||mode===1&&!r34Valid(rahu))return null;
 const ids=mode===1?[...R38_IDS,10]:R38_IDS,roles=mode===1?R38_KAR8:R38_KAR7;
 const rank=ids.map(i=>{const x=i===10?rahu:v[i],inside=x-r34Sign(x)*30;return {i,x,inside,advance:i===10?30-inside:inside,d9:r34Varga(x,9)?.sign??r34Sign(r34Varga(x,9)?.longitude)};}).sort((a,b)=>b.advance-a.advance||a.i-b.i);
 // A 1e-9° numerical equality guard only (3.6 microarcseconds).
 // Full-precision rank, not rounded screen DMS; shared role and following vacancy.
 const rows=roles.map(role=>({role,members:[]}));
 for(let n=0;n<rank.length;){let end=n+1;while(end<rank.length&&Math.abs(rank[end].advance-rank[n].advance)<=1e-9)end++;
  rows[n].members=rank.slice(n,end);n=end;}
 const near=[];for(let k=1;k<rank.length;k++){const d=rank[k-1].advance-rank[k].advance;if(d>1e-9&&d<=1/3600)near.push([rank[k-1].i,rank[k].i]);}
 return {mode,rank,rows,near,ak:rows[0].members.length===1?rows[0].members[0]:null};
}
function r38Yoga(v,asc,spd=[],mercury=0,gajaMode=0,kemaMode=0){
 if(!r38Valid(v)||!r34Valid(asc)||![0,1,2].includes(mercury)||![0,1,2].includes(gajaMode)||![0,1].includes(kemaMode))return null;
 const s=v.map(r34Sign),a=r34Sign(asc),house=i=>r38Mod12(s[i]-a)+1,L=h=>R38_LORD[(a+h-1)%12],same=(i,j)=>s[i]===s[j],look=(i,j)=>i!==j&&r35GrahaDrishti(i,s[i]).includes(s[j]),rel=(i,j)=>i!==j&&(same(i,j)||look(i,j)&&look(j,i)||R38_LORD[s[i]]===j&&R38_LORD[s[j]]===i);
 const aspect=(i,j)=>same(i,j)?'Aynı burç':look(i,j)&&look(j,i)?'Karşılıklı Graha Drishti':'Karşılıklı yönetim';
 const natural=r38Natural(v,mercury),comb=R38_IDS.map(i=>r38Combust(v,spd,i)),dignity=R38_IDS.map(i=>{const ix=R35_AV_IDS.indexOf(i),own=R38_LORD[s[i]]===i,ex=s[i]===R38_EX[i],fall=s[i]===(R38_EX[i]+6)%12;
  return {own,ex,fall,enemy:!own&&!ex&&R36_NAT[ix][R35_AV_IDS.indexOf(R38_LORD[s[i]])]===-1};});
 const rows=[];
 const add=(id,name,family,status,ids,why,source)=>rows.push({id,name,family,status,ids:[...new Set(ids)],why,source});
 const cfg=(ok)=>ok?'Oluşum':'Yok';
 const impair=i=>[comb[i]?.combust===true?'Yanık':comb[i]?.combust===null?'Yanıklık belirsiz':null,dignity[i].fall?'Düşüş':dignity[i].enemy?'Doğal düşman burcu':null].filter(Boolean);
 const afflicted=(i)=>R38_IDS.filter(j=>j!==i&&same(i,j)&&natural[j]===-1);
 const effect=(ids)=>ids.flatMap(i=>[...impair(i),...(afflicted(i).length?['Malefik eşliği']:[])].map(x=>r34Nm(i)+': '+x));
 const flank=(center,d)=>R38_IDS.filter(i=>i>1&&r38Mod12(s[i]-s[center])===d);
 // BPHS lunar and solar side combinations; each family mutually exclusive as named here.
 for(const [center,group,labels] of [[1,'Ay',['Sunapha','Anapha','Durudhara']],[0,'Güneş',['Vesi','Vosi','Ubhayachari']]]){
  const left=flank(center,1),right=flank(center,11),cases=[[left.length>0&&!right.length,left,'2. burç tek taraf'],[right.length>0&&!left.length,right,'12. burç tek taraf'],[!!left.length&&!!right.length,[...left,...right],'2. ve 12. burç birlikte']];
  cases.forEach(([ok,ids,rule],n)=>add(labels[n],labels[n],group,cfg(ok),ids,[rule],'BPHS Ay/Güneş yogaları · Rao §11.2–3'));
 }
 const adjacent=[...flank(1,1),...flank(1,11)],join=flank(1,0),ascAngles=R38_IDS.filter(i=>i!==1&&r38Kendra(s[i],a)),moonAngles=R38_IDS.filter(i=>i>1&&r38Kendra(s[i],s[1]));
 const extraKema=kemaMode===1&&(moonAngles.length||r38Kendra(s[1],a));
 const cancel=[...(join.length?['Ay ile klasik gezegen']:[]),...(ascAngles.length?['Lagna açılarında Ay dışında gezegen']:[]),...(kemaMode===1&&moonAngles.length?['Ay açısında klasik gezegen']:[]),...(kemaMode===1&&r38Kendra(s[1],a)?['Ay Lagna açısında']:[])];
 add('Kemadruma','Kemadruma','Ay',adjacent.length?'Yok':cancel.length||extraKema?'İptal':'Oluşum',[...adjacent,...join,...ascAngles,...(kemaMode?moonAngles:[])],adjacent.length?['Ay komşu burcunda gezegen']:cancel.length?cancel:['Ay çevresi ve seçili açı iptal koşulları boş'],kemaMode?'Rao + Phaladeepika 6.5 yorum ek koşulları':'Rao §11.3.4');
 const budha=same(0,2),bw=impair(2);add('BudhaAditya','Budha Aditya','Güneş',!budha?'Yok':comb[2].combust===null?'Belirsiz':bw.length?'Zayıflatıcı var':'Oluşum',[0,2],['Güneş ve Merkür aynı burç',...(budha?bw:[])],'Rao §11.2.4');
 add('ChandraMangala','Chandra Mangala','Ay',cfg(same(1,4)),[1,4],['Ay ve Mars aynı burç'],'Rao §11.3.5');
 add('GuruMangala','Guru Mangala','Diğer',cfg(same(4,5)||r38Mod12(s[4]-s[5])===6),[4,5],['Mars ve Jüpiter aynı veya karşı burç'],'Rao §11.6');
 const angleMoon=r38Kendra(s[5],s[1]),angleAsc=r38Kendra(s[5],a),angle=angleMoon||(gajaMode===1&&angleAsc);
 const supporters=R38_IDS.filter(i=>i!==5&&(same(i,5)||look(i,5))&&natural[i]===1),unknown=R38_IDS.filter(i=>i!==5&&(same(i,5)||look(i,5))&&natural[i]===null),jBad=impair(5);
 let gStatus=!angle?'Yok':comb[5].combust===true||dignity[5].fall||dignity[5].enemy?'İptal':!supporters.length?unknown.length?'Belirsiz':'Yok':comb[5].combust===null?'Belirsiz':'Oluşum';
 if(gajaMode===2){
  const w=effect([1,5]);gStatus=!angleMoon?'Yok':w.length?'Zayıflatıcı var':'Oluşum';
  add('GajaKesari','Gaja Kesari','Diğer',gStatus,[1,5],['Ay ve Jüpiter karşılıklı kendra; Raman geometrik tanımı',...(angleMoon?w:[])],'Raman · 300 Combinations #1, s.13–16');
 }else add('GajaKesari','Gaja Kesari','Diğer',gStatus,[5,...supporters,...unknown],[(angleMoon?'Ay açısı var':'Ay açısı yok')+', '+(angleAsc?'Lagna açısı var':'Lagna açısı yok'),supporters.length?'Olumlu destek: '+supporters.map(r34Nm).join(', '):unknown.length?'Destek doğası belirsiz':'Olumlu destek yok',...jBad],gajaMode?'BPHS 36.3–4 (Santhanam)':'Rao §11.6');
 for(const [i,n] of [[4,'Ruchaka'],[2,'Bhadra'],[5,'Hamsa'],[3,'Malavya'],[6,'Sasa']]){
  const ok=r38Kendra(s[i],a)&&(dignity[i].own||dignity[i].ex),warn=effect([i]);
  // Text distinguishes geometric formation from magnitude; not blanket cancellation.
  add(n,n,'Mahapurusha',!ok?'Yok':comb[i].combust===null?'Belirsiz':warn.length?'Zayıflatıcı var':'Oluşum',[i],['Ev '+house(i)+' · '+signNames[s[i]],...(ok?warn:[])],'Phaladeepika 6.1; Rao §11.4');
 }
 // Cross-lord associations: de-duplicate by physical planet pair; list all house-pair reasons.
 const pairRows=(g,h)=>{const out=new Map();for(const x of g)for(const y of h){const i=L(x),j=L(y);if(i===j||!rel(i,j))continue;
  const k=[i,j].sort((a,b)=>a-b).join('-'),old=out.get(k)??{ids:[i,j],pairs:new Set(),why:aspect(i,j)};old.pairs.add([x,y].sort((a,b)=>a-b).join('–'));out.set(k,old);}return [...out.values()];};
 const raj=pairRows([1,4,7,10],[1,5,9]);
 for(const x of raj){const hs=[...x.pairs];add('Raja:'+x.ids.slice().sort().join('-'),hs.includes('9–10')?'Raja · Dharma-Karmadhipati':'Raja','Yönetici','Aday',x.ids,[x.why,hs.join(', ')+' ev yöneticileri',...effect(x.ids)],'Rao §11.7.1–2');}
 if(!raj.length)add('Raja','Raja','Yönetici','Yok',[],['Ayrı kendra/trikona yöneticilerinde ilişki yok'],'Rao §11.7.1');
 // Single-lord kendra/trikona identity is displayed separately, not a fabricated pair.
 for(const i of R38_IDS){const k=[4,7,10].filter(h=>L(h)===i),tr=[5,9].filter(h=>L(h)===i);if(k.length&&tr.length)add('Yogakaraka:'+i,'Yogakaraka','Yönetici','Aday',[i],[k.join('/')+' kendra ve '+tr.join('/')+' trikona aynı yönetici',...effect([i])],'Rao §13.2');}
 // Legacy broad Dhana candidate remains labelled, not presented as full canonical Dhana.
 const dhan=pairRows([2,11],[5,9]);
 for(const x of dhan)add('Dhana:'+x.ids.slice().sort().join('-'),'Dhana · yönetici ilişkisi','Yönetici','Aday',x.ids,[x.why,[...x.pairs].join(', ')+' ev yöneticileri','Genel ilişki; özel Dhana hükmü değil',...effect(x.ids)],'Rao §11.9 genel ilke / ANP aday');
 if(!dhan.length)add('Dhana','Dhana · yönetici ilişkisi','Yönetici','Yok',[],['İlgili farklı yöneticiler arasında ilişki yok'],'Rao §11.9 genel ilke / ANP aday');
 const ex2=[1,2,3,5].filter(i=>house(i)===2&&dignity[i].ex);add('DhanaEx2','Dhana · 2. ev yücelim','Yönetici',cfg(ex2.length>0),ex2,['Ay, Merkür, Venüs veya Jüpiter 2. evde yücelim'],'Rao §11.9; BPHS 39.18');
 for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)if(R38_LORD[s[i]]===j&&R38_LORD[s[j]]===i){const x=house(i),y=house(j),type=[6,8,12].some(h=>h===x||h===y)?'Dainya':[x,y].includes(3)?'Khala':'Maha';
  add('Parivartana:'+i+'-'+j,'Parivartana · '+type,'Yönetici','Oluşum',[i,j],[x+' ↔ '+y+'. ev; gerçek karşılıklı yer değişimi'],'Phaladeepika 6.32');}
 for(const [h,n] of [[6,'Harsha'],[8,'Sarala'],[12,'Vimala']])add(n,n,'Yönetici',cfg(house(L(h))===h),[L(h)],[h+'. ev yöneticisi kendi evinde (dar profil)'],'Rao §11.6');
 // Phaladeepika 7.26–30: distinct conditions, NOT replacement of debilitation dignity.
 for(const i of R38_IDS.filter(i=>dignity[i].fall)){const d=R38_LORD[s[i]],e=R38_LORD[R38_EX[i]],u=R38_EX.indexOf(s[i]),k=j=>r38Kendra(s[j],a)||r38Kendra(s[j],s[1]),conditions=[
  [k(d)||u>=0&&k(u),'7.26 · düşüş burcu yöneticisi veya orada yücelen gezegen açısal'],
  [r38Kendra(s[d],s[e]),'7.27 · düşüş ve yücelim yöneticileri karşılıklı kendra'],
  [look(d,i),'7.28 · düşüş burcu yöneticisinin tam Graha Drishti bakışı'],
  [k(d)||k(e),'7.29 · düşüş/yücelim burcu yöneticisi açısal'],
  [k(i),'7.30 · düşüşteki gezegen açısal']];
  const hit=conditions.filter(x=>x[0]).map(x=>x[1]);
  add('Neecha:'+i,'Neecha Bhanga','İptal',hit.length?'Oluşum':'Yok',[i,d,e,...(u>=0?[u]:[])],hit.length?hit:['Beş seçili koşul sağlanmadı'],'Phaladeepika 7.26–30');}
 return {rows,natural,comb,dignity,signs:s,asc:a};
}

function r38YogaScreen(V,speeds){
 const merc=[1,2].includes(cfg.r36Mercury)?cfg.r36Mercury:0,g=[1,2].includes(cfg.r38Gaja)?cfg.r38Gaja:0,k=cfg.r38Kema===1?1:0,all=cfg.r38YogaAll===1;
 const q=r38Yoga(V.slice(0,7),V[29],speeds,merc,g,k);
 if(!q)return note('Yoga kuralları için doğrulanmış yedi gezegen ve kesin Lagna gerekli.');
 let s=head('Vedik Yoga · D1 kaynak denetimi')+box(choose('r38Gaja','Gaja Kesari profili',['Rao · Ay açısı + destek','BPHS · Ay veya Lagna açısı + destek','Raman · Ay/Jüpiter geometrik kendra'])+choose('r38Kema','Kemadruma iptal profili',['Rao §11.3.4','Rao + Phaladeepika yorum ek iptalleri'])+choose('r38YogaAll','Liste',['Oluşum/aday/iptal/belirsiz','Tüm denetlenen kurallar']));
 const rs=q.rows.filter(r=>all||r.status!=='Yok');
 s+=para('D1 tam burçlar; klasik yedi gezegen. Düğümler bu Yoga çekirdeğinde kullanılmaz. Oluşum = seçili kaynak kuralı sağlandı, tam güç veya olay garantisi değil. Aday = ek hüküm gerekli. İptal = seçili engel/istisna. Zayıflatıcı var = geometrik oluşum, güç değerlendirmesi eksik.');
 s+='<div id="r38Yoga">'+table(['Yoga','Alan','Durum','Gezegenler','Koşul / gerekçe','Kaynak'],rs.map(r=>[r.name,r.family,r.status,r.ids.map(r34Nm).join(' / ')||'—',r.why.join(' · '),r.source]))+'</div>';
 s+='<details class="rcNotes"><summary>Gezegen denetim ayrıntıları</summary>'+table(['Gezegen','Doğa','Güneş farkı','Yanıklık sınırı','Yanıklık','Asalet'],R38_IDS.map(i=>{const c=q.comb[i],d=q.dignity[i];return [r34Nm(i),q.natural[i]===null?'Belirsiz':q.natural[i]===1?'Olumlu':'Olumsuz',c?c.sep.toFixed(4)+'°':'—',c?c.limit===null?c.direct+' / '+c.retro+'°':c.limit+'°':'—',c?c.combust===null?'Belirsiz':c.combust?'Yanık':'Serbest':'—',d.ex?'Yücelim':d.own?'Kendi burcu':d.fall?'Düşüş':d.enemy?'Doğal düşman':'Diğer'];}))+para('Santhanam BPHS yorumu · boylam yakınlığı tablosu (Mars 17/8°, Merkür 14/12°, Venüs 10/8°, Jüpiter 11°, Satürn 16°, Ay 12°). Heliakal görünürlük modeli değildir. Ay büyüyen/küçülen; Merkür doğası açık seçim; diğer yorum ekolleri dahil değil.')+'</details>';
 return s+note('Neecha Bhanga oluşumu düşüşteki gerçek boylamı veya Uchcha Bala puanını değiştirmez. Raja/Dhana adaylarında tam işlevsel zararlı etkiler, Varga gücü ve Dasha hükmü ayrıca incelenmelidir.');
}
function r38KarakaScreen(V){
 const mode=cfg.r38Karaka===1?1:0,q=r38Karaka(V.slice(0,7),V[10],mode);
 let s=head('Chara Karaka · değişken göstergeler')+box(choose('r38Karaka','Karaka sistemi',['7 · BPHS Matri/Putra birleşik','8 · BPHS/Rao, Rahu dahil']));
 if(!q)return s+note('Seçili karaka sistemi için gerekli konum eksik veya hassasiyet dışı; yedi sisteme sessizce geçilmez.');
 s+=para('Burç içi derece azalan sırada. Rahu için 30° − gerçek burç içi derece. Ketu dahil değil. Eşit ilerlemede ortak rol, sonraki rol boş (Rao §8.2). Sthira göstergesi otomatik bir gezegene atanmaz.');
 s+='<div id="r38Karaka">'+table(['Rol','Gezegen','Gerçek D1','Sıralama derecesi','D9'],q.rows.map(r=>[r.role+' · '+R38_KARNAME[r.role],r.members.map(x=>r34Nm(x.i)).join(' / ')||'Boş · Sthira incele',r.members.map(x=>r34Pos(x.x)).join(' / ')||'—',r.members.map(x=>x.advance.toFixed(8)+'°').join(' / ')||'—',r.members.map(x=>signNames[x.d9]).join(' / ')||'—']))+'</div>';
 if(q.ak)s+=head('Atmakaraka · '+r34Nm(q.ak.i))+para('Karakamsha · '+signNames[q.ak.d9]+' (AK gerçek D1 boylamından D9; Rahu sıralama ilerlemesi D9 konumu değildir).');
 else s+=note('Ortak Atmakaraka: tek Karakamsha seçilmez.');
 if(q.near.length)s+=note('Bir yay saniyesi içinde sıralama çifti: '+q.near.map(x=>x.map(r34Nm).join(' / ')).join(', ')+'. Efemeris/yuvarlama farkına duyarlı.');
 return s;
}

// R42 · Nabhasa Yoga: BPHS 35.7–17; Brihat Jataka XII.2–10,12 and commentary.
// Input order is app/R38 order: Sun Moon Mercury Venus Mars Jupiter Saturn.
const R42_K=[1,4,7,10],R42_GOOD=[2,3,5],R42_BAD=[0,4,6];
const R42_A=['Rajju','Musala','Nala'];
const R42_S=['Gola','Yuga','Sula','Kedara','Pasa','Damini','Vallaki'];
const R42_META=[
 ['Rajju','Ashraya','Tümü öncü burçlarda','7 / XII.2'],
 ['Musala','Ashraya','Tümü sabit burçlarda','7 / XII.2'],
 ['Nala','Ashraya','Tümü değişken burçlarda','7 / XII.2'],
 ['Mala','Dala','Merkür, Venüs ve Jüpiter üç ayrı kendra; Güneş, Mars, Satürn hiçbir kendrada değil','8 / XII.2'],
 ['Sarpa','Dala','Güneş, Mars ve Satürn üç ayrı kendra; Merkür, Venüs, Jüpiter hiçbir kendrada değil','8 / XII.2'],
 ['Gada','Akriti','Tam iki komşu kendra: 1–4, 4–7, 7–10 veya 10–1','9 / XII.4'],
 ['Sakata','Akriti','Tam 1 ve 7','9 / XII.4'],
 ['Vihaga','Akriti','Tam 4 ve 10','9 / XII.4'],
 ['Sringataka','Akriti','Tam 1, 5, 9','10 / XII.4'],
 ['Hala','Akriti','Tam 2,6,10 veya 3,7,11 veya 4,8,12','10 / XII.4'],
 ['Vajra','Akriti','Dört kendra; doğal olumlu 1/7, doğal olumsuz 4/10','11 / XII.5–6'],
 ['Yava','Akriti','Dört kendra; doğal olumsuz 1/7, doğal olumlu 4/10','11 / XII.5–6'],
 ['Kamala','Akriti','Tam 1, 4, 7, 10; Vajra/Yava değil','12 / XII.5'],
 ['Vapi','Akriti','Tam 2,5,8,11 veya 3,6,9,12','12 / XII.5'],
 ['Yupa','Akriti','Tam 1,2,3,4','13 / XII.7'],
 ['Sara','Akriti','Tam 4,5,6,7','13 / XII.7'],
 ['Shakti','Akriti','Tam 7,8,9,10','13 / XII.7'],
 ['Danda','Akriti','Tam 10,11,12,1','13 / XII.7'],
 ['Nauka','Akriti','Kesintisiz tam 7 ev, başlangıç 1','14 / XII.8'],
 ['Koota','Akriti','Kesintisiz tam 7 ev, başlangıç 4','14 / XII.8'],
 ['Chatra','Akriti','Kesintisiz tam 7 ev, başlangıç 7','14 / XII.8'],
 ['Chapa','Akriti','Kesintisiz tam 7 ev, başlangıç 10','14 / XII.8'],
 ['Ardha Chandra','Akriti','Kesintisiz tam 7 ev, başlangıç 2,3,5,6,8,9,11,12','14 / XII.8'],
 ['Chakra','Akriti','Tam 1,3,5,7,9,11','15 / XII.9'],
 ['Samudra','Akriti','Tam 2,4,6,8,10,12','15 / XII.9'],
 ...R42_S.map((n,i)=>[n,'Sankhya','Yedi gezegen tam '+(i+1)+' farklı burçta','16–17 / XII.10'])
];
const R42_ALIAS={Mala:'Srik / Maala',Sarpa:'Bhujanga',Sakata:'Shakata',Vihaga:'Vihanga / Andaja / Pakshi',Kamala:'Abja',Sara:'Ishu / Bana',Shakti:'Sakti',Nauka:'Nau',Koota:'Kuta',Chatra:'Chhatra',Chapa:'Dhanushi',Vallaki:'Veena',Damini:'Daama',Sula:'Shoola'};
const r42Seq=(start,n,step=1)=>Array.from({length:n},(_,i)=>(start-1+i*step)%12+1);
const r42Set=a=>[...new Set(a)].sort((x,y)=>x-y);
const r42Exact=(a,b)=>a.length===b.length&&b.every(x=>a.includes(x));
function r42HouseGeometry(v,asc,mc,mode){
 if(!r38Valid(v)||!r34Valid(asc)||![0,1].includes(mode))return null;
 if(mode===0){const a=r34Sign(asc);return {houses:v.map(x=>r38Mod12(r34Sign(x)-a)+1),start:r42Seq(1,12).map(h=>r38Mod12(a+h-1)*30)};}
 const g=r39Madhya(asc,mc);if(!g)return null;
 // Half-open sandhi intervals, no rounding and no substitution to whole signs.
 const houses=v.map(x=>{const h=g.start.findIndex((z,i)=>r39Mod(x-z)<r39Mod(g.start[(i+1)%12]-z));return h<0?null:h+1;});
 return houses.includes(null)?null:{houses,start:g.start,mid:g.mid};
}
function r42Nabhasa(v,asc,mc,mode=0,merc=0){
 if(!r38Valid(v)||!r34Valid(asc)||![0,1].includes(mode)||![0,1,2].includes(merc))return null;
 const geom=r42HouseGeometry(v,asc,mc,mode);if(!geom)return null;
 const {houses,start}=geom,signs=v.map(r34Sign),occupied=r42Set(houses),ss=r42Set(signs),n=ss.length;
 const rows=R42_META.map(([id,family,rule,source])=>({id,family,rule,source,alias:R42_ALIAS[id]||'',status:'Yok',houses:[],planets:[],reason:'Koşul sağlanmadı'}));
 const lookup=id=>rows.find(r=>r.id===id);
 function add(id,hs=occupied,planets=[0,1,2,3,4,5,6],reason='Tam koşul sağlandı',status='Oluşum'){
  Object.assign(lookup(id),{status,houses:r42Set(hs),planets,reason});
 }
 function match(id,sets){const hit=sets.find(x=>r42Exact(occupied,x));if(hit)add(id,hit);}
 const modal=ss.every(x=>x%3===ss[0]%3)?R42_A[ss[0]%3]:null;
 if(modal)add(modal,occupied,[0,1,2,3,4,5,6],'Yedi gezegen aynı burç niteliğinde');
 add(R42_S[n-1],occupied,[0,1,2,3,4,5,6],n+' ayrı D1 burcu');
 // Dala: explicit conservative Garga three named bodies + Badarayana purity.
 // Moon is NOT part of either Garga list; nodes never enter this source profile.
 for(const [id,own,opp] of [['Mala',R42_GOOD,R42_BAD],['Sarpa',R42_BAD,R42_GOOD]]){
  const hs=r42Set(own.map(i=>houses[i]));if(hs.length===3&&hs.every(h=>R42_K.includes(h))){
   const purity=opp.filter(i=>R42_K.includes(houses[i]));
   add(id,hs,own,purity.length?'Üç kendra sağlandı; karşı grubun kendra yerleşimi: '+purity.map(r34Nm).join(', ')+' — saf Dala değil':'Üç ayrı kendra, karşı üçlü açılarda yok',purity.length?'Zayıflatıcı var':'Oluşum');
  }
 }
 match('Gada',[1,4,7,10].map(h=>r42Seq(h,2,3)));
 match('Sakata',[[1,7]]);match('Vihaga',[[4,10]]);
 match('Sringataka',[[1,5,9]]);match('Hala',[2,3,4].map(h=>r42Seq(h,3,4)));
 match('Vapi',[[2,5,8,11],[3,6,9,12]]);
 for(const [i,id] of ['Yupa','Sara','Shakti','Danda'].entries())match(id,[r42Seq(1+3*i,4)]);
 for(const [i,id] of ['Nauka','Koota','Chatra','Chapa'].entries())match(id,[r42Seq(1+3*i,7)]);
 match('Ardha Chandra',[2,3,5,6,8,9,11,12].map(h=>r42Seq(h,7)));
 match('Chakra',[r42Seq(1,6,2)]);match('Samudra',[r42Seq(2,6,2)]);
 if(r42Exact(occupied,R42_K)){
  // Natural classes per shared R38 convention, with unknown Moon/Mercury not guessed.
  // A candidate requires every known body's required axis and at least one body on each angle.
  const nature=r38Natural(v,merc);
  for(const [id,flip] of [['Vajra',1],['Yava',-1]]){
   const need=houses.map(h=>([1,7].includes(h)?1:-1)*flip);
   if(nature.every((x,i)=>x===null||x===need[i]))
    add(id,R42_K,[0,1,2,3,4,5,6],nature.includes(null)?'Ay veya Merkür doğası belirsiz; kesin ayrım yapılmadı':'Dört kendra ve doğal sınıflar doğru eksenlerde',nature.includes(null)?'Belirsiz':'Oluşum');
  }
  if(['Vajra','Yava'].some(id=>lookup(id).status==='Oluşum'))add('Kamala',R42_K,[0,1,2,3,4,5,6],'Vajra/Yava daha özel','Bastırıldı');
  else if(['Vajra','Yava'].some(id=>lookup(id).status==='Belirsiz'))add('Kamala',R42_K,[0,1,2,3,4,5,6],'Vajra/Yava ayrımı belirsiz','Belirsiz');
  else add('Kamala',R42_K);
 }
 // Jataka XII final notes: special shape/Dala > Ashraya > numerical,
 // except Gola is retained instead of identical one-sign modality.
 const special=rows.filter(r=>['Akriti','Dala'].includes(r.family)&&r.status==='Oluşum');
 const possible=rows.filter(r=>['Akriti','Dala'].includes(r.family)&&r.status==='Belirsiz');
 const ash=modal?lookup(modal):null,sank=lookup(R42_S[n-1]);
 if(special.length){
   if(ash)Object.assign(ash,{status:'Bastırıldı',reason:'Daha özel '+special.map(r=>r.id).join(' / ')});
   Object.assign(sank,{status:'Bastırıldı',reason:'Daha özel '+special.map(r=>r.id).join(' / ')});
 }else if(possible.length){
   if(ash)Object.assign(ash,{status:'Belirsiz',reason:'Daha özel Akriti ayrımı bekleniyor'});
   Object.assign(sank,{status:'Belirsiz',reason:'Daha özel Akriti ayrımı bekleniyor'});
 }else if(ash&&n===1)Object.assign(ash,{status:'Bastırıldı',reason:'Brihat Jataka XII son notu: Gola istisnası'});
 else if(ash)Object.assign(sank,{status:'Bastırıldı',reason:'Brihat Jataka XII son notu: '+ash.id+' öncelikli'});
 const active=rows.filter(r=>r.status==='Oluşum');
 return {rows,active,signs,occupied,houses,start,mode,conflict:active.length>1};
}
function r42Screen(V,mc){
 const mode=cfg.r42House===1?1:0,merc=[1,2].includes(cfg.r36Mercury)?cfg.r36Mercury:0,v=V.slice(0,7),asc=V[29];
 let s='<section id="r42Nabhasa">'+head('Nabhasa Yoga · 32 klasik kalıp')+box(choose('r42House','Ev geometrisi',['D1 · tam burç (Rashi)','Sripati · gerçek Bhava merkez/sandhi'])+choose('r36Mercury','Ortak Merkür doğası (Yoga)',['Belirsiz','Olumlu · kullanıcı seçimi','Olumsuz · kullanıcı seçimi']));
 const q=r42Nabhasa(v,asc,mc,mode,merc);if(!q)return s+note('Seçili geometri için kesin Lagna, yedi gezegen ve Sripati seçildiyse MC gerekir. Sessizce tam burca geçilmez.')+'</section>';
 const selectable=q.rows.filter(r=>r.status!=='Yok'),focus=selectable.find(r=>R42_META.findIndex(x=>x[0]===r.id)+1===cfg.r42Focus)||q.active[0]||selectable[0];
 s+=para((mode?'Sripati evleri':'D1 tam burç evleri')+' · '+r42Set(q.signs).length+' dolu burç · '+q.occupied.length+' dolu ev. Düğümler dışarıda; Ashraya/Sankhya daima D1 burçlarından.');
 if(q.conflict)s+=note('Birden fazla özel geometrik oluşum var; kaynaklar bu birleşik ev profilinde tek bir üstünlük belirlemiyor.');
 s+='<div id="r42Active">'+(q.active.length?q.active.map(r=>'<div class="rcNotes"><b>'+esc(r.id+(r.alias?' · '+r.alias:''))+'</b> · '+esc(r.family)+' · '+esc(r.reason)+'</div>').join(''):note('Etkin kalıp ayrımı belirsiz.'))+'</div>';
 // Stable 32-option index; choosing a non-matching rule does not draw a false shape.
 s+=box('<label>Haritada vurgula <select data-key="r42Focus"><option value="0">Otomatik · etkin kalıp</option>'+selectable.map(r=>{const id=R42_META.findIndex(x=>x[0]===r.id)+1;return '<option value="'+id+'" '+(cfg.r42Focus===id?'selected':'')+'>'+esc(r.id+' · '+r.status)+'</option>';}).join('')+'</select></label>'+choose('r42Draw','Harita',['Göster','Gizle']));
 if(cfg.r42Focus>0&&!selectable.some(r=>R42_META.findIndex(x=>x[0]===r.id)+1===cfg.r42Focus))s+=note('Seçili kalıp oluşmadı; etkin/ilk aday gösteriliyor.');
 if(cfg.r42Draw!==1&&focus)s+=head('Vurgu · '+focus.id+' · '+focus.status)+r42Wheel(v,asc,mc,q,focus)+para('Yeşil alan: seçili kalıbın gerçek dolu evleri. Noktalar gerçek gezegen boylamları; okunabilirlik için glifler kaydırılabilir ve gerçek noktaya bağlanır. Bu çizgiler açı değildir.');
 s+='<details class="rcNotes" id="r42Positions"><summary>Gezegen konumları ve evleri</summary>'+table(['Gezegen','Gerçek D1 derece','Ev'],v.map((x,i)=>[r34Nm(i),r34Pos(x),q.houses[i]]))+'</details>';
 s+='<details class="rcNotes" id="r42Rules"><summary>32 kural · kaynak, gerçekleşen ve bastırılan kalıplar</summary>'+table(['Yoga','Aile','Durum','Koşul','Oluşum / bastırma','BPHS 35 / BJ XII'],q.rows.map(r=>[r.id+(r.alias?' / '+r.alias:''),r.family,r.status,r.rule,r.reason,r.source]))+'</details>';
 return s+para('Kaynak profili: BPHS 35.7–17; Brihat Jataka XII.2–10,12 ve son yorum (Gola istisnası). Dala: Garga üçlüleri + Badarayana saf açı koşulu; Ay nötr, düğümler yok. Vajra/Yava: doğal sınıf ve Sripati seçeneği; Varahamihira XII.6 burç geometrisinin astronomik sınırına dikkat çeker. Sadece konumsal oluşum; astrolojik yorum gelenekseldir.')+para('<a href="https://sanskritdocuments.org/doc_z_misc_sociology_astrology/horaashaastraEng34-45.html" target="_blank" rel="noopener">BPHS 35</a> · <a href="https://upload.wikimedia.org/wikipedia/commons/c/c2/The_Brihat_jataka_%28IA_brihatjataka00varaiala%29.pdf#page=172" target="_blank" rel="noopener">Brihat Jataka XII</a> · <a href="https://vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=131" target="_blank" rel="noopener">Rao §11.5</a>')+'</section>';
}

function r34VedicScreen(t,J,T){
 const k=Number.isInteger(cfg.r34Ayan)&&cfg.r34Ayan>=0&&cfg.r34Ayan<R34_MODES.length?cfg.r34Ayan:0,mode=R34_MODES[k][1];
 let s=box(choose("r34Ayan","Vedik ayanamşa",R34_MODES.map(v=>v[0])));
 const data=r34Sidereal(J,E2,mode,p);if(!data)return s+note("Vedik efemeris hesaplanamadı.");
 const V=data.V,unknown=birthTimeUncertain(p.birthTimeStatus),hasAsc=r34Valid(V[29]),seven=range(7),vi=R34_VI,vn=R34_VN,nm=r34Nm,house=i=>r34House(V[i],V[29]),vg=(x,n)=>r34Varga(x,n)?.longitude??null;
 const all7=seven.every(i=>r34Valid(V[i]));
 s+=para("Sidereal · "+R34_MODES[k][0]+(t===34&&cfg.r36View===6?" · Sripati ev merkezleri · ":t===34&&cfg.r36View===7?" · D1 boylamları (evsiz hesap) · ":" · tam burç · ")+p.node+" düğüm · "+esc(p.engine)+" · "+stampUTC(J)+" UTC. "+(data.ayan===null?"Ayanamşa değeri doğrulanamadı.":"Ayanamşa (gerçek ekinoks) "+deg(data.ayan)+".")+" Bu seçim ana harita zodyağını değiştirmez.");
 if(data.missing.length)s+=note("Eksik/precision dışı: "+data.missing.map(nm).join(", ")+". Eksik konum 0° kabul edilmez. "+(precisionNodeBlocked(10,E2)?"Moshier gerçek düğümü hassas bölümlere aktarılmaz.":""));
 if(unknown)s+=note("Doğum saati kesin değil: ASC ve evler, hassas Vedik zamanlama ve kesin Dasha kapalıdır. Gezegen/Nakşatra/Varga örnek konumları girilen referans ana aittir; sınırda değişebilir.");
 if(t===28){
  const vindex=Number.isInteger(cfg.varga)&&cfg.varga>=0&&cfg.varga<R34_VARGAS.length?cfg.varga:8,d=R34_VARGAS[vindex][0],d60=cfg.r34D60===1?1:0;
  const res=V.map(x=>r34Varga(x,d,d60)),asc=res[29]?.longitude??null;
  const W=Array(31).fill(null);for(const i of [...range(7),10,11,29])W[i]=res[i]?.longitude??null;
  if(hasAsc)for(let h=0;h<12;h++)W[17+h]=r34Mod(r34Sign(asc)*30+h*30);
  s+=box(choose("varga","Varga",R34_VARGAS.map(v=>"D"+v[0]+" "+v[1]),8)+(d===60?choose("r34D60","D60 başlangıç kuralı",["BPHS · Koç başlangıcı","Rao · Natal burç başlangıcı"]):""));
  s+=para("D"+d+" · "+(d===60?(d60?"Rao natal burç başlangıcı":"BPHS 6.33–41 Koç başlangıcı"): [5,6,8,11].includes(d)?"Rao ek bölümü; BPHS 16 Varga dizisinin parçası değil.":"BPHS 6. bölüm")+". Bölüm burcu kaynak kuralıyla, gösterim derecesi bölüm içi oranın 30°'ye ölçeklenmesiyle bulunur; fiziksel gök boylamı değildir.");
  if(d===30)s+=note("D30 eşit 1° parçalar değil, tek/çift burcun beş eşit olmayan bölümü. Derece yalnız seçilen gerçek bölüm içinde ölçeklenir.");
  if(hasAsc)s+='<div class="stackImg">'+r34Circular(W,d)+'</div>';
  s+=r34Grid(res,asc,d)+para("Dairesel kadran, burç kutuları ve tabloda yedi klasik gezegen, Rahu ve Ketu aynı Varga hesabını kullanır. Varga sembolik yerleşimi, gerçek gökküre veya Batı açıları değildir.");
  s+='<div id="r34VargaTable">'+table(["Gösterge","D1","D"+d,"Bölüm","Ev"],vi.map(i=>[nm(i),r34Pos(V[i]),res[i]?r34Pos(res[i].longitude):"—",res[i]?res[i].part:"—",res[i]?r34House(res[i].longitude,asc):"—"]))+'</div>';
  return s;
 }
 if(t===29){
  const themes="Başlangıç|Sorumluluk|Arınma|Bereket|Arayış|Yenilenme|Dönüş|Besleme|Bağlar|Miras|Keyif|Ortaklık|Beceri|Tasarım|Özgürlük|Amaç|Dostluk|Yetki|Kökler|İnanç|Kalıcılık|Dinleme|Ritim|İyileşme|Dönüşüm|Derinlik|Tamamlama".split("|");
  return s+'<div id="r34NakTable">'+table(["Gösterge","Boylam","Nakşatra","Pada","Yönetici","Tema"],vi.map(i=>{const n=r34Nak(V[i]);return [nm(i),r34Pos(V[i]),n?.name??"—",n?.pada??"—",n?R34_LORDS[n.lord]:"—",n?themes[n.index]:"—"];}))+'</div>'+table(["27 Nakşatra","Yönetici","Pada 1","Pada 2","Pada 3","Pada 4"],R34_NAK.map((n,i)=>[n,R34_LORDS[i%9],...range(4).map(j=>r34PadaLabel(i*4+j))]))+para("27 × 13°20′; her biri 4 × 3°20′. Tam sınır yeni bölüme aittir. Hesap yuvarlatılmamış boylamla yapılır.");
 }
 if(t===30){
  const yearIndex=[0,1,2,3].includes(cfg.yearD)?cfg.yearD:0,unit=[365.25,365.2422,360,365.2425][yearIndex],byTime=cfg.r34DashaMethod===1;
  s+=box(choose("yearD","Yıl uzunluğu",["365,25 gün","365,2422 gün","360 gün","365,2425 gün"])+choose("r34DashaMethod","Doğum dönem payı",["Ay boylamı oranı · modern","Ay geçiş süresi oranı · BPHS metni"]));
  if(unknown)return s+note("Kesin Vimshottari dönem tarihleri için doğum saati Biliniyor olmalıdır.");
  if(T<J)return s+note("Hedef an doğumdan önce: yaşam dönemi hesaplanmaz.");
  if(!r34Valid(V[1]))return s+note("Natal Ay konumu eksik; dönem üretilmez.");
  const q=byTime?r34MoonTime(J,V[1],E2,mode):null;
  if(byTime&&!q)return s+note("Ay nakşatra giriş/çıkış kökleri doğrulanamadı; boylam yöntemine otomatik geçilmez.");
  const v=r34Vimshottari(J,V[1],T,unit,range(4).map(i=>cfg["branch"+i]),q?.f??null);
  if(!v)return s+note("Dasha girdi/zaman kapsamı geçersiz.");
  s+=para("Doğum Ay nakşatrası · "+v.n.name+" · Pada "+v.n.pada+" · "+R34_LORDS[v.first]+" · doğum bakiyesi "+v.balance.toFixed(6)+" yıl. Yıl = "+unit+" gün. Hedef "+stampUTC(T)+" UTC. İlk ana dönem tam süresiyle alt dönemlere bölünür; doğum öncesi kısımlar ayrı işaretlenir.");
  if(q)s+=para("Ay gerçek giriş: "+stampUTC(q.a)+" UTC · çıkış: "+stampUTC(q.b)+" UTC.");
  if(v.cycle)s+=note("120 yıl sonrası matematiksel döngü tekrarı; tarihsel ekolün yaşam süresi hükmü değildir.");
  s+='<div id="r34Dasha">';
  for(const [i,{rows,chosen}] of v.levels.entries()){
   s+=head(["Mahadasha","Antardasha","Pratyantardasha","Sookshma","Prana"][i]+" · "+R34_LORDS[chosen.k])+(i<4?choose("branch"+i,"Alt dönem",["Hedef anı / seçili dalın ilk dönemi",...rows.map(x=>R34_LORDS[x.k])]):"")+table(["Yönetici","Başlangıç UTC","Bitiş UTC","Süre (gün)","Durum"],rows.map(x=>[R34_LORDS[x.k],stampUTC(x.a),stampUTC(x.b),(x.b-x.a).toFixed(5),x.active?"★ Etkin":x.prior?"Doğum öncesi":x===chosen?"Seçili":""]));
  }
  return s+'</div>'+r41Dasha(V,J,v.levels)+note("Beş düzey oran hesabı; gösterilen saniyeler aritmetik tarih çözünürlüğüdür. Doğum saati, ayanamşa, yıl ve yöntem farkları tarihleri değiştirir. Astrolojik olay garantisi değildir.");
 }
 // Other Vedik screens remain explicitly provisional; prevent any missing
 // longitude/ASC from being silently coerced to Aries or used in a score.
 if([31,33,34,35].includes(t)&&!all7)return s+note("Yedi klasik gezegenin tamamı doğrulanmadı; aday/güç tablosu oluşturulmaz.");
 if([31,33].includes(t)&&!hasAsc)return s+note("Geçerli kesin Lagna olmadan ev temelli hesap üretilmez.");
 if(t===31)return s+r42Screen(V,data.mc)+r38YogaScreen(V,data.speeds);
 if(t===32)return s+r35DrishtiScreen(V);
 if(t===33)return s+r35AVScreen(V);
 if(t===34)return s+r37ShadbalaScreen(V,data.mc,J);
 if(t===35){
  if(unknown)return s+note("Kesin karaka ve D9 yerleşimi için doğum saati doğrulanmalıdır.");
  return s+r38KarakaScreen(V);
 }
 if(t===36)return s+table(["Düğüm","Konum","Ev","Yorum"],[10,11].map(i=>[nm(i),r34Pos(V[i]),house(i),r34Valid(V[i])?(i===10?"Yeni deneyim ve büyüme arayışı":"Bırakma ve alışılmış beceriler"):"—"]));
 return s;
}

function bindMaster() {
  if ($("kernelInput")) {
    $("clearKernel").onclick = () => {
      kernel = null;
      kernelLabel = "";
      study();
    };
    $("kernelInput").onchange = async (e3) => {
      let f2 = e3.target.files[0];
      if (!f2) return;
      let status = $("kernelStatus");
      try {
        status.textContent = "Dosya inceleniyor…";
        if (f2.size > 300 * 1024 * 1024) throw Error("300 MB sınırı aşıldı.");
        let k = readKernel(await f2.arrayBuffer());
        if (!compareKernel(sw, k, dates[cfg.kernelDate || 0]).some(
          (v) => !v.error
        ))
          throw Error("Desteklenen hedef yok.");
        kernel = k;
        kernelLabel = f2.name;
        study();
      } catch (err) {
        status.textContent = "Dosya açılamadı · " + err.message;
      }
    };
  }
  for (const [id, count] of [["astAll", 154], ["astDefault", 8], ["astNone", 0]]) if ($(id)) $(id).onclick = () => {
    for (let i2 = 0; i2 < 88 + userBodies.length; i2++) cfg["ast" + i2] = i2 < count;
    cfg.astPage = 0;
    study();
  };
  if ($("astSearch")) $("astSearch").oninput = (e3) => {
    const q = normalizeSearch(e3.target.value);
    document.querySelectorAll("[data-ast]").forEach((el) => {
      const label = el.parentElement;
      label.style.display = normalizeSearch(label.textContent + " " + (minorIds[+el.dataset.ast - 6] ?? "")).includes(q) ? "" : "none";
    });
  };
  if ($("bodyFiles"))
    $("bodyFiles").onchange = async (e3) => {
      let out = [], sum = 0;
      for (let f2 of e3.target.files) {
        let m = /^(?:se(\d{5})|s(\d{6}))s?\.se1$/i.exec(f2.name), id = m && Number(m[1] || m[2]);
        if (!id || id < 5 || userBodies.length >= 66 || minorIds.includes(id) || userBodies.some((v) => v.id === id) || [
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
        ].includes(id) || f2.size > 5e6 || (sum += f2.size) > 8e7) {
          out.push(f2.name);
          continue;
        }
        let name = f2.name.toLowerCase(), path = "/ephe/" + name;
        try {
          let bytes2 = new Uint8Array(await f2.arrayBuffer());
          if (!new TextDecoder().decode(bytes2.slice(0, 200)).toLowerCase().includes(name))
            throw Error();
          sw.wasm.FS.createDataFile("/ephe", name, bytes2, true, true, true);
          let val = sw.swe_calc_ut(dates[0], 1e4 + id, 258);
          if (!Number.isFinite(val[0])) throw Error();
          let n2 = sw.swe_get_planet_name(1e4 + id).replace(/[^A-Za-z0-9 .()-]/g, "").slice(0, 40);
          userBodies.push({ id, n: id + " " + n2 });
        } catch {
          try {
            sw.wasm.FS.unlink(path);
          } catch {
          }
          out.push(f2.name);
        }
      }
      study();
      if (out.length)
        msg(
          "Yüklenemeyen veya yinelenen dosyalar · " + out.slice(0, 4).join(", ")
        );
    };
  if ($("csvReport"))
    $("csvReport").onclick = () => {
      let lines = [[titles[page - 1]], Object.values(p), ["Orb", orb]];
      for (let t2 of $("out").querySelectorAll("table")) {
        lines.push([]);
        for (let row of t2.rows)
          lines.push([...row.cells].map((c) => c.textContent));
      }
      let csv = lines.map(
        (r2) => r2.map(
          (x) => '"' + String(x).replace(/^\s*[=+@-]/, (v) => "'" + v).replaceAll('"', '""') + '"'
        ).join(";")
      ).join("\r\n");
      const a2 = document.createElement("a");
      a2.href = URL.createObjectURL(
        new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" })
      );
      a2.download = "AstroNova-" + page + ".csv";
      a2.click();
      setTimeout(() => URL.revokeObjectURL(a2.href), 1e3);
    };
}
function sourceReferenceNames(ids){
 return ids.map(id=>{const r=referenceSource(id);return r?esc(r.author+" · "+r.title):esc(id)}).join("<br>")||"—";
}
function sourceProfileSummary(n){
 const p=referenceProfile(n);
 if(!p)return note("Kaynak profili belirlenmedi. Bu sonuç doğrulanmış standart değildir.");
 const separate=n===26?referenceProfiles.find(v=>v.id==="CONTACT"):null;
 const section=profile=>para("Ana kaynak: "+(profile.primary.length?sourceReferenceNames(profile.primary):"Henüz kabul edilmiş ana kaynak yok"))+
 (profile.support.length?para("Karşılaştırma: "+sourceReferenceNames(profile.support)):"")+para(esc(profile.rule));
 return '<details class="rcNotes" id="sourceProfile"><summary>'+esc("Kaynak ve doğrulama · "+p.status)+'</summary>'+section(p)+
 (separate?head("Contact Cosmogram · ayrı yöntem")+section(separate):"")+
 '<button type="button" data-jump="74">Nihai kaynak listesi</button></details>';
}
function sourceRegistryPanel(){
 const profiles=referenceProfiles.map(p=>[esc(p.title),sourceReferenceNames(p.primary),sourceReferenceNames(p.support),esc(p.status),esc(p.rule),p.pages.length?'<button type="button" data-jump="'+p.pages[0]+'">'+esc(titles[p.pages[0]-1])+'</button><small> · '+p.pages.join(", ")+'</small>':"Ayrı teknik / planlı"]);
 const catalog=sourceRegistry.map(r=>[esc(r.id),esc(r.author+" · "+r.title),esc(r.edition),esc(r.evidence),esc(r.locator)+(r.url?'<br><a href="'+esc(r.url)+'" target="_blank" rel="noopener noreferrer">Kaynak kaydı</a>':"")]);
 return para("Kaynak profili "+esc(profileVersion)+" · "+sourceRegistry.length+" referans kaydı · "+referenceProfiles.length+" teknik / ekran profili.")+
 note("Geliştirme önceliği: 1. Astronomik hesap motoru ve zaman/koordinat doğruluğu. 2. Her astroloji dalı için en güvenilir birincil kaynak, edisyon ve formül; farklı ekoller ayrı profillerde. 3. Bağımsız sayısal karşılaştırma, sınır ve regresyon testleri. 4. Arayüz ve yeni özellikler. Eksik, belirsiz veya motoru değişmiş veri geçerli sonuç olarak sunulmaz. Kaynak listesi tek başına doğrulama değildir; yeni ana kaynak ancak açık onayla değiştirilir. Astrolojik yöntemlerin tarihsel kuralına uygunluk bilimsel öngörü doğruluğu anlamına gelmez.")+
 head("Tekniklere göre ana kaynak ve kontrol durumu")+table(["Teknik","Ana kaynak","Yardımcı / karşılaştırma","Doğrulama","Kural / kapsam","Ekran"],profiles)+
 '<details class="rcNotes"><summary>Bibliyografya · '+sourceRegistry.length+' referans</summary>'+table(["Kimlik","Eser","Baskı","İnceleme durumu","Dosya / bağlantı"],catalog)+'</details>'+
 para("Aynı eserin tekrar yüklenen nüshaları ikinci hesap yöntemi değildir. Eşdeğer formüller tek hesaplanır. Ayrı teknikler karıştırılmaz. Kaynak, bölüm, örnek ve tolerans test edilmeden standart kabul verilmez.");
}

function anpTimePanel(){
  const models=dates.map(j=>sw.timeScales(j));
  return head("Denetim 18 · Zaman ölçekleri ve IERS")+note("Gezegenler, yıldızlar ve JPL TT; evler, ufuk ve yıldız zamanı UT1 kullanır. 1972–16.11.2026 C04, 17.11–16.12.2026 IERS A hızlı veri, 17.12.2026–23.12.2027 00:00 UTC IERS A tahmin. Tarih dışı Swiss ΔT modeli; 1972 öncesi tarihsel UT1 varsayımı. 2027 sonrası TAI−UTC=37 s varsayımı. σ günlük veri girdisinin hata tahmini, toplam hesap hatası değildir. Artık saniye :60 gösterilemez.")+table(["Harita","Sivil JD","UT1 JD","TT JD","UT1−sivil (s)","ΔT (s)","Girdi σ (s)","Kaynak"],models.map((v,i)=>[i?"Transit":"Natal",v.civil.toFixed(9),v.ut1.toFixed(9),v.tt.toFixed(9),v.dut1.toFixed(7),v.deltaT.toFixed(7),v.eopSigma==null?"—":v.eopSigma.toFixed(7),v.mode]));
}
function masterPanel() {
  let rows = [
    [
      "Kaynak denetimi",
      "Uygulama kodu, dosya envanteri ve paket bütünlüğü. Dış kütüphane ve WASM kaynak denetimi açık.",
      46
    ],
    [
      "Eksikler",
      "Araçlar ve veri kapsamı.",
      46
    ],
    [
      "Hesaplama",
      "Swiss ve Moshier. BSP karşılaştırması geometrik J2000 ile sınırlı.",
      70
    ],
    [
      "Uranyen ve küçük cisimler",
      "Dört kadran, beş resim denklemi. Dahili 88 cisim, ek 66 dosya için yerel yükleme.",
      17
    ],
    [
      "Öngörü",
      "Tutulmalar, dönüşler, ilerletimler, eksenlere primer direksiyon. Gezegen çiftlerinde deneysel ekvator yayı.",
      71
    ],
    [
      "İlişki ve drakonik",
      "Sinastri, kompozit, Davison, düğüm dönüşümü. Haritalar arası açı listesi.",
      26
    ],
    [
      "Vedik",
      "20 Varga, Dasha, PAV/BAV/SAV, Shodhana/Pinda ve Vedik bakış. Shadbala, Bhava Bala ve Ishta/Kashta Raman/Sripati koşullu profil; D1 Yoga çekirdeği, 32 Nabhasa ve 7/8 Karaka kaynak profilleri.",
      28
    ],
    [
      "Horary ve zamanlama",
      "Soru haritası, Firdaria alt dönemleri, Zodiacal Releasing L1–L4. Rektifikasyon puanları deneysel.",
      69
    ],
    [
      "Coğrafya",
      "ASC, DSC, MC, IC, yerel hat ve çift gezegen kesişim taraması. Geometrik ufuk.",
      72
    ],
    [
      "Harita",
      "Çift ve üçlü çember, dört görünüm, animasyon ve çizim ayarları. Bölümlü rapor düzeni ve baskı seçenekleri.",
      61
    ],
    [
      "Aktarım",
      "Excel, CSV, yazdırma, formül ve profil JSON. SFcht v3 doğum bilgisi okuma. Özel kayıtlar ve geri yazma eksik.",
      45
    ],
    [
      "Doğrulama",
      "Otomatik testler pakette. Mobil CL değerleri haricen girilmeli.",
      70
    ]
  ];
  return anpTimePanel()+
    head("RC10 · Katalog ve arşiv kontrolleri") + para("88 küçük cisim × 3 tarih · Swiss 2.10.03 yerel ve web motorunda 264 konum ve hız çifti eşik içinde. SFcht v3 arşivi · 22 dosya, 3.766 kayıt, 35 olay. 3.569 temel kayıt açılabilir. Kişisel bilgiler pakete eklenmedi.") + para("Kolev · Ay için eğik alçalım örneği. RA 58°30′, deklinasyon 25°28′, kutup 40°. Hesap " + deg(oblique(58.5, 25 + 28 / 60, 40)) + " · metindeki yuvarlanmış sonuç 82°03′. Bu kontrol yalnızca eğik alçalım formülünü sınar.") + head("Sürüm farkları · ΔT kontrolü") + para("2.10.03 web ve 2.10.04 yerel sürümlerinde aynı UT girdisi kullanıldı. İkinci testte yerel sürümün gezegen, hız ve ev hesaplarına web motorunun ilgili ΔT değeri verildi. Tutulmalar varsayılan ayarlarıyla sınandı. Bu test açık haritanın hesaplarını değiştirmez.") + table(["Ölçüm", "Kontrol", "Varsayılan aşım", "Ortak ΔT ile aşım"], [["Boylam", 2080, 155, 0], ["Hız", 2080, 5, 0], ["Ev", 11520, 840, 0], ["Eksen", 1920, 180, 0], ["Motor ve tutulma", 2112, 0, 0]]) + head("Motor denetimi · Swiss Ephemeris " + sw.swe_version()) + para(
    "Paket testi · aynı sürümde 19.712 sayısal karşılaştırma tolerans içinde. 2.10.04 karşılaştırmasında 1.180 eşik aşımı var. Ayrıntılar native-2.10.04.txt dosyasında."
  ) + note(
    "MASTER-FINAL · sürüm adayı. Test sonuçları ve açık maddeler kaynak paketinde. Bu liste bağımsız kabul onayı değildir."
  ) + box(
    '<button type=button data-jump="74">Nihai kaynaklar</button>'
  ) + table(
    ["Aşama", "İnceleme", "Ekran"],
    rows.map(([n2, txt, i2], k) => [
      k + 1 + ". " + n2,
      txt,
      '<button data-jump="' + i2 + '">' + titles[i2 - 1] + "</button>"
    ])
  );
}
var viewGroups = [
  ["Gezegen etiketleri", { "glyphs": "Gezegen glifleri", "deg": "Derece °", "min": "Dakika ′", "sign": "Burç simgesi", "retro": "Retro ℞", "ticks": "Konum işaretleri", "guides": "Kılavuz çizgileri", legend: "Renk açıklaması" }],
  ["Ek gösterge etiketleri", { tags: "Ad", pointDeg: "Derece °", pointSign: "Burç simgesi", pointMin: "Dakika ′" }],
  ["Evler ve eksenler", { degreeRuler: "1° derece cetveli", hideHouses: "Evleri göster", hideAxes: "Eksenleri göster", hLines: "Ev çizgileri", hNums: "Ev numaraları", axes: "Eksen çizgileri", axisNames: "AC · MC · DC · IC", rim: "Dış halka yazıları", cusps: "Ev başlangıç etiketleri", rimDeg: "Ev derecesi", rimMin: "Ev dakikası", rimSign: "Dış burç simgeleri" }],
  ["Açı çizgileri", { aspect: "Ana açılar", a60: "Altmışlık 60°", a90: "Kare 90°", a120: "Üçgen 120°", a180: "Karşıt 180°" }]
];
html("vpFields", viewGroups.map(([t2, obj], i2) => "<details " + (!i2 ? "open" : "") + "><summary>" + t2 + "</summary><div class=vpGrid>" + Object.entries(obj).map(([k, v]) => '<label><input type=checkbox id="' + ({ deg: "showDegrees", cusps: "showCusps", aspect: "showAspects" }[k] || "vp_" + k) + '" data-vp="' + k + '">' + v + "</label>").join("") + "</div></details>").join(""));
var viewInputs = [...$("vpFields").querySelectorAll("[data-vp]")];
try {
  const saved = JSON.parse(localStorage.anChartView || "{}");
  for (const k of [...viewInputs.map((el) => el.dataset.vp), "rounded", "lastDeg", "lastMin", "extras"]) if (!k.startsWith("hide") && typeof saved[k] === "boolean") drawOptions[k] = saved[k];
  if (Array.isArray(saved.hiddenPoints)) drawOptions.hiddenPoints = saved.hiddenPoints.filter((k) => typeof k === "string");
  if (saved.dial && typeof saved.dial === "object") drawOptions.dial = saved.dial;
  drawOptions.orb = 6;
} catch {
}
function syncView() {
  
  if (!$("vpFields").children.length) return;
  const v = drawOptions;
  v.labels = v.deg !== false || v.min !== false || v.sign !== false;
  v.hideHouses = layerKeys.includes("hideHouses");
  v.hideAxes = layerKeys.includes("hideAxes");
  for (const el of viewInputs) {
    const k = el.dataset.vp;
    el.checked = k.startsWith("hide") ? !layerKeys.includes(k) : v[k] !== false && !(v.hideHouses && ["hLines", "hNums", "cusps", "rimDeg", "rimMin"].includes(k) || v.hideAxes && ["axes", "axisNames"].includes(k));
  }
  $("drawOrb").value = v.orb;
  $("minuteRule").value = v.rounded ? "nearest" : "floor";
  const on = v.deg !== false || v.min !== false;
  $("labelQuick").setAttribute("aria-pressed", String(on));
  $("labelQuick").textContent = on ? "° ′ Gizle" : "° ′ Göster";
  $("labelQuick").ariaLabel = on ? "Derece ve dakikayı gizle" : "Derece ve dakikayı göster";
  $("key").hidden = v.legend === false;
}
function applyView() {
  syncView();
  try {
    localStorage.anChartView = JSON.stringify(drawOptions);
    localStorage.anLayers = JSON.stringify(layerKeys);
  } catch {
    msg("Seçimler yalnızca bu oturumda geçerli.");
  }
  if (charts) draw();
}
function viewPanel(on) {
  $("drawPrefs").hidden = !on;
  $("viewOpen").setAttribute("aria-expanded", String(on));
}
$("viewOpen").onclick = () => viewPanel($("drawPrefs").hidden);
$("viewClose").onclick = () => viewPanel(false);
$("labelQuick").onclick = () => {
  const v = drawOptions;
  if (v.deg !== false || v.min !== false) {
    v.lastDeg = v.deg !== false;
    v.lastMin = v.min !== false;
    v.deg = v.min = false;
  } else {
    v.deg = v.lastDeg ?? true;
    v.min = v.lastMin ?? true;
  }
  applyView();
};
$("viewSavePersonal").onclick = () => {
  try {
    localStorage.setItem("anPersonalChartView", JSON.stringify({view:drawOptions, layers:layerKeys}));
    msg("Kişisel varsayılan görünüm kaydedildi.");
  } catch { msg("Kişisel görünüm kaydedilemedi."); }
};
$("viewLoadPersonal").onclick = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("anPersonalChartView") || "null");
    if (!saved || !saved.view || !Array.isArray(saved.layers)) { msg("Kayıtlı kişisel görünüm yok."); return; }
    if (!confirm("Kayıtlı kişisel görünüm ve gösterge seçimleri geri yüklensin mi?")) return;
    drawOptions = {...saved.view,orb:drawOptions.orb};
    layerKeys = saved.layers.filter(k => typeof k === "string");
    applyView();
    msg("Kişisel görünüm geri yüklendi.");
  } catch { msg("Kişisel görünüm geri yüklenemedi."); }
};
$("viewReset").onclick = () => {
  if (!confirm("Harita görünümü fabrika ayarlarına dönsün mü?")) return;
  drawOptions = { aspect: true, labels: true, cusps: true, orb: 6, dial: drawOptions.dial };
  layerKeys = layerKeys.filter((k) => !["hideHouses","hideAxes"].includes(k));
  applyView();
};
$("drawPrefs").onchange = (e3) => {
  const k = e3.target.dataset.vp;
  if (k?.startsWith("hide")) layerKeys = e3.target.checked ? layerKeys.filter((x) => x !== k) : [.../* @__PURE__ */ new Set([...layerKeys, k])];
  else if (k) {
    const parent = ["hLines", "hNums", "cusps", "rimDeg", "rimMin"].includes(k) ? "hideHouses" : ["axes", "axisNames"].includes(k) ? "hideAxes" : "";
    if (parent && e3.target.checked && layerKeys.includes(parent)) {
      layerKeys = layerKeys.filter((x) => x !== parent);
      for (const q of parent === "hideHouses" ? ["hLines", "hNums", "cusps"] : ["axes", "axisNames"]) drawOptions[q] = false;
    }
    drawOptions[k] = e3.target.checked;
    if (e3.target.checked && /^a\d/.test(k)) drawOptions.aspect = true;
    if (e3.target.checked && k.startsWith("rim") && k !== "rim") drawOptions.rim = true;
    if (e3.target.checked && ["rimDeg", "rimMin"].includes(k)) drawOptions.cusps = true;
  } else {
    drawOptions.rounded = $("minuteRule").value === "nearest";
    drawOptions.orb = Math.min(15, Math.max(0, Number($("drawOrb").value)));
  }
  applyView();
};
syncView();
$("svgExport").onclick = () => {
  let svg = $("wheel").querySelector("svg")?.cloneNode(true);
  if (!svg) return;
  svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  svg.style.width = "1200px";
  svg.style.height = "1200px";
  svg.style.maxHeight = "none";
  let a2 = document.createElement("a");
  a2.href = URL.createObjectURL(
    new Blob([svg.outerHTML], { type: "image/svg+xml" })
  );
  a2.download = "AstroNova-" + modes[mode === 4 ? 3 : mode] + ".svg";
  a2.click();
  setTimeout(() => URL.revokeObjectURL(a2.href), 1500);
};
function setViewHash(value) {
  try {
    history.replaceState(null, "", location.href.split("#")[0] + value);
  } catch {
  }
}
function houseLabel(x, base) {
  const h2 = houseIndex(x, base);
  return h2 ? h2 + ". ev" : "Ev verisi eksik";
}
function houseTag(x, base) {
  if (!Number.isFinite(x)) return "";
  return ' <small class="houseTag">' + houseLabel(x, base) + "</small>";
}
function inspectPoint(i2) {
  const box2 = $("inspector");
  if (i2 >= 11 && i2 < 17) openMinor(i2 - 11);
  if (i2 < 17) focus = i2;
  function describe(a2, label) {
    if (!a2[i2]) return label + " · Veri eksik";
    const [x, v] = a2[i2], base = stacked() ? shown[0].v : L(a2);
    return label + " · " + pos(x) + (i2 >= 17 ? "" : " · " + houseLabel(x, base) + " · " + (v == null ? "Hız uygulanmaz" : v.toFixed(4) + "°/gün") + (v < 0 ? " ℞" : ""));
  }
  box2.hidden = false;
  box2.innerHTML = "<b>" + body(i2) + "</b><div>" + describe(active(), layer() ? "Transit" : "Natal") + (mode === 2 ? "<br>" + describe(charts[1][E2], "Transit") : "") + "</div>";
  if (stacked()) box2.innerHTML = "<b>" + body(i2) + "</b> · Ev referansı " + shown[0].name + "<div>" + shown.map((q) => describe(q.raw, q.name)).join("<br>") + "</div>";
  if (mode === 3 && i2 < 17) {
    draw();
    detail();
  }
  for (const tr of $("positions").querySelectorAll("tbody tr")) tr.classList.toggle("selected", +tr.dataset.body === i2);
  for (const t2 of $("wheel").querySelectorAll("text[data-i]")) t2.classList.toggle("lit", t2.dataset.i === String(i2));
}
function normalizeSearch(s2) {
  return s2.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ı", "i").trim();
}
const analysisEnglish = ["Royal Stars", "Behenian Fixed Stars", "Antiscia Contra Antiscia", "Out of Bounds OOB", "Moon Phase Lunar Phase", "Arabic Parts Lots", "Formula Workshop", "House System Comparison", "Zodiac Comparison", "Parallel Contra Parallel Declination", "Elements Modalities", "Temperament", "Almuten Figuris", "Point Almuten", "Mutual Reception", "Synthesis Shadow", "Uranian Dial Midpoints 90 45 22.5", "Eclipses", "Transit Sky", "Transit Natal Chart", "Solar Return SR", "Solar Arc Güneş Yayı", "Lunar Return LR", "Secondary Progressions", "Minor Progressions", "Synastry", "Draconic Chart", "Divisional Charts Varga", "Nakshatra Pada", "Vimshottari Dasha", "Vedic Yogas", "Graha Rashi Drishti", "Ashtakavarga", "Shadbala", "Atmakaraka", "Rahu Ketu", "Multiple Chart Comparison", "Aspect Scanner Exact Contact", "Daily Ephemeris", "Minor Bodies Asteroids Chiron", "Fixed Star Catalog", "Horary Astrology", "Time Lords Profections", "Astrocartography", "Reports Archive", "Tools Center", "Dynamic Event Report", "Graphic Ephemeris", "Electional Astrology", "Composite Chart", "Davison Chart", "Harmonics Age Harmonic", "Relocation", "Planet Asteroid Returns", "Lunar Phase Return", "Prenatal Lunation", "Rising Setting", "Planetary Hours", "Aspect Matrix", "Aspect Patterns Chart Shapes Grand Trine Grand Cross Yod", "Transit Animation", "Lunar Calendar Void of Course Moon VOC", "Birth Time Scan Rectification", "Tertiary Progressions", "Symbolic Directions", "Four Charts", "Sky Aspect Calendar", "Archive Search", "Event Rectification", "JPL Swiss Ephemeris DE440 BSP", "Primary Directions", "Paran Crossings", "Engine Tests", "Sources References Bibliography", "Medical Astrology"];
function filterButtons(node, q) {
  let terms = normalizeSearch(q).split(/\s+/), shown2 = 0, heading;
  const directMatch = terms.some(Boolean) && [...node.querySelectorAll("button[data-page]")].some((b) => terms.every((t2) => normalizeSearch(b.textContent+" "+(analysisEnglish[Number(b.dataset.page)-1]||"")).includes(t2)));
  for (const b of node.children) {
    if (b.tagName === "H4") {
      heading = b;
      b.hidden = true;
      continue;
    }
    if (b.tagName !== "BUTTON") continue;
    const keys = { 1: "natal", 42: "horary soru", 63: "rektifikasyon doğum saati", 69: "rektifikasyon", 17: "uranian dial 22,5 22.5 90 orta nokta", 21: "solar return", 23: "lunar return", 40: "asteroit asteroid chiron", 70: "de440 bsp", 73: "motor testler cl",74:"nihai kaynak referans bibliyografya kitap pdf" };
    let raw = normalizeSearch([directMatch ? "" : heading?.textContent, b.textContent, analysisEnglish[Number(b.dataset.page)-1], keys[b.dataset.page]].join(" "));
    b.hidden = !terms.every((t2) => raw.includes(t2));
    if (!b.hidden) {
      shown2++;
      if (heading) heading.hidden = false;
    }
  }
  node.scrollTop = 0;
  return shown2;
}
function toolList(fold) {
  return studyGroups.map(([category, ids2], k) => '<h4 data-group="' + k + '" ' + (fold ? 'tabindex="0" role="button" aria-expanded="false"' : "") + ">" + category + "</h4>" + ids2.map((n2) => '<button class="grp' + k + '" data-page="' + n2 + '">' + pad(n2) + " · " + titles[n2 - 1] + " · " + analysisEnglish[n2-1] + "</button>").join("")).join("");
}
function finder(categories = false) {
  const tiles = studyGroups.map(([title, ids2], i2) => '<button data-category="' + i2 + '">' + title + "<span>" + ids2.length + " ›</span></button>").join("");
  show("Astroloji kategorileri", '<input type=search id=query placeholder="Kategori, yöntem veya numara ara" aria-label="Astroloji Kategorileri"><div id=catBar><button id=catAll>Tüm kategoriler</button><button id=dictOpen type=button>Asteroid / Uranyen sözlüğü</button><span id=count aria-live=polite></span></div><div id=catTiles>' + tiles + "</div><div id=library>" + toolList(false) + "</div>");
  const input = $("query"), list = $("library"), grid = $("catTiles");
  $('dictOpen').onclick=()=>{close();openDictionary()};
 function showGroup(i2) {
    const all = i2 == null;
    grid.hidden = !all;
    list.hidden = all;
    $("catAll").hidden = all;
    input.value = "";
    $("count").textContent = all ? studyGroups.length + " kategori · " + titles.length + " analiz" : studyGroups[i2][0];
    for (const b of list.children) b.hidden = all || !b.classList.contains("grp" + i2);
    list.scrollTop = 0;
    if (!all) list.querySelector("button:not([hidden])")?.focus({ preventScroll: true });
  }
  $("catAll").onclick = () => showGroup();
  grid.onclick = (e3) => {
    const tile = e3.target.closest("[data-category]");
    if (!tile) return;
    const i2 = +tile.dataset.category, ids2 = studyGroups[i2][1];
    if (ids2.length === 1) {
      close();
      launchTools(ids2[0]);
    } else showGroup(i2);
  };
  input.oninput = () => {
    if (!input.value.trim()) return showGroup();
    grid.hidden = true;
    list.hidden = false;
    $("catAll").hidden = false;
    const n2 = filterButtons(list, input.value);
    $("count").textContent = n2 ? n2 + " analiz" : "Eşleşme bulunamadı";
  };
  input.onkeydown = (e3) => {
    if (e3.key === "Enter" && !list.hidden) list.querySelector("button:not([hidden])")?.click();
  };
  list.onclick = (e3) => {
    if (e3.target.dataset.page) {
      close();
      launchTools(+e3.target.dataset.page);
    }
  };
  showGroup();
  if (!categories) input.focus();
}
$("finder").onclick = () => finder();
document.addEventListener("keydown", (e3) => {
  if ((e3.ctrlKey || e3.metaKey) && e3.key.toLowerCase() === "k" && !$("modal").open) {
    e3.preventDefault();
    finder();
  }
});
function precisionPanel() {
  const labels = { "UT apparent": "Swiss · aynı UT", "TT apparent": "Swiss · aynı TT", "ASC geometry": "ASC geometrisi", "MC geometry": "MC geometrisi", "house opposition": "Karşıt evler" };
  const planets = "Sun Moon Mercury Venus Mars Jupiter Saturn Uranus Neptune Pluto".split(" ");
  let rows = [...planets, ...Object.keys(labels)].map((k) => {
    let r2 = results_default[k];
    return [labels[k] || names[planets.indexOf(k)], r2.n, r2.limit + "″", r2.max < 1e-6 ? "< 0,000001″" : r2.max.toFixed(6).replace(".", ",") + "″", r2.date.split("-").reverse().join("."), r2.over ? "<b class=red>" + r2.over + "</b>" : "0"];
  });
  return "<h2>Uzun dönem denetimi</h2><div class=metrics><div><b>804</b>Örnek tarih</div><div><b>7.565 / 8.040</b>DE440 · ≤ 0,1″</div><div><b>8.040 / 8.040</b>Swiss · TT ≤ 0,01″</div></div><p>1900–2100 · Ocak, nisan, temmuz ve ekim aylarının ilk günü 12.00 UT. Bunlar paket testleri.</p>" + note("DE440 ile J2000 geometrik boylamda 475 eşik aşımı var. Dış gezegenlerde sistem kütle merkezleri kullanıldı. Swiss 2.10.03 ve 2.10.04 görünür boylamlarında UT üzerinden 1.435 aşım görüldü. Aynı TT ile bu farklar eşiğin altında. Eşikler proje test sınırlarıdır.") + table(["Kontrol", "Örnek", "Eşik", "En büyük fark", "Fark tarihi", "Aşım"], rows) + "<p>ASC ve MC kontrolü aynı yıldız zamanı ve eğiklik girdilerini kullanır. Karşıt ev testi yalnızca 180° simetriyi sınar. Bu sonuçlar diğer analizlerin doğruluğunu kanıtlamaz.</p>";
}
// R27: explicit, independently testable traditional calculation policies.
function classicalTriplicity(x,sect,mode=0){
  if(!uValid(x)||![0,1].includes(sect)||![0,1,2,3].includes(mode))return null;
  const e=Math.floor(x/30)%4;
  // Day principal, night principal, participating (Dorothean).
  const d=[[0,5,6],[3,1,4],[6,2,5],[3,4,1]][e];
  if(mode===1)return sect?[...d]:[d[1],d[0],d[2]];
  if((mode===2||mode===3)&&e===3)return mode===2?[4]:[4,sect?3:1];
  return [d[sect?0:1]];
}
function classicalDignities(x,sect,mode=0){
  const tri=classicalTriplicity(x,sect,mode);
  if(!tri)return null;
  const k=Math.floor(x/30), exalt=[0,1,-1,5,-1,2,6,-1,-1,4,-1,3][k];
  const bounds=[
    [[5,6],[3,12],[2,20],[4,25],[6,30]],[[3,8],[2,14],[5,22],[6,27],[4,30]],
    [[2,6],[5,12],[3,17],[4,24],[6,30]],[[4,7],[3,13],[2,19],[5,26],[6,30]],
    [[5,6],[3,11],[6,18],[2,24],[4,30]],[[2,7],[3,17],[5,21],[4,28],[6,30]],
    [[6,6],[2,14],[5,21],[3,28],[4,30]],[[4,7],[3,11],[2,19],[5,24],[6,30]],
    [[5,12],[3,17],[2,21],[6,26],[4,30]],[[2,7],[5,14],[3,22],[6,26],[4,30]],
    [[2,7],[3,13],[5,20],[4,25],[6,30]],[[3,12],[5,16],[2,19],[4,28],[6,30]]
  ];
  return [[rulers[k]],exalt<0?[]:[exalt],tri,[bounds[k].find(v=>x-k*30<v[1])[0]],[[4,0,3,2,1,6,5][Math.floor(x/10)%7]]];
}
function classicalWeights(v,n){return Array.isArray(v)&&v.length===n&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=99);}
function classicalDignityScore(x,sect,mode,w){
  const d=classicalDignities(x,sect,mode);
  if(!d||!classicalWeights(w,5))return null;
  return Array.from({length:7},(_,i)=>d.reduce((s,rs,k)=>s+(rs.includes(i)?w[k]:0),0));
}
function classicalPosition(x){
  if(!uValid(x))return "Eksik";
  const k=Math.floor(x/30),s=Math.min(107999,Math.floor((x-k*30)*3600));
  return signNames[k]+" "+Math.floor(s/3600)+"°"+String(Math.floor(s/60)%60).padStart(2,"0")+"′"+String(s%60).padStart(2,"0")+"″";
}
function classicalHousePoints(a,w){
  if(!classicalWeights(w,14)||!a||!Array.from(a.slice(0,7)).every(uValid)||a.length<29||!Array.from(a.slice(17,29)).every(uValid))return null;
  const houses=Array.from({length:7},(_,i)=>houseIndex(a[i],a));
  return houses.every(h=>Number.isInteger(h)&&h>=1&&h<=12)?{houses,points:houses.map(h=>w[h-1])}:null;
}
// MED51U: partial Lord of Geniture candidate; shared Egyptian bounds, not verified Lilly profile.
// MED51V: provisional motion and solar dignity components, degrees/day.
function classicalAccidentalV(i,a,speeds){
 const speed=speeds?.[i], mean=[3548,47436,3548,3548,1887,299,121][i]/3600;
 const motion=i<2?0:Number.isFinite(speed)?(speed>0?4:speed<0?-5:0):null;
 const pace=Number.isFinite(speed)?(Math.abs(speed)>mean?2:Math.abs(speed)<mean?-2:0):null;
 const d=((a[0]-a[i])%360+360)%360, distance=Math.min(d,360-d);
 const orientation=i===0?0:i===1?(d===0||d===180?0:d>180?2:-2):d===0||d===180?0:((i>=4)===(d<180)?2:-2);
 const solar=i===0?0:distance<=17/60+1e-10?5:distance<=8.5&&Math.floor(a[0]/30)===Math.floor(a[i]/30)?-5:distance<17?-4:5;
 return {motion,pace,orientation,solar,complete:motion!==null&&pace!==null};
}
// MED51W: provisional longitude-only aspect and star scoring; 1 degree tolerance is an implementation choice.
function classicalContactsW(i,a,stars){
 const dist=(x,y)=>Math.abs(((x-y+540)%360)-180), near=(x,y,t=0)=>Math.abs(dist(x,y)-t)<=1;
 let aspects=0,nodes=0,fixed=0;const details=[];
 for(const j of [3,5,4,6]){if(i===j)continue;const good=j===3||j===5;for(const [angle,points] of (good?[[0,5],[120,4],[60,3]]:[[0,-5],[180,-4],[90,-3]])){if(near(a[i],a[j],angle)){aspects+=points;details.push([j,angle,points]);}}}
 const node=a[10];if(Number.isFinite(node)){if(near(a[i],node))nodes+=4;if(near(a[i],(node+180)%360))nodes-=4;}
 for(const [name,points] of [['Regulus',6],['Spica',5],['Algol',-5]])if(Number.isFinite(stars?.[name])&&near(a[i],stars[name]))fixed+=points;
 return {aspects,nodes,fixed,details,contactsComplete:Number.isFinite(node)&&['Regulus','Spica','Algol'].every(n=>Number.isFinite(stars?.[n]))};
}
// MED51Y: provisional longitude enclosure and mutual domicile/exaltation reception.
function classicalRelationsY(i,a,sect,dignities=r30Dignities){
 if(!Number.isInteger(i)||i<0||i>6||a.length<7||!Array.from(a.slice(0,7)).every(x=>Number.isFinite(x)&&x>=0&&x<360))return {enclosure:null,reception:null,receptionPairs:[],enclosureCandidate:null};
 const others=Array.from({length:7},(_,j)=>j).filter(j=>j!==i).map(j=>({j,d:((a[j]-a[i])%360+360)%360})).sort((x,y)=>x.d-y.d);
 const tied=others.some((x,k)=>x.d===0||(k>0&&x.d===others[k-1].d));
 const enclosureCandidate=tied?null:([others[0].j,others[others.length-1].j].sort().join(',')==='4,6');
 // Longitude neighbours alone do not establish historical besiegement.
 const enclosure=enclosureCandidate===false?0:null;
 const own=dignities(a[i],sect), receptionPairs=[];
 for(const {j} of others){const other=dignities(a[j],sect);
 const domicile=own[0]===j&&other[0]===i, exaltation=own[1]===j&&other[1]===i;
 const mixed=(own[0]===j&&other[1]===i)||(own[1]===j&&other[0]===i);
 if(domicile||exaltation||mixed)receptionPairs.push({j,domicile,exaltation,mixed,points:domicile?5:exaltation?4:null});
 }
 const reception=receptionPairs.some(p=>p.points===5)?5:receptionPairs.some(p=>p.points===4)?4:receptionPairs.length?null:0;
 return {enclosure,reception,receptionPairs,enclosureCandidate};
}
function classicalLordCandidateU(a,sect,speeds,stars){
  const hp=classicalHousePoints(a,[5,3,1,4,3,0,4,0,2,5,4,0,0,0]);
  if(!hp||![0,1].includes(sect))return null;
  const rows=Array.from({length:7},(_,i)=>{
    const x=a[i],k=Math.floor(x/30),d=r30Dignities(x,sect).map(v=>v===null?[]:[v]);
    const positive=d.reduce((s,rs,j)=>s+(rs.includes(i)?[5,4,3,2,1][j]:0),0);
    const opposite=r30Dignities((x+180)%360,sect).map(v=>v===null?[]:[v]);
    const essential=positive-(opposite[0].includes(i)?5:0)-(opposite[1].includes(i)?4:0)-(positive===0?5:0);
    const house=[5,3,1,4,3,-2,4,-2,2,5,4,-5][hp.houses[i]-1];
    const extra=classicalAccidentalV(i,a,speeds), contacts=classicalContactsW(i,a,stars); const relations=classicalRelationsY(i,a,sect); return {i,essential,house,...extra,...contacts,...relations,total:essential+house+(extra.motion??0)+(extra.pace??0)+extra.orientation+extra.solar+contacts.aspects+contacts.nodes+contacts.fixed};
  });
  const max=Math.max(...rows.map(r=>r.total)), candidates=rows.filter(r=>r.total===max).map(r=>r.i);
  const complete=rows.every(r=>r.complete&&r.contactsComplete);
  const ranked=rows.slice().sort((a,b)=>b.total-a.total);
  return {rows,candidates,complete,scoreGap:complete?ranked[0].total-ranked[1].total:null,selected:complete&&candidates.length===1?candidates[0]:-1};
}
function classicalMatrixTotals(rows,edits={},manual=false){
  const totals=Array(7).fill(0);
  let complete=true;
  const values=rows.map(r=>Array.from({length:7},(_,k)=>{
    const base=r.auto?.[k],id=r.id+"_"+k;
    const custom=manual&&Object.hasOwn(edits,id);
    const v=custom?edits[id]:base;
    if(!Number.isInteger(base)||base<0||!Number.isInteger(v)||v<0||v>999)complete=false;
    if(!Number.isInteger(v)||v<0||v>999)return null;
    totals[k]+=v;return v;
  }));
  return {totals,complete,values};
}
function sectFromAltitude(alt){return Number.isFinite(alt)&&Math.abs(alt)<=90?(alt>=0?1:0):null;}
function prenatalLunarPhase(J,targets,read){
  if(!Number.isFinite(J)||!Array.isArray(targets)||!targets.length||!targets.every(t=>[0,90,180,270].includes(t))||typeof read!=="function")return null;
  try{
    const cache=new Map();
    const sample=t=>{
      if(!cache.has(t)){
        const sun=read(t,0),moon=read(t,1);
        if(!uValid(sun)||!uValid(moon))throw Error("Eksik Güneş/Ay efemerisi");
        cache.set(t,{sun,moon});
      }
      return cache.get(t);
    };
    const hits=[];
    for(const phase of targets){
      const f=t=>{const {sun,moon}=sample(t);return diff(moon-sun,phase);};
      for(const t of scan(f,J-33,J,.25)){
        if(t<J&&Math.abs(f(t))<=1e-5)hits.push({t,phase,...sample(t)});
      }
    }
    return hits.sort((a,b)=>b.t-a.t)[0]??null;
  }catch{return null;}
}

function classicalDefaultBonus(){return [12,6,3,9,7,1,10,5,4,11,8,2,7,6];}

// A syzygy and its selected individual new/full phase are the same physical point.
function syzygyPhaseAlias(keys,event){
  if(!keys.has("preSyzygy")||!event)return null;
  const k=event.phase===0?"pre0":event.phase===180?"pre2":null;
  return k&&keys.has(k)?k:null;
}

function birthHour(J) {
  try {const q=r31HoursAt(J,E2,+p.lon,+p.lat,r31Offset(p.date,p.zone));return q?{lord:q.lord,hour:q.hour,ruler:q.ruler}:null;}catch{return null;}
}
function lotDisplayIndices(length,kind="standard"){
  const canonical=[0,1,2,4,5,6,7].filter(i=>i<length);
  const personal=Array.from({length:Math.max(0,length-8)},(_,i)=>8+i);
  return kind==="personal"?personal:canonical;
}
function lotSolarArcRows(lots,labels,indices,arcValue,renderName,renderPosition,renderContacts){
  return indices.map(i=>{
    if(!uValid(lots[i])||!Number.isFinite(arcValue))return [renderName(labels[i]),"Eksik","—"];
    const value=((lots[i]+arcValue)%360+360)%360;
    return [renderName(labels[i]),renderPosition(value),renderContacts(value)];
  });
}
function lotSect(J,engine,lon,lat){
  if(![J,lon,lat].every(Number.isFinite)||Math.abs(lon)>180||Math.abs(lat)>=90)return null;
  try{
    const flag=engine?4:2,sun=sw.swe_calc_ut(J,0,flag);
    if(!sun||!Number.isInteger(sun[6])||(sun[6]&7)!==flag||!sun.slice(0,3).every(Number.isFinite)||!uValid(sun[0]))return null;
    // True (not refracted) altitude of the solar centre; tropical ecliptic input.
    const alt=sw.swe_azalt(J,0,[lon,lat,0],0,15,sun.slice(0,3))?.[1];
    return sectFromAltitude(alt);
  }catch{return null;}
}
function appendLots(N,X,F,skipCustom=false){
  const day=F===1,known=F===0||F===1;
  const combine=(a,b,c)=>(((a+b-c)%360)+360)%360;
  // Stable indices 31–38: 34 is retained only for legacy formula references.
  const entries=[
    ["Şans",29,day?1:0,day?0:1],
    ["Ruh",29,day?0:1,day?1:0],
    ["Eros",29,day?3:32,day?32:3],
    ["Evlilik • Venüs / Satürn",29,3,6],
    ["Cesaret",29,day?31:4,day?4:31],
    ["Zafer",29,day?5:32,day?32:5],
    ["Nemesis",29,day?31:6,day?6:31],
    ["Zorunluluk",29,day?31:2,day?2:31]
  ];
  for(const [idx,[n,i,j,k]] of entries.entries()){
    N.push(n);
    X.push((known||idx===3)&&[i,j,k].every(q=>uValid(X[q]))?combine(X[i],X[j],X[k]):null);
  }
  if(!skipCustom&&N.length===39&&custom.length){
    try{for(const v of evaluateList(custom,...formulaSources(N,X))){N.push(v.name);X.push(v.x)}}catch(e){if(page===7)throw e}
  }
}

// The short-arc midpoint is not unique at exact opposition. Dial axes are separate.
function shortArcMidpoint(a,b){
 if(!Number.isFinite(a)||!Number.isFinite(b))return null;
 const d=diff(b,a);
 return Math.abs(Math.abs(d)-180)<=1e-10?null:mod2(a+d/2);
}
function layerCatalog() {
  const A2 = L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus)), J = dates[0], lotNames = names.slice(), X = A2.slice();
  appendLots(lotNames,X,birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?null:lotSect(J,E2,+p.lon,+p.lat));
  const groups = [], defs = /* @__PURE__ */ new Map();
  function category(title, color, items) {
    const entries = items.map(([key2, name, tag, calc2, invert = false]) => {
      if (!defs.has(key2)) defs.set(key2, { key: key2, name, tag, calc: calc2, invert, color, title });
      return defs.get(key2);
    });
    groups.push({ title, entries });
  }
  const swiss = (id) => {
    try {
      return checkedEphemeris(J,id,E2,sid())[0];
    } catch {
      return null;
    }
  };
  const axis = (i2) => {
    if(birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor")return null;
    try {
      return sw.swe_houses_ex(J, sid(), +p.lat, +p.lon, "PKEWRC"[houses.indexOf(p.h)]).ascmc[i2];
    } catch {
      return null;
    }
  };
  const stars = (arr) => arr.map((n2) => ["star:" + n2, n2, "✦" + n2.slice(0, 3), () => star(n2)]);
  category("Gezegenler ve harita çizgileri", "#234876", [
    ...range(11).map((i2) => ["hide" + i2, names[i2], glyph[i2], null, true]),
    ["hideHouses", "Ev çizgileri ve numaralar", "Ⅰ", null, true],
    ["hideAxes", "AC · MC · DC · IC", "＋", null, true]
  ]);
  category("Deklinasyon ve açılar", "#51499a", [
    ["oob", "Deklinasyon sınırı dışı · K / G", "↕", null],
    ["parallels", "Paralel çizgileri", "∥", null],
    ["contra", "Kontra paralel çizgileri", "∦", null],
    ["minorLines", "Minör açılar · 30°, 45°, 72°, 135°, 144°, 150°", "∠", null]
  ]);
  category("Profeksiyon · tam burç evleri","#b06b0b",[
    ["profYear","Yıllık profeksiyon evi · altın","Y",()=>tlProfections(J,dates[1],p.date,A2[29])?.i*30],
    ["profMonth","Aylık profeksiyon evi · turkuaz","A",()=>{const q=tlProfections(J,dates[1],p.date,A2[29]);return q?q.months[q.active].i*30:null;}]
  ]);
  category("Kraliyet yıldızları", "#946016", stars(royal));
  category("Behennyan yıldızları", "#85531e", stars(behen));
  category("Eksenler ve hassas noktalar", "#155a73", [
    ["south", "Güney Düğümü", "☋", () => A2[10] == null ? null : mod2(A2[10] + 180)],
    ["vertex", "Vertex", "Vx", () => axis(3)],
    ["antiV", "Anti-Vertex", "AV", () => {
      let x = axis(3);
      return x == null ? null : mod2(x + 180);
    }],
    ["east", "Doğu noktası · ekvatoral ASC", "EP", () => axis(4)],
    ["mean", "Ortalama Ay düğümü", "☊m", () => swiss(10)],
    ["true", "Gerçek Ay düğümü", "☊t", () => swiss(11)],
    ["apogee", "Kara Ay Lilith · ortalama", "⚸m", () => swiss(12)],
    ["osc", "Kara Ay Lilith · oskülatör", "⚸t", () => swiss(13)],
    ["aries", "Koç noktası", "♈", () => 0],
    ...[29, 30].flatMap((i2, k) => [["ax" + i2, names[i2], names[i2], () => A2[i2]], ["opp" + i2, k ? "IC" : "DSC", k ? "IC" : "DC", () => A2[i2] == null ? null : mod2(A2[i2] + 180)]])
  ]);
  const lotLayer=i=>["lot:"+i+":"+lotNames[31+i],lotNames[31+i],["⊗","⊙","Er","","Ce","Za","Ne","Zo"][i]||"F"+(i-7),()=>X[31+i]];
  category("Arap noktaları · Paulus","#0c725d",lotDisplayIndices(lotNames.length-31).map(lotLayer));
  if(lotDisplayIndices(lotNames.length-31,"personal").length)category("Kişisel formüller","#0c725d",lotDisplayIndices(lotNames.length-31,"personal").map(lotLayer));
  category("Asteroitler ve küçük cisimler", "#72419c", names.slice(11, 17).concat(builtNames, userBodies.map((o2) => o2.n)).map((n2, i2) => ["minor:" + n2, n2 + (i2 >= 6 && i2 < 88 ? " · " + minorIds[i2 - 6] : ""), uranianMinorStyle(minorInfo(i2)?.id).sym, () => skyPoint(J, i2 + 11)?.[0]]));
  category("Uranyen varsayımsal noktalar", "#6e3aa5", ["Cupido", "Hades", "Zeus", "Kronos", "Apollon", "Admetos", "Vulkanus", "Poseidon"].map((n2, i2) => ["hyp" + i2, n2, ["Cu", "Ha", "Ze", "Kr", "Ap", "Ad", "Vu", "Po"][i2], () => swiss(40 + i2)]));
  category("Ev başlangıçları", "#435876", range(12).map((i2) => ["cusp" + i2, names[17 + i2], "E" + (i2 + 1), () => A2[17 + i2]]));
  for (const f2 of [0, 1]) category(f2 ? "Kontra antisya" : "Antisya", f2 ? "#a4425c" : "#3757a7", range(11).map((i2) => ["mirror" + f2 + "-" + i2, names[i2] + " · " + (f2 ? "Kontra antisya" : "Antisya"), (f2 ? "K" : "A") + glyph[i2], () => A2[i2] == null ? null : mod2((f2 ? 0 : 180) - A2[i2])]));
  const pairs = [];
  for (const i2 of range(11)) for (const j of [...range(11), 29, 30]) if (j > i2)
    pairs.push(["mid" + i2 + "-" + j, names[i2] + " / " + names[j], (glyph[i2] || names[i2]) + "/" + (glyph[j] || names[j]), () => shortArcMidpoint(A2[i2],A2[j])]);
  pairs.push(["midACMC", "ASC / MC", "AC/MC", () => shortArcMidpoint(A2[29],A2[30])]);
  const phaseCache=new Map();
  const phaseEvent=targets=>{
    const key=targets.join(",");
    if(!phaseCache.has(key))phaseCache.set(key,birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?null:prenatalLunarPhase(J,targets,long));
    return phaseCache.get(key);
  };
  category("Doğum öncesi fazlar ve tutulmalar", "#9a4e23", [
    ["preSyzygy","Son syzygy · Yeniay/Dolunay","SZ",()=>phaseEvent([0,180])?.moon??null],
    ...[0,90,180,270].map((v,i2)=>["pre"+i2,["Son yeniay","Son ilk dördün","Son dolunay","Önceki son dördün"][i2],["YA","İD","DA","SD"][i2],()=>phaseEvent([v])?.moon??null]),
    ...[0, 1].map((k) => ["eclipse" + k, "Son " + names[k] + " tutulması", k ? "☽T" : "☉T", () => {
      const j = (k ? sw.swe_lun_eclipse_when(J, E2 ? 4 : 2, 0, true) : sw.swe_sol_eclipse_when_glob(J, E2 ? 4 : 2, 0, true))[0];
      return j < J && J - j < 400 ? long(j, k) : null;
    }])
  ]);
  category("Orta noktalar · kısa yay", "#7c396f", pairs);
  category("Sabit yıldız kataloğu", "#865620", stars(starNames));
  return { groups, defs, phaseEvent };
}
function toggleKey(keys, v, on) {
  if (on !== v.invert) keys.add(v.key);
  else keys.delete(v.key);
}
function saveLayers(keys) {
  if (drawOptions.extras === false && [...keys].some((k) => !k.startsWith("hide") && !layerKeys.includes(k))) {
    drawOptions.extras = true;
    try {
      localStorage.anChartView = JSON.stringify(drawOptions);
    } catch {
    }
  }
  layerKeys = [...keys];
  try {
    localStorage.anLayers = JSON.stringify(layerKeys);
  } catch {
    msg("Seçimler yalnızca bu oturumda saklanacak.");
  }
  group = 0;
  render();
}
function layerMenu(){
 const {groups,defs}=layerCatalog(),keys=new Set(layerKeys);
 const sections=groups.map(g=>({...g,entries:g.entries.filter(v=>!['hideHouses','hideAxes'].includes(v.key))}));
 sections[0].title='Gezegenler ve Ay düğümü';
 const visible=v=>keys.has(v.key)!==v.invert;
 const entries=[...defs.values()].filter(v=>!['hideHouses','hideAxes'].includes(v.key));
 const index=new Map(entries.map((v,i)=>[v.key,i]));
 show('Astrolojik Göstergeler','<label><input type=checkbox id=layerMaster ' +(drawOptions.extras!==false?'checked':'')+'> Ek göstergeleri haritada göster</label><input id=layerSearch type=search placeholder="Gösterge ara" aria-label="Gösterge ara"><div id=r16Groups></div><small>Haritada 36 ek gösterge bir sayfada çizilir; diğer seçilen göstergelere harita altındaki sayfa düğmeleriyle geçilir.</small>');
 function row(v){return '<label class=r16Item><input type=checkbox data-extra="'+index.get(v.key)+'" '+(visible(v)?'checked':'')+'><span class=r17Glyph style="color:'+v.color+'">'+esc(v.tag)+'</span><span class=r17Name>'+esc(v.name)+'</span>'+(v.key.startsWith('minor:')?infoButton(keyIndex(v.key)):'')+'</label>'}
 function refresh(){ $('r16Groups').querySelectorAll('[data-extra]').forEach(el=>el.checked=visible(entries[+el.dataset.extra])); $('r16Groups').querySelectorAll('[data-count]').forEach(el=>{const g=sections[+el.dataset.count];el.textContent=g.entries.filter(visible).length+'/'+g.entries.length;}); }
 function populate(){const q=normalizeSearch($('layerSearch').value);html('r16Groups',q?entries.filter(v=>normalizeSearch(v.name+' '+v.title).includes(q)).map(row).join('')||'Eşleşme yok':sections.map((g,i)=>'<details><summary>'+esc(g.title)+' <small data-count="'+i+'"></small></summary><div class=r16Actions><button data-set="'+i+'" data-on="1">Tümünü seç</button><button data-set="'+i+'" data-on="0">Temizle</button></div>'+g.entries.map(row).join('')+'</details>').join(''));refresh();}
 function commit(){layerPage=0;drawOptions.extras=true;saveLayers(keys);applyView();$('layerMaster').checked=true;refresh();}
 $('r16Groups').onchange=e=>{const v=entries[e.target.dataset.extra];if(v){toggleKey(keys,v,e.target.checked);commit();}};
 $('r16Groups').onclick=e=>{const el=e.target.closest('[data-set]');if(el){for(const v of sections[+el.dataset.set].entries)toggleKey(keys,v,el.dataset.on==='1');commit();}};
 $('layerMaster').onchange=e=>{drawOptions.extras=e.target.checked;applyView();};
 $('layerSearch').oninput=populate;populate();
}

var layerPage=0;
function sharedLayerGlyph(v, key, tags, val){
 const i=keyIndex(v.key), id=v.key==='aries'?'aries':i>=0?minorInfo(i)?.id:null;
 if(tags===false||id==null)return '';
 const image=uranianSourceGlyph(id,0,val?-8:0,22,v.color,'layer'+key);
 return image?image+(val?'<text data-pointpos="" y="16" font-size="15" fill="#173655">'+val+'</text>':''):'';
}
function drawNatalLayers(keys, A2, group2) {
  const { defs,phaseEvent } = layerCatalog(), all = [];
  $("declLegend").textContent = [keys.has("oob") ? "K / G · deklinasyon sınırı dışında" : "", keys.has("parallels") ? "Yeşil · paralel ±" + orb + "°" : "", keys.has("contra") ? "Mor · kontra paralel ±" + orb + "°" : "", keys.has("minorLines") ? "Altın · minör açılar ±" + drawOptions.orb + "°" : ""].filter(Boolean).join(" • ");
  if (group2 === 1) names.slice(11, 17).forEach((n2) => keys.add("minor:" + n2));
  const unknown = [];
  const alias=keys.has("preSyzygy")&&(keys.has("pre0")||keys.has("pre2"))?syzygyPhaseAlias(keys,phaseEvent([0,180])):null;
  for (const key2 of keys) {
    if(key2===alias||key2==="profYear"||key2==="profMonth")continue;
    const v = defs.get(key2);
    if (!v) {
      unknown.push(key2);
      continue;
    }
    if (!v.calc) continue;
    let x = null;
    try {
      x = v.calc();
    } catch {
    }
    all.push({ ...v, name:key2==="preSyzygy"&&alias?v.name+" · "+defs.get(alias).name:v.name, x: Number.isFinite(x) ? mod2(x) : null });
  }
  $("layersBtn").textContent = "☷ Astrolojik Göstergeler" + (all.length ? " · " + all.length : "");
  $("layersReset").hidden = !keys.size;
  const pages = Math.ceil(all.length / 36);
  layerPage = Math.min(layerPage, Math.max(0, pages - 1));
  overlayPoints = all.slice(layerPage * 36, layerPage * 36 + 36);
  const valid = overlayPoints.map((v, i2) => ({ ...v, i: i2 })).filter((v) => v.x != null).sort((a2, b) => a2.x - b.x);
  const tracks = valid.length ? pointTracks(valid, L(active()), 272, 18) : 0;
  const xy = (x, r2) => [320 - r2 * Math.cos((x - A2) * Math.PI / 180), 320 + r2 * Math.sin((x - A2) * Math.PI / 180)];
  let svg = "";
  for (let k = 0; k < tracks; k++) {
    const r2 = 272 + k * 58;
    svg += '<circle cx="320" cy="320" r="' + r2 + '" fill="none" stroke="' + (k ? "#edf3fa" : "#faf5e9") + '" stroke-width="56"/>';
    svg += '<circle cx="320" cy="320" r="' + (r2 + 28) + '" fill="none" stroke="#8b9bad"/>';
  }
  const background = svg;
  svg = "";
  for (let k = 0; k < tracks; k++) {
    const r2 = 272 + k * 58;
    const items = placeInHouses(valid.filter((v, i2) => i2 % tracks === k), L(active()), r2, 80);
    for (const v of items) {
      const [x, y] = xy(v.y, r2), [u, w] = xy(v.x, r2 - 27);
      if (drawOptions.guides !== false) svg += '<path d="M' + u + " " + w + " L" + x + " " + y + '" stroke="' + v.color + '" opacity=".5" fill="none"/>';
      if (drawOptions.ticks !== false) svg += '<circle cx="' + u + '" cy="' + w + '" r="2.8" fill="' + v.color + '"/>';
    }
    for (const v of items) {
      let [x, y] = xy(v.y, r2);
      const str = pointText(v.x);
      svg += '<g data-house="' + (v.h ?? "") + '" data-lon="' + v.x + '" data-anchor="' + v.y + '" data-overlay="' + v.i + '" role="button" tabindex="0" aria-label="' + esc(v.name) + '" transform="translate(' + x + " " + y + ") scale(" + v.scale + ')" text-anchor="middle" style="cursor:pointer"><title>' + esc(v.name + " · " + str) + '</title><rect x="-37" y="-21" width="74" height="42" rx="8" fill="' + (k ? "#edf3fa" : "#faf5e9") + '"/>' + (sharedLayerGlyph(v,v.i,drawOptions.tags,str)||pointLabel(/^(lot|minor|star):/.test(v.key) ? v.name.split(" (")[0] : v.tag, v.x, v.color)) + "</g>";
    }
  }
  $("layerList").hidden = !all.length && !unknown.length;
  if (!$("layerList").hidden) {
    const missing = all.length - all.filter((v) => v.x != null).length + unknown.length;
    html("layerList", "<div class=layerSummary>Ek göstergeler · " + all.length + (pages > 1 ? "<button id=prevLayer>‹</button>" + (layerPage + 1) + " / " + pages + "<button id=nextLayer>›</button>" : "") + "</div>" + (missing ? note(missing + " gösterge için veri eksik. Konumu bulunamayan göstergeler çizilmedi.") : "") + (all.some((v) => v.key.startsWith("minor:")) ? "<small>Ek asteroitler Swiss dosyalarıyla hesaplanır.</small>" : "") + table(["Gösterge", "Konum", "Ev"], overlayPoints.map((v, i2) => ['<button data-rowlayer="' + i2 + '" style="color:' + v.color + '">' + esc(v.tag + " " + v.name) + "</button>", pos(v.x), home(v.x, L(active()))])));
    if (pages > 1) {
      $("prevLayer").onclick = () => {
        layerPage = mod2(layerPage - 1, pages);
        draw();
      };
      $("nextLayer").onclick = () => {
        layerPage = mod2(layerPage + 1, pages);
        draw();
      };
    }
  }
  return { svg, background, border: tracks * 58 };
}
function showLayerPoint(i2) {
  const v = overlayPoints[i2], a2 = L(active());
  if (!v) return;
  const m = keyIndex(v.key);
  if (m >= 0) openMinor(m);
  else if (v.x != null) focusLabel($("wheel").querySelector("svg"), v.name, v.x, home(v.x, a2), 320);
  $("inspector").hidden = false;
  html("inspector", "<b>" + esc(v.name) + "</b> · " + pos(v.x) + (v.x == null ? "" : " · " + home(v.x, a2) + ". ev<br>Gezegen açıları · " + trig(v.x, a2) + " · Orb ±" + orb + "°"));
  $("wheel").querySelectorAll("[data-overlay]").forEach((g) => g.classList.toggle("marked", +g.dataset.overlay === i2));
}
$("layerList").onclick = (e3) => {
  if (e3.target.dataset.rowlayer != null) showLayerPoint(+e3.target.dataset.rowlayer);
};
$("wheel").onkeydown = (e3) => {
  if (e3.key === "Enter" && e3.target.dataset.overlay != null) showLayerPoint(+e3.target.dataset.overlay);
};
$("extraBtn").onclick = layerMenu;
$("layersBtn").onclick = layerMenu;
$("layersReset").onclick = () => saveLayers(/* @__PURE__ */ new Set());
try {
  const stored = JSON.parse(localStorage.anLayers || "[]");
  if (localStorage.anVisibilityR18 === "1") {
    if (Array.isArray(stored)) layerKeys = stored.filter((v) => typeof v === "string");
  } else {
    layerKeys = [];
    for (const k of ["hLines","hNums","axes","axisNames","cusps"]) drawOptions[k] = true;
    localStorage.anLayers = JSON.stringify(layerKeys);
    localStorage.anChartView = JSON.stringify(drawOptions);
    localStorage.anVisibilityR18 = "1";
  }
} catch {
}
natalReady = true;
if (charts) draw();
function progressNotes() {
  return {
    2: "Yıldızları natal veya transit tarihine taşıyıp en yakın natal gezegenle farkı ölçün.",
    12: "Dört göstergeli model ile genişletilmiş modeli karşılaştırın. Her katkının sıcaklık ve nem sınıfı gösterilir.",
    13: "Her noktanın beş asalet yöneticisi ve kazananı ayrı gösterilir.",
    16: "Üç ana gösterge veya yedi klasik gezegen ve ASC ile sentez ve gölgeyi belirleyin.",
    17: "Kuzey sabit. Natal odağa göre transitleri kadrandaki en kısa farka göre sıralayın.",
    19: "Gökyüzünde ana, minör veya 22,5° katları için kesin zamanlar.",
    20: "Transitleri 12 natal ev başlangıcına veya gezegenlere ve eksenlere yöneltin.",
    25: "İlerletim için yıldız ayı veya deneysel sinodik ay ölçeğini karşılaştırın.",
    31: "R42: 32 Nabhasa Yoga, öncelik ve gerçek ev/burç haritası; R38 Yoga çekirdeği korunur.",
    34: "Altı bileşenin toplamı Rupa cinsinden eşikle karşılaştırılır. Sonuçlar yaklaşık.",
    38: "Seçili cisim grupları için genel orba ek üst sınır uygulayın.",
    40: "Seçili küçük cisimlerin 30 gün içindeki hız dönüşlerini altı saatlik aralıklarla tarayın. Çok yakın dönüşler kaçabilir.",
    42: "Klasik yarı orblar, bağıl hareket, ışık bağlantıları ve ayrı kesin Ay boşlukta takvimi.",
    43: "Yıllık/aylık profeksiyon, iki Firdaria sırası ve Valens Zodiacal Releasing L1–L4 ortak sınır kontrolüyle hesaplanır.",
    44: "Natal veya transit anında aynı konuma göre yerel hatları inceleyin.",
    46: "Güncellenen analizler ve test sonuçlarına numaralarıyla erişin.",
    47: "Dinamik raporda minör açıları ve 22,5° katlarını topluca tarayın.",
    48: "Grafik efemeris için günlük, altı saatlik, üç saatlik ve saatlik çözünürlük.",
    49: "Geometrik Güneş merkezinin ufka göre konumunu diğer koşullarla birleştirin.",
    50: "Kompozit ASC tabanlı eşit ev ve tam burç alternatifleri eklendi.",
    51: "Davison için küresel orta nokta, koordinat ortası veya kişilerin konumları.",
    52: "Harmonik dönüşümün başlangıcını Koç, ASC veya Güneş olarak seçin.",
    54: "Dönüşleri ileri ve retro hareket yönlerine göre filtreleyin.",
    56: "Doğum öncesi taramada sekiz faz ve natal faz açısı.",
    57: "Standart doğuş ve batış ile kırılmasız merkez geçişlerini karşılaştırın.",
    59: "Açı matrisinde 22,5° katlarını tarayın.",
    60: "R40: merkezi açı kalıpları ve Jones harita şekilleri; 7 harita türü, etkileşimli çizim, ayrı kenar orbları.",
    63: "Doğum saati değişimlerini 15 veya 30 saniyelik adımlarla inceleyin.",
    67: "Gökyüzü temasları için minör ve 22,5° açı grupları.",
    69: "Vertex tek başına veya ASC ve MC ile birlikte puanlanabilir.",
    70: "DE440 fark eşiğini 0,001″ ile 1″ arasında seçin.",
    71: "Gezegen hedeflerinde deneysel rektasansiyon farkı yöntemi.",
    72: "Kesişimleri seçili yere uzaklıklarına göre 250–2500 km içinde süzün.",
    73: "Hesaplama testlerini inceleyin.",74:"Nihai ana kaynaklar ve denetim durumu."
  };
}
function rcOverview() {
  const notes = progressNotes();
  return '<details class="rcNotes"><summary>RC9 · Geliştirme geçmişi · ' + Object.keys(notes).length + " araç</summary>" + table(["Analiz", "Geliştirme"], Object.entries(notes).map(([i2, n2]) => ['<button data-jump="' + i2 + '">' + i2 + " · " + titles[i2 - 1] + "</button>", n2])) + para("Kısmi kapsam etiketi eksik yöntemler ve bağımsız karşılaştırmalar tamamlanana kadar korunur.") + "</details>";
}
function aspectGrid(mode2) {
  const a2 = mode2 === 2 ? range(9).map((i2) => 22.5 * i2) : mode2 === 1 ? [0, 30, 45, 60, 72, 90, 120, 135, 144, 150, 180] : [0, 60, 90, 120, 180];
  return a2.flatMap((x) => x === 0 || x === 180 ? [x] : [x, -x]);
}
function davisonInputs(ja,jb,a,b,c,d,model=0){
 if(![ja,jb,a,b,c,d].every(Number.isFinite)||Math.abs(a)>=90||Math.abs(c)>=90||Math.abs(b)>180||Math.abs(d)>180)throw Error("Davison: geçersiz tarih veya koordinat.");
 const wrap=x=>((x+180)%360+360)%360-180;
 let lat,lon;
 if(model===0){const delta=wrap(d-b);if(Math.abs(Math.abs(delta)-180)<1e-9)throw Error("180° boylam farkında koordinat ortası belirsiz; başka konum modeli seçin.");lat=(a+c)/2;lon=wrap(b+delta/2);}
 else if(model===1){[lat,lon]=sphereMid(a,b,c,d);if(Math.abs(lat)>=89.999999999)throw Error("Kutup orta noktasında ev hesaplanamaz; başka konum modeli seçin.");lon=wrap(lon);}
 else if(model===2){lat=a;lon=wrap(b);}
 else if(model===3){lat=c;lon=wrap(d);}
 else throw Error("Geçersiz Davison konum modeli.");
 return {jd:ja+(jb-ja)/2,lat,lon};
}
function sphereMid(a2, b, c, d) {
  const R = Math.PI / 180, x = Math.cos(a2 * R) * Math.cos(b * R) + Math.cos(c * R) * Math.cos(d * R), y = Math.cos(a2 * R) * Math.sin(b * R) + Math.cos(c * R) * Math.sin(d * R), z = Math.sin(a2 * R) + Math.sin(c * R);
  if (Math.hypot(x, y, z) < 1e-10) throw Error("Karşıt konumlarda tek bir orta nokta yok.");
  return [Math.atan2(z, Math.hypot(x, y)) / R, Math.atan2(y, x) / R];
}
function captureReport() {
  const area = $("out").cloneNode(true), params = [];
  for (const el of area.querySelectorAll("select,input,textarea")) {
    const orig = [...$("out").querySelectorAll("select,input,textarea")][params.length];
    params.push(orig);
    const value = orig.tagName === "SELECT" ? orig.selectedOptions[0]?.textContent : orig.type === "checkbox" ? orig.checked ? "Evet" : "Hayır" : orig.type === "file" ? "" : orig.value;
    el.replaceWith(document.createTextNode(" " + (value || "")));
  }
  area.querySelectorAll("button").forEach((b) => {
    if (b.closest("td") || b.hasAttribute("data-time")) b.replaceWith(document.createTextNode(b.textContent));
    else b.remove();
  });
  area.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  area.querySelectorAll("details").forEach((el) => el.open = true);
  const meta = [p.place, p.date, p.time, "UTC" + p.zone, p.lat + "° / " + p.lon + "°", p.z, p.h, p.node + " düğüm", p.engine, "Orb " + orb + "°", "Hedef " + p.transit + " " + p.tt + " UTC" + p.tz].join(" · ");
  reportParts.push({ name: titles[page - 1], area, meta, note: "", kind: 0 });
  $("reportOpen").textContent = "Rapor (" + reportParts.length + ")";
  msg("Rapora eklendi · " + titles[page - 1]);
}
function reportEditor() {
  show("Rapor düzeni", '<label>Rapor adı <input id="reportTitle" maxlength="120" value="' + esc(reportTitle) + '"></label><p>Her bölüm, eklediğiniz andaki haritayı ve ayarları korur. Bölümler bu sekme kapanana kadar saklanır.</p><div id="parts"></div><button id="makePdf" class="primary">Yazdır / PDF</button>');
  $("reportTitle").oninput = (e3) => reportTitle = e3.target.value;
  const refresh = () => {
    $("makePdf").disabled = !reportParts.length;
    html("parts", reportParts.length ? reportParts.map((v, i2) => '<section class="part"><b>' + (i2 + 1) + ". " + esc(v.name) + "</b><small>" + esc(v.meta) + '</small><div class="row"><select aria-label="İçerik">' + ["Tam bölüm", "Tablolar", "Grafikler"].map((n2, k) => "<option " + (v.kind === k ? "selected" : "") + ">" + n2 + "</option>").join("") + '</select><button title="Yukarı" ' + (!i2 ? "disabled" : "") + '>↑</button><button title="Aşağı" ' + (i2 === reportParts.length - 1 ? "disabled" : "") + '>↓</button><button>Kaldır</button></div><textarea rows="2" placeholder="Rapor notu">' + esc(v.note) + "</textarea></section>").join("") : "<p>Bir analiz açıp Rapora ekle düğmesine basın.</p>");
    $("parts").querySelectorAll("section").forEach((el, i2) => {
      el.querySelector("textarea").oninput = (e3) => reportParts[i2].note = e3.target.value;
      el.querySelector("select").onchange = (e3) => {
        const k = e3.target.selectedIndex;
        if (k && !reportParts[i2].area.querySelector(k === 1 ? "table" : "svg")) {
          e3.target.selectedIndex = reportParts[i2].kind;
          return msg("Bu bölümde seçilen içerik yok.");
        }
        reportParts[i2].kind = k;
      };
      el.querySelectorAll("button").forEach((b, k) => b.onclick = () => {
        const part = reportParts.splice(i2, 1)[0];
        if (k !== 2) reportParts.splice(i2 + (k === 0 ? -1 : 1), 0, part);
        refresh();
      });
    });
  };
  refresh();
  $("makePdf").onclick = () => {
    const paper = document.createElement("div");
    paper.id = "printBook";
    for (const [i2, v] of reportParts.entries()) {
      const item = document.createElement("section");
      item.innerHTML = "<small>ASTRO NOVA PRO · " + esc(reportTitle) + " · " + (i2 + 1) + " / " + reportParts.length + "</small><h2>" + esc(v.name) + "</h2><p>" + esc(v.meta) + '</p><p style="white-space:pre-wrap">' + esc(v.note) + "</p>";
      if (!v.kind) item.append(v.area.cloneNode(true));
      else for (const node of v.area.querySelectorAll(v.kind === 1 ? "table" : "svg")) item.append(node.cloneNode(true));
      paper.append(item);
    }
    close();
    document.body.append(paper);
    try {
      window.print();
    } finally {
      paper.remove();
    }
  };
}
function sfImportRows(input,base,existing,validateDate){
 const key=(name,q)=>JSON.stringify([String(name).trim().toLocaleLowerCase('tr-TR'),q.date,q.time,q.zone,+q.lat,+q.lon]);
 const seen=new Set(existing.filter(r=>r.p).map(r=>key(r.name,r.p))),rows=[];let skipped=0;
 for(const v of input)try{
  if(v.issue)throw Error();
  const q={...base};for(const k of ['date','time','zone','place','lat','lon'])q[k]=String(v[k]??'');
  if(!q.lat.trim()||!q.lon.trim()||!q.zone.trim()||!(Math.abs(+q.lat)<90&&Math.abs(+q.lon)<=180))throw Error();
  validateDate(q.date,q.time,q.zone);validateDate(q.transit,q.tt,q.tz);
  const name=String(v.name||v.place||'Adsız').trim(),id=key(name,q);if(seen.has(id))throw Error();seen.add(id);
  rows.push({p:q,name,refs:[{},{},{},{}],mode:0,group:0,tab:0,focus:0,moving:2,angle:0,target:0,days:30,threshold:60,eventStep:8,filterMode:0,at:new Date().toLocaleString('tr-TR')});
 }catch{skipped++}
 return {rows,skipped};
}
$("sfOpen").onclick=()=>{
 show("Solar Fire arşivi",'<p>Solar Fire User Files ZIP arşivini veya SFcht v3 dosyalarını seçin. Kayıtlar tarayıcıda açılır. Harita seçildiğinde mevcut zodyak, ev ve düğüm ayarlarıyla yeniden hesaplanır.</p><input type=file multiple id=sfFiles accept=".SFcht,.sfcht,.zip"><div class="sfBar"><select id=sfLang><option value=windows-1254>Türkçe</option><option value=windows-1252>Batı Avrupa</option></select><input type=search id=sfQuery placeholder="Ad, tarih, yer veya dosya"></div><div class="sfBar"><button id=sfAll>Komple aktar</button><button id=sfSelected>Seçilenleri aktar</button><button id=sfSelectAll>Arama sonuçlarını seç</button><button id=sfClear>Seçimi temizle</button></div><p id=sfStats></p><button id=sfPrev>Önceki</button><button id=sfNext>Sonraki</button><div id=sfList></div>')
 let all=[],selected=new Set(),pageSF=0
 const matches=()=>{const q=normalizeSearch($("sfQuery").value);return all.filter(v=>normalizeSearch([v.name,v.date,v.place,v.file].join(" ")).includes(q))}
 const transfer=rows=>{
  const result=sfImportRows(rows,Object.fromEntries(new FormData(f)),cases,jd);
  if(!result.rows.length)return msg("Yeni aktarılabilir kişi yok · "+result.skipped+" atlandı.");
  const next=[...result.rows,...cases];
  try{localStorage.anCases=JSON.stringify(next)}catch{return msg("Aktarım başarısız: tarayıcı depolama alanını kontrol edin.")}
  cases=next;selected.clear();display();msg(result.rows.length+" kişi aktarıldı · "+result.skipped+" atlandı.");
 };
 $("sfAll").onclick=()=>transfer(all);
 $("sfSelected").onclick=()=>transfer(all.filter(v=>selected.has(v)));
 $("sfSelectAll").onclick=()=>{matches().filter(v=>!v.issue).forEach(v=>selected.add(v));display()};
 $("sfClear").onclick=()=>{selected.clear();display()};
 $("sfPrev").onclick=()=>{pageSF--;display()};$("sfNext").onclick=()=>{pageSF++;display()};
 const display=()=>{
  const rows=matches();pageSF=Math.max(0,Math.min(pageSF,Math.ceil(rows.length/100)-1));
  const visible=rows.slice(pageSF*100,pageSF*100+100);
  $("sfStats").textContent=rows.length+" / "+all.length+" kayıt · "+selected.size+" seçili · Sayfa "+(pageSF+1)+" / "+Math.max(1,Math.ceil(rows.length/100));
  $("sfAll").disabled=!all.some(v=>!v.issue);$("sfSelected").disabled=!selected.size;$("sfPrev").disabled=!pageSF;$("sfNext").disabled=(pageSF+1)*100>=rows.length;
  html("sfList",visible.map((v,i)=>'<section class=sfItem>'+(!v.issue?'<input type=checkbox aria-label="Kişiyi seç" data-pick="'+i+'" '+(selected.has(v)?'checked':'')+'>':'')+'<div><b>'+esc(v.name||"Adsız")+'</b><p>'+esc(v.date+" · "+v.time+" · UTC"+v.zone+" · "+v.place)+'</p><small>'+esc(v.file)+'</small></div>'+(v.issue?'<small>'+esc(v.issue)+'</small>':'<button data-sf="'+i+'">Aç</button>')+'</section>').join(""));
  $("sfList").querySelectorAll("input[data-pick]").forEach(b=>b.onchange=()=>{const v=visible[+b.dataset.pick];if(b.checked)selected.add(v);else selected.delete(v);display()});
  $("sfList").querySelectorAll("button").forEach(b=>b.onclick=()=>{
    const v=visible[+b.dataset.sf]
    jd(v.date,v.time,v.zone)
    clearAtlas()
    for(const k of ["date","time","zone","place","lat","lon"])fields[k].value=v[k]
    mode=group=tab=0;refs=[{},{},{},{}];filterMode=0;close();run(false)
    caseName=v.name||v.place
    refreshChartIdentity();
    cfg.lifeOwner=rectKey();cfg.life=[];cfg.chosenTime=null
    for(const r of v.events)if(!r.issue){
      const j=jd(r.date,r.time,r.zone)
      if(j>=dates[0])cfg.life.push({j,what:r.name,when:r.date,clock:r.time,offset:r.zone,w:1})
    }
    log()
    msg("Açıldı · "+caseName+" · "+cfg.life.length+" olay. Saat ve UTC farkını kontrol edin.")
  })
 }
 async function read(){
  const files=[...$("sfFiles").files],enc=$("sfLang").value
  const found=[],bad=[]
  for(const f of files)try{
   for(const entry of await chartFiles(f))try{for(const item of readSF(await entry.arrayBuffer(),enc))found.push({...item,file:entry.name})}catch{bad.push(entry.name)}
  }catch{bad.push(f.name)}
  if(!$("sfList"))return
  all=found;selected.clear();pageSF=0;display()
  if(bad.length)$("sfStats").textContent+=" · Okunamadı "+bad.join(", ")
 }
 $("sfFiles").onchange=$("sfLang").onchange=read
 $("sfQuery").oninput=()=>{pageSF=0;display()};display()
}
// Personal interpretations are stored separately from the reference dictionary.
function minorPersonal(id){
 try{const data=JSON.parse(localStorage.getItem('anMinorPersonalV1')||'{}');return typeof data[id]==='string'?data[id]:null}catch{return null}
}
function saveMinorPersonal(id,value){
 try{const data=JSON.parse(localStorage.getItem('anMinorPersonalV1')||'{}');if(value===null)delete data[id];else data[id]=value;localStorage.setItem('anMinorPersonalV1',JSON.stringify(data));return true}catch{return false}
}
function minorReferenceExtra(id){return ({"5":"Bitirmekte zorlanma","34":"Destek","128":"Suçlama","30":"Soyut düşünme","80":"Dostluk","16":"Kırılganlık","1181":"Bölünmüş sadakat","763":"Görünüş","433":"Yaşam tutkusu","26":"Ayrılık","93":"Strateji","1":"Bakım","2":"Onay arayışı","3":"İlişkide adalet","4":"İşe adanma","2060":"Bireysellik","1221":"Sevginin sınırları","1862":"Tekrarlanan krizler","407":"Karmaşık bağlantılar","1198":"Mahremiyet","273":"Tamamlanma","2063":"Aşırılık","4580":"Çocukluk","1864":"Tasarım","1108":"Besleme","78":"Doğayla bağ","75":"Bağımlılık","6":"Hizmet","100":"Sezgi","2212":"Ebeveyn çatışması","103":"Ortaklık hakları","944":"İlkelere bağlılık","2938":"Aidiyet","4950":"Mekân","430":"Beklentiler","10":"Temizlik","1566":"Risk alma","389":"Meslek","42":"Bütünleştirme","114":"Öğüt","97":"Başlangıç","120":"Araya girme","71":"Gurur","1143":"Uzaklaşma","171":"Aşırı tepki","3361":"Yas","2878":"Çözüm arayışı","55":"Beklenmedik sonuçlar","399":"Geçiş","3200":"Kontrolsüzlük","443":"Görsel hafıza","2254":"Kabullenme","1866":"Yeniden başlama","1170":"Dönüşüm","140":"Dönüşüm","896":"Bilinmezlik","2102":"Ulaşılamayan arzu","81":"Dans","466":"Adalet arayışı","1685":"Rekabet","447":"Tutku","1027":"Şifa sembolizmi","4581":"Şifa sembolizmi","4946":"Şifa sembolizmi","398":"Gecikme","358":"Çoklu uğraşlar","4464":"Güç"})[id]||''}
function uranianReference(name){return ({"Koç noktası":"Kamusal temas, toplumsal çevre","Cupido":"Aile, grup, sanat","Hades":"Geçmiş, araştırma, yıpranma","Zeus":"Yönlendirilmiş enerji, üretim","Kronos":"Yetki, yönetim, yeterlilik","Apollon":"Çoğalma, ticaret, bilim","Admetos":"Gecikme, engel, uzmanlaşma","Vulkanus":"Güç, etki, dayanma","Poseidon":"Fikirler, ilham, etik"})[name]||null;}
function openUranianReference(o){
 const theme=uranianReference(o.n);if(!theme)return;
 const dlg=$("minorCard");delete dlg.dataset.number;
 html("minorCard",'<header><div><small>'+ (o.n==='Koç noktası'?'REFERANS NOKTASI':'VARSAYIMSAL URANYEN GÖSTERGE')+'</small><h2 id="minorName">'+esc(o.n)+'</h2></div><button type="button" id="exitMinor" aria-label="Kartı kapat">×</button></header><div class="minorContent"><h3>Sembolik temalar</h3><p>'+esc(theme)+'</p><p>Natal: '+pos(o.x)+' · Transit: '+(Number.isFinite(o.y)?pos(o.y):'Veri yok')+'</p><p>Asteroid değildir. Astrolojik yorum, bilimsel doğrulama değildir.</p><a href="https://marthalangwescott.com/basic-resources/" target="_blank" rel="noopener noreferrer">Martha Lang-Wescott</a></div>');
 const id='uranian:'+['Koç noktası','Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'].indexOf(o.n);
 attachMinorEditor({id,words:[theme]},dlg);
 $("exitMinor").onclick=()=>dlg.close();if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function minorBackupParse(text){
 const obj=JSON.parse(text);if(!obj||obj.format!=='AstroNovaMinorPersonal' || obj.version!==1 || !obj.entries || typeof obj.entries!=='object'||Array.isArray(obj.entries))throw Error('Geçersiz sözlük dosyası');
 const out=Object.create(null);for(const [id,value] of Object.entries(obj.entries)){if(!/^(?:[1-9][0-9]{0,9}|uranian:[0-8])$/.test(id)||typeof value!=='string'||value.length>2000)throw Error('Geçersiz sözlük kaydı');out[id]=value;}return out;
}
function minorBackupExport(){return JSON.stringify({format:'AstroNovaMinorPersonal',version:1,entries:JSON.parse(localStorage.getItem('anMinorPersonalV1')||'{}')},null,2)}
function minorBackupImport(text){const incoming=minorBackupParse(text);const old=JSON.parse(localStorage.getItem('anMinorPersonalV1')||'{}');localStorage.setItem('anMinorPersonalV1',JSON.stringify({...old,...incoming}));return Object.keys(incoming).length;}
function attachMinorEditor(v,dlg){
 const box=document.createElement('section');const extra=minorReferenceExtra(v.id);
 box.innerHTML=(extra?'<p><strong>Martha Lang-Wescott · ayrı kaynak teması:</strong> '+esc(extra)+' · <a href="https://marthalangwescott.com/basic-resources/" target="_blank" rel="noopener noreferrer">Martha Lang-Wescott</a></p>':'')+'<h3>Kişisel anahtar kelimeler</h3><p>Kaynak sözlüğü değişmez. Kendi listenizi düzenleyebilir veya ekleyebilirsiniz.</p><textarea id="minorPersonalText" rows="4" maxlength="2000" style="width:100%;box-sizing:border-box" aria-label="Kişisel anahtar kelimeler"></textarea><button type="button" id="minorPersonalSave">Kaydet</button> <button type="button" id="minorPersonalReset">Kaynak listesine dön</button><p id="minorPersonalStatus" role="status"></p>';
 dlg.querySelector('.minorContent').append(box);
 const input=box.querySelector('textarea'),status=box.querySelector('[role=status]');
 const defaults=[...v.words,...(extra?[extra]:[])].join('\n');input.value=minorPersonal(v.id)??defaults;
 box.querySelector('#minorPersonalSave').onclick=()=>{status.textContent=saveMinorPersonal(v.id,input.value.trim())?'Kişisel liste kaydedildi.':'Kaydedilemedi; tarayıcı depolaması kullanılamıyor.'};
 box.querySelector('#minorPersonalReset').onclick=()=>{if(saveMinorPersonal(v.id,null)){input.value=defaults;status.textContent='Kaynak listesine dönüldü.'}else status.textContent='Sıfırlanamadı.'};
 const backup=document.createElement('div');backup.innerHTML='<h3>Sözlük yedeği</h3><button type="button" data-export>JSON dışa aktar</button> <label>JSON içe aktar <input type="file" accept=".json,application/json" data-import></label><p>İçe aktarma mevcut kayıtlarla birleştirir; aynı kimlikli kayıtlar yedekten güncellenir.</p>';box.append(backup);
 backup.querySelector('[data-export]').onclick=()=>{try{const url=URL.createObjectURL(new Blob([minorBackupExport()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='AstroNova-asteroid-sozluk.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Yedek hazırlandı.'}catch{status.textContent='Yedek oluşturulamadı.'}};
 backup.querySelector('[data-import]').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5000000)throw Error('Dosya çok büyük');const text=await file.text();minorBackupParse(text);if(!confirm('Yedek birleştirilsin mi? Aynı kimlikli kayıtlar değişecektir.'))return;const n=minorBackupImport(text);input.value=minorPersonal(v.id)??defaults;status.textContent=n+' kayıt içe aktarıldı.'}catch(err){status.textContent='İçe aktarılamadı: '+err.message}finally{e.target.value=''}};

}
function dictionaryMatch(v,q){
 const norm=s=>String(s??'').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
 return norm(q).trim().split(/\s+/).every(t=>norm([v.name,v.id,...v.words,minorReferenceExtra(v.id),minorPersonal(v.id)].join(' ')).includes(t));
}
function dictionaryEntries(){
 const rows=[];for(let i=0;i<6+minorIds.length+userBodies.length;i++){const v=minorInfo(i);if(v)rows.push(v);}
 ['Koç noktası','Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'].forEach((name,i)=>rows.push({id:'uranian:'+i,name,words:[uranianReference(name)]}));return rows;
}
function dictionarySource(v){
 const page=({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id];
 return {page,uranian:String(v.id).startsWith('uranian:'),extra:minorReferenceExtra(v.id)};
}
function dictionaryFilter(v,mode){const s=dictionarySource(v);const sourced=!!(s.page||s.uranian||s.extra);return mode==='source'?sourced:mode==='pending'?!sourced:mode==='personal'?minorPersonal(v.id)!==null:true;}
function openDictionary(){
 const dlg=$('minorCard');delete dlg.dataset.number;
 html('minorCard','<header><div><small>ASTEROID VE URANYEN</small><h2 id="minorName">Sözlük</h2></div><button id="exitMinor" type="button">×</button></header><div class="minorContent"><input id="dictQuery" type="search" placeholder="İsim, numara veya anahtar kelime" aria-label="Sözlük ara"><label>Kaynak durumu <select id="dictFilter"><option value="all">Tümü</option><option value="source">Kaynak teması mevcut</option><option value="pending">Kaynak doğrulaması bekliyor</option><option value="personal">Kişisel kayıtlar</option></select></label><p id="dictCount" role="status"></p><div id="dictList"></div></div>');
 const rows=dictionaryEntries(),query=$('dictQuery'),list=$('dictList');
 function render(){const found=rows.filter(v=>dictionaryMatch(v,query.value)&&dictionaryFilter(v,$('dictFilter').value));$('dictCount').textContent=found.length+' gösterge';list.replaceChildren();for(const v of found){const b=document.createElement('button');b.type='button';b.style.cssText='display:block;width:100%;white-space:normal;text-align:left;margin:4px 0';b.textContent=v.name+' · '+(String(v.id).startsWith('uranian:')?'Uranyen':v.id);b.onclick=()=>editDictionaryEntry(v);list.append(b);}}
 query.oninput=render;$('dictFilter').onchange=render;$('exitMinor').onclick=()=>dlg.close();render();if(!dlg.open)dlg.showModal();query.focus();
}
function editDictionaryEntry(v){
 const dlg=$('minorCard');html('minorCard','<header><div><small>SÖZLÜK</small><h2 id="minorName">'+esc(v.name)+'</h2></div><button id="exitMinor" type="button">×</button></header><div class="minorContent"><button id="dictBack" type="button">← Sözlüğe dön</button><h3>'+ (dictionarySource(v).uranian?'Martha Lang-Wescott · sembolik özet':dictionarySource(v).page?'Uranyen Kitapçık · sembolik özet':'Uygulama sözlüğü · doğrulama bekliyor') +'</h3><p>'+esc(v.words.join(', ')||'Kayıtlı tema yok')+'</p><small>Kaynak doğrulaması: '+(String(v.id).startsWith('uranian:')?'Martha Lang-Wescott':({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id]?'Uranyen Kitapçık, s. '+({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id]:'Mevcut uygulama sözlüğü; doğrulama bekliyor')+'</small></div>');attachMinorEditor(v,dlg);$('dictBack').onclick=openDictionary;$('exitMinor').onclick=()=>dlg.close();dlg.scrollTop=0;
}
function minorInfo(i2) {
  const id = [1, 2, 3, 4, 2060, 5145][i2] ?? minorIds[i2 - 6] ?? userBodies[i2 - 6 - minorIds.length]?.id;
  const raw = names.slice(11, 17).concat(builtNames, userBodies.map((o2) => o2.n))[i2];
  if (!raw || !id) return null;
  return { id, name: raw.replace(" (" + id + ")", ""), words: themes[id]?.split("|") || [] };
}
function keyIndex(key2) {
  return key2?.startsWith("minor:") ? names.slice(11, 17).concat(builtNames, userBodies.map((o2) => o2.n)).indexOf(key2.slice(6)) : -1;
}
function infoButton(i2, name) {
  const v = minorInfo(i2);
  return v ? '<button type="button" class="minorLink" data-minor="' + i2 + '" aria-label="' + esc(v.name) + ' anahtar kelime kartı">' + (name ? esc(name) : "ⓘ") + "</button>" : "";
}
function openMinor(i2,ringLayers=null) {
  const v = minorInfo(i2);
  if (!v || !charts) return;
  const dlg = $("minorCard"), base = L(charts[0][E2]);
  const describe = (title, z, ref) => {
    const x = z?.[0], speed = z?.[1], h2 = home(x, ref);
    return "<section><small>" + esc(title) + "</small><strong>" + pos(x) + "</strong><div>" + (Number.isInteger(h2) ? h2 + ". ev" : "Ev verisi eksik") + (Number.isFinite(speed) ? " · " + (speed < 0 ? "℞ Retro" : "İleri") + " · " + speed.toFixed(5) + "°/gün" : "") + "</div></section>";
  };
  const n2 = skyPoint(dates[0], i2 + 11), t2 = skyPoint(dates[1], i2 + 11);
  const cardLayers=ringLayers||(stacked()&&$("studio").hidden?shown:null);
 const stacks=!!cardLayers?.length;
 const ri=i2<6?i2+11:i2+25;
  dlg.dataset.number = v.id;
  html("minorCard", "<header><div><small>KÜÇÜK CİSİM  ·  № " + v.id + '</small><h2 id="minorName">' + esc(v.name) + '</h2></div><button type="button" aria-label="Kartı kapat" id="exitMinor" autofocus>×</button></header><div class="minorContent"><h3>Anahtar kelimeler</h3><div class="words">' + (v.words.map((s2) => "<span>" + esc(s2) + "</span>").join("") || "Bu ek cisim için kayıtlı tema yok.") + "</div>" + (v.id === 1181 ? "<p>1181 Lilith asteroidi. Kara Ay Lilith ayrı bir noktadır.</p>" : v.id === 763 ? "<p>763 Cupido asteroidi. Uranyen Cupido ayrı bir göstergedir.</p>" : "") + (stacks ? cardLayers.map((q) => describe(q.name, q.raw?.[ri], cardLayers[0].v)).join("") : describe("Natal · " + p.date, n2, base) + describe("Transit · " + p.transit + " · natal evlerde", t2, base)) + "<p>" + (stacks ? "Evler iç halkaya göre gösterilir." : "Natal temaslar · " + (n2 ? esc(trig(n2[0], base)) : "Veri eksik")) + "</p><small>" + ( ({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id] ? "Kaynak: Uranyen Kitapçık, s. " + ({1:93,2060:94,3:98,103:98,2:103,93:103,4:113})[v.id] + " (sembolik özet)." : "Mevcut uygulama sözlüğü; kaynak doğrulaması bekliyor.") + "</small></div>");
  attachMinorEditor(v,dlg);
 $("exitMinor").onclick = () => dlg.close();
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
document.addEventListener("click", (e3) => {
  const el = e3.target.closest("[data-minor]");
  if(el){const root=el.closest(".stack");let layers=null;if(el.dataset.minorRing!=null&&root){try{const views=JSON.parse(decodeURIComponent(root.dataset.views));layers=root.dataset.order.split(",").map(k=>views[+k]);}catch{}}openMinor(+el.dataset.minor,layers);}
  if (e3.target === $("minorCard")) {
    const r2 = e3.target.getBoundingClientRect();
    if (e3.clientX < r2.left || e3.clientX > r2.right || e3.clientY < r2.top || e3.clientY > r2.bottom) e3.target.close();
  }
});
document.addEventListener("keydown", (e3) => {
  if ((e3.key === "Enter" || e3.key === " ") && e3.target.matches("g[data-minor],g[data-point]")) {
    e3.preventDefault();
    e3.target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
});
function formulaSources(N, X) {
  const labels = N.slice(0, 39), values = X.slice(0, 39);
  for (let i2 = 0; i2 < 11; i2++) {
    labels.push("Transit " + names[i2]);
    values.push(charts[1][E2][i2]?.[0]);
  }
  for (let i2 = 0; i2 < minorIds.length; i2++) {
    labels.push("Ast " + minorIds[i2]);
    values.push(() => skyPoint(dates[0], 17 + i2)?.[0]);
  }
  return [labels, values];
}
function formulaView(N, X) {
  const [labels] = formulaSources(N, X);
  return '<div class="formulaBox"><label>Formül adı<input id="fnName" maxlength="60" placeholder="Örn. Kişisel noktam"></label><label>İfade<textarea id="fnExpr" maxlength="360" rows="2" spellcheck="false" placeholder="Orta(Güneş; Ay)"></textarea></label><div class="fnKeys">' + ["ASC", "Güneş", "Ay", "+", "−", "×", "÷", "(", ")", ";", "Orta(", "Antisya(", "Kontraantisya("].map((k) => '<button data-token="' + k + '">' + k + "</button>").join("") + '</div><select id="fnInsert" aria-label="Gösterge ekle"><option value="">Gösterge ekle…</option>' + labels.concat(custom.map((r2) => r2[0])).map((n2, i2) => i2===34?"":'<option value="' + esc(n2) + '">' + esc(i2 >= 50 && i2 < labels.length ? builtNames[i2 - 50] + " · " + n2 : n2) + "</option>").join("") + '</select><div class="fnExamples"><button data-example="Orta(Güneş; Ay)">Orta nokta</button><button data-example="2 × Venüs - Mars + 22,5°">Uranyen örnek</button></div><small>Çok sözcüklü adları köşeli parantezle yazın. Orta(A; B) kısa yayı kullanır. Sonuç 0–360° aralığına getirilir. Evler natal haritaya göredir.</small><div id="fnPreview" role="status"></div><div class="fnKeys"><button class="primary" id="addF">Formülü kaydet</button><button id="fnClear">Temizle</button></div></div><div class="fnKeys"><button id="expF">JSON indir</button><button id="fnImport">İçe aktar</button><input type=file hidden id=impF accept=".json"></div><div id="fnSaved"></div>';
}
function bindFormulas() {
  const A2 = L(chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus)), N = names.slice(), X = A2.slice();
  appendLots(N,X,birthTimeStatus(p.birthTimeStatus)==="Bilinmiyor"?null:lotSect(dates[0],E2,+p.lon,+p.lat),true);
  const src = formulaSources(N, X), name = $("fnName"), input = $("fnExpr"), preview = $("fnPreview");
  let editing = -1;
  const read = (arr) => evaluateList(arr, ...src);
  const rows = read(custom);
  const display = (x) => x == null ? "Konum verisi eksik" : pos(x) + " · " + houseLabel(x, A2);
  html("fnSaved", rows.map((v, i2) => "<section><b>" + esc(v.name) + "</b><p>" + esc(v.expr) + "</p><div>" + display(v.x) + '</div><div class="fnKeys"><button data-edit="' + i2 + '">Düzenle</button><button data-pin="' + i2 + '">' + (layerKeys.includes("lot:" + (8 + i2) + ":" + v.name) ? "Haritadan kaldır" : "Haritada göster") + '</button><button data-remove="' + i2 + '">Sil</button></div></section>').join(""));
  function update() {
    preview.classList.remove("red");
    if (!input.value.trim()) {
      preview.textContent = "Sonuç burada görünecek.";
      return;
    }
    try {
      const before = rows.slice(0, editing < 0 ? rows.length : editing);
      preview.innerHTML = display(calcExpression(input.value, src[0].concat(before.map((v) => v.name)), src[1].concat(before.map((v) => v.x))));
    } catch (e3) {
      preview.classList.add("red");
      preview.textContent = e3.message;
    }
  }
  function insert(t2) {
    const a2 = input.selectionStart, b = input.selectionEnd;
    input.setRangeText(t2, a2, b, "end");
    input.focus();
    update();
  }
  function store(arr) {
    const valid = read(arr);
    const keys = new Set(layerKeys);
    for (const [i2, v] of rows.entries()) if (keys.delete("lot:" + (8 + i2) + ":" + v.name)) {
      let j = valid.findIndex((r2) => r2.name === v.name);
      if (j < 0 && i2 === editing && valid.length === rows.length) j = i2;
      if (j >= 0) keys.add("lot:" + (8 + j) + ":" + valid[j].name);
    }
    localStorage.anFormula = JSON.stringify(valid.map((v) => [v.name, v.expr]));
    custom = valid.map((v) => [v.name, v.expr]);
    layerKeys = [...keys];
    localStorage.anLayers = JSON.stringify(layerKeys);
    study();
  }
  const report = (e3) => {
    preview.classList.add("red");
    preview.textContent = e3.message;
    preview.scrollIntoView({ block: "nearest" });
  };
  input.oninput = update;
  $("fnInsert").onchange = (e3) => {
    if (e3.target.value) insert("[" + e3.target.value + "]");
    e3.target.value = "";
  };
  $("out").querySelectorAll("[data-token]").forEach((b) => b.onclick = () => insert(b.dataset.token));
  $("out").querySelectorAll("[data-example]").forEach((b) => b.onclick = () => {
    input.value = b.dataset.example;
    update();
  });
  $("fnClear").onclick = () => {
    editing = -1;
    name.value = input.value = "";
    $("addF").textContent = "Formülü kaydet";
    update();
  };
  $("addF").onclick = () => {
    const arr = rows.map((v) => [v.name, v.expr]);
    arr[editing < 0 ? arr.length : editing] = [name.value.trim(), input.value.trim()];
    try {
      store(arr);
      msg("Formül kaydedildi.");
    } catch (e3) {
      report(e3);
    }
  };
  $("fnSaved").onclick = (e3) => {
    const d = e3.target.dataset;
    if (d.edit != null) {
      editing = +d.edit;
      name.value = rows[editing].name;
      input.value = rows[editing].expr;
      $("addF").textContent = "Değişikliği kaydet";
      update();
      name.focus();
      name.scrollIntoView({ block: "center" });
    }
    if (d.remove != null && confirm("Seçili formül silinsin mi?")) {
      try {
        store(rows.filter((_2, i2) => i2 !== +d.remove).map((v) => [v.name, v.expr]));
      } catch {
        report(Error("Önce bu noktayı kullanan formülleri düzenleyin."));
      }
    }
    if (d.pin != null) {
      const i2 = +d.pin, k = "lot:" + (8 + i2) + ":" + rows[i2].name, keys = new Set(layerKeys);
      if (keys.has(k)) keys.delete(k);
      else keys.add(k);
      mode = 0;
      layerPage = 0;
      openStudio(false);
      saveLayers(keys);
      $("chart").scrollIntoView({ block: "start" });
    }
  };
  $("expF").onclick = () => download("AstroNova-formuller.json", JSON.stringify(rows.map((v) => [v.name, v.expr])));
  $("fnImport").onclick = () => $("impF").click();
  $("impF").onchange = async (e3) => {
    try {
      const f2 = e3.target.files[0];
      if (!f2) return;
      if (f2.size > 2e5) throw Error("Dosya çok büyük.");
      const arr = JSON.parse(await f2.text());
      read(arr);
      if (!custom.length || confirm("Kayıtlı formüller dosyadakilerle değiştirilsin mi?")) store(arr);
    } catch (e4) {
      report(e4);
    }
  };
  update();
}

document.addEventListener("click", (e3) => {
  const k = e3.target.closest("[data-mobile]")?.dataset.mobile;
  if (!k) return;
  if (k === "menu") { menuState(!$("nav").classList.contains("phoneOpen")); e3.stopPropagation(); return; }
  if (k === "dial") showDial(cfg.dial || 0);
  else if (k === "tools") return finder(true);
  else if (k === "formula") launchTools(7);
  else {
    openStudio(false);
    if (k === "settings") $("settings").parentElement.classList.add("open");
    else if (window.innerWidth <= 760) $("settings").parentElement.classList.remove("open");
    document.body.dataset.screen = k;
    if (k === "chart") window.scrollTo(0, 0);
    else $(k).scrollIntoView({ block: "start" });
    return;
  }
  window.scrollTo(0, 0);
});
document.body.dataset.screen ||= "chart";
function menuState(on) {
  $("menuToggle").setAttribute("aria-expanded", String(on));
  $("nav").classList.toggle("phoneOpen", on);
}
$("menuToggle").onclick = () => menuState(!$("nav").classList.contains("phoneOpen"));
$("summaryToggle").onclick = () => {
  const on = $("signature").classList.toggle("summaryOpen");
  $("summaryToggle").setAttribute("aria-expanded", String(on));
};
document.addEventListener("click", (e3) => {
  if (!e3.target.closest("#menuToggle")) menuState(false);
  for (const dl of document.querySelectorAll(".actionList[open]")) if (!dl.querySelector("summary").contains(e3.target)) dl.open = false;
});
document.addEventListener("keydown", (e3) => {
  if (e3.key === "Escape") {
    menuState(false);
    for (const d of document.querySelectorAll(".actionList[open]")) d.open = false;
  }
  if (e3.target.matches("#menu h4") && ["Enter", " "].includes(e3.key)) {
    e3.preventDefault();
    e3.target.click();
  }
});
Object.assign(icons, { formula: "M3 4h16M3 20h16M5 4l8 8-8 8", dial: "M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 2v20M2 12h20M5 19 19 5", chart: "M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20M12 5v14M5 12h14M7 7l10 10M7 17 17 7" });
for (const b of $("phoneDock").children) b.insertAdjacentHTML("afterbegin", icon(b.dataset.mobile === "tools" ? "grid" : b.dataset.mobile));
$("uranav").innerHTML = icon("dial") + " Uranyen";
$("menuToggle").innerHTML = '<span aria-hidden="true">☰</span> Menü';

// Audit 16: initial calculation and direct route only after all bindings.
if (sw && run(false)) { directDial(); shortcutView(); }

 
