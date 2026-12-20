const assert=require('node:assert/strict');const m=require('../src/astrology/lilly-temperament.js');
const fixtures=[['Lilly',[186+37/60,61+44/60,183+34/60,186+54/60,120+54/60,261+55/60,39+2/60,276+37/60],[5,5,4,5]],['Kolev',[186+43/60,61+37/60,185+6/60,187+58/60,120+44/60,261+51/60,39,276+41/60],[4,5,3,5]]];
for(const [name,vals,expected] of fixtures){const p=vals.slice(0,7);p[29]=vals[7];for(const profile of ['A','B']){const rows=m.chartRows(p,6,3,profile);const s=m.score(rows);assert.deepEqual([s.hot,s.cold,s.wet,s.dry],expected);assert.equal(rows.some(r=>r.id==='aspect-29-3'),name==='Lilly');console.log(name,profile,s.result,expected);}}
console.log('8 baseline regression assertions passed; not historical validation.');
