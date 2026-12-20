const a=require('node:assert/strict'),{compareTemperamentScores:f}=require('../src/astrology/temperament-interpretation');
const s=(hot,cold,wet,dry)=>({hot,cold,wet,dry});let r=f(s(4,5,2,7),s(3,6,4,5));
a.equal(r.available,true);a.equal(r.beforeClass,'Sevdavî');a.equal(r.afterClass,'Sevdavî');a.ok(Math.abs(r.heat.delta+22.222222)<1e-6);a.ok(Math.abs(r.moisture.delta-44.444444)<1e-6);a.match(r.heat.text,/güçleniyor/);a.match(r.moisture.text,/zayıflıyor/);
r=f(s(1,2,1,2),s(2,4,2,4));a.equal(r.heat.delta,0);a.equal(r.moisture.delta,0);a.equal(r.heat.direction,0);
r=f(s(1,2,1,2),s(2,1,2,1));a.equal(r.afterClass,'Demevî');a.match(r.heat.text,/Karşıt/);
r=f(s(1,2,1,2),s(1,1,1,1));a.equal(r.afterClass,'Mutedil');a.match(r.heat.text,/eşitliğe/);
for(const x of [null,s(0,0,1,1),s(1,1,0,0),s(-1,2,1,1),s(NaN,1,1,1),s(1.5,2,1,1),s('1',2,1,1)])a.equal(f(x,s(1,1,1,1)).available,false);
console.log('MED54B: 21 assertions passed');
