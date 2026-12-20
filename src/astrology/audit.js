// audit.js
function auditChart(points, other, cl, limit) {
  const gap = (a2, b) => Number.isFinite(a2) && Number.isFinite(b) ? ((a2 - b + 540) % 360 - 180) * 3600 : null;
  const rows = points.map((p2, i2) => {
    const x = p2?.[0], d = [i2 < 17 ? gap(x, other[i2]?.[0]) : null, gap(cl[i2], x)];
    return { i: i2, d, missing: !Number.isFinite(x) || !Number.isFinite(cl[i2]) || i2 < 17 && !Number.isFinite(other[i2]?.[0]), over: d.some((n2) => n2 != null && Math.abs(n2) > limit) };
  });
  const h2 = points.slice(17, 29).map((a2) => a2?.[0]), width = h2.map((v, i2) => (h2[(i2 + 1) % 12] - v + 360) % 360);
  const valid = h2.length === 12 && width.every((n2) => n2 > 0 && n2 < 180) && Math.abs(width.reduce((x, y) => x + y, 0) - 360) < 1e-7 && h2.every((x, i2) => Math.abs(Math.abs(gap(x, h2[(i2 + 6) % 12])) - 648e3) < 0.01);
  return { rows, width, valid, flagged: rows.filter((v) => v.over).length, missing: rows.filter((v) => v.missing).length };
}
function localEclipses(sw2, from, to, engine, lon, lat) {
  const out = [];
  for (const lunar of [false, true]) {
    let cursor = from;
    for (let i2 = 0; i2 < 32 && cursor < to; i2++) {
      const data2 = sw2[lunar ? "swe_lun_eclipse_when_loc" : "swe_sol_eclipse_when_loc"](cursor, engine, [lon, lat, 0], false);
      const times = lunar ? data2.data : data2.eclipseContactTimes, attr = lunar ? data2.Array : data2.eclipseAttributes;
      const j = times[0];
      if (!Number.isFinite(j) || j <= cursor) throw Error("Yerel tutulma zamanı alınamadı.");
      if (j >= to) break;
      out.push({ j, lunar, first: lunar ? times[6] || times[8] : times[1] || times[5], last: lunar ? times[7] || times[9] : times[4] || times[6], mag: lunar && attr[0] <= 0 ? attr[1] : attr[0], pen: lunar && attr[0] <= 0, alt: attr[6] });
      cursor = j + 5;
    }
  }
  return out.sort((a2, b) => a2.j - b.j);
}
// R34 — source-profiled sidereal geometry and Vimshottari arithmetic.
const R34_MODES=[["Lahiri (IAE 1985+)",1],["Fagan-Bradley",0],["Raman",3],["Krishnamurti",5]];
const R34_YEARS=Object.freeze([7,20,6,10,7,18,16,19,17]);
const R34_LORDS=["Ketu","Venüs","Güneş","Ay","Mars","Rahu","Jüpiter","Satürn","Merkür"];
const R34_NAK="Ashwini Bharani Krittika Rohini Mrigashira Ardra Punarvasu Pushya Ashlesha Magha Purva-Phalguni Uttara-Phalguni Hasta Chitra Swati Vishakha Anuradha Jyeshtha Mula Purva-Ashadha Uttara-Ashadha Shravana Dhanishta Shatabhisha Purva-Bhadrapada Uttara-Bhadrapada Revati".split(" ");
const R34_VARGAS=[[1,"Rashi"],[2,"Hora"],[3,"Drekkana"],[4,"Chaturthamsa"],[5,"Panchamsa · Rao"],[6,"Shashtamsa · Rao"],[7,"Saptamsa"],[8,"Ashtamsa · Rao"],[9,"Navamsa"],[10,"Dasamsa"],[11,"Rudramsa · Rao"],[12,"Dwadasamsa"],[16,"Shodasamsa"],[20,"Vimsamsa"],[24,"Chaturvimsamsa"],[27,"Nakshatramsa"],[30,"Trimsamsa"],[40,"Khavedamsa"],[45,"Akshavedamsa"],[60,"Shashtyamsa"]];
const r34Mod=(x,n=360)=>((x%n)+n)%n;
const r34Valid=x=>Number.isFinite(x)&&x>=0&&x<360;
const r34Sign=x=>r34Valid(x)?Math.floor(x/30):null;
function r34Part(x,origin,width,n){
 if(!Number.isFinite(x)||x<origin||x>=origin+width||!Number.isInteger(n)||n<1)return null;
 // Compare global numeric boundaries, not rounded positions or an arbitrary epsilon.
 let lo=0,hi=n;
 while(hi-lo>1){const mid=(lo+hi)>>1;if(x>=(origin*n+width*mid)/n)lo=mid;else hi=mid;}
 const a=(origin*n+width*lo)/n,b=(origin*n+width*(lo+1))/n;
 return {index:lo,a,b,f:Math.min(1-Number.EPSILON,Math.max(0,(x-a)/(b-a)))};
}
function r34Nak(x){
 if(!r34Valid(x))return null;
 const k=r34Part(x,0,360,27),p=r34Part(x,0,360,108);
 if(!k||!p)return null;
 return {index:k.index,pada:p.index%4+1,lord:k.index%9,name:R34_NAK[k.index],a:k.a,b:k.b,f:k.f,padaIndex:p.index};
}
function r34Varga(x,n,d60=0){
 const s=r34Sign(x);if(s===null||!R34_VARGAS.some(v=>v[0]===n)||![0,1].includes(d60))return null;
 const odd=s%2===0,kind=s%3,el=s%4,base=s*30;
 let part=r34Part(x,base,30,n),out;
 if(n===30){
  const bounds=odd?[0,5,10,18,25,30]:[0,5,12,20,25,30];
  const order=odd?[0,10,8,2,6]:[1,5,11,9,7];
  const k=bounds.findIndex((a,i)=>i<5&&x>=base+a&&x<base+bounds[i+1]);
  if(k<0)return null;
  const a=base+bounds[k],b=base+bounds[k+1];
  part={index:k,a,b,f:Math.min(1-Number.EPSILON,(x-a)/(b-a))};out=order[k];
 }else{
  if(!part)return null;const k=part.index;
  switch(n){
   case 1:out=s;break;
   case 2:out=odd?(k?3:4):(k?4:3);break;
   case 3:out=s+4*k;break;
   case 4:out=s+3*k;break;
   case 5:out=(odd?[0,10,8,2,6]:[1,5,11,9,7])[k];break;
   case 6:out=(odd?0:6)+k;break;
   case 7:out=s+(odd?0:6)+k;break;
   case 8:out=[0,8,4][kind]+k;break;
   case 9:out=s+[0,8,4][kind]+k;break; // BPHS 6.12; equivalent to 9*x modulo 360
   case 10:out=s+(odd?0:8)+k;break;
   case 11:out=-s+k;break; // Rao §6.2.11 reverse-count start
   case 12:out=s+k;break;
   case 16:case 45:out=[0,4,8][kind]+k;break;
   case 20:out=[0,8,4][kind]+k;break;
   case 24:out=(odd?4:3)+k;break;
   case 27:out=[0,3,6,9][el]+k;break;
   case 40:out=(odd?0:6)+k;break;
   case 60:out=(d60?s:0)+k;break; // alternate starting sign, explicitly named
  }
 }
 const sign=r34Mod(out,12),degree=n===1?x-base:Math.min(30-1e-10,part.f*30),longitude=sign*30+degree;
 return {sign,degree,longitude,part:part.index+1,start:part.a,end:part.b,n,profile:n===60?(d60?"Rao natal burç başlangıcı":"BPHS Koç başlangıcı"):[5,6,8,11].includes(n)?"Rao ek bölümleri":"BPHS"};
}
function r34Sidereal(J,engine,mode,profile){
 if(!Number.isFinite(J)||![0,1].includes(engine)||!R34_MODES.some(x=>x[1]===mode))return null;
 const restore={Lahiri:1,Raman:3,Krishnamurti:5}[p.z]||0;
 sw.swe_set_sid_mode(mode,0,0);
 try{
  let mc=null;const V=Array(31).fill(null),speeds=Array(31).fill(null),missing=[],nodes=profile.node==="Gerçek"?11:10;
  for(const i of [0,1,2,3,4,5,6,10]){
   // Higher vargas and exact nakshatra labels cannot rely on approximate Moshier true node.
   if(i===10&&engine===1&&nodes===11){missing.push(i);continue;}
   try{const q=checkedEphemeris(J,i===10?nodes:i,engine,65536);if(r34Valid(q[0])){V[i]=q[0];speeds[i]=q[3];}else missing.push(i);}catch{missing.push(i);}
  }
  V[11]=V[10]===null?null:r34Mod(V[10]+180);
  if(!birthTimeUncertain(profile.birthTimeStatus)){
   try{
    const h=sw.swe_houses_ex(J,65536,+profile.lat,+profile.lon,"W");
    const asc=h.ascmc[0];
    if(r34Valid(asc)&&r34Valid(h.ascmc[1]))mc=h.ascmc[1];
    if(r34Valid(asc)){V[29]=asc;for(let k=0;k<12;k++)V[17+k]=r34Mod(r34Sign(asc)*30+k*30);}
   }catch{}
   if(V[29]===null)missing.push(29);
  }
  let ayan=null;
  try{const a=sw.swe_get_ayanamsa_ex_checked_ut(J,engine?4:2);if(Number.isFinite(a.value)&&(a.flags&7)===(engine?4:2))ayan=a.value;}catch{}
  return {V,speeds,missing,ayan,mode,mc};
 }finally{sw.swe_set_sid_mode(restore,0,0);}
}
// Actual elapsed time in the lunar mansion. The selected reader must return
// sidereal Moon (not tropical), on the same engine at every sample.
function r34LunarFraction(read,J,moon){
 const n=r34Nak(moon);if(!n||!Number.isFinite(J))return null;
 const safe=j=>{try{const q=read(j);return r34Valid(q)?q:null;}catch{return null;}};
 const signed=(a,b)=>r34Mod(a-b+180)-180;
 const rootBoundary=(target,dir)=>{
  const value=t=>{const q=safe(t);return q===null?null:signed(q,target);};
  let prev=J,fp=value(prev);if(fp===null)return null;
  if(fp===0&&dir<0)return J;
  if(dir*fp>=0)return null;
  for(let i=1;i<=24;i++){
   const next=J+dir*i/8,fn=value(next);
   if(fn===null||dir*(fn-fp)<=0||Math.abs(fn-fp)>10)return null;
   if(dir*fn>=0){
    let a=Math.min(prev,next),b=Math.max(prev,next);
    for(let k=0;k<60&&b-a>1e-9;k++){
     const m=a+(b-a)/2;if(m===a||m===b)break;const x=value(m);if(x===null)return null;if(x<0)a=m;else b=m;
    }
    const hit=b,v=value(hit);return v!==null&&Math.abs(v)<1e-6?hit:null;
   }
   prev=next;fp=fn;
  }
  return null;
 };
 const a=rootBoundary(n.a,-1),b=rootBoundary(n.b%360,1);
 if(a===null||b===null||!(a<=J&&J<b)||b-a>3)return null;
 return {a,b,f:(J-a)/(b-a)};
}
function r34MoonTime(J,moon,engine,mode){
 const restore={Lahiri:1,Raman:3,Krishnamurti:5}[p.z]||0;
 sw.swe_set_sid_mode(mode,0,0);
 try{return r34LunarFraction(j=>checkedEphemeris(j,1,engine,65536)[0],J,moon);}
 finally{sw.swe_set_sid_mode(restore,0,0);}
}
function r34Vimshottari(J,moon,T,unit,picks=[],fraction=null){
 const n=r34Nak(moon);
 if(!n||![J,T].every(Number.isFinite)||T<J||T-J>700*366||![365.25,365.2422,360,365.2425].includes(unit)||!Array.isArray(picks))return null;
 const f=fraction===null?n.f:fraction;if(!Number.isFinite(f)||f<0||f>=1)return null;
 const first=n.lord,anchor=J-f*R34_YEARS[first]*unit,period=120*unit;
 let cycle=Math.max(0,Math.floor((T-anchor)/period)),start=anchor+cycle*period;
 if(T<start&&cycle>0){cycle--;start=anchor+cycle*period;}
 if(T>=start+period){cycle++;start=anchor+cycle*period;}
 let end=start+period,lord=first,levels=[];
 for(let level=0;level<5;level++){
  let cumulative=0,len=end-start,rows=[];
  for(let i=0;i<9;i++){
   const k=(lord+i)%9,a=start+len*cumulative/120;cumulative+=R34_YEARS[k];
   const b=i===8?end:start+len*cumulative/120;
   rows.push({k,a,b,active:T>=J&&T>=a&&T<b,prior:b<=J});
  }
  const pick=Number.isInteger(picks[level])&&picks[level]>=1&&picks[level]<=9?picks[level]:0,active=rows.find(v=>v.active);
  const chosen=pick?rows[pick-1]:active??rows[0];
  if(!chosen||!(chosen.b>chosen.a))return null;
  levels.push({rows,chosen,manual:!!pick});
  start=chosen.a;end=chosen.b;lord=chosen.k;
 }
 return {n,first,anchor,balance:(1-f)*R34_YEARS[first],cycle,levels,f};
}

function dashTree(j,moon,t,yrs,picks,unit){return r34Vimshottari(j,moon,t,unit,picks)?.levels??[];}

// R28: explicit source policies; calculations are independent of screen rendering.
// Julian dates are civil UTC instants as in the host; boundaries are half-open.
const TL_FIRDAR_YEAR=365.2422;
const TL_FIRDAR_ORDER=Object.freeze([0,3,2,1,6,5,4]);
const TL_FIRDAR_LENGTH=Object.freeze({0:10,1:9,2:13,3:8,4:7,5:12,6:11,10:3,11:2});
const TL_ZR_YEARS=Object.freeze([15,8,20,25,19,20,8,15,12,27,30,12]);
const TL_ZR_UNIT=Object.freeze([1728,144,12,1]); // 5-hour ticks, L1 through L4
const TL_ZR_CYCLE=211*1728;
function tlSign(x){return Number.isFinite(x)&&x>=0&&x<360?Math.floor(x/30):null;}
function tlMod(x,n=12){return ((x%n)+n)%n;}
function tlDateParts(date){
  const m=/^(\d{2})\.(\d{2})\.(\d{4})$/.exec(date??"");
  if(!m)return null;
  const d=+m[1],mo=+m[2],y=+m[3],ms=Date.UTC(y,mo-1,d);
  const z=new Date(ms);
  return y>=1801&&y<=2398&&z.getUTCFullYear()===y&&z.getUTCMonth()===mo-1&&z.getUTCDate()===d?{d,mo,y,ms}:null;
}
function tlAnniversary(J,birthDate,age){
  const b=tlDateParts(birthDate);
  if(!b||!Number.isFinite(J)||!Number.isInteger(age)||age<0||age>700)return null;
  // Preserve birth offset and time of day: UTC difference is an integer number of days.
  // The historical app convention for Feb 29 in non-leap years (March 1) is retained.
  return J+(Date.UTC(b.y+age,b.mo-1,b.d)-b.ms)/864e5;
}
function tlProfections(J,T,birthDate,asc){
  const origin=tlSign(asc);
  if(origin===null||![J,T].every(Number.isFinite)||T<J||T-J>700*366||!tlDateParts(birthDate))return null;
  let age=Math.max(0,Math.floor((T-J)/365.2425));
  while(age>0&&T<tlAnniversary(J,birthDate,age))age--;
  while(age<699&&T>=tlAnniversary(J,birthDate,age+1))age++;
  const start=tlAnniversary(J,birthDate,age),end=tlAnniversary(J,birthDate,age+1);
  if(!(start<=T&&T<end))return null;
  const i=tlMod(origin+age);
  // Explicit contemporary equal-twelfth convention, not a lunar calendar or solar ingress.
  const months=Array.from({length:12},(_,n)=>({
    num:n+1,i:tlMod(i+n),house:tlMod(age+n)+1,
    start:start+(end-start)*n/12,end:n===11?end:start+(end-start)*(n+1)/12
  }));
  return {age,i,house:tlMod(age)+1,start,end,months,active:months.findIndex(v=>v.start<=T&&T<v.end)};
}
function tlProfectedSign(longitude,age){
  const k=tlSign(longitude);
  return k===null||!Number.isInteger(age)||age<0?null:tlMod(k+age);
}
function tlFirdaria(J,T,sect,nodeOrder=0){
  if(![J,T].every(Number.isFinite)||T<J||T-J>700*366||![0,1].includes(sect)||![0,1].includes(nodeOrder))return null;
  const startAt=age=>J+age*TL_FIRDAR_YEAR;
  let cycle=Math.max(0,Math.floor((T-J)/(75*TL_FIRDAR_YEAR)));
  while(cycle>0&&T<startAt(cycle*75))cycle--;
  while(T>=startAt((cycle+1)*75))cycle++;
  const order=sect===1?[0,3,2,1,6,5,4,10,11]:nodeOrder===1?[1,6,5,4,10,11,0,3,2]:[1,6,5,4,0,3,2,10,11];
  let a=cycle*75;
  const rows=order.map(i=>{
    const age=a,len=TL_FIRDAR_LENGTH[i];a+=len;
    const start=startAt(age),end=startAt(a);
    const parts=i<7?Array.from({length:7},(_,q)=>({
      i:TL_FIRDAR_ORDER[(TL_FIRDAR_ORDER.indexOf(i)+q)%7],
      start:startAt(age+len*q/7),end:q===6?end:startAt(age+len*(q+1)/7)
    })):[];
    return {i,age,endAge:a,start,end,parts};
  });
  const active=rows.findIndex(v=>v.start<=T&&T<v.end);
  if(active<0)return null;
  const selected=rows[active],sub=selected.parts.findIndex(v=>v.start<=T&&T<v.end);
  return {cycle,rows,active,sub};
}
function tlZRRoot(lots,kind=0){
  if(!Array.isArray(lots)||![0,1,2].includes(kind))return null;
  const raw=tlSign(lots[kind]),fortune=tlSign(lots[0]);
  if(raw===null||fortune===null)return null;
  // Valens IV.4: only Daimon is moved when both lots occupy the same sign.
  const shifted=kind===1&&raw===fortune;
  return {kind,raw,fortune,shifted,i:shifted?tlMod(raw+1):raw};
}
function tlZRTick(J,tick){return J+tick*5/24;}
function tlZRPeriods(J,sign,startTick,endTick,level){
  if(!Number.isFinite(J)||!Number.isInteger(sign)||sign<0||sign>11||![1,2,3,4].includes(level)||
     !Number.isSafeInteger(startTick)||!Number.isSafeInteger(endTick)||startTick<0||endTick<=startTick)return null;
  const unit=TL_ZR_UNIT[level-1],out=[];
  // Maximum parent length is 30 x preceding unit; never truncate silently.
  if(endTick-startTick>(level===1?TL_ZR_CYCLE:30*unit*12))return null;
  let t=startTick;
  for(let n=0;t<endTick&&n<100;n++){
    const i=tlMod(sign+n+(n>=12&&level>1?6:0));
    const natural=t+TL_ZR_YEARS[i]*unit,stop=Math.min(natural,endTick);
    out.push({i,startTick:t,endTick:stop,start:tlZRTick(J,t),end:tlZRTick(J,stop),bond:n===12&&level>1,opposite:n===6,cut:stop<natural});
    t=stop;
  }
  return t===endTick?out:null;
}
function tlZRLevels(J,T,root,picks=[]){
  if(![J,T].every(Number.isFinite)||T<J||T-J>700*366||!root||!Number.isInteger(root.i)||root.i<0||root.i>11)return null;
  let cycle=Math.max(0,Math.floor((T-J)/(211*360)));
  while(cycle>0&&T<tlZRTick(J,cycle*TL_ZR_CYCLE))cycle--;
  while(T>=tlZRTick(J,(cycle+1)*TL_ZR_CYCLE))cycle++;
  let start=cycle*TL_ZR_CYCLE,end=start+TL_ZR_CYCLE,i=root.i;
  const levels=[];
  for(let level=1;level<=4;level++){
    const rows=tlZRPeriods(J,i,start,end,level);
    if(!rows?.length)return null;
    const active=rows.findIndex(v=>v.start<=T&&T<v.end),p=picks[level-1];
    const chosen=Number.isInteger(p)&&p>0&&p<=rows.length?p-1:Math.max(active,0);
    levels.push({rows,active,chosen});
    const row=rows[chosen];start=row.startTick;end=row.endTick;i=row.i;
  }
  return {cycle,levels};
}
function tlFortuneHouse(i,fortune){
  if(![i,fortune].every(x=>Number.isInteger(x)&&x>=0&&x<12))return null;
  return tlMod(i-fortune)+1;
}

// R29: longitude-only local motion and exact Moon calendar. Separate historical orb policy.
const R29_MAJOR=Object.freeze([0,60,90,120,180]);
const R29_SIGNED=Object.freeze([0,60,-60,90,-90,120,-120,180]);
const R29_LILLY=Object.freeze([[15,12,7,7,7,9,9],[17,12.5,7,8,7.5,12,10]]);
const r29Norm=x=>((x%360)+360)%360;
const r29Wrap=x=>r29Norm(x+180)-180;
const r29Dist=(a,b)=>Math.abs(r29Wrap(a-b));
const r29Valid=x=>Number.isFinite(x)&&x>=0&&x<360;
function r29Orb(i,j,policy,fixed){
  if(policy===0||i>6||j>6)return Number.isFinite(fixed)&&fixed>=0&&fixed<=30?fixed:null;
  if(![1,2].includes(policy)||![i,j].every(v=>Number.isInteger(v)&&v>=0&&v<7))return null;
  return (R29_LILLY[policy-1][i]+R29_LILLY[policy-1][j])/2;
}
function r29AspectState(a,b,angle){
  if(!a||!b||!r29Valid(a[0])||!r29Valid(b[0])||![a[1],b[1],angle].every(Number.isFinite)||angle<0||angle>180)return null;
  const d=r29Wrap(a[0]-b[0]),rate=a[1]-b[1],gaps=angle===0||angle===180?[r29Wrap(d-angle)]:[r29Wrap(d-angle),r29Wrap(d+angle)];
  gaps.sort((x,y)=>Math.abs(x)-Math.abs(y));
  const gap=gaps[0],error=Math.abs(gap),ambiguous=Math.abs(error-180)<1e-8||(gaps.length>1&&Math.abs(error-Math.abs(gaps[1]))<1e-8);
  const phase=error<=1e-6?'Kesin':ambiguous?'Belirsiz':Math.abs(rate)<=1e-7?'Bağıl durağan':gap*rate<0?'Yaklaşan':'Uzaklaşan';
  const signAngle=r29Dist(Math.floor(a[0]/30)*30,Math.floor(b[0]/30)*30);
  return {angle,gap,error,rate,phase,sameSignRelation:signAngle===angle};
}
function r29Closest(a,b,limit,angles=R29_MAJOR){
  if(!Number.isFinite(limit)||limit<0)return null;
  return angles.map(k=>r29AspectState(a,b,k)).filter(v=>v&&v.error<=limit).sort((x,y)=>x.error-y.error||x.angle-y.angle)[0]??null;
}
function r29Pairs(read,J,ids,policy,fixed){
  const p=new Map(ids.map(i=>[i,read(J,i)])),rows=[],missing=[];
  for(const i of ids)if(!p.get(i)||!r29Valid(p.get(i)[0])||!Number.isFinite(p.get(i)[1]))missing.push(i);
  for(let a=0;a<ids.length;a++)for(let b=a+1;b<ids.length;b++){
    const i=ids[a],j=ids[b],limit=r29Orb(i,j,policy,fixed),hit=r29Closest(p.get(i),p.get(j),limit);
    if(hit)rows.push({i,j,limit,...hit});
  }
  return {rows,missing};
}
// Modern *exact perfection* calendar. All windows are actual full sign transits, no clipped starts.
function r29VocCalendar(read,from,to,ids){
  if(![from,to].every(Number.isFinite)||!(to>from)||to-from>93||!Array.isArray(ids)||!ids.length||ids.includes(1)||new Set(ids).size!==ids.length)throw Error("Ay takvimi aralığı geçersiz.");
  const memo=new Map(),get=(t,i)=>{
    let k=t+":"+i;if(!memo.has(k)){const p=read(t,i);if(!p||!r29Valid(p[0])||!Number.isFinite(p[1]))throw Error("Ay takvimi: konum/hız eksik ("+i+").");memo.set(k,p);}
    return memo.get(k);
  };
  const moon=t=>{const p=get(t,1);if(p[1]<=0||p[1]>=24)throw Error("Ay burç hareketi beklenen sınır dışında.");return p;};
  const ingress=crossings(moon,Array.from({length:12},(_,i)=>30*i),from-4,to+4,1).filter(v=>v.direction===1);
  if(ingress.length<2||ingress[0].t>from||ingress.at(-1).t<to)throw Error("Ay giriş/çıkış sınırları eksik.");
  const periods=[];
  for(let i=0;i<ingress.length-1;i++){
    const a=ingress[i],b=ingress[i+1];
    if(b.t<=from||a.t>=to)continue;
    const sign=Math.round(r29Norm(a.angle)/30)%12;
    if(Math.round(r29Norm(b.angle)/30)%12!==(sign+1)%12)throw Error("Ay burç sırası eksik.");
    const events=[];
    for(const j of ids){
      const sample=t=>{const m=moon(t),v=get(t,j);const speed=m[1]-v[1];if(speed<=0||speed>=30)throw Error("Ay bağıl hareketi beklenen sınır dışında.");return [m[0]-v[0],speed];};
      for(const e of crossings(sample,R29_SIGNED,a.t,b.t,1)){
        // The solver's own half-open interval assigns ingress-boundary events to next sign.
        events.push({t:e.t,angle:Math.abs(e.angle),i:j});
      }
    }
    events.sort((x,y)=>x.t-y.t||x.i-y.i||x.angle-y.angle);
    const last=events.at(-1)??null;
    periods.push({sign,ingress:a.t,end:b.t,start:last?.t??a.t,last,events});
  }
  if(!periods.length)throw Error("Ay burç dönemleri bulunamadı.");
  return periods;
}
function r29VocState(periods,T){
  const p=periods.find(v=>v.ingress<=T&&T<v.end);
  return p?{period:p,void:T>=p.start,next:p.events.find(v=>v.t>T)??null}:null;
}
// Sign/degree based aspect patterns, distinct from modern planetary distribution.
// R40 — shared pattern geometry. All longitudes are genuine chart positions.
const R40_SRC={
 astro:["Astrodienst · Aspect Patterns","https://www.astro.com/astrowiki/en/Aspect_Figure"],
 jones:["Marc Edmund Jones · Temperament Type","https://www.sabianassembly.org/books/essentials_2.html"],
 types:["Astrodienst · Jones Patterns","https://www.astro.com/astrology/in_jonespatterns_e.htm"],
 cafe:["Cafe Astrology · Aspect Patterns (Globa)","https://cafeastrology.com/natal/aspectpatterns.html"],
 theme:["Astrotheme · Planetary patterns","https://www.astrotheme.com/files/figures-composed-aspects.php"],
 townley:["John Townley · Chart Patterns","https://www.astrologysoftware.com/community/learn/articles/article_214.html"],
 stellium:["Astrodienst · Stellium","https://www.astro.com/astrowiki/en/Stellium"],
 thor:["Astrodienst · Thor’s Hammer","https://www.astro.com/astrowiki/en/Thor%27s_Hammer"],
 gold:["Golden Yod · geometry","https://www.augurine.com/learn/aspect-patterns/golden-yod"],
 boomerang:["Evolving Door Astrology · Yod Kite","https://www.evolvingdoorastro.com/glossary/terms/aspect-patterns/yod"],
 quintile:["Astrodienst · Quintile","https://www.astro.com/astrowiki/en/Quintile"],
 modern:["Astrology King · Aspect Patterns","https://astrologyking.com/aspect-patterns/"]
};
const R40_TEMPLATES=[
 ["trine","Büyük üçgen","Büyük Üçgen · Grand Trine",[0,120,240],false,"astro"],
 ["wedge","Kama","Kama · Wedge",[0,60,180],false,"astro"],
 ["minor","Küçük üçgen","Küçük Üçgen · Minor Grand Trine",[0,60,120],false,"astro"],
 ["tsquare","T-kare","T-Kare · T-Square",[0,90,180],false,"astro"],
 ["cross","Büyük kare","Büyük Kare · Grand Cross",[0,90,180,270],false,"astro"],
 ["yod","Yod","Yod",[0,150,210],true,"astro"],
 ["gold","Altın Yod","Altın Yod · Golden Yod",[0,144,216],true,"gold"],
 ["boomerang","Bumerang Yod","Bumerang Yod · Boomerang Yod",[0,150,180,210],true,"boomerang"],
 ["thor","Thor çekici","Thor Çekici · Thor’s Hammer",[0,90,225],true,"thor"],
 ["rectangle","Mistik dikdörtgen","Mistik Dikdörtgen · Mystic Rectangle",[0,60,180,240],false,"astro"],
 ["kite","Uçurtma","Uçurtma · Kite",[0,60,120,240],false,"astro"],
 ["cradle","Beşik","Beşik / Trapez · Cradle / Trapeze",[0,60,120,180],false,"cafe"],
 ["sextile","Büyük altmışlık","Büyük Altıgen / Davud Yıldızı · Grand Sextile",[0,60,120,180,240,300],false,"astro"],
 ["envelope4","Zarf · Globa","Zarf · Globa (4 gezegen)",[0,72,180,252],true,"cafe"],
 ["envelope5","Zarf · Astrotheme","Zarf · Astrotheme (5 gezegen)",[0,60,120,180,240],false,"theme"],
 ["quintile","Büyük Beşgen","Büyük Beşgen · Grand Quintile",[0,72,144,216,288],true,"quintile"]
];
const R40_ANGLES=[0,30,60,72,90,108,120,135,144,150,180],R40_MINOR=new Set([30,72,108,135,144,150]);
const r40Key=p=>p.track+"-"+p.i;
function r40Points(layers,scope,modern){
 const tracks=scope==="mixed"?[0,1]:[+scope];return tracks.flatMap(k=>Array.from({length:modern?10:7},(_,i)=>({track:k,i,x:layers[k]?.v?.[i]}))).filter(p=>r29Valid(p.x));
}
function r40Patterns(points,orbs,modern=true,mixed=false){
 const seen=new Map(),limit=a=>typeof orbs==="number"?orbs:orbs[a],legal=a=>Number.isFinite(limit(a))&&limit(a)>=0&&limit(a)<=15;
 if(!Array.isArray(points)||!R40_ANGLES.every(legal))return [];
 const p=points.filter(q=>r29Valid(q.x)),dist=(a,b)=>r29Dist(a.x,b.x),match=(a,b,t)=>Math.abs(dist(a,b)-t)<=limit(t)+1e-9;
 const save=(id,name,label,ideal,src,ps)=>{
  if(mixed&&new Set(ps.map(q=>q.track)).size<2)return;
  const key=id+":"+ps.map(r40Key).sort().join(","),edges=[];
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){
   const angle=r29Dist(ideal[i],ideal[j]),actual=dist(ps[i],ps[j]),orb=Math.abs(actual-angle);edges.push({a:ps[i],b:ps[j],angle,actual,orb,limit:limit(angle)});
  }
  const error=Math.max(0,...edges.map(e=>e.orb)),score=Math.max(0,...edges.map(e=>e.orb/(e.limit||1e-9)));
  const prev=seen.get(key);if(!prev||score<prev.score-1e-10||Math.abs(score-prev.score)<1e-10&&error<prev.error)seen.set(key,{key,id,name,label,ideal,src,points:ps.slice(),ns:ps.map(q=>q.i),error,score,edges});
 };
 for(const [id,name,label,ideal,special,src] of R40_TEMPLATES){
  if(special&&!modern)continue;
  const visit=(chosen,remaining)=>{
   if(chosen.length===ideal.length){save(id,name,label,ideal,src,chosen);return;}
   const k=chosen.length;
   for(const q of remaining)if(chosen.every((a,j)=>match(a,q,r29Dist(ideal[j],ideal[k]))))visit([...chosen,q],remaining.filter(a=>a!==q));
  };visit([],p);
 }
 // Maximal pairwise conjunction cliques; no chained / redundant embedded triples.
 const neighbors=new Map(p.map(q=>[q,p.filter(a=>a!==q&&match(a,q,0))]));
 function clique(R,P,X){
  if(!P.length&&!X.length){if(R.length>=3){
   const n=R.length,name=n===3?"Stelyum · üçlü kavuşum":n===4?"Dörtlü kavuşum":"Stelyum · "+n+"’li kavuşum";
   save("stellium",name,n===4?"Dörtlü Kavuşum · Stelyum":name,Array(n).fill(0),"stellium",R);
  }return;}
  const pivot=[...P,...X].sort((a,b)=>P.filter(q=>neighbors.get(b).includes(q)).length-P.filter(q=>neighbors.get(a).includes(q)).length)[0];
  for(const q of P.filter(q=>!pivot||!neighbors.get(pivot).includes(q))){
   const N=neighbors.get(q);clique([...R,q],P.filter(a=>N.includes(a)),X.filter(a=>N.includes(a)));P=P.filter(a=>a!==q);X=[...X,q];
  }
 }clique([],p,[]);
 return [...seen.values()].sort((a,b)=>b.points.length-a.points.length||a.error-b.error||a.key.localeCompare(b.key));
}
function r29Patterns(v,ids,limit,modern=false){
 if(!Array.isArray(v)||!Array.isArray(ids))return [];
 return r40Patterns([...new Set(ids)].map(i=>({track:0,i,x:v[i]})),limit,modern);
}
function r29ChartTypes(v){
 if(!Array.isArray(v)||!Array.from({length:10},(_,i)=>v[i]).every(r29Valid))return null;
 const eps=1e-10,le=(a,b)=>a<=b+eps,ge=(a,b)=>a>=b-eps;
 const points=Array.from({length:10},(_,i)=>({i,track:0,x:v[i]})).sort((a,b)=>a.x-b.x||a.i-b.i);
 const gapsOf=ps=>ps.map((p,k)=>({k,size:(k===ps.length-1?360:0)+ps[(k+1)%ps.length].x-p.x})).sort((a,b)=>b.size-a.size);
 const arc=ps=>{const g=gapsOf(ps)[0],start=ps[(g.k+1)%ps.length].x,span=360-g.size;return {start,span,points:ps,center:r29Norm(start+span/2)};};
 const gaps=gapsOf(points),whole=arc(points),span=whole.span,candidates=[];
 const add=(id,name,label,reason,groups,handles=[],src="jones",extra={})=>candidates.push({key:id+":"+handles.map(q=>q.i).sort().join(","),id,name,label,reason,groups,handles,handle:handles.length===1?handles[0].i:undefined,src,...extra});
 if(le(span,120))add("bundle","Demet (Bundle)","Demet · Bundle","En küçük dolu yay ≤120°",[whole]);
 else if(le(span,180))add("bowl","Kase (Bowl)","Çanak / Kase · Bowl","120° < en küçük dolu yay ≤180°",[whole]);
 const opposite=(h,g)=>ge(r29Dist(h.x,g.center),120)&&ge(Math.min(...g.points.map(q=>r29Dist(q.x,h.x))),60);
 for(const h of points){const g=arc(points.filter(q=>q!==h));if(le(g.span,180)&&opposite(h,g)){
  const fan=le(g.span,120);add("bucket",fan?"Kova (Bucket) · Yelpaze/Sapan":"Kova (Bucket)",fan?"Yelpaze / Sapan · Fan / Sling (sıkı Kova)":"Kova · Bucket","9 gezegen "+(fan?"≤120°":"≤180°")+" yayda; sap grup merkezinden ≥120°, en yakın gezegenden ≥60°",[g],[h],fan?"townley":"jones");
 }}
 for(let i=0;i<10;i++)for(let j=i+1;j<10;j++){
  const hs=[points[i],points[j]];if(ge(r29Dist(hs[0].x,hs[1].x),30))continue;
  const g=arc(points.filter(q=>!hs.includes(q)));if(le(g.span,180)&&hs.every(h=>opposite(h,g)))add("doublebucket","Çift saplı Kova","Çift Saplı Kova · Two-Handled Bucket (Çift Kova adı)","8 gezegen ≤180°; iki sap <30° ayrık ve ikisi de karşı bölgede",[g],hs,"townley");
 }
 if(ge(span,228)&&le(span,252)&&le(gaps[1].size,60))add("locomotive","Lokomotif","Lokomotif · Locomotive","Dolu yay 240°±12°, ikinci boşluk ≤60°",[whole]);
 const split=threshold=>{
  const cuts=gaps.filter(g=>ge(g.size,threshold)).map(g=>g.k).sort((a,b)=>a-b),out=[];
  for(let k=0;k<cuts.length;k++){let x=(cuts[k]+1)%10,ps=[];for(let q=0;q<10;q++){ps.push(points[x]);if(x===cuts[(k+1)%cuts.length])break;x=(x+1)%10;}out.push({start:ps[0].x,span:r29Norm(ps.at(-1).x-ps[0].x),points:ps,center:r29Norm(ps[0].x+r29Norm(ps.at(-1).x-ps[0].x)/2)});}
  return out;
 };
 const two=split(60);if(two.length===2&&two.every(g=>g.points.length>=2)&&ge(r29Dist(two[0].center,two[1].center),120))add("seesaw","Tahterevalli (See-saw)","Salıncak / Tahterevalli · See-Saw","İki ≥60° boşluk, iki ≥2 gezegenli grup, merkez ayrımı ≥120°",two);
 const three=split(50);if(three.length===3&&three.every(g=>g.points.length>=2)){
  const tripod=three[0].points.some(a=>three[1].points.some(b=>three[2].points.some(c=>[r29Dist(a.x,b.x),r29Dist(a.x,c.x),r29Dist(b.x,c.x)].every(d=>le(Math.abs(d-120),6)))));
  add("splay","Üç kümeli (Splay)","Sıçrama / Tripod · Splay"+(tripod?" (üçgen bağlantılı)":" (gevşek tanım)"),"Üç ≥50° boşluk, her grup ≥2 gezegen"+(tripod?"; üç grubu bağlayan Büyük Üçgen (6°)":"; Tripod için üç grubu bağlayan Büyük Üçgen gerekir"),three,[],"jones",{tripod});
 }
 if(le(gaps[0].size,60)&&new Set(points.map(p=>Math.floor(p.x/30))).size>=7&&!points.some((a,i)=>points.slice(i+1).some((b,j)=>le(r29Dist(a.x,b.x),6)&&points.slice(i+j+2).some(c=>le(r29Dist(c.x,a.x),6)&&le(r29Dist(c.x,b.x),6)))))add("splash","Dağınık (Splash)","Yayılma · Splash","En büyük boşluk ≤60°, en az 7 dolu burç; 6° üçlü kavuşum yok",[],[],"jones");
 return {span,gaps:gaps.map(g=>g.size),candidates,points};
}

// Geometrical candidate detection only, never an automatic judgment of perfection.
function r29LightCandidates(read,T,policy=1,fixed=6){
  const ids=[0,1,2,3,4,5,6],p=ids.map(i=>read(T,i));
  if(p.some(v=>!v||!r29Valid(v[0])||!Number.isFinite(v[1])))return null;
  const hit=(i,j)=>{const v=r29Closest(p[i],p[j],r29Orb(i,j,policy,fixed));return v?.sameSignRelation?v:null;};
  const speed=i=>Math.abs(p[i][1]),out=[];
  for(const mid of ids)for(const i of ids)for(const j of ids){
    if(i===j||mid===i||mid===j)continue;
    const a=hit(mid,i),b=hit(mid,j);
    if(a?.phase==='Uzaklaşan'&&b?.phase==='Yaklaşan'&&speed(mid)>Math.max(speed(i),speed(j)))out.push({type:"Işık aktarımı adayı",i,mid,j,a,b});
    if(i<j&&a?.phase==='Yaklaşan'&&b?.phase==='Yaklaşan'&&speed(mid)<Math.min(speed(i),speed(j)))out.push({type:"Işık toplanması adayı",i,mid,j,a,b});
  }
  return out;
}

function hourLords(j, rise, set, next, weekday) {
  if (![j,rise,set,next].every(Number.isFinite)||!Number.isInteger(weekday)||weekday<0||weekday>6||!(rise <= j && j < next && rise < set && set < next && next - rise < 1.2)) return null;
  const seq = [6, 5, 4, 0, 3, 2, 1], lord = [0, 1, 4, 2, 5, 3, 6][weekday];
  const night=j>=set, start=night?set:rise,end=night?next:set;
  let hour=0;
  while(hour<11&&j>=start+(end-start)*(hour+1)/12)hour++;
  if(night)hour+=12;
  return { lord, hour, ruler: seq[(seq.indexOf(lord) + hour) % 7] };
}

