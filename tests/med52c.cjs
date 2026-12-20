const a=require('node:assert/strict'),{interpretElements:f}=require('../src/astrology/temperament-interpretation');
let r=f([3,4,1,1],{balance:{heat:-11.11,moisture:-55.56}},'C');a.match(r.text,/Toprak/);a.match(r.text,/Kuruluk önde \(2 \/ 7\)/);
a.match(r.relations[0],/ortak kuruluk/);a.match(r.comparison,/Isı: yönler aynı/);a.match(r.comparison,/Nem: yönler aynı/);a.match(r.limitation,/bağımsız doğrulama değildir/);
a.equal(f([0,0,0,0]).available,false);a.equal(f([1,-1,0,0]).available,false);a.equal(f(null).available,false);a.match(f([1,1,1,1]).text,/Ateş \/ Toprak \/ Hava \/ Su/);a.match(f([2,0,0,2]).relations[0],/iki eksende karşıtlık/);a.match(f([2,0,0,0],{balance:{heat:-1,moisture:1}}).comparison,/Isı: yönler karşıt.*Nem: yönler karşıt/);console.log('MED52C: 12 assertions passed');
