function medTemperScore(v){
 if(!Array.isArray(v)||v.length!==4||v.some(x=>!Number.isFinite(x)||x<0))return null;
 const [a,t,h,s]=v,total=a+t+h+s,hot=a+h,cold=t+s,wet=h+s,dry=a+t;
 const x=Math.sign(hot-cold),y=Math.sign(wet-dry);
 const result=!total?'Yetersiz veri':[['Sevdavî','Soğuk','Balgamî'],['Kuru','Mutedil','Nemli'],['Safravî','Sıcak','Demevî']][x+1][y+1];
 return {total,hot,cold,wet,dry,result};
}
const assert=require('node:assert/strict');for(const [v,r] of [[[1,0,0,0],'Safravî'],[[0,1,0,0],'Sevdavî'],[[0,0,1,0],'Demevî'],[[0,0,0,1],'Balgamî'],[[1,0,1,0],'Sıcak'],[[0,1,0,1],'Soğuk'],[[0,0,1,1],'Nemli'],[[1,1,0,0],'Kuru'],[[1,1,1,1],'Mutedil'],[[0,0,0,0],'Yetersiz veri']])assert.equal(medTemperScore(v).result,r);assert.equal(medTemperScore([NaN,0,0,0]),null);console.log('MED51E 11 checks OK');