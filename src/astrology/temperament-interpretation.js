'use strict';
function interpret(data){
 const {scores:s,balance:b,status,mathematicalClass}=data;
 if(status==='unavailable'||!b||b.heat===null||b.moisture===null)return {available:false,text:'Her iki nitelik ekseninde yeterli veri olmadan yorum yapılamaz.'};
 const axis=(a,c,x,y)=>a===c?x+' ve '+y+' puanları eşit.':(a>c?x:y)+' karşıt niteliğinden '+Math.abs(a-c)+' puan fazla.';
 const heat=Math.abs(b.heat),moist=Math.abs(b.moisture);
 const dominant=heat===moist?(heat===0?'Belirgin matematiksel fark yok.':'İki eksenin oransal farkı eşit.'):(heat>moist?(b.heat>0?'Sıcaklık':'Soğukluk'):(b.moisture>0?'Nemlilik':'Kuruluk'))+' en belirgin matematiksel eğilimdir.';
 const library={Demevî:'Sıcak ve nemli nitelikler birlikte öne çıkıyor; geleneksel hava benzetmesi.',Safravî:'Sıcak ve kuru nitelikler birlikte öne çıkıyor; geleneksel ateş benzetmesi.',Balgamî:'Soğuk ve nemli nitelikler birlikte öne çıkıyor; geleneksel su benzetmesi.',Sevdavî:'Soğuk ve kuru nitelikler birlikte öne çıkıyor; geleneksel toprak benzetmesi.',Sıcak:'Yalnız ısı ekseninde sıcaklık üstün; nem ekseni eşit.',Soğuk:'Yalnız ısı ekseninde soğukluk üstün; nem ekseni eşit.',Nemli:'Yalnız nem ekseninde nemlilik üstün; ısı ekseni eşit.',Kuru:'Yalnız nem ekseninde kuruluk üstün; ısı ekseni eşit.',Mutedil:'Her iki eksende puanlar eşit; bu doğal sağlık dengesi anlamına gelmez.'};
 const hd=b.heat>0?'sıcaklık':'soğukluk',md=b.moisture>0?'nemlilik':'kuruluk';
 const profile=heat===moist?(heat===0?'İki eksen de eşit.':'İki eğilim aynı oransal farkla destekleniyor.'):(heat>moist?'Isı ekseni daha belirgin: '+hd+(moist?' birincil, '+md+' ikincil nitelik eğilimidir.':' öne çıkıyor; nem ekseni eşit.'):'Nem ekseni daha belirgin: '+md+(heat?' birincil, '+hd+' ikincil nitelik eğilimidir.':' öne çıkıyor; ısı ekseni eşit.'));
 const counter='Karşıt puanlar: '+(b.heat>0?'soğuk '+s.cold:b.heat<0?'sıcak '+s.hot:'ısı ekseni eşit')+'; '+(b.moisture>0?'kuru '+s.dry:b.moisture<0?'nemli '+s.wet:'nem ekseni eşit')+'. Bunlar hesap içindeki karşıt katkılardır; ikinci bir hılt veya tıbbi denge kanıtı değildir.';
 const fmt=x=>Math.abs(x).toFixed(2).replace('.',',');
 return {available:true,description:library[mathematicalClass],profile,counter,title:mathematicalClass+' mizaç eğilimi',text:axis(s.hot,s.cold,'Sıcaklık','Soğukluk')+' '+axis(s.wet,s.dry,'Nemlilik','Kuruluk')+' '+dominant,heat:fmt(b.heat),moisture:fmt(b.moisture),heatDirection:b.heat===0?'Eşit':b.heat>0?'Sıcaklık':'Soğukluk',moistureDirection:b.moisture===0?'Eşit':b.moisture>0?'Nemlilik':'Kuruluk',provisional:status==='provisional',historical:'İbn Sînâ, El-Kânûn fi’t-Tıb, I, s. 58–64: doğal denge, niteliklerin sayısal eşitliği değildir. Bu puanlar doğal veya kazanılmış tıbbi mizacı belirlemez.'};
}
function interpretElements(e,data,scope='shared'){
 if(!Array.isArray(e)||e.length!==4||e.some(v=>!Number.isFinite(v)||v<0)||!e.some(v=>v>0))return {available:false,text:'Element yorumu için yeterli veri yok.'};
 const [f,t,a,w]=e,total=f+t+a+w,names=['Ateş','Toprak','Hava','Su'];
 const max=Math.max(...e),leaders=names.filter((_,i)=>e[i]===max);
 const hot=f+a,cold=t+w,wet=a+w,dry=f+t;
 const axis=(x,y,l,r)=>x===y?l+' ve '+r+' eşit ('+x+' / '+y+').':(x>y?l:r)+' önde ('+x+' / '+y+').';
 const pairs=[[0,1,'ortak kuruluk; ısıda karşıtlık'],[0,2,'ortak sıcaklık; nemde karşıtlık'],[1,3,'ortak soğukluk; nemde karşıtlık'],[2,3,'ortak nemlilik; ısıda karşıtlık'],[0,3,'iki eksende karşıtlık'],[1,2,'iki eksende karşıtlık']];
 const relations=pairs.filter(([i,j])=>e[i]>0&&e[j]>0).sort((x,y)=>Math.min(e[y[0]],e[y[1]])-Math.min(e[x[0]],e[x[1]])).map(([i,j,k])=>names[i]+' ('+e[i]+') ve '+names[j]+' ('+e[j]+'): '+k+'.');
 const compare=(x,y,label)=>Math.sign(x)===Math.sign(y)?label+': yönler aynı.':!x||!y?label+': bir hesapta eşitlik var.':label+': yönler karşıt.';
 const comparison=data?.balance&&Number.isFinite(data.balance.heat)&&Number.isFinite(data.balance.moisture)?[compare(hot-cold,data.balance.heat,'Isı'),compare(wet-dry,data.balance.moisture,'Nem')].join(' '):'Mizaç karşılaştırması için yeterli veri yok.';
 return {available:true,title:scope==='C'?'C yönteminin element yorumu':'Bağımsız Element ve Nitelik modülü yorumu',text:'En yüksek element: '+leaders.join(' / ')+' (%'+(100*max/total).toFixed(1).replace('.',',')+'). '+axis(hot,cold,'Sıcaklık','Soğukluk')+' '+axis(wet,dry,'Nemlilik','Kuruluk'),relations,comparison,limitation:scope==='C'?'Aynı C yöntemi puanları kullanılır; bağımsız doğrulama değildir.':'Farklı ağırlık ve göstergeler kullanılır; sonuçlar birleştirilmez. Element ilişkileri geleneksel nitelik eşlemesidir, tıbbi çıkarım değildir.'};
}
function interpretContributions(data,labels={}){
 if(data.status==='unavailable'||!Array.isArray(data.contributions)||!data.balance)return {available:false,rows:[]};
 const totals=[0,0,0,0], rows=[];
 for(const r of data.contributions){
  if(!r.weight)continue;
  if(!Number.isInteger(r.weight)||r.weight<0||!Array.isArray(r.quality)||r.quality.length!==2||r.quality.some(v=>![-1,0,1].includes(v)))return {available:false,rows:[]};
  const [h,m]=r.quality, points=[Math.max(h,0),Math.max(-h,0),Math.max(m,0),Math.max(-m,0)].map(v=>v*r.weight);
  points.forEach((v,i)=>totals[i]+=v);
  const role=(v,b)=>!v?'katkı yok':!b?'eşit eksene katkı':Math.sign(v)===Math.sign(b)?'destekleyici':'karşıt';
  rows.push({id:r.id,label:labels[r.id]||r.id,points,heatRole:role(h,data.balance.heat),moistureRole:role(m,data.balance.moisture)});
 }
 if(totals.some((v,i)=>v!==data.scores[['hot','cold','wet','dry'][i]]))return {available:false,rows:[]};
 return {available:true,rows,totals};
}
function interpretRoles(data,labels={}){
 const c=interpretContributions(data,labels);if(!c.available)return {available:false,sections:[]};
 const groups=[['asc','Yükselen ve yöneticisi'],['ascAspect','Yükselen açıları'],['moon','Ay'],['moonAspect','Ay açıları'],['sun','Güneş'],['lord','Hâkim gezegen'],['other','Diğer göstergeler']];
 const group=id=>data.method==='C'?(/^C-(0|2)-/.test(id)?'asc':/^C-1-/.test(id)?'moon':/^C-3-/.test(id)?'sun':'other'):id==='asc'||id==='ruler'?'asc':id.startsWith('aspect-29-')?'ascAspect':id.startsWith('aspect-1-')?'moonAspect':id==='moon'||id==='moon-ruler-example'?'moon':id==='sun'?'sun':id==='lord'||id.startsWith('co-lord-')?'lord':'other';
 const sections=groups.map(([key,title])=>{const rows=c.rows.filter(r=>group(r.id)===key);const p=[0,0,0,0];rows.forEach(r=>r.points.forEach((v,i)=>p[i]+=v));const axis=(x,y,b,a,z)=>x===y?'net '+a.toLowerCase()+' / '+z.toLowerCase()+' farkı yok':(x>y?a:z)+' yönünde '+Math.abs(x-y)+' net puan'+(!b?' (genel eksen eşit)':Math.sign(x-y)===Math.sign(b)?' (genel eğilimi destekler)':' (genel eğilime karşıt)');return {key,title,points:p,count:rows.length,text:axis(p[0],p[1],data.balance.heat,'Sıcaklık','Soğukluk')+'; '+axis(p[2],p[3],data.balance.moisture,'Nemlilik','Kuruluk')+'.'};}).filter(s=>s.count);
 const planets=['Güneş','Ay','Merkür','Venüs','Mars','Jüpiter','Satürn'];
 const lordText=data.method==='C'?'C yönteminde ayrı hâkim gezegen katkısı yoktur.':data.lord===null?'Hâkim gezegen seçilmemiştir.':planets[data.lord]+' — '+(data.lordMode==='manual'?'manuel seçim':'sayısal ön aday')+'. Hâkim gezegen, baskın nitelikle aynı kavram değildir. Ayrı satır yoksa katkı ASC yöneticisiyle birleşmiş veya devre dışı olabilir.';
 return {available:true,sections,lordText,limitation:data.method==='C'?'C yönteminde burç nitelikleri kullanılır; Ay fazı ve mevsim ayrı hesaplanmaz.':'Gruplar mevcut hesap satırlarını açıklar; yeni puan eklenmez.'};
}
function interpretMixture(data){
 if(!data||data.status==='unavailable'||!data.scores||!data.balance)return {available:false};
 const {hot,cold,wet,dry}=data.scores;
 if([hot,cold,wet,dry].some(v=>!Number.isSafeInteger(v)||v<0)||!hot&&!cold||!wet&&!dry)return {available:false};
 const axes=[[hot,cold,'Sıcaklık','Soğukluk'],[wet,dry,'Nemlilik','Kuruluk']].map(([a,b,x,y])=>({difference:Math.abs(a-b),total:a+b,opposition:Math.min(a,b),text:a===b?x+' ve '+y+' eşit: '+a+' / '+b+'.':(a>b?x:y)+' önde: '+Math.max(a,b)+' / '+Math.min(a,b)+'; net fark '+Math.abs(a-b)+' puan. Karşıt katkı %'+(100*Math.min(a,b)/(a+b)).toFixed(2).replace('.',',')+'.'}));
 const h=hot-cold,m=wet-dry;
 const compare=BigInt(axes[0].difference)*BigInt(axes[1].total)-BigInt(axes[1].difference)*BigInt(axes[0].total);
 const shared=h&&m?(compare>0?(h>0?'Sıcaklık':'Soğukluk'):compare<0?(m>0?'Nemlilik':'Kuruluk'):null):null;
 const adjacent=shared?({'Sıcaklık':m>0?'Safravî':'Demevî','Soğukluk':m>0?'Sevdavî':'Balgamî','Nemlilik':h>0?'Balgamî':'Demevî','Kuruluk':h>0?'Sevdavî':'Safravî'}[shared]):null;
 const text=!h&&!m?'İki eksen de sayısal olarak eşit.':!h||!m?'Bir eksen eşit; tek nitelik yönü belirgin.':compare===0n?'İki eksenin oransal farkı eşit; birincil eksen seçilemez.':shared+' daha belirgin; diğer eksen daha düşük oransal fark gösteriyor.';
 return {available:true,axes,text,adjacent,adjacentText:adjacent?adjacent+' sınıfı '+shared.toLowerCase()+' niteliğini paylaşır; ancak bu, ikinci bir mizacın tespit edildiği anlamına gelmez.': 'İkincil bileşik mizaç atanmaz.',limitation:'Yakınlık için keyfî eşik kullanılmaz. Karşıt puanlar ortak gezegen veya hılt dağılımını kanıtlamaz. Sayısal eşitlik fizyolojik denge değildir.'};
}
function compareMethods(inputs){
 const rows=['A','B','C'].map(method=>{const d=inputs.find(x=>x.method===method);const valid=d&&['calculated','provisional'].includes(d.status)&&d.balance&&Number.isFinite(d.balance.heat)&&Number.isFinite(d.balance.moisture)&&d.mathematicalClass;return {method,valid:!!valid,status:d?.status||'unavailable',classification:valid?d.mathematicalClass:'Yetersiz veri',heat:valid?d.balance.heat:null,moisture:valid?d.balance.moisture:null};});
 const pairs=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const a=rows[i],b=rows[j];const axis=(x,y)=>Math.sign(x)===Math.sign(y)?'aynı yön':!x||!y?'bir eksen eşit':'karşıt yön';pairs.push({pair:a.method+' / '+b.method,text:!a.valid||!b.valid?'Karşılaştırılamaz.':(a.classification===b.classification?'Sınıf aynı.':'Sınıf farklı.')+' Isı: '+axis(a.heat,b.heat)+'; nem: '+axis(a.moisture,b.moisture)+'.'});}
 const complete=rows.every(r=>r.valid), count=new Set(rows.map(r=>r.classification)).size;
 return {rows,pairs,text:!complete?'Üç yöntem için yeterli veri yok.':count===1?'Üç yöntemde sınıf uyumu var.':count===2?'İki yöntemde sınıf uyumu var.':'Üç yöntem farklı sınıflar gösteriyor.',limitation:'A ve B aynı Lilly temelli motorun farklı orb profilleridir; C burç niteliklerine dayanır. Kayıtlı yöntem ağırlıkları kullanılır. Puanlar birleştirilmez; uyum bağımsız veya tıbbi doğrulama değildir.'};
}
function interpretCanon(data){
 const descriptions={Mutedil:'İki eksende sayısal eşitlik vardır. Tarihsel itidal, kişinin veya organın doğasına uygun dağılımdır; eşit puanla belirlenemez.',Sıcak:'Isı ekseninde sıcaklık üstün; tarihsel benzerlik tek nitelikli sıcak sapmadır.',Soğuk:'Isı ekseninde soğukluk üstün; tarihsel benzerlik tek nitelikli soğuk sapmadır.',Kuru:'Nem ekseninde kuruluk üstün; tarihsel benzerlik tek nitelikli kuru sapmadır.',Nemli:'Nem ekseninde nemlilik üstün; tarihsel benzerlik tek nitelikli nemli sapmadır.',Safravî:'Sıcak ve kuru yönler birlikte öne çıkar.',Sevdavî:'Soğuk ve kuru yönler birlikte öne çıkar.',Demevî:'Sıcak ve nemli yönler birlikte öne çıkar.',Balgamî:'Soğuk ve nemli yönler birlikte öne çıkar.'};
 const b=data?.balance;
 if(!['calculated','provisional'].includes(data?.status)||!Number.isFinite(b?.heat)||!Number.isFinite(b?.moisture)||!Object.hasOwn(descriptions,data.mathematicalClass))return {available:false,text:'Tarihsel sınıf benzetmesi için yeterli astrolojik veri yok.'};
 const kind=!b.heat&&!b.moisture?'Sayısal eşitlik':!b.heat||!b.moisture?'Tek nitelik yönü':'İki nitelik yönü';
 return {available:true,kind,text:descriptions[data.mathematicalClass],context:'İbn Sînâ basit sapmaları bir, bileşik sapmaları iki karşıt nitelik ekseninde doğal dengeye göre tanımlar. Doğal denge bireye ve organa göre değişir.',limit:'Astrolojik puanlar doğal veya kazanılmış mizacı, hastalığı ya da tedavi ihtiyacını belirlemez. Bu bölüm tarihsel benzetmedir.',source:'El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 58 §30–31; s. 63 §38–39.'};
}
function interpretAcquired(data){
 const valid=['calculated','provisional'].includes(data?.status)&&typeof data.mathematicalClass==='string';
 return {title:'Doğuştan ve kazanılmış mizaç',astro:valid?'Astrolojik sınıf: '+data.mathematicalClass+'. Bu, doğuştan gelen tıbbi mizacın ölçümü değildir.':'Astrolojik sonuç mevcut değil; tarihsel bilgi yine okunabilir.',innate:'İbn Sînâ, önceki gözlem ölçütlerinin çoğunu doğuştan gelen mizaca bağlar (s. 273).',acquired:'Sonradan kazanılan itidal dışı durumları ayrı inceler (s. 274, §493).',observations:['Bedensel işlevlerde değişimler','Kişinin hissettiği belirtiler','Fiziksel görünümde sonradan oluşan değişimler','Besin ve ilaçlarla ilişki (tarihsel yaklaşım)','Hava ve mevsimle ilişki'],conclusion:'Doğum haritası, kişinin geçmiş ve güncel fizyolojik durumunu karşılaştırmaz. Kazanılmış mizaç değişimi hesaplanamaz; gözlem başlıkları tanı testi değildir.',source:'El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 273–274, §492–493.'};
}
function canonObservations(){
 const rows=[
 ['Dokunma','Sıcaklık, sertlik, yumuşaklık ve tırnakların durumu.','§465–466','Kaynak, dış ortam ve başka etkenlerin ayırt edilmesini ister; tek özellik yeterli değildir.'],
 ['Kas, et ve yağ','Kas gelişimi ve yağ dokusunun tarihsel değerlendirilmesi.','§467–469','Vücut kompozisyonu tek başına mizaç veya sağlık göstergesi değildir.'],
 ['Saç','Büyüme hızı, miktar, doku, biçim ve renk.','§470–473','Kaynakta sıcaklık ve kurulukla ilişkiler tartışılır; saçtan sağlık sonucu çıkarılmaz.'],
 ['Ten rengi','Tarihsel renk gözlemleri.','IV. grup','Ten rengi üzerinden kişilik veya sağlık sınıflandırması yapılmaz.'],
 ['Vücut yapısı','Beden biçimi ve oranları.','V. grup','Beden biçimi tıbbi mizaç ölçümü değildir.'],
 ['Etkilenme hızı','Dış etkilere verilen tepkiler.','VI. grup','Tepkiler çevre ve koşullardan etkilenebilir.'],
 ['Uyku ve uyanıklık','Uyku ile uyanıklık arasındaki ilişki.','§487','Tarihsel metin uyku baskınlığını soğuk-nemli, uyanıklığı sıcak-kuru ile ilişkilendirir; bu klinik tanı değildir.'],
 ['Bedensel işlevler','İşlevlerin hızı ve düzeni.','§488–490','Kaynak, sıcaklığın her zaman hızlanma anlamına gelmediğini ve yerel nedenleri de tartışır.'],
 ['Boşaltım','Atıkların ve salgıların tarihsel gözlemi.','§491','Metin ısı ekseniyle ilişkiler kurar; modern laboratuvar değerlendirmesinin yerine geçmez.'],
 ['Ruhsal işlevler','Duygular, zihinsel faaliyetler ve hareketler.','§492','Tarihsel ilişkilendirmeler kişilik veya ruh sağlığı testi değildir.']];
 return {title:'On tarihsel mizaç gözlem ölçütü',rows:rows.map(([title,text,locator,limit],i)=>({id:i+1,title,text,locator,limit})),source:'El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 264–273, §465–492, I–X. gruplar.',limit:'Eğitim amaçlı tarihsel kütüphane. Puanlama, tanı, tedavi önerisi veya astrolojik sonuçla birleştirme yapılmaz.'};
}
function compareTemperamentShift(from,to){
 const classes={Mutedil:[0,0],Sıcak:[1,0],Soğuk:[-1,0],Nemli:[0,1],Kuru:[0,-1],Safravî:[1,-1],Sevdavî:[-1,-1],Demevî:[1,1],Balgamî:[-1,1]};
 if(!Object.hasOwn(classes,from)||!Object.hasOwn(classes,to))return {available:false,text:'Geçersiz sınıf.'};
 const a=classes[from],b=classes[to],d=b.map((v,i)=>v-a[i]);
 const axis=(i,positive,negative)=>d[i]===0?'Sınıf yönü korunuyor.':(d[i]>0?positive:negative)+' yönüne geçiş. '+(a[i]===0?'Eşitlikten ayrılma.':b[i]===0?'Sayısal eşitliğe dönüş.':'Karşıt yöne geçiş.');
 const count=d.filter(Boolean).length;
 return {available:true,from,to,count,heat:axis(0,'Sıcaklık','Soğukluk'),moisture:axis(1,'Nemlilik','Kuruluk'),text:['Sınıf yönleri aynı; puanların değişmediği söylenemez.','Tek eksende sınıf yönü değişiyor.','İki eksende sınıf yönü değişiyor.'][count],limit:'Bu, seçilen matematiksel sınıfların karşılaştırmasıdır. Değişimin büyüklüğü, nedeni, zamanı veya fizyolojik mizaç kayması belirlenemez.'};
}
function compareTemperamentScores(from,to){
 const keys=['hot','cold','wet','dry'];
 const valid=s=>s&&keys.every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.hot+s.cold>0&&s.wet+s.dry>0&&Number.isSafeInteger(s.hot+s.cold)&&Number.isSafeInteger(s.wet+s.dry);
 if(!valid(from)||!valid(to))return {available:false,text:'Her iki durumda da dört geçerli, negatif olmayan tam sayı puanı ve her eksende en az bir puan gerekli.'};
 const axis=(p,q,positive,negative)=>{
 const x=(from[p]-from[q])/(from[p]+from[q])*100,y=(to[p]-to[q])/(to[p]+to[q])*100;
 const cross=BigInt(to[p]-to[q])*BigInt(from[p]+from[q])-BigInt(from[p]-from[q])*BigInt(to[p]+to[q]);
 const direction=cross===0n?0:cross>0n?1:-1,delta=direction===0?0:y-x;
 const state=Math.sign(x)!==Math.sign(y)?(y===0?'Sayısal eşitliğe dönüş.':x===0?'Sayısal eşitlikten ayrılma.':'Karşıt sınıf yönüne geçiş.'):direction===0?'Oransal fark aynı.':Math.abs(y)>Math.abs(x)?'Mevcut yön güçleniyor.':'Mevcut yön zayıflıyor.';
 return {before:x,after:y,delta,direction,text:(direction===0?'Oransal değişim yok.':(direction>0?positive:negative)+' yönünde değişim. '+state)};
 };
 const heat=axis('hot','cold','Sıcaklık','Soğukluk'),moisture=axis('wet','dry','Nemlilik','Kuruluk');
 const cls=(h,m)=>[['Sevdavî','Soğuk','Balgamî'],['Kuru','Mutedil','Nemli'],['Safravî','Sıcak','Demevî']][Math.sign(h)+1][Math.sign(m)+1];
 const beforeClass=cls(heat.before,moisture.before),afterClass=cls(heat.after,moisture.after);
 return {available:true,heat,moisture,beforeClass,afterClass,text:beforeClass===afterClass?'Sınıf aynı; eksen farkları ayrıca değerlendirilir.':'Matematiksel sınıf değişti.',limit:'Yalnız aynı yöntem ve ağırlıklarla üretilen puanları karşılaştırın. Yüzde puan farkı klinik şiddet, hastalık veya fizyolojik değişim ölçüsü değildir.'};
}
function canonShiftRelations(){
 const source='El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 63–64, §38–43.';
 return {title:'Mizaç değişimlerinin tarihsel ilişkileri',source,rows:[
 {from:'Sıcak',to:'Safravî',text:'Aşırı sıcaklığın kuruluğu artırdığı anlatılır.',locator:'§39, s. 63'},
 {from:'Soğuk',to:'Balgamî',text:'Aşırı soğukluğun dış kaynaklı nem birikimiyle nemliliğe yol açtığı anlatılır.',locator:'§39, s. 63'},
 {from:'Nemli',to:'Balgamî',text:'Aşırı nemlilikte soğukluğun kuruluğa göre daha çabuk ortaya çıktığı belirtilir.',locator:'§39, s. 63'},
 {from:'Kuru',to:'Sevdavî',text:'Kuruluk çok büyük değilse tek nitelikli durum uzun süre kalabilir; metin sonunda soğukluk gelişebileceğini belirtir.',locator:'§39, s. 63–64'}],
 compound:'§40: Dört bileşik sapma iki ayrı eksende tanımlanır; aynı eksenin iki karşıt yönü eşzamanlı sapma olarak kabul edilmez.',
 causes:'§41–43: Tarihsel kuram, maddeden bağımsız nitelik değişimleri ile bedensel sıvılara bağlanan değişimleri ayırır; sekiz tür böylece on altı alt türe ayrılır. Maddeyle ilişkili biçimlerde dışarıdan giriş ve dokuda tutulma tartışılır.',
 limit:'Bu tarihsel açıklamalar modern fizyolojik mekanizma, tanı, tedavi veya kişisel tahmin değildir. Astrolojik puanlardan neden, süre, hılt miktarı veya gelecekteki mizaç çıkarılmaz.'};
}
function canonOrgans(){
 const rows=[['Kalp','Sıcak','Görece kuru','s. 60, 66 §47'],['Beyin','Görece soğuk','Görece nemli','s. 60'],['Karaciğer','Sıcak','Nemli','s. 60, 66 §47'],['Kemik','Soğuk','Kuru','s. 60, 66 §48'],['Kan','Sıcak','Belirtilmedi','s. 66 §47'],['Et dokusu','Sıcak','Belirtilmedi','s. 66 §47'],['Kas','Etten daha serin','Belirtilmedi','s. 66 §47'],['Dalak','Kastan daha serin','Belirtilmedi','s. 66 §47'],['Böbrek','Dalaktan daha serin','Belirtilmedi','s. 66 §47'],['Atardamar duvarı','Sıcaklık sıralamasında','Belirtilmedi','s. 66 §47'],['Toplardamar duvarı','Sıcaklık sıralamasında','Belirtilmedi','s. 66 §47'],['Sinir','Soğukluk sıralamasında','Belirtilmedi','s. 66 §48'],['Akciğer','Doğrulama bekliyor','Doğrulama bekliyor','Bu pasajlarda belirtilmedi'],['Mide','Doğrulama bekliyor','Doğrulama bekliyor','Bu pasajlarda belirtilmedi']];
 return {rows,source:'İbn Sînâ, El-Kânûn fi’t-Tıb, Cilt I, İngilizce nüsha, basılı s. 60 ve 66.',limit:'Nitelikler tarihsel ve görelidir; organ sıcaklığı ölçümü, hastalık tanısı veya astrolojik organ riski değildir. Belirtilmedi ifadesi denge anlamına gelmez.'};
}
function canonOrganRanks(){
 const groups=[
 {quality:'Sıcaklık',source:'s. 66 §47',status:'verified',items:['Pneuma ve kalp','Kan','Karaciğer','Et dokusu','Kaslar','Dalak','Böbrekler','Atardamar duvarı','Toplardamar duvarı','Avuç ve taban derisi']},
 {quality:'Soğukluk',source:'s. 66 §48',status:'verified',items:['Balgam','Saç','Kemik','Kıkırdak','Bağlar','Tendonlar','Zarlar','Sinirler','Omurilik','Beyin','Yağ dokusu','Yağlı sıvı','Deri']},
 {quality:'Nemlilik',source:'s. 67 §49 (Galen)',status:'verified',items:['Balgam','Kan','Yağlı sıvı','Yağ dokusu','Beyin','Omurilik','Meme ve testisler','Akciğer','Karaciğer','Dalak','Böbrekler','Kaslar','Deri']},
 {quality:'Kuruluk',source:'s. 67–68 §50',status:'verified',items:['Saç','Kemik','Kıkırdak','Bağlar','Tendonlar','Seröz zarlar','Atardamarlar','Toplardamarlar','Motor sinirler','Kalp','Duyu sinirleri','Deri']}];
 return {groups,context:'İbn Sînâ §49: Karaciğer zatî olarak akciğerden daha nemlidir; Galen sıralamasındaki akciğer nemi sonradan kazanılan nemle açıklanır. §50 motor ve duyu sinirlerini ayrı değerlendirir.',limit:'Sıra numarası mizaç derecesi veya klinik ölçüm değildir. Eksik kayıt mutedil değildir.'};
}
function searchOrganRanks(query=''){
 const q=String(query).trim().toLocaleLowerCase('tr');
 return canonOrganRanks().groups.map(g=>({...g,rows:g.items.map((name,i)=>({name,rank:i+1})).filter(r=>r.name.toLocaleLowerCase('tr').includes(q))}));
}
function compareOrganClass(cls,organ){
 const classes={Mutedil:[0,0],Sıcak:[1,0],Soğuk:[-1,0],Nemli:[0,1],Kuru:[0,-1],Safravî:[1,-1],Sevdavî:[-1,-1],Demevî:[1,1],Balgamî:[-1,1]};
 const organs={Kalp:[1,-1],Beyin:[-1,1],Karaciğer:[1,1],Kemik:[-1,-1],Kan:[1,null],'Et dokusu':[1,null],Akciğer:[null,null],Mide:[null,null]};
 if(!Object.hasOwn(classes,cls)||!Object.hasOwn(organs,organ))return {available:false,rows:[]};
 const rows=classes[cls].map((v,i)=>{const o=organs[organ][i],names=i?['Kuru','Nemli']:['Soğuk','Sıcak'];return {axis:i?'Nem':'Isı',general:v===0?'Sayısal eşitlik':names[v>0?1:0],organ:o===null?'Doğrulanmadı':names[o>0?1:0],relation:o===null?'Karşılaştırılamaz':v===0?'Genel eksen eşit':v===o?'Ortak yön':'Karşıt yön'};});
 return {available:true,rows,source:'El-Kânûn fi’t-Tıb I, s. 60, 66 §47–48; s. 67 §49.',limit:'Göreli tarihsel organ niteliği ile astrolojik sınıf karşılaştırılır. Ortak veya karşıt yön organ sağlığı, risk, denge veya tedavi ihtiyacı göstermez.'};
}
function compareOrganTransfer(data,organ){
 if(!data||!['A','B','C'].includes(data.method)||!['calculated','provisional'].includes(data.status)||!Number.isFinite(data.balance?.heat)||!Number.isFinite(data.balance?.moisture)||!data.scores||['hot','cold','wet','dry'].some(k=>!Number.isFinite(data.scores[k])||data.scores[k]<0)||data.warnings?.includes('missing-contributions'))return {available:false,text:'Geçerli ve eksiksiz mizaç hesabı gerekli.'};
 const r=compareOrganClass(data.mathematicalClass,organ);if(!r.available)return {available:false,text:'Organ veya sınıf geçersiz.'};
 const i=interpret(data);
 const ranks=canonOrganRanks().groups.flatMap(g=>g.items.map((name,j)=>({name,rank:j+1,quality:g.quality,source:g.source}))).filter(x=>x.name===organ||(organ==='Kalp'&&x.name==='Pneuma ve kalp'));
 const common=r.rows.filter(x=>x.relation==='Ortak yön').map(x=>x.general),opposite=r.rows.filter(x=>x.relation==='Karşıt yön').map(x=>x.general);
 const explanation=(common.length?'Ortak yön: '+common.join(', ')+'. ':'')+(opposite.length?'Karşıt genel yön: '+opposite.join(', ')+'. ':'')+(r.rows.some(x=>x.relation==='Karşılaştırılamaz')?'Eksik doğal nitelik nedeniyle yorum sınırlıdır. ':'')+'Ortak yön aşırılık, karşıt yön eksiklik anlamına gelmez.';
 const context=organ==='Akciğer'||organ==='Karaciğer'?canonOrganRanks().context:'Organın doğal niteliği genel astrolojik puanlarla değiştirilmez.';
 return {...r,method:data.method,classification:data.mathematicalClass,profile:i.profile,provisional:i.provisional,ranks,explanation,context};
}
module.exports={searchOrganRanks,compareOrganTransfer,compareOrganClass,canonOrganRanks,canonOrgans,canonShiftRelations,compareTemperamentScores,compareTemperamentShift,canonObservations,interpretAcquired,interpretCanon,compareMethods,interpret,interpretElements,interpretContributions,interpretRoles,interpretMixture};
