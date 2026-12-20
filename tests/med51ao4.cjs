const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('src/ui/app-part-3873.js','utf8');const f=vm.runInNewContext(s.slice(s.indexOf('function classicalAccidentalV'),s.indexOf('function classicalContactsW'))+';classicalAccidentalV');
const a=[186+37/60,61+44/60,183+34/60,186+54/60,120+54/60,261+55/60,39+2/60];
// Speeds are synthetic representatives of Lilly's printed swift/slow and direct/retrograde categories, not historical ephemeris values.
const speeds=[1.1,14,1.1,1.1,.6,.1,-.01];
const expected=[[0,2,0,0],[0,2,-2,5],[4,2,-2,-5],[4,2,2,5],[4,2,2,5],[4,2,-2,5],[-5,-2,2,5]];
let count=0;for(let i=0;i<7;i++){const r=f(i,a,speeds);console.log(i,[r.motion,r.pace,r.orientation,r.solar], 'expected',expected[i]); for(const [k,key] of ['motion','pace','orientation','solar'].entries()){if(i===2&&key==='orientation')continue;assert.equal(r[key],expected[i][k]);count++;}}
for(const base of [0,30,186+37/60,359.9])for(const sign of [-1,1]){for(const [offset,want] of [[17/60,5],[17/60+1/3600,Math.floor(base/30)===Math.floor(((base+sign*(17/60+1/3600))%360+360)%360/30)?-5:-4]]){const p=[base,0,((base+sign*offset)%360+360)%360];assert.equal(f(2,p,[1,13,1]).solar,want);count++;}}
console.log(count+' component assertions passed; synthetic speeds; Mercury orientation omitted from historical table.');
