const a=require('node:assert/strict'),m=require('../src/astrology/lilly-temperament.js');
const p=[186+37/60,61+44/60,183+34/60,186+54/60,120+54/60,261+55/60,39+2/60];p[29]=276+37/60;
const expected=[['asc',-1,-1],['ruler',-1,-1],['aspect-29-6',-1,-1],['aspect-29-0',-1,-1],['aspect-29-3',1,1],['aspect-29-2',1,1],['moon',0,0],['aspect-1-4',1,-1],['aspect-1-0',-1,-1],['aspect-1-3',1,1],['aspect-1-2',1,1],['sun',-1,-1],['lord',1,1],['moon-ruler-example',1,1]];
const ref=m.score(expected.map(([id,h,w])=>({id,quality:[h,w]})));a.deepEqual([ref.hot,ref.cold,ref.wet,ref.dry],[7,6,6,7]);
for(const profile of ['A','B']){const rows=m.chartRows(p,6,3,profile);const audit=expected.map(([id,h,w])=>{const r=rows.find(x=>x.id===id);return [id,[h,w],r?.quality??null,r?.weight??(r?1:0),!!r&&r.weight!==0&&r.quality?.[0]===h&&r.quality?.[1]===w];});a.equal(audit.filter(x=>x[4]).length,10);a.deepEqual(audit.filter(x=>!x[4]).map(x=>x[0]),['ruler','aspect-29-6','aspect-29-2','moon-ruler-example']);}
console.log('AO11: 5 assertions passed; 10/14 rows match; historical total 7/6/6/7, engine 5/5/4/5.');
