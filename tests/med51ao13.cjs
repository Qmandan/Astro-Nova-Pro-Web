const a=require('node:assert/strict'),m=require('../src/astrology/lilly-temperament.js');
const p=[186+37/60,61+44/60,183+34/60,186+54/60,120+54/60,261+55/60,39+2/60];p[29]=276+37/60;
const expected=[['asc',-1,-1],['ruler',-1,-1],['aspect-29-6',-1,-1],['aspect-29-0',-1,-1],['aspect-29-3',1,1],['aspect-29-2',1,1],['moon',0,0],['aspect-1-4',1,-1],['aspect-1-0',-1,-1],['aspect-1-3',1,1],['aspect-1-2',1,1],['sun',-1,-1],['lord',1,1],['moon-ruler-example',1,1]];
for(const profile of ['A','B']){const r=m.workedExampleRows(p,6,3,profile);for(const [id,h,w] of expected){const x=r.find(x=>x.id===id);a.deepEqual(x.quality,[h,w]);a.equal(x.weight??1,1);}const s=m.score(r);a.deepEqual([s.hot,s.cold,s.wet,s.dry],[7,6,6,7]);const b=m.score(m.chartRows(p,6,3,profile,null,3.1));a.deepEqual([b.hot,b.cold,b.wet,b.dry],[6,6,5,5]);}
console.log('AO13: 60 assertions passed; worked-example convention only; general defaults unchanged.');
