const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('src/ui/app-part-3873.js','utf8');
const a=[186+37/60,61+44/60,183+34/60,186+54/60,120+54/60,261+55/60,39+2/60];
const ctx={rulers:[4,3,2,1,0,2,3,4,5,6,6,5],r29Valid:x=>Number.isFinite(x)&&x>=0&&x<360,classicalHousePoints:()=>({houses:[8,5,8,8,7,12,3]})};
const f=vm.runInNewContext(s.slice(s.indexOf('const R30_TERMS='),s.indexOf('function r30Reception'))+'\n'+s.slice(s.indexOf('function classicalAccidentalV'),s.indexOf('function classicalMatrixTotals'))+'\n;({r30Dignities,classicalLordCandidateU,classicalAccidentalV})',ctx);
let n=0;function check(x,y){assert.equal(x,y);n++}
for(const [sect,tri,essential] of [[1,6,-5],[0,2,3]]){const d=f.r30Dignities(a[2],sect);check(d[0],3);check(d[1],6);check(d[2],tri);check(d[3],6);check(d[4],1);const r=f.classicalLordCandidateU(a,sect,[1.1,14,1.1,1.1,.6,.1,-.01],{});check(r.rows[2].essential,essential);check(r.selected,-1);}
const m=f.classicalAccidentalV(2,a,[1.1,14,1.1,1.1,.6,.1,-.01]);check(m.orientation,-2);check(m.solar,-5);check(m.motion,4);check(m.pace,2);
console.log(n+' assertions passed. Historical positions, injected houses, synthetic speeds; source discrepancy remains.');
