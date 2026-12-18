function uranianLayerMatches(mid,points,d,orb){
  if(![360,90,45,22.5].includes(d)||!Number.isFinite(mid)||!Number.isFinite(orb)||orb<0)return [];
  return points.filter(o=>Number.isFinite(o.y)&&o.y>=0&&o.y<360).map(o=>({n:o.n,gap:uGap(o.y,mid,d)})).filter(o=>Math.abs(o.gap)<=orb+1e-10).sort((a,b)=>Math.abs(a.gap)-Math.abs(b.gap));
}
function uranianTimedTable(rows,layers,d,orb) {
  const matches=(r,points)=>uranianLayerMatches(r.mid,points,d,orb).map(o=>esc(o.n)+' · '+(o.gap>=0?'+':'')+o.gap.toFixed(6)+'°').join('<br>');
  const result=rows.map(r=>[r.n,pos(r.mid),r.natalDetail,r.transitDetail,matches(r,layers.directed),matches(r,layers.progressed)]).filter(r=>r[2]!=='—'||r[3]!=='—'||r[4]||r[5]);
  return '<details><summary>Birleşik eksen karşılaştırması ('+result.length+')</summary><small>Seçili natal odak, tarih, kadran ve kullanıcı tanımlı ortak açısal orb. Bu değer tarihsel kaynakta belirtilen toplam farkı değildir. Niggemann/Wagner, s. X: natal toplam farkı 2° (aynı eksende yarı toplam farkı 1°); progresyon toplam farkı 2–3′ (yarı toplam farkı 1–1,5′). Solar Arc: '+(layers.arc===null?'—':layers.arc.toFixed(6)+'°')+'. Progresyon: 1 gün / 365,2422 gün. İşaretli fark hareket yönü değildir. Eksik konumlar atlanır.</small>'+table(['Natal orta nokta','Boylam','Natal','Transit','Solar Arc','Sekonder progresyon'],result.map(r=>r.map(v=>v||'—')))+'</details>';
}
function uranianExtraPoints(j,engine) {
  const out=[];
  const add=(n,x)=>{if(Number.isFinite(x)&&x>=0&&x<360)out.push({n,x});};
  const labels=names.slice(11,17).concat(builtNames,userBodies.map(v=>v.n));
  for(const i of uranianAsteroidSelection(cfg,labels.length)) {
    const id=[1,2,3,4,2060,5145][i]??minorIds[i-6]??userBodies[i-6-minorIds.length]?.id;
    add('Asteroid '+id+' · '+labels[i],skyPoint(j,i+11,engine)?.[0]);
  }
  if(cfg.uh!==false) ['Cupido','Hades','Zeus','Kronos','Apollon','Admetos','Vulkanus','Poseidon'].forEach((n,i)=>{
    try {const flag=engine?4:2;const r=sw.swe_calc_ut(j,40+i,flag+sid());if((r[6]&7)===flag&&(r[6]&65536)===sid())add('Uranyen · '+n,r[0]);}catch{}
  });
  return out;
}
function uranianCrossPictures(A,B,labels,d,orb,options={}) {
  if(![22.5,45,90,360].includes(d)||!Number.isFinite(orb)||orb<0) return [];
  const valid=x=>Number.isFinite(x)&&x>=0&&x<360;
  const norm=(x,m=360)=>((x%m)+m)%m;
  const gap=(x,y)=>Math.abs(norm(x-y+d/2,d)-d/2);
  const ids=[0,1,2,3,4,5,6,7,8,9,10,29,30,...(options.asteroids?[11,12,13,14,15,16]:[])];
  const points=(v,p)=>ids.filter(i=>valid(v?.[i])).map(i=>({n:p+' · '+labels[i],x:v[i]}));
  const extras=(v,p)=>(v||[]).filter(o=>o&&typeof o.n==='string'&&valid(o.x)).map(o=>({n:p+' · '+o.n,x:o.x}));
  const a=points(A,'A').concat(extras(options.extraA,'A')),b=points(B,'B').concat(extras(options.extraB,'B'));
  const pairs=(v,w)=>v.flatMap((x,i)=>(w||v.slice(i+1)).flatMap(y=>{
    const g=uMidpointGeometry(x.x,y.x,d);
    return g.axes.map((m,branch)=>({n:x.n+' / '+y.n+(g.equal?' (eşit eksen '+(branch+1)+')':branch?' (karşı eksen)':''),x:m,parts:[x.n,y.n],branch,geometry:g}));
  }));
  const ap=pairs(a),bp=pairs(b),out=[];
  const primary=rows=>rows.filter(r=>r.branch===0);
  const limit=Number.isInteger(options.limit)&&options.limit>0?options.limit:Infinity;
  let total=0;
  const worse=(a,b)=>a.orb>b.orb||(a.orb===b.orb&&a.seq>b.seq);
  const keep=(r)=>{const seq=total++;if(limit===Infinity){out.push(r);return;}r.seq=seq;
    if(out.length<limit){let i=out.push(r)-1;while(i>0){const p=(i-1)>>1;if(!worse(out[i],out[p]))break;[out[i],out[p]]=[out[p],out[i]];i=p;}return;}
    if(!worse(out[0],r))return;out[0]=r;let i=0;while(true){let j=i*2+1;if(j>=out.length)break;if(j+1<out.length&&worse(out[j+1],out[j]))j++;if(!worse(out[j],out[i]))break;[out[i],out[j]]=[out[j],out[i]];i=j;}
  };
  const match=(left,right,type)=>{
    const index=right.map((y,i)=>({y,i,k:norm(y.x,d)})).sort((a,b)=>a.k-b.k);
    const lower=k=>{let l=0,h=index.length;while(l<h){const m=(l+h)>>>1;if(index[m].k<k)l=m+1;else h=m;}return l;};
    for(const x of left){
      const k=norm(x.x,d), candidates=[];
      const collect=(lo,hi)=>{for(let i=lower(lo);i<index.length&&index[i].k<=hi;i++)candidates.push(index[i]);};
      const pad=1e-10;
      if(orb+pad>=d/2)collect(0,d);
      else {const lo=k-orb-pad,hi=k+orb+pad;collect(Math.max(0,lo),Math.min(d,hi));if(lo<0)collect(d+lo,d);if(hi>=d)collect(0,hi-d);}
      candidates.sort((a,b)=>a.i-b.i);
      for(const {y} of candidates){const g=gap(x.x,y.x);if(g>orb+1e-10)continue;if((x.parts||[x.n]).some(n=>(y.parts||[y.n]).includes(n)))continue;const axis=x.geometry&&y.geometry?(x.geometry.equal||y.geometry.equal?'Eşit eksen':uAxisKind(y.geometry.base,x.geometry,d)):x.geometry?uAxisKind(y.x,x.geometry,d):y.geometry?uAxisKind(x.x,y.geometry,d):relationshipAxisKind(x.x,y.x,d);keep({type,left:x.n,right:y.n,a:x.x,b:y.x,orb:g,axis});}
    }
  };
  match(ap,b,'A/A = B');match(a,bp,'A = B/B');match(primary(ap),bp,'A/A = B/B');
  if(options.mixed){const ab=pairs(a,b);match(ab,a,"A/B = A");match(ab,b,"A/B = B");match(primary(ap),ab,"A/A = A/B");match(primary(ab),bp,"A/B = B/B");}
  out.sort((x,y)=>x.orb-y.orb||(x.seq??0)-(y.seq??0));
  if(limit!==Infinity){for(const r of out)delete r.seq;Object.defineProperty(out,"total",{value:total});}
  return out;
}
function uranianCrossTable(A,B,labels,d,orb,options={}) {
  const r=uranianCrossPictures(A,B,labels,d,orb,{...options,limit:250});
  return '<details><summary>Kişiler arası Uranyen resimler ('+(r.total??r.length)+')</summary><small>Kadran '+d+'° · açısal orb '+orb+'° · ilk 250 sonuç. Orb, katlanmış boylamlar arasındaki farktır; iki orta noktanın toplam farkı ile aynı birim değildir. A ve B ayrı natal haritalardır. Gezegenler, düğüm, ASC ve MC; Uranyen ekranında seçili asteroidler ve açık ise varsayımsal göstergeler. Eksik konumlar atlanır; ortak bileşenli eşitlikler hariç.</small>'+table(['Tür','Sol taraf','Sağ taraf','Sol boylam','Sağ boylam','Eksen','Orb'],r.slice(0,250).map(x=>[x.type,esc(x.left),esc(x.right),x.a.toFixed(6),x.b.toFixed(6),x.axis,x.orb.toFixed(6)]))+'</details>';
}
function relationshipAxisKind(a,b,d){
 const norm=(x,m)=>((x%m)+m)%m;
 const residual=norm(b-a+d/2,d)-d/2;
 const axis=norm(b-a-residual,360);
 return Math.min(axis,360-axis)<1e-8?'Doğrudan':Math.abs(axis-180)<1e-8?'Karşı eksen':'Dolaylı '+axis.toFixed(1)+'°';
}
function relationshipUranianTable(A,B,J,K,engine){
 const d=[360,90,45,22.5][cfg.relUDial??1]??90;
 const raw=String(cfg.relUOrb??1).trim().replace(',','.');const o=Number(raw);
 const controls=box(choose('relUDial','İlişki kadranı',['360°','90°','45°','22,5°'],1)+inp('relUOrb','Uranyen orb (0–5°)',1)+choose('relUMixed','Karma orta noktalar',['Hariç','Dahil'],0));
 if(!raw||!Number.isFinite(o)||o<0||o>5)return controls+note('Uranyen orb 0–5° olmalıdır.');
 return head('Uranyen ilişki analizi')+controls+uranianCrossTable(A,B,names,d,o,{mixed:cfg.relUMixed===1,extraA:uranianExtraPoints(J,engine),extraB:uranianExtraPoints(K,engine)});
}
function uranianAries(j,engine) {
  if(!sid()) return 0;
  try {const flag=engine?4:2,a=sw.swe_get_ayanamsa_ex_checked_ut(j,flag);return (a.flags&7)===flag&&Number.isFinite(a.value)?((360-a.value)%360+360)%360:null;}catch{return null;}
}
function uranianPersonalPoints(natal, transit, ariesNatal=0, ariesTransit=0) {
  const valid = x => Number.isFinite(x) && x >= 0 && x < 360 ? x : null;
  return [["MC",30],["Koç noktası",-1],["Güneş",0],["ASC",29],["Ay",1],["Kuzey Düğümü",10]].map(([name,i])=>({name,natal:i===-1?valid(ariesNatal):valid(natal?.[i]),transit:i===-1?valid(ariesTransit):valid(transit?.[i])}));
}
function uranianPersonalTable(natal, transit, ariesNatal, ariesTransit) {
  const fmt=x=>x===null?"—":pos(x);
  return '<details><summary>Altı kişisel nokta</summary><table><thead><tr><th>Gösterge</th><th>Natal</th><th>Transit</th></tr></thead><tbody>'+uranianPersonalPoints(natal,transit,ariesNatal,ariesTransit).map(r=>'<tr><td>'+r.name+'</td><td>'+fmt(r.natal)+'</td><td>'+fmt(r.transit)+'</td></tr>').join('')+'</tbody></table><small>Koç noktası tropikal 0° referansının seçili zodyaktaki karşılığıdır. —: veri yok veya uygulanamaz. Seçili zodyak ve Ay düğümü ayarı kullanılır.</small></details>';
}
