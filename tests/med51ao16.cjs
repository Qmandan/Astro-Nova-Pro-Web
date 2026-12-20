const a=require('node:assert/strict'),m=require('../src/astrology/lilly-temperament.js');
let n=0;const eq=(x,y)=>{a.deepEqual(x,y);n++};
for(const profile of ['A','B'])for(let k=0;k<12;k++){
 const p=[(120+k*30)%360,(210+k*30)%360,(110+k*30)%360,(100+k*30)%360,(90+k*30)%360,(70+k*30)%360,(280+k*30)%360];p[29]=k*30;p[10]=15;
 const ruler=[4,3,2,1,0,2,3,4,5,6,6,5][k];const h=Array(9).fill(2);h[1]=1;
 const r=m.chartRows(p,ruler,ruler,profile,h),get=id=>r.find(x=>x.id===id);
 eq(get('ruler').weight,3);eq(get('lord').weight,0);eq(get('moon').weight,2);eq(r.some(x=>x.id==='house1-1'),false);
 const extra=(ruler+1)%7;const more=m.addLordContributors(r,p,ruler,[ruler,extra,extra,-1,7]);eq(more.length,r.length+1);eq(m.score(more),m.score(r));
 const bad=h.slice();bad[2]=null;eq(m.score(m.chartRows(p,ruler,ruler,profile,bad)).result,'Yetersiz veri');
}
for(const x of [-1,0,1])for(const y of [-1,0,1])eq(m.combine([x,y],[-x,-y]),[0,0]);
eq(m.score([{quality:null}]).result,'Yetersiz veri');eq(m.score([{quality:[0,0]}]).result,'Yetersiz veri');eq(m.score([{quality:[1,1]},{quality:[-1,-1]}]).result,'Mutedil');
console.log(`AO16: ${n} assertions passed (synthetic configurations, not astronomical charts)`);
