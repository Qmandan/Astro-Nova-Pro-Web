const a=require('node:assert/strict'),m=require('../src/astrology/lilly-temperament.js');
let n=0;function eq(x,y){a.equal(x,y);n++;}
const expected={A:[14.75,9.75,10.25,10,12.25,11.25],B:[13.5,9.5,9.5,9.5,10.5,10.5]};
for(const profile of ['A','B'])for(const [j,i] of [0,2,3,4,5,6].entries())eq(m.orbLimit(1,i,profile),expected[profile][j]);
function rows(mars,moon=0,asc=0,profile='A'){const p=[200,moon,230,240,mars,270,290];p[29]=asc;return m.chartRows(p,4,5,profile);}
const has=(r,id)=>r.some(x=>x.id===id);
for(const profile of ['A','B']){const limit=m.orbLimit(1,4,profile);for(const angle of [0,60,90,120]){eq(has(rows(angle+limit,0,0,profile),'aspect-1-4'),true);eq(has(rows(angle+limit+.01,0,0,profile),'aspect-1-4'),false);}eq(has(rows(180-limit,0,0,profile),'aspect-1-4'),true);eq(has(rows(180-limit-.01,0,0,profile),'aspect-1-4'),false);}
eq(has(rows(359,20,0),'aspect-29-4'),true);eq(has(rows(358.99,20,0),'aspect-29-4'),false);eq(has(rows(99.75,0,0,'A'),'aspect-1-4'),true);eq(has(rows(99.75,0,0,'B'),'aspect-1-4'),false);eq(rows(90).find(x=>x.id==='aspect-1-4').malefic,true);eq(rows(60).find(x=>x.id==='aspect-1-4').malefic,false);
console.log(`MED51AI: ${n} assertions OK`);
