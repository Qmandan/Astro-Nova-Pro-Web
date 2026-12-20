const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('src/ui/app-part-3873.js','utf8');
const a=[186+37/60,61+44/60,183+34/60,186+54/60,120+54/60,261+55/60,39+2/60];
const ctx={rulers:[4,3,2,1,0,2,3,4,5,6,6,5],r29Valid:x=>Number.isFinite(x)&&x>=0&&x<360,classicalHousePoints:()=>({houses:[8,5,8,8,7,12,3]})};
const f=vm.runInNewContext(s.slice(s.indexOf('const R30_TERMS='),s.indexOf('function r30Reception'))+'\n'+s.slice(s.indexOf('function classicalAccidentalV'),s.indexOf('function classicalMatrixTotals'))+'\n;({r30Dignities,classicalLordCandidateU,classicalAccidentalV})',ctx);
let n=0;function check(x,y){assert.equal(x,y);n++}
const speeds=[1.1,14,1.1,1.1,.6,.1,-.01];
let r=f.classicalLordCandidateU(a,1,speeds,{});check(r.complete,false);check(r.scoreGap,null);check(r.selected,-1);
a[10]=300;const stars={Regulus:150,Spica:210,Algol:60};r=f.classicalLordCandidateU(a,1,speeds,stars);check(r.complete,true);check(r.selected,3);const sorted=r.rows.map(x=>x.total).sort((a,b)=>b-a);check(r.scoreGap,sorted[0]-sorted[1]);
const missing=speeds.slice();missing[2]=NaN;r=f.classicalLordCandidateU(a,1,missing,stars);check(r.complete,false);check(r.scoreGap,null);check(r.selected,-1);
console.log(n+' assertions passed; synthetic complete contacts and speeds, injected houses.');
