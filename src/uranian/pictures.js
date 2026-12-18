// The two sum conventions are deliberately separate:
// 4: sum congruence modulo min(360,2D), same family as midpoint axis.
// 5: sum congruence modulo D, an explicitly different D/2 family (R24 mode).
function uranianPictureRows(list,q,trans,d,orb,kind,filter,x=q.x){
  if(!uDial(d)||!uValid(x)||!Number.isFinite(orb)||orb<0||![0,1,2,3,4,5].includes(kind)||![0,1,2].includes(filter))return {rows:[],count:0};
  const pool=list.filter(o=>o.n!==q.n&&uValid(o.x)),movers=trans.filter(o=>o.n!==q.n&&uValid(o.y));
  const sum=kind===4||kind===5,period=kind===4?Math.min(360,2*d):d,limit=filter===1?50:200,heap=[];
  let count=0,seq=0;
  function enrich(r){
    const axisPeriod=kind===2&&d===360?180:d;
    const hits=movers.filter(o=>Math.abs(sum?uGap(2*o.y,r.a,period)/2:uGap(o.y,r.a,axisPeriod))<=orb+1e-10);
    const substitutions=kind===2?movers.filter(o=>o.n!==r.partnerName&&uMidpointGeometry(o.y,r.partner,d).axes.some(m=>Math.abs(uGap(m,r.a,axisPeriod))<=orb+1e-10)):[];
    return {...r,hits,substitutions};
  }
  const worse=(a,b)=>Math.abs(a.delta)>Math.abs(b.delta)||Math.abs(a.delta)===Math.abs(b.delta)&&a.seq>b.seq;
  function keep(r){
    if(heap.length<limit){let i=heap.push(r)-1;while(i>0){const p=(i-1)>>1;if(!worse(heap[i],heap[p]))break;[heap[i],heap[p]]=[heap[p],heap[i]];i=p;}return;}
    if(!worse(heap[0],r))return;heap[0]=r;let i=0;while(true){let j=i*2+1;if(j>=heap.length)return;if(j+1<heap.length&&worse(heap[j+1],heap[j]))j++;if(!worse(heap[j],heap[i]))return;[heap[i],heap[j]]=[heap[j],heap[i]];i=j;}
  }
  function add(n,a,b,partner,partnerName,axis){
    const residual=uGap(a,b,sum?period:d),delta=sum?residual/2:residual;
    if(filter!==1&&Math.abs(delta)>orb+1e-10)return;
    let r={n,a,b,delta,residual,partner,partnerName,axis,seq:seq++};
    if(filter===2){r=enrich(r);if(!r.hits.length&&!r.substitutions.length)return;}
    count++;keep(r);
  }
  const geometryCache=new Map();
  for(const c of pool)geometryCache.set(c,uMidpointGeometry(x,c.x,d));
  for(let i=0;i<pool.length;i++){
    const a=pool[i];
    for(let j=kind===1?0:i+1;j<pool.length;j++){
      if(i===j)continue;
      const b=pool[j],n=a.n+' / '+b.n;
      if(kind===1){add('2 × '+a.n+' − '+b.n,uNorm(2*a.x-b.x),x);continue;}
      const g=uMidpointGeometry(a.x,b.x,d);
      if(kind===3){
        for(const [branch,m] of g.axes.entries())add(n,m,x,undefined,undefined,uAxisKind(x,g,d)+(d===360?' · '+(branch?'Eksen 2':'Eksen 1'):''));
        continue;
      }
      if(sum){add(a.n+' + '+b.n+' = 2 × '+q.n,uNorm(a.x+b.x),uNorm(2*x));continue;}
      for(const c of pool){
        if(c===a||c===b)continue;
        if(kind===0){add(a.n+' + '+b.n+' − '+c.n,uNorm(a.x+b.x-c.x),x);continue;}
        // A/B = X/C is one equation modulo 180: translating both axes
        // by 180 creates the same four-component equation, not a second hit.
        const right=geometryCache.get(c),u=g.base;
        const w=right.axes.reduce((best,m)=>Math.abs(uGap(u,m,d))<Math.abs(uGap(u,best,d))?m:best);
        add(n+' = '+q.n+' / '+c.n,u,w,c.x,c.n,uAxisKind(u,right,d));
      }
    }
  }
  return {count,rows:heap.sort((a,b)=>Math.abs(a.delta)-Math.abs(b.delta)||a.seq-b.seq).map(r=>filter===2?r:enrich(r))};
}
function planetPictures(list,q,trans,d,dist){
  const kind=Number(cfg.picType||0),filter=Number(cfg.picFilter||0),target=cfg.picTransit?trans.find(v=>v.n===q.n):q,x=cfg.picTransit?target?.y:q.x;
  const h='<section id=pictures>'+head('Gezegen resimleri · '+esc(q.n))+box(choose('picType','Denklem',[
    'A + B − C = odak','2A − B = odak','A/B = odak/C','A/B = odak','A + B = 2 × odak (orta nokta ailesi)','A + B = 2 × odak (toplam kadranı, D/2)'
  ])+choose('picTransit','Odak',['Natal','Transit'])+choose('picFilter','Sonuç',['Orb içindekiler','En yakın 50','Transit tetiklenenler']));
  if(!uValid(x))return h+note('Bu odağın konumu yok. Natal odağı veya başka bir göstergeyi seçin.')+'</section>';
  const {rows,count}=uranianPictureRows(list,q,trans,d,orb,kind,filter,x);
  const signed=v=>(v<0?'−':'+')+deg(Math.abs(v));
  // Sum values are not midpoint longitudes. Display their actual modulus.
  const sum=kind===4||kind===5,period=kind===4?Math.min(360,2*d):d;
  const shown=rows.map(r=>[esc(r.n)+(kind===2||sum?'':' = '+esc(q.n)),pos(r.a),pos(r.b),deg(uNorm(r.a,sum?period:d)),signed(r.delta)+(Math.abs(r.delta)>orb+1e-10?' · dışarıda':''),r.hits.map(o=>esc(o.n)).join(', ')||'—',r.substitutions.map(o=>esc(o.n)).join(', ')||'—',signed(r.residual),r.axis||'—']);
  const rule=kind===4?'Toplam periyodu '+period+'°; orb farkı toplam kalıntısının yarısıdır. Orta nokta eksenleriyle aynı aile.':kind===5?'Alternatif toplam kadranı: '+d+'° toplam periyodu, '+d/2+'° odak aralığı. Orta nokta ailesiyle aynı değildir.':kind===2||kind===3?'Orta noktalar önce 360° boylamda hesaplanır; karşı eksen ve eşit eksenler korunur. Dörtlü resimde 180° ötelenen eşdeğer denklem ikinci kez sayılmaz.':'Toplam ve fark önce 360° boylamda, sonra kadran periyodunda hesaplanır.';
  return h+para('Odak '+pos(x)+' · '+scaleName(d)+' · '+shown.length+' / '+count+' sonuç. '+rule+' Eksen transitleri sol tarafı; odak yerine transit sütunu dörtlü resimde sağ orta noktayı sınar. Transit: '+p.transit+' '+p.tt+'.')+(count?table(['Gezegen resmi','Sol','Sağ',sum?'Sol toplam mod '+period+'°':'Sol kadran','Orb farkı','Eksen transiti','Odak yerine transit','Denklem kalıntısı','Eksen'],shown):note('Bu ayarlarla eşleşme yok. En yakın 50 seçeneğini deneyin.'))+'</section>';
}

