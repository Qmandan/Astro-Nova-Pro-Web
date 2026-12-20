const a=require('node:assert/strict'),{compareTemperamentShift:f}=require('../src/astrology/temperament-interpretation');
const names=['Mutedil','Sıcak','Soğuk','Nemli','Kuru','Safravî','Sevdavî','Demevî','Balgamî'];
for(const x of names)for(const y of names){const r=f(x,y);a.equal(r.available,true);a.equal(r.count,f(y,x).count);a.equal(r.count===0,x===y);}
a.equal(f('Sevdavî','Safravî').count,1);a.match(f('Sevdavî','Safravî').heat,/Sıcaklık/);a.match(f('Sevdavî','Safravî').moisture,/korunuyor/);a.equal(f('Sevdavî','Demevî').count,2);a.equal(f('x','Mutedil').available,false);a.equal(f('__proto__','Mutedil').available,false);console.log('MED54A: 81 pairs, 249 assertions passed');
