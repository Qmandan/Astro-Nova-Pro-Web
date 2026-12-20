const a=require('node:assert/strict'),m=require('../src/astrology/lilly-temperament.js');
const p=[120,210,110,100,90,70,280];p[29]=0;p[10]=20;
for(const profile of ['A','B']){const r=m.chartRows(p,4,4,profile,[2,1,2,1,2,2,2,1,7]);a.equal(r.find(x=>x.id==='moon').weight,2);a.ok(r.some(x=>x.id==='house1-3'));a.ok(!r.some(x=>x.id==='house1-1'));a.ok(r.some(x=>x.id==='house1-node-7'));a.ok(r.some(x=>x.malefic));}
a.deepEqual(m.chartRows(p,4,4,'A',[2,2,2,2,2,2,2,7,1]).find(x=>x.id==='house1-node-8').quality,[1,0]);
a.ok(m.chartRows(p,4,4,'A',[]).some(x=>x.id==='house-missing-0'));
console.log('MED51AB: 12 assertions OK');
