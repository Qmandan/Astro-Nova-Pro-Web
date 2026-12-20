const r29Valid=x=>Number.isFinite(x)&&x>=0&&x<360,r29Norm=x=>(x%360+360)%360,r29Dist=(a,b)=>Math.abs(((a-b+540)%360)-180);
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


let n=0,fail=[];
for(let k=0;k<3600;k++){let a=k/10;
for(let [span,expected] of [[227.99999,false],[228,true],[252,true],[252.00001,false]]){let v=Array.from({length:10},(_,i)=>r29Norm(a+span*i/9));let got=r29ChartTypes(v).candidates.some(c=>c.id==='locomotive');n++;if(got!==expected)fail.push({a,span,got});}
for(let [gap,expected] of [[29.99999,true],[30,false],[30.00001,false]]){let v=[0,5,10,15,20,25,30,35,180,180+gap].map(x=>r29Norm(x+a));let got=r29ChartTypes(v).candidates.some(c=>c.id==='doublebucket'&&c.handles.map(h=>h.i).sort().join(',')==='8,9');n++;if(got!==expected)fail.push({a,gap,got});}}
console.log(JSON.stringify({n,failed:fail.length,examples:fail.slice(0,5)}));if(fail.length)process.exitCode=1;
