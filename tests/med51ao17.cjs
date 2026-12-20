const a=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),m=require('../src/astrology/lilly-temperament.js');
const s=fs.readFileSync('src/ui/app.js','utf8'),html=fs.readFileSync('www/index.html','utf8');let n=0;const eq=(x,y)=>{a.deepEqual(x,y);n++};
const c=vm.createContext({});vm.runInContext(s.slice(0,s.indexOf('// app.js')),c);
const run=x=>JSON.parse(vm.runInContext('JSON.stringify('+x+')',c));
for(const [v,r] of [[[1,0,0,0],'Safravî'],[[0,1,0,0],'Sevdavî'],[[0,0,1,0],'Demevî'],[[0,0,0,1],'Balgamî'],[[1,0,1,0],'Sıcak'],[[0,1,0,1],'Soğuk'],[[0,0,1,1],'Nemli'],[[1,1,0,0],'Kuru'],[[1,1,1,1],'Mutedil'],[[0,0,0,0],'Yetersiz veri']]){eq(run(`medTemperScore(${JSON.stringify(v)})`).result,r);const rows=v.map((weight,i)=>({quality:m.signQuality(i*30),weight}));eq(m.score(rows).result,r);eq(run(`medLillyR.score(${JSON.stringify(rows)})`),m.score(rows));}
for(let k=0;k<12;k++){const r=run(`elementTallyF([[${k},3]])`);eq(r.e[k%4],3);eq(r.m[k%3],3);eq(r.total,3);}
eq(run('elementTallyF([[-1,1]])').missing,true);eq(run('elementTallyF([[-1,0]])').missing,false);eq(html.includes(s),true);
const prefs=s.slice(s.indexOf('let medPrefs='),s.indexOf('$("medOrb").value=medPrefs.method'));
let stored=JSON.stringify({method:'B',weights:{A:{asc:2},B:{asc:0,bad:-1,decimal:1.5,huge:1001},C:{0:4}},extended:true,lord:'3'});
const pc=vm.createContext({localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v}}});vm.runInContext(prefs,pc);const read=()=>JSON.parse(vm.runInContext('JSON.stringify(medPrefs)',pc));eq(read(),{method:'B',weights:{A:{asc:2},B:{asc:0},C:{0:4}},extended:true,lord:'3'});vm.runInContext('medPrefs.weights[medPrefs.method]={};saveMedPrefs()',pc);eq(JSON.parse(stored).weights,{A:{asc:2},B:{},C:{0:4}});vm.runInContext('medPrefs.method="C";saveMedPrefs()',pc);eq(JSON.parse(stored).method,'C');eq(JSON.parse(stored).weights.C,{'0':4});
console.log(`AO17: ${n} assertions passed; actual UI functions and mocked storage, not browser events`);
