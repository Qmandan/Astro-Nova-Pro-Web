const a=require('node:assert/strict'),m=require('../src/astrology/lilly-temperament.js');
const p=[186+37/60,61+44/60,183+34/60,186+54/60,120+54/60,261+55/60,39+2/60];p[29]=276+37/60;
for(const profile of ['A','B']){const r=m.chartRows(p,6,3,profile), moon=r.find(x=>x.id==='moon-ruler-example');a.equal(moon.weight,0);a.deepEqual(moon.quality,[1,1]);a.deepEqual(m.score(r),m.score(r.filter(x=>x!==moon)));a.deepEqual(m.chartRows(p.map(x=>x+720),6,3,profile),r);a.equal(m.historicalClass(m.score(r)),'Dört klasik sınıftan biri belirlenemedi');}
a.equal(m.historicalClass(m.score([{quality:[1,0]}])),'Dört klasik sınıftan biri belirlenemedi');a.equal(m.historicalClass(m.score([{quality:null}])),'Yetersiz veri');console.log('MED51AL: 12 assertions passed');
