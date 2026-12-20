const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('src/ui/app-part-3873.js','utf8');
const rulers=[4,3,2,1,0,2,3,4,5,6,6,5];
const a=[186+37/60,61+44/60,183+34/60,186+54/60,120+54/60,261+55/60,39+2/60];
const houses=[8,5,8,8,7,12,3];
// Historical house assignments are injected, not calculated from cusps.
const ctx={rulers,r29Valid:x=>Number.isFinite(x)&&x>=0&&x<360,classicalHousePoints:()=>({houses}),classicalAccidentalV:()=>({motion:0,pace:0,orientation:0,solar:0,complete:true}),classicalContactsW:()=>({aspects:0,nodes:0,fixed:0,contactsComplete:true}),classicalRelationsY:()=>({enclosure:0,reception:0})};
const f=vm.runInNewContext(s.slice(s.indexOf('const R30_TERMS='),s.indexOf('function r30Reception'))+'\n'+s.slice(s.indexOf('function classicalLordCandidateU'),s.indexOf('function classicalMatrixTotals'))+'\n;({r30Dignities,classicalLordCandidateU,R30_TERMS})',ctx);
let count=0;const check=(x,y)=>{assert.equal(x,y);count++};
const rows=f.classicalLordCandidateU(a,1,[],{}).rows;
const fixture=require('./fixtures/lilly-1616-asalet.json');
for(const [i,r] of rows.entries()){const p=fixture.planets[i];const ref=Object.entries(p.strength).filter(([k])=>['domicile','term','exaltation','triplicity','face'].includes(k)).reduce((v,[,n])=>v+n,0)-Object.entries(p.weakness).filter(([k])=>['fall','peregrine','detriment'].includes(k)).reduce((v,[,n])=>v+n,0);const house=(p.strength['house'+houses[i]]||0)-(p.weakness['house'+houses[i]]||0);console.log(p.name, 'essential',r.essential,ref,'house',r.house,house);check(r.essential,[-9,-5,-5,7,-5,5,-5][i]);check(r.house,[-2,3,-2,-2,4,-5,1][i]);}
for(let k=0;k<12;k++){const t=f.R30_TERMS[k];for(let j=0;j<t.length;j++){const lo=j?t[j-1][1]:0;check(f.r30Dignities(k*30+lo,1)[3],t[j][0]);check(f.r30Dignities(k*30+t[j][1]-1/3600,1)[3],t[j][0]);}}
console.log(count+' assertions passed; boundary self-consistency, not independent historical table verification.');
