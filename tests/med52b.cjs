const a=require('node:assert/strict'),{interpret}=require('../src/astrology/temperament-interpretation');
const run=(hot,cold,wet,dry,mathematicalClass)=>interpret({scores:{hot,cold,wet,dry},balance:{heat:100*(hot-cold)/(hot+cold),moisture:100*(wet-dry)/(wet+dry)},status:'calculated',mathematicalClass});
for(const [h,c,w,d,k] of [[2,1,2,1,'Demevî'],[2,1,1,2,'Safravî'],[1,2,2,1,'Balgamî'],[1,2,1,2,'Sevdavî'],[2,1,1,1,'Sıcak'],[1,2,1,1,'Soğuk'],[1,1,2,1,'Nemli'],[1,1,1,2,'Kuru'],[1,1,1,1,'Mutedil']]){const r=run(h,c,w,d,k);a.ok(r.description);a.ok(r.profile);a.ok(r.counter);}
a.match(run(4,5,2,7,'Sevdavî').profile,/kuruluk birincil/);a.match(run(2,7,4,5,'Sevdavî').profile,/soğukluk birincil/);console.log('MED52B: 29 assertions passed');
