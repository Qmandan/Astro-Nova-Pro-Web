const a=require('node:assert/strict'),m=require('../src/astrology/lilly-temperament.js');
const p=[120,210,110,100,90,70,280];p[29]=0;
for(const profile of ['A','B']){const base=m.chartRows(p,4,4,profile);const rows=m.addLordContributors(base,p,4,[4,5,5,6,-1,7]);a.equal(rows.length,base.length+2);a.deepEqual(m.score(rows),m.score(base));a.equal(rows.at(-2).id,'co-lord-5');a.equal(rows.at(-2).weight,0);a.deepEqual(rows.at(-2).quality,m.chartRows(p,-1,5,profile).find(r=>r.id==='lord').quality);}
console.log('MED51AG: 10 assertions OK');
