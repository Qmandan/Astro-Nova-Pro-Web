const a=require('node:assert/strict'),{interpretAcquired:f}=require('../src/astrology/temperament-interpretation');
for(const d of [null,{status:'unavailable'},{status:'calculated',mathematicalClass:'Sevdavî'},{status:'provisional',mathematicalClass:'Kuru'}]){const r=f(d);a.equal(r.observations.length,5);a.match(r.conclusion,/hesaplanamaz/);a.match(r.source,/273–274/);a.match(r.astro,d?.mathematicalClass? /ölçümü değildir/:/mevcut değil/);}
console.log('MED53A: 16 assertions passed');
