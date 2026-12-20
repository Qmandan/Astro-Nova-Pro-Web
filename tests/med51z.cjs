const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),m=require('../src/astrology/lilly-temperament.js');
const s=fs.readFileSync('src/ui/app.js','utf8');const ui=vm.runInNewContext(s.slice(0,s.indexOf('const elementIdsF'))+';medLillyR');
const p=[120,210,110,100,40,70,280];p[29]=0;
for(const profile of ['A','B'])for(const lord of [-1,0,4])a.equal(JSON.stringify(ui.chartRows(p,4,lord,profile)),JSON.stringify(m.chartRows(p,4,lord,profile)));
a.equal(m.chartRows([], -1,-1).find(r=>r.id==='ruler').weight,1);
a.equal(m.score(m.chartRows([], -1,-1)).result,'Yetersiz veri');
a.equal(m.chartRows(p,4,4).find(r=>r.id==='ruler').weight,3);
a.ok(fs.readFileSync('www/index.html','utf8').includes(s));
console.log('MED51Z: 10 assertions OK');
