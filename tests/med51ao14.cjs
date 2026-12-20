const a=require('node:assert/strict'),m=require('../src/astrology/lilly-temperament.js');
const r=m.score([{quality:[1,-1],weight:7},{quality:[-1,1],weight:6}]);
a.equal(r.result,'Safravî');a.deepEqual(m.balanceReview(r),{heat:100/13,moisture:-100/13});
a.deepEqual(m.balanceReview(m.score([{quality:[1,0]}])),{heat:100,moisture:null});
a.equal(m.balanceReview(m.score([{quality:null}])),null);
a.equal(m.balanceReview(m.score([{quality:[0,0]}])),null);
a.deepEqual(m.balanceReview(m.score([{quality:[1,1]},{quality:[-1,-1]}])),{heat:0,moisture:0});
a.deepEqual(m.balanceReview(m.score([{quality:[1,-1],weight:70},{quality:[-1,1],weight:60}])),m.balanceReview(r));
console.log('AO14: 7 assertions passed');
