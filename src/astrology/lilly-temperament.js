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
module.exports={balanceReview,workedExampleRows,historicalClass,addLordContributors,chartRows,signQuality,quarterQuality,moonPhase,combine,score,orientation,orbLimit};
