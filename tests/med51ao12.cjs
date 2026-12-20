const a=require('node:assert/strict'),m=require('../src/astrology/lilly-temperament.js');
const p=[186+37/60,61+44/60,183+34/60,186+54/60,120+54/60,261+55/60,39+2/60];p[29]=276+37/60;
for(const profile of ['A','B']){const r=m.chartRows(p,6,3,profile,null,3.1);for(const id of ['aspect-29-0','aspect-1-0'])a.deepEqual(r.find(x=>x.id===id).quality,[-1,-1]);a.deepEqual(r.find(x=>x.id==='aspect-29-2').quality,[1,1]);a.deepEqual(r.find(x=>x.id==='aspect-29-6').quality,[-1,0]);const s=m.score(r);a.deepEqual([s.hot,s.cold,s.wet,s.dry],[6,6,5,5]);a.ok(!m.chartRows(p,6,3,profile,null,3).some(x=>x.id==='aspect-29-2'));}
a.throws(()=>m.chartRows(p,6,3,'A',null,NaN));console.log('AO12: 13 assertions passed');
