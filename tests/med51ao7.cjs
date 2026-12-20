const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('src/ui/app-part-3873.js','utf8');
const a=[186+37/60,61+44/60,183+34/60,186+54/60,120+54/60,261+55/60,39+2/60];
const houses=[8,5,8,8,7,12,3],speeds=[1.1,14,1.1,1.1,.6,.1,-.01];
const ctx={rulers:[4,3,2,1,0,2,3,4,5,6,6,5],r29Valid:x=>Number.isFinite(x)&&x>=0&&x<360,classicalHousePoints:()=>({houses})};
const f=vm.runInNewContext(s.slice(s.indexOf('const R30_TERMS='),s.indexOf('function r30Reception'))+'\n'+s.slice(s.indexOf('function classicalAccidentalV'),s.indexOf('function classicalMatrixTotals'))+'\n;classicalLordCandidateU',ctx);
const r=f(a,1,speeds,{}),ref=require('./fixtures/lilly-1616-asalet.json');
const rows=r.rows.map((x,i)=>({name:ref.planets[i].name,reference:ref.planets[i].net,...x,delta:x.total-ref.planets[i].net}));
console.log(JSON.stringify({rows,candidates:r.candidates,selected:r.selected},null,2));
for(const x of rows)assert.equal(x.total,x.essential+x.house+x.motion+x.pace+x.orientation+x.solar+x.aspects+x.nodes+x.fixed);
assert.equal(r.selected,-1);assert.ok(rows.every(x=>!x.contactsComplete));

assert.equal(rows[1].enclosure,null);assert.equal(rows[1].total,3);assert.equal(rows[3].reception,null);assert.equal(rows[3].total,18);assert.equal(rows[6].total,-4);console.log("AO7: relation scores excluded");
