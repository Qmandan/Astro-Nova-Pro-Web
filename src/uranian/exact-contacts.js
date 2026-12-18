function uranianExactContacts(rows, movers, d, from, to, step=1/8) {
  if(![22.5,45,90,360].includes(d)||!Number.isFinite(from)||!Number.isFinite(to)||!(to>from)||!Number.isFinite(step)||step<=0) throw Error('Geçersiz tarama');
  const norm=(x,m=360)=>((x%m)+m)%m;
  const targets=new Map(), events=[], missing=[];
  for(const r of rows) {
    if(!uValid(r.mid)){missing.push({name:r.n,error:'Geçersiz natal orta nokta'});continue;}
    for(const a of uAxisTargets(r.mid,d)){if(!targets.has(a))targets.set(a,new Set());targets.get(a).add(r.n);}
  }
  const samples=Math.ceil((to-from)/Math.min(step/64,1/64))+1;
  const work=samples*targets.size*movers.length;
  if(samples*movers.length>500000||work>250000000)
    return {events:[],missing:[{name:'Tarama',error:'İş yükü sınırı: süreyi kısaltın, odağı/orbu veya hareketli gösterge seçimini azaltın. Kısmi sonuç üretilmedi.'}]};
  for(const mover of movers){
    if(!targets.size)break;
    try{
      const found=crossings(mover.read,[...targets.keys()],from,to,step);
      const staged=[];
      for(const hit of found){
        const v=mover.read(hit.t);
        if(!v||!Number.isFinite(v[0])||!Number.isFinite(v[1]))throw Error('Kesin temas konumu veya hızı eksik');
        if(Math.abs(norm(v[0]-hit.angle+180)-180)>1e-6)throw Error('Kesin temas kalıntısı 0,000001° sınırını aştı');
        const speed=v[1], direction=Math.abs(speed)<=1e-7?'Durağan':speed>0?'Direkt':'Retrograd';
        for(const n of targets.get(hit.angle)) staged.push({t:hit.t,angle:hit.angle,mover:mover.n,target:n,speed,direction});
      }
      events.push(...staged);
    }catch(e){missing.push({name:mover.n,error:String(e.message||e)});}
  }
  return {events:events.sort((a,b)=>a.t-b.t),missing};
}
function uranianScanConfig(cfg,T){
  const offset=Number(cfg.uxOffset??0),days=Number(cfg.uxDays??7);
  if(!Number.isFinite(T)||!Number.isInteger(offset)||Math.abs(offset)>36500||!Number.isInteger(days)||days<1||days>366) throw Error('Tarama: başlangıç farkı ±36500 gün, süre 1–366 gün olmalı.');
  const ids=Array.from({length:11},(_,i)=>i).filter(i=>cfg['uxP'+i]!==0);
  return {from:T+offset,to:T+offset+days,ids};
}
function uranianScanBodies(ids,settings,labels,baseIds,custom){
  const out=ids.map(i=>({i,n:labels[i],asteroid:false})),seen=new Set();
  for(const k of uranianAsteroidSelection(settings,Math.max(0,labels.length-11))){
    const i=k+11,id=baseIds[k]??custom[k-baseIds.length]?.id;
    if(!Number.isInteger(id)||seen.has(id))continue;
    seen.add(id);out.push({i,n:'Asteroid '+id+' · '+labels[i],asteroid:true});
  }
  if(settings.uh!==false) ["Cupido","Hades","Zeus","Kronos","Apollon","Admetos","Vulkanus","Poseidon"].forEach((n,i)=>out.push({i,n:"Uranyen · "+n,hypothetical:true}));
  return out;
}
function uranianSelectedScanBodies(c){return uranianScanBodies(c.ids,cfg,names.slice(0,17).concat(builtNames,userBodies.map(v=>v.n)),[1,2,3,4,2060,5145,...minorIds],userBodies);}
function uranianScanRead(j,b,engine){
  if(b.hypothetical){
    if(!Number.isFinite(j)||!Number.isInteger(b.i)||b.i<0||b.i>7)return null;
    const flag=engine?4:2;
    try{const a=sw.swe_calc_ut(j,40+b.i,flag+256+sid());
      return (a[6]&7)===flag&&(a[6]&256)&&(a[6]&65536)===sid()&&Number.isFinite(a[0])&&a[0]>=0&&a[0]<360&&Number.isFinite(a[3])?[a[0],a[3]]:null;
    }catch{return null;}
  }
  return b.asteroid?precisionSkyPoint(j,b.i,engine):precisionPoint(j,b.i,engine);
}
function uranianSolarMover(natal, sun, J, readSun) {
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  return t=>{
    if(!valid(natal)||!valid(sun)||!Number.isFinite(J)||!Number.isFinite(t))return null;
    const v=readSun(J+(t-J)/365.2422);
    if(!v||!valid(v[0])||!Number.isFinite(v[1]))return null;
    return [uNorm(natal+solarArcSigned(sun,v[0])),v[1]/365.2422];
  };
}
function uranianSolarExactTable(rows,d,T,J,A,engine,combined){
  const controls='<details><summary>Kesin Solar Arc temasları · ayarlar</summary>'+choose('uxSolar','Solar Arc taraması',['Kapalı','Çalıştır'],0)+'</details>';
  if(cfg.uxSolar!==1)return controls;
  let c;try{c=uranianScanConfig(cfg,T)}catch(e){return controls+'<p>'+esc(e.message)+'</p>';}
  const cache=new Map();
  const readSun=j=>{if(!cache.has(j))cache.set(j,point(j,0,engine));return cache.get(j);};
  const r=uranianExactContacts(rows,uranianSelectedScanBodies(c).map(b=>({n:b.n,read:uranianSolarMover((b.asteroid||b.hypothetical)?uranianScanRead(J,b,engine)?.[0]:precisionNodeBlocked(b.i,engine)?null:A[b.i],A[0],J,readSun)})),d,c.from,c.to,1);
  if(combined){combined.push({method:"Solar Arc",...r});return controls;}
  return controls+'<details open><summary>Kesin Solar Arc temasları ('+r.events.length+')</summary><small>'+stampUTC(c.from)+' – '+stampUTC(c.to)+' · UTC · 1 gün / 365,2422 gün · transit tarama ayarları ortak · başlangıç dahil, bitiş hariç.</small>'+r.missing.map(m=>'<p>'+esc(m.name+': '+m.error)+'</p>').join('')+table(['UTC','Solar Arc','Natal orta nokta','Kesin boylam','Hareket','Hız (°/gün)'],r.events.slice(0,250).map(e=>[stampUTC(e.t),esc(e.mover),e.target,e.angle.toFixed(6)+'°',e.direction,e.speed.toFixed(8)]))+(r.events.length>250?'<p>İlk 250 sonuç gösteriliyor.</p>':'')+'</details>';
}
function uranianProgressMover(J, readPoint) {
  return t=>{
    if(!Number.isFinite(J)||!Number.isFinite(t))return null;
    const v=readPoint(J+(t-J)/365.2422);
    if(!v||!Number.isFinite(v[0])||v[0]<0||v[0]>=360||!Number.isFinite(v[1]))return null;
    return [v[0],v[1]/365.2422];
  };
}
function uranianProgressExactTable(rows,d,T,J,engine,combined){
  const controls='<details><summary>Kesin Sekonder progresyon temasları · ayarlar</summary>'+choose('uxProgress','Sekonder progresyon taraması',['Kapalı','Çalıştır'],0)+'</details>';
  if(cfg.uxProgress!==1)return controls;
  let c;try{c=uranianScanConfig(cfg,T)}catch(e){return controls+'<p>'+esc(e.message)+'</p>';}
  const r=uranianExactContacts(rows,uranianSelectedScanBodies(c).map(b=>({n:b.n,read:uranianProgressMover(J,j=>uranianScanRead(j,b,engine))})),d,c.from,c.to,1);
  if(combined){combined.push({method:"Sekonder progresyon",...r});return controls;}
  return controls+'<details open><summary>Kesin Sekonder progresyon temasları ('+r.events.length+')</summary><small>'+stampUTC(c.from)+' – '+stampUTC(c.to)+' · UTC · 1 gün / 365,2422 gün · transit tarama ayarları ortak · başlangıç dahil, bitiş hariç.</small>'+r.missing.map(m=>'<p>'+esc(m.name+': '+m.error)+'</p>').join('')+table(['UTC','Sekonder progresyon','Natal orta nokta','Kesin boylam','Hareket','Hız (°/gün)'],r.events.slice(0,250).map(e=>[stampUTC(e.t),esc(e.mover),e.target,e.angle.toFixed(6)+'°',e.direction,e.speed.toFixed(8)]))+(r.events.length>250?'<p>İlk 250 sonuç gösteriliyor.</p>':'')+'</details>';
}
function uranianExactTable(rows,d,T,engine,combined){
  const controls='<details><summary>Kesin transit temasları · ayarlar</summary>'+inp('uxOffset','Başlangıç (transit tarihinden gün farkı)',0)+inp('uxDays','Süre (gün, 1–366)',7)+Array.from({length:11},(_,i)=>choose('uxP'+i,names[i],['Hariç','Dahil'],1)).join('')+'<small>Uranyen asteroid ve varsayımsal gösterge seçimleri üç taramada da kullanılır.</small>'+choose('uxRun','Tarama',['Kapalı','Çalıştır'],0)+'</details>';
  if(cfg.uxRun!==1)return controls;
  let c;try{c=uranianScanConfig(cfg,T)}catch(e){return controls+'<p>'+esc(e.message)+'</p>';}
  const r=uranianExactContacts(rows,uranianSelectedScanBodies(c).map(b=>({n:b.n,read:j=>uranianScanRead(j,b,engine)})),d,c.from,c.to);
  if(combined){combined.push({method:"Transit",...r});return controls;}
  return controls+'<details open><summary>Kesin transit temasları ('+r.events.length+')</summary><small>'+stampUTC(c.from)+' – '+stampUTC(c.to)+' · başlangıç dahil, bitiş hariç. Seçili natal odak yakınındaki orta noktalar. UTC. Tarama çok yakın dönüşleri kaçırabilir. IERS C04/hızlı/tahmin UT1 verisi tarih kapsamındaysa kullanılır. Sınır ve artık saniye taramaları ayrı kabul maddesidir. Aşırı iş yükü oluşursa sonuç üretilmez; aralığı bölün.</small>'+r.missing.map(m=>'<p>'+esc(m.name+': '+m.error)+'</p>').join('')+table(['UTC','Transit','Natal orta nokta','Kesin boylam','Hareket','Hız (°/gün)'],r.events.slice(0,250).map(e=>[stampUTC(e.t),esc(e.mover),e.target,e.angle.toFixed(6)+'°',e.direction,e.speed.toFixed(8)]))+(r.events.length>250?'<p>İlk 250 sonuç gösteriliyor.</p>':'')+'</details>';
}
function uranianCombinedRows(groups){
  return groups.flatMap(g=>g.events.map(e=>({...e,method:g.method}))).sort((a,b)=>a.t-b.t);
}
function uranianCombinedTable(groups){
  if(!groups.length)return '';
  const events=uranianCombinedRows(groups);
  return '<details open><summary>Birleşik kesin temaslar ('+events.length+')</summary><small>UTC · '+groups.map(g=>esc(g.method)+' ('+g.events.length+')').join(' · ')+' · yöntem seçimi yukarıdaki tarama ayarlarından yapılır. Başlangıç dahil, bitiş hariç.</small>'+groups.flatMap(g=>g.missing.map(m=>'<p>'+esc(g.method+' / '+m.name+': '+m.error)+'</p>')).join('')+table(['UTC','Yöntem','Gösterge','Natal orta nokta','Kesin boylam','Hareket','Hız (°/gün)'],events.slice(0,250).map(e=>[stampUTC(e.t),esc(e.method),esc(e.mover),e.target,e.angle.toFixed(6)+'°',e.direction,e.speed.toFixed(8)]))+(events.length>250?'<p>İlk 250 sonuç gösteriliyor.</p>':'')+'</details>';
}
function uranianContactPhase(gap,speed,d){
  if(!Number.isFinite(gap)||!Number.isFinite(speed))return 'Belirsiz';
  if(Math.abs(gap)<=1e-8)return 'Kesin';
  if(Math.abs(Math.abs(gap)-d/2)<=1e-8)return 'Belirsiz';
  if(Math.abs(speed)<=1e-7)return 'Durağan';
  return gap*speed<0?'Yaklaşan':'Uzaklaşan';
}
function uranianPhaseTable(rows,d,orb,T,J,A,engine){
  const c=uranianScanConfig({...cfg,uxOffset:0,uxDays:1},T), bodies=uranianSelectedScanBodies(c), out=[],missing=[];
  const sun=point(J,0,engine)?.[0];
  for(const b of bodies){
    const read=j=>uranianScanRead(j,b,engine);
    const natal=read(J)?.[0];
    for(const [method,v] of [['Transit',read(T)],['Solar Arc',uranianSolarMover(natal,sun,J,j=>point(j,0,engine))(T)],['Sekonder progresyon',uranianProgressMover(J,read)(T)]]){
      if(!v||!Number.isFinite(v[0])||!Number.isFinite(v[1])){missing.push(method+' / '+b.n);continue;}
      for(const r of rows){const g=uGap(v[0],r.mid,d);if(Math.abs(g)<=orb+1e-10)out.push({method,n:b.n,target:r.n,g,speed:v[1],phase:uranianContactPhase(g,v[1],d)});}
    }
  }
  out.sort((a,b)=>Math.abs(a.g)-Math.abs(b.g));
  return '<details><summary>Yaklaşan / uzaklaşan temaslar ('+out.length+')</summary><small>Anlık bağıl hız; natal eksen sabittir. Durağan durumda yön tahmin edilmez. Kesin temas zamanı değildir.</small>'+table(['Yöntem','Gösterge','Natal orta nokta','Fark','Hız (°/gün)','Durum'],out.slice(0,250).map(o=>[o.method,esc(o.n),o.target,o.g.toFixed(6)+'°',o.speed.toFixed(8),o.phase]))+(out.length>250?'<p>İlk 250 sonuç.</p>':'')+missing.map(n=>'<p>Konum/hız yok: '+esc(n)+'</p>').join('')+'</details>';
}
