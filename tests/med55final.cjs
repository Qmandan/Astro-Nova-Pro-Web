const a=require('node:assert/strict'),{compareOrganTransfer:c}=require('../src/astrology/temperament-interpretation');
const d={method:'C',status:'calculated',mathematicalClass:'Sevdavî',scores:{hot:4,cold:5,wet:2,dry:7},balance:{heat:-100/9,moisture:-500/9}};
const r=c(d,'Kalp');a.deepEqual(r.ranks.map(x=>x.rank),[1,10]);a.match(r.explanation,/Ortak yön: Kuru/);a.match(r.explanation,/Karşıt genel yön: Soğuk/);a.match(r.explanation,/aşırılık/);a.match(c(d,'Akciğer').context,/zatî/);a.match(c(d,'Mide').explanation,/Eksik/);a.equal(c(d,'Mide').ranks.length,0);console.log('7 assertions passed');
