const a=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),m=require('../src/astrology/lilly-temperament.js');
let n=0;const eq=(x,y)=>{a.deepEqual(x,y);n++};
const s=fs.readFileSync('src/ui/app.js','utf8'),html=fs.readFileSync('www/index.html','utf8');
const c=vm.createContext({});vm.runInContext(s.slice(0,s.indexOf('// app.js')),c);
for(const profile of ['A','B'])for(let i=0;i<7;i++){
 const p=[120,210,110,100,90,70,280];p[29]=0;p[10]=15;p[i]=null;
 const rows=m.chartRows(p,4,3,profile,Array(9).fill(2));eq(rows.find(r=>r.id===`planet-missing-${i}`).quality,null);eq(m.score(rows).result,'Yetersiz veri');
 eq(JSON.parse(vm.runInContext(`JSON.stringify(medLillyR.chartRows(${JSON.stringify(p)},4,3,${JSON.stringify(profile)},Array(9).fill(2)))`,c)),rows);
}
const prefs=s.slice(s.indexOf('let medPrefs='),s.indexOf('$("medOrb").value=medPrefs.method'));
let stored=JSON.stringify({method:'A',lord:'-1'});const pc=vm.createContext({localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v}}});vm.runInContext(prefs,pc);eq(vm.runInContext('medPrefs.lord',pc),'-1');vm.runInContext('saveMedPrefs()',pc);eq(JSON.parse(stored).lord,'-1');eq(html.includes(s),true);eq(s.split('Doğum saati doğrulanmamış; sonuç geçici.').length-1,2);eq(s.includes('C modern basit puanlama tercihidir'),true);
console.log(`AO18: ${n} assertions passed; source checks for UI warnings, no browser interaction`);
