const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),m=require('../src/astrology/lilly-temperament.js');
const src=fs.readFileSync('src/ui/app.js','utf8'),ctx=vm.createContext({});vm.runInContext(src.slice(0,src.indexOf('// app.js')),ctx);const c=vm.runInContext('({medTemperScore,elementTallyF,medLillyR})',ctx);let n=0;const eq=(a,b)=>{assert.equal(a,b);n++};
const names=[['Sevdavî','Soğuk','Balgamî'],['Kuru','Mutedil','Nemli'],['Safravî','Sıcak','Demevî']];
for(let a=0;a<=4;a++)for(let t=0;t<=4;t++)for(let h=0;h<=4;h++)for(let s=0;s<=4;s++){
 const v=[a,t,h,s],r=c.medTemperScore(v),rows=v.map((weight,i)=>({weight,quality:m.signQuality(i*30)})),expected=a+t+h+s?names[Math.sign(a+h-t-s)+1][Math.sign(h+s-a-t)+1]:'Yetersiz veri';
 eq(r.result,expected);eq(m.score(rows).result,expected);eq(r.hot,a+h);eq(r.cold,t+s);eq(r.wet,h+s);eq(r.dry,a+t);eq(c.elementTallyF(v.map((w,i)=>[i,w])).total,a+t+h+s);
}
for(const profile of ['A','B'])for(let j=0;j<360;j+=5){const p=[j,j+33,j+17,j+42,j+91,j+144,j+213];p[29]=j+75;const rows=m.chartRows(p,4,5,profile);eq(JSON.stringify(rows),JSON.stringify(c.medLillyR.chartRows(p,4,5,profile)));eq(JSON.stringify(rows),JSON.stringify(m.chartRows(p.map(x=>x-720),4,5,profile)));eq(new Set(rows.map(r=>r.id)).size,rows.length);eq(m.score(rows).missing,false);}
for(const w of [-1,1001,0.5,NaN,Infinity]){assert.throws(()=>m.score([{quality:[1,1],weight:w}]));n++;}
eq(m.score([{quality:null,weight:0},{quality:[1,1]}]).result,'Demevî');eq(m.score([{quality:null}]).result,'Yetersiz veri');eq(c.medTemperScore([0,0,0,0]).result,'Yetersiz veri');eq(c.elementTallyF([[-1,1]]).missing,true);eq(c.elementTallyF([[-1,0]]).missing,false);
const html=fs.readFileSync('www/index.html','utf8');eq(html.includes(src),true);eq(html.includes(fs.readFileSync('src/ui/app-part-3873.js','utf8')),true);
console.log(`MED51AM: ${n} assertions passed; numerical regression, not historical or browser validation.`);
