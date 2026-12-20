const a=require('node:assert/strict'),{compareOrganTransfer:c}=require('../src/astrology/temperament-interpretation');
const d={method:'C',status:'calculated',mathematicalClass:'Sevdavî',scores:{hot:4,cold:5,wet:2,dry:7},balance:{heat:-100/9,moisture:-500/9}};
for(const method of ['A','B','C']){const r=c({...d,method},'Kalp');a.equal(r.method,method);a.equal(r.available,true);a.match(r.profile,/kuruluk birincil/);}
a.equal(c(null,'Kalp').available,false);a.equal(c({...d,status:'unavailable'},'Kalp').available,false);a.equal(c({...d,warnings:['missing-contributions']},'Kalp').available,false);a.equal(c({...d,status:'provisional'},'Kalp').provisional,true);a.equal(c(d,'x').available,false);console.log('14 assertions passed');
