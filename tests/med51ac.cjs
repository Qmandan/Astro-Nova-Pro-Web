const a=require('node:assert/strict'),m=require('../src/astrology/lilly-temperament.js');
for(const profile of ['A','B']){const p=[120,210,110,100,90,70,280];p[29]=0;p[10]=350;const r=m.chartRows(p,4,4,profile,[2,2,2,2,2,2,2,7,1]).find(x=>x.id==='house1-node-8');a.equal(r.longitude,170);a.deepEqual(r.signQuality,[-1,-1]);a.deepEqual(r.quality,[-1,-1]);p[10]=NaN;a.equal(m.chartRows(p,4,4,profile,[2,2,2,2,2,2,2,7,1]).find(x=>x.id==='house1-node-8').longitude,null);}
console.log('MED51AC: 8 assertions OK');
