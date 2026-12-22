'use strict';
const $=id=>document.getElementById(id);
const chart=$('workspace').querySelector('.chart'), frame=$('nativeRuntime'), settings=$('inlineSettings');
const norm=s=>String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,fn,cls)=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b};
const api=()=>frame.contentWindow.AstroNative, nativeDoc=()=>frame.contentDocument;
let selected='A', editingSlot='A', slots={A:null,B:null}, apiReady=false, currentSettings='', currentCategory='', analysis='Konumlar', currentModule='', currentPage=0, frameObserver, mirrorState=null, updating=false;
function fail(e){$('pwaSettings').hidden=true;delete $('detail').dataset.nativeModal;const p=el('p',e?.message||String(e),'muted');$('detailTitle').textContent='İşlem gerçekleştirilemedi';$('detailContent').replaceChildren(p);if(!$('detail').open)$('detail').showModal()}
function safe(fn){try{if(!apiReady)throw Error('Hesaplama motoru henüz hazır değil.');return fn()}catch(e){fail(e)}}
function compactHeader(){const h=document.querySelector('header'),bar=document.querySelector('.personbar'),right=el('div'),buttons=el('div');right.id='compactRight';buttons.id='compactButtons';buttons.append($('personA'),$('personB'),$('theme'));right.append(buttons,bar);h.append(right);$('personInfoDetails').hidden=false;h.querySelector('.brand small').textContent='';$('personInfoOpen').onclick=()=>openPeople();$('personName').onclick=()=>openPeople();$('personInfoToggle').onclick=()=>{$('personInfoDetails').hidden=!$('personInfoDetails').hidden}}
compactHeader();
function setTheme(mode,persist=true){document.body.classList.toggle('light',mode==='light');$('theme').textContent=mode==='light'?'☾':'☀';if(persist)try{localStorage.setItem('anDesignTheme',mode)}catch{}}
try{setTheme(localStorage.getItem('anDesignTheme')==='light'?'light':'dark')}catch{}
$('theme').onclick=()=>setTheme(document.body.classList.contains('light')?'dark':'light');
function setTextIfChanged(node,value){if(node.textContent!==value)node.textContent=value;}
function status(s=api().presentationState()){setTextIfChanged($('screenTitle'),({0:'Doğum Haritası',1:'Transit',2:'Çift Harita',4:'Üçlü Harita'})[s.mode]||'Harita');setTextIfChanged($('personInfoOpen'),s.name&&s.name!=='Adsız kişi'?s.name:'Kişi '+selected);setTextIfChanged($('personInfoDetails'),[s.p.date,s.p.time,s.p.place,'UTC'+s.p.zone].join(' · '));$('personA').classList.toggle('active',selected==='A');$('personB').classList.toggle('active',selected==='B')}
let lastChartControls="";
let chartMarkup='',ignoreChartClick=0,chartSource=null,chartSourceWatch=null,chartSourceDirty=true;
function chartChanged(svg){
 if(chartSource!==svg){chartSourceWatch?.disconnect();chartSource=svg;chartSourceDirty=true;chartSourceWatch=new frame.contentWindow.MutationObserver(()=>{chartSourceDirty=true});chartSourceWatch.observe(svg,{childList:true,subtree:true,attributes:true,characterData:true});}
 if(chartSourceWatch.takeRecords().length)chartSourceDirty=true;
 if(!chartSourceDirty&&chart.querySelector('svg'))return false;
 chartSourceDirty=false;const markup=svg.outerHTML;if(chartMarkup===markup&&chart.querySelector('svg'))return false;chartMarkup=markup;return true;
}
function showPointInfo(index,overlay=false){safe(()=>{if(overlay)api().inspectOverlay(index);else api().inspect(index);refreshChart();const doc=nativeDoc();if(doc.getElementById('modal').open||doc.getElementById('minorCard').open){syncModal();return}const info=api().inspector();const d=detailForm('Gösterge bilgisi');mirror(info,d,'point-info');const root=d.querySelector('#native-ui-inspector');if(root)root.hidden=false})}
function refreshChart(){if(!apiReady)return;const svg=nativeDoc().querySelector('#wheel svg');if(!svg)return;if(chartChanged(svg)){const copy=svg.cloneNode(true);chart.replaceChildren(copy);copy.addEventListener('click',e=>{if(Date.now()<ignoreChartClick)return;const p=e.target.closest('[data-i],[data-overlay]');if(!p)return;const k=p.getAttribute('data-i');if(k!==null&&/^\d+$/.test(k))showPointInfo(+k);else if(p.hasAttribute('data-overlay'))showPointInfo(+p.getAttribute('data-overlay'),true)})}applyPan();const state=api().presentationState();status(state);renderChartControls(state);updateZoomButtons()}
function updateZoomButtons(){const z=visualZoom;$('zoomOut').disabled=z<=.7;$('zoomIn').disabled=z>=5;$('zoomReset').disabled=z===1}
let visualZoom=1;function changeZoom(value){safe(()=>{visualZoom=Math.max(.7,Math.min(5,value));if(visualZoom<=1){panX=0;panY=0}applyPan();updateZoomButtons()})}
$('zoomOut').onclick=()=>changeZoom(visualZoom-.25);$('zoomIn').onclick=()=>changeZoom(visualZoom+.25);$('zoomReset').onclick=()=>changeZoom(1);
let pinch=null,pinchFrame=0,pinchValue=1,drag=null,panX=0,panY=0;
function applyPan(){const svg=chart.querySelector('svg');if(!svg)return;const z=visualZoom,limitX=chart.clientWidth*Math.max(0,z-1)/2,limitY=chart.clientHeight*Math.max(0,z-1)/2;panX=Math.max(-limitX,Math.min(limitX,panX));panY=Math.max(-limitY,Math.min(limitY,panY));chart.dataset.zoom=String(z);if(z===1&&!panX&&!panY){const original=nativeDoc().querySelector('#wheel svg');const style=original?.getAttribute('style');if(style==null)svg.removeAttribute('style');else if(svg.getAttribute('style')!==style)svg.setAttribute('style',style);return}if(z!==1)svg.style.scale=String(z);else svg.style.removeProperty('scale');if(panX||panY)svg.style.translate=panX+'px '+panY+'px';else{svg.style.removeProperty('translate');if(!svg.getAttribute('style'))svg.removeAttribute('style')}}
const touchDistance=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
chart.addEventListener('touchstart',e=>{if(!apiReady)return;if(e.touches.length===2){e.preventDefault();drag=null;pinch={distance:touchDistance(e),zoom:visualZoom};ignoreChartClick=Date.now()+500;}else if(e.touches.length===1&&visualZoom>1){drag={x:e.touches[0].clientX,y:e.touches[0].clientY,px:panX,py:panY}}},{passive:false});
chart.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2){e.preventDefault();pinchValue=pinch.zoom*touchDistance(e)/Math.max(1,pinch.distance);ignoreChartClick=Date.now()+500;if(!pinchFrame)pinchFrame=requestAnimationFrame(()=>{pinchFrame=0;changeZoom(pinchValue)})}else if(drag&&e.touches.length===1){const dx=e.touches[0].clientX-drag.x,dy=e.touches[0].clientY-drag.y;if(!drag.axis){if(Math.hypot(dx,dy)<6)return;drag.axis=!$('workspace').classList.contains('anp-fullscreen')&&!document.fullscreenElement&&Math.abs(dy)>Math.abs(dx)?'vertical':'pan'}if(drag.axis==='vertical')return;if(e.cancelable)e.preventDefault();panX=drag.px+dx;panY=drag.py+dy;applyPan();ignoreChartClick=Date.now()+500}},{passive:false});
for(const type of ['touchend','touchcancel'])chart.addEventListener(type,e=>{if(e.touches.length<2)pinch=null;drag=null});

function dateTimeKind(input){
 if(!(input instanceof HTMLInputElement)||!['text','tel','search',''].includes(input.type))return '';
 const hint=[input.name,input.id,input.placeholder,input.getAttribute('aria-label')||''].join(' ').toLowerCase();
 if(/offset|zone|utc|saat dilimi|orb|duration|step/.test(hint))return '';
 if(/gg[./-]aa|dd[./-]mm|date|tarih/.test(hint))return 'date';
 if(/ss:dd|hh:mm|(?:^|[\s_-])(?:time|tt|saat)(?:$|[\s_-])/.test(hint))return 'time';
 return '';
}
function normalizeDateTime(value,kind){
 const v=value.trim();let a;
 if(kind==='date'){
  a=/^(\d{2})(\d{2})(\d{4})$/.exec(v)||/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(v);
  if(!a)return null;
  const [,d,m,y]=a,day=+d,month=+m,year=+y,leap=year%4===0&&(year%100!==0||year%400===0);
  if(month<1||month>12||day<1||day>[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][month-1])return null;
  return d.padStart(2,'0')+'.'+m.padStart(2,'0')+'.'+y;
 }
 a=/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(v)||/^(\d{1,2})(\d{2})(\d{2})?$/.exec(v);
 if(!a||+a[1]>23||+a[2]>59||+(a[3]||0)>59)return null;
 return a[1].padStart(2,'0')+':'+a[2]+':'+(a[3]||'00');
}
function formatDateTimeField(input,validate=true){
 const kind=dateTimeKind(input);if(!kind)return true;
 if(!input.value.trim()){input.setCustomValidity('');return true}
 const normalized=normalizeDateTime(input.value,kind);
 input.setCustomValidity(normalized!==null||!validate?'':kind==='date'?'Geçerli tarih girin (GG.AA.YYYY).':'Geçerli saat girin (SS:DD:SS).');
 if(normalized!==null)input.value=normalized;
 return normalized!==null;
}
document.addEventListener('focusin',e=>{if(dateTimeKind(e.target))e.target.inputMode='numeric'},true);
document.addEventListener('input',e=>{if(dateTimeKind(e.target))e.target.setCustomValidity('')},true);
document.addEventListener('change',e=>{formatDateTimeField(e.target)},true);
document.addEventListener('focusout',e=>{const t=e.target;if(!dateTimeKind(t))return;const old=t.value;if(formatDateTimeField(t)&&old!==t.value)t.dispatchEvent(new Event('change',{bubbles:true}));},true);
document.addEventListener('submit',e=>{for(const t of e.target.querySelectorAll('input'))if(!formatDateTimeField(t)){e.preventDefault();e.stopImmediatePropagation();t.reportValidity();return}},true);

function currentTransit(){const now=new Date(),state=api().presentationState(),zone=state.zone||Intl.DateTimeFormat().resolvedOptions().timeZone;const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(now).map(p=>[p.type,p.value]));const date=parts.day+'.'+parts.month+'.'+parts.year,time=parts.hour+':'+parts.minute+':'+parts.second;const local=Date.UTC(+parts.year,+parts.month-1,+parts.day,+parts.hour,+parts.minute,+parts.second),mins=Math.round((local-now.getTime())/60000),abs=Math.abs(mins),offset=(mins<0?'-':'+')+String(Math.floor(abs/60)).padStart(2,'0')+':'+String(abs%60).padStart(2,'0');return {date,time,offset}}
function transitForm(onApplied){
 const state=api().presentationState(),form=el('form',null,'workForm transitForm'), inputs={};
 for(const [key,title,value] of [['date','Tarih',state.p.transit],['time','Saat',state.p.tt],['offset','UTC farkı',state.p.tz]]){const l=el('label',title),input=el('input');input.name=key;l.dataset.transitField=key;input.value=value;input.required=true;input.autocomplete='off';if(key==='date')input.placeholder='GG.AA.YYYY';if(key==='time')input.placeholder='SS:DD:SS';if(key==='offset')input.placeholder='+03:00';l.append(input);inputs[key]=input;form.append(l)}
 const notice=el('p',state.zone?'Saat dilimi: '+state.zone:'UTC farkını elle girin.','workNotice');notice.setAttribute('role','status');form.append(notice);
 const actions=el('div',null,'transitActions'),apply=el('button','Hesapla','workApply');apply.type='submit';actions.append(apply);
 const nowButton=button('Güncel zamana dön',()=>{const n=currentTransit();for(const k of ['date','time','offset']){inputs[k].value=n[k];inputs[k].setCustomValidity('')}apply.disabled=false;form.requestSubmit()},'transitNow');actions.append(nowButton);form.append(actions);
 // The selected instant is a snapshot, not a live ticker. Offer reset only
 // after editing it or when that snapshot is no longer current.
 const updateReset=()=>{const d=normalizeDateTime(inputs.date.value,'date'),t=normalizeDateTime(inputs.time.value,'time'),offset=inputs.offset.value.trim();const instant=d&&t&&/^[+-]\d{2}:\d{2}$/.test(offset)?Date.parse(d.split('.').reverse().join('-')+'T'+t+offset):NaN;nowButton.hidden=Number.isFinite(instant)&&Math.abs(Date.now()-instant)<=60000};
 form.addEventListener('input',updateReset);form.addEventListener('change',updateReset);form.addEventListener('focusin',updateReset);form.addEventListener('transit-refresh',updateReset);updateReset();
 const offsetChoices=()=>{if(!state.zone)return;try{const a=api().offsets(inputs.date.value,inputs.time.value,state.zone);if(a.length===1)inputs.offset.value=a[0];notice.textContent=a.length===1?state.zone+' · UTC'+a[0]:a.length?'Çakışan saat · '+a.join(' veya '):'Atlanan yerel saat. Başka saat seçin.';apply.disabled=!a.length}catch{notice.textContent='Geçerli tarih ve saat girin.';apply.disabled=true;return}};
 inputs.date.onchange=inputs.time.onchange=offsetChoices;
 form.onsubmit=e=>{e.preventDefault();safe(()=>{if(currentPage===-1){api().closeStation();stationPending=true;}if(currentPage===-3||currentPage===-4){api().closeDetailScreen();contactPending=true;}api().transit({date:inputs.date.value,time:inputs.time.value,offset:inputs.offset.value});activeSlot();onApplied?.();refreshChart();renderAnalysis();})};
 return form;
}
document.addEventListener('toggle',e=>{if(e.target instanceof HTMLDetailsElement&&e.target.open)e.target.querySelector(':scope > .transitForm')?.dispatchEvent(new Event('transit-refresh'))},true);
function renderChartControls(state=api().presentationState()){
 const holder=$('chartWorkControls'),r=api().rings();
 const key=JSON.stringify([state.mode,state.p.transit,state.p.tt,state.p.tz,state.zone,r]);
 if(key===lastChartControls)return;lastChartControls=key;holder.replaceChildren();holder.hidden=state.mode===0;if(holder.hidden)return;
 const dates=el('details');dates.id='chartTransitDetails';dates.open=state.mode===1;dates.append(el('summary','Transit tarihi · '+state.p.transit+' '+state.p.tt+' UTC'+state.p.tz),transitForm(()=>{lastChartControls='';renderChartControls()}));holder.append(dates);
 if(state.mode===1){const row=el('div',null,'person-actions');for(const [id,title] of [[19,'Transit gökyüzü'],[20,'Transit ve natal']])row.append(button(title,()=>safe(()=>openNativePage(id,title))));holder.append(row)}
 if(r){const controls=el('div',null,'ringControls');r.order.forEach((j,i)=>{const l=el('label',i===0?'İç halka':i===r.order.length-1?'Dış halka':'Orta halka'),s=el('select');s.dataset.ringSlot=i;for(const [k,n] of r.options.entries()){const o=el('option',n);o.value=k;s.append(o)}s.value=j;s.onchange=()=>safe(()=>{api().setRing(i,s.value);activeSlot();refreshChart();renderAnalysis()});l.append(s);if(i)l.append(button('⇄ Halka değiştir',()=>safe(()=>{api().swapRing(i);activeSlot();refreshChart();renderAnalysis()})));controls.append(l)});holder.append(controls)}
}
function activeSlot(){slots[selected]=api().snapshot()}
function switchPerson(slot){safe(()=>{if(selected===slot)return;activeSlot();editingSlot=slot;if(slots[slot]){selected=slot;api().loadSnapshot(slots[slot]);home();}else{openPeople();}refreshChart();renderAnalysis()})}
$('personA').onclick=()=>{editingSlot='A';switchPerson('A')};$('personB').onclick=()=>{editingSlot='B';switchPerson('B')};
// The final DL-06C module catalog, exact group order and labels.
const nav=$('navigation');[['▦','Modüller'],['◉','Ana Sayfa'],...groups.map(g=>[g[2][0][0],g[0]])].forEach(([icon,n])=>{const b=button(icon+' '+n,()=>selectScreen(n));b.dataset.screen=n;nav.append(b)});
// Keep approved group and tile order; search all existing labels and translated keywords.
const groupSearchAliases={'Kişiler':'people persons profiles','Haritalar':'charts maps','Öngörüler':'predictions forecast forecasting','Rektifikasyon':'rectification','İlişkiler':'relationships compatibility','Uranyen':'uranian hamburg','Geleneksel':'traditional classical','Vedik Astroloji':'vedic jyotish','Medikal':'medical','Element ve Mizaç':'elements temperament','Astrocoğrafya':'astrocartography geography','Araçlar':'tools','Kütüphane':'library','Ayarlar':'settings preferences'};
const searchWords=value=>norm(value).replace(/[^\p{L}\p{N}]+/gu,' ').trim();
let exactGroup='',catalogReturn=null;
function renderModules(q='',exact=''){
 const term=searchWords(q).split(/\s+/).filter(Boolean),dest=$('moduleGroups');dest.replaceChildren();let count=0;
 for(const [name,color,items] of groups){
  if(exact&&name!==exact)continue;
  const found=items.filter(([,title,aliases])=>{const haystack=searchWords([name,groupSearchAliases[name],title,aliases].join(' '));return term.every(word=>haystack.includes(word))});
  if(!found.length)continue;
  const section=el('section',null,'module-group');section.id='module-group-'+groups.findIndex(g=>g[0]===name);section.style.setProperty('--group',color);section.append(el('h3',name));
  const grid=el('div',null,'module-grid');
  for(const [icon,title] of found){
   const tile=button('',()=>safe(()=>{
    catalogReturn={group:exactGroup,query:$('moduleSearch').value,top:$('catalog').scrollTop,categoryLeft:$('categoryJump').scrollLeft,title};
    openModule(title);
   }),'module-tile');tile.dataset.module=title;
   const symbol=el('span',icon+'︎','module-symbol'),arrow=el('span','›','module-arrow');symbol.setAttribute('aria-hidden','true');arrow.setAttribute('aria-hidden','true');
   tile.append(symbol,el('span',title),arrow);grid.append(tile);count++;
  }
  section.append(grid);dest.append(section);
 }
 if(!count)dest.append(el('p','Sonuç bulunamadı. Başka bir Türkçe veya İngilizce terim deneyin.','muted'));
 $('moduleSearchCount').textContent=count+' modül';$('clearModuleSearch').hidden=!q;
 for(const node of $('categoryJump').children){const active=node.dataset.group===exact;node.classList.toggle('active',active);node.setAttribute('aria-pressed',String(active))}
}
['Tümü',...groups.map(g=>g[0])].forEach((n,i)=>{
 const btn=button(n,()=>{exactGroup=i?n:'';$('moduleSearch').value='';renderModules('',exactGroup);$('catalog').scrollTop=0});btn.dataset.group=i?n:'';$('categoryJump').append(btn);
});
function showCatalog(group=''){
 catalogReturn=null;closeInline();$('workspace').hidden=true;$('catalog').hidden=false;document.body.classList.add('catalog-open');
 exactGroup=group;$('moduleSearch').value='';renderModules('',group);$('catalog').scrollTop=0;
}
function returnToCatalog(saved){
 showCatalog(saved?.group||'');if(!saved)return;
 $('moduleSearch').value=saved.query;renderModules(saved.query,saved.group);
 $('categoryJump').scrollLeft=saved.categoryLeft;$('catalog').scrollTop=saved.top;
 const tile=[...$('moduleGroups').querySelectorAll('[data-module]')].find(n=>n.dataset.module===saved.title);
 tile?.focus({preventScroll:true});
}
function home(){catalogReturn=null;visualZoom=1;panX=panY=0;closeInline();$('catalog').hidden=true;document.body.classList.remove('catalog-open');$('workspace').hidden=false;if(apiReady){api().home();refreshChart();renderAnalysis()}}
function selectScreen(n){if(n==='Ana Sayfa')safe(()=>{if(apiReady)api().choose(0);home()});else if(n==='Kişiler')safe(openPeople);else showCatalog(n==='Modüller'?'':n)}
document.querySelectorAll('.mobile-nav [data-screen]').forEach(b=>b.onclick=()=>selectScreen(b.dataset.screen));$('more').onclick=()=>showCatalog();$('backChart').onclick=home;
$('moduleSearch').oninput=e=>{exactGroup='';renderModules(e.target.value);$('catalog').scrollTop=0};
function clearModuleSearch(){const input=$('moduleSearch');input.value='';renderModules('',exactGroup);$('catalog').scrollTop=0;input.focus()}
$('clearModuleSearch').onclick=clearModuleSearch;
$('moduleSearch').onkeydown=e=>{
 if(e.key==='Escape'&&e.currentTarget.value){e.preventDefault();clearModuleSearch()}
 if(e.key==='Enter'){e.preventDefault();const tiles=$('moduleGroups').querySelectorAll('[data-module]');if(tiles.length===1)tiles[0].click();else if(tiles.length)tiles[0].focus()}
};
$('catalogTop').onclick=()=>$('catalog').scrollTo({top:0,behavior:'smooth'});$('catalogTop').hidden=true;$('catalog').onscroll=()=>$('catalogTop').hidden=$('catalog').scrollTop<180;
renderModules();
// Native elements are mirrored only inside the approved design's content area.
// The engine remains the authority: all input/click/change events run on the native node.
const mirrorMap=new WeakMap(),mirrorCache=new WeakMap();

// Preserve native event mapping while repairing cloned SVG fragment references.
function repairDial(svg){
 for(const node of svg.querySelectorAll('[mask],[clip-path],[filter],[fill],[stroke]'))for(const attr of ['mask','clip-path','filter','fill','stroke']){
  const v=node.getAttribute(attr),m=v?.match(/^url\(#([^)]*)\)$/);if(m&&svg.querySelector('[id="native-ui-'+m[1]+'"]'))node.setAttribute(attr,'url(#native-ui-'+m[1]+')');
 }
 for(const rect of svg.querySelectorAll('rect[mask][fill="#b54839"]')){
  const x=+rect.getAttribute('x'),y=+rect.getAttribute('y'),w=+rect.getAttribute('width'),h=+rect.getAttribute('height');
  if(!(w>0&&h>0))continue;
  const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d','M 0 10 C 0 3 -2 -7 -6 -7 C -11 -7 -11 0 -7 1 M 0 10 C 0 3 2 -7 6 -7 C 11 -7 11 0 7 1');p.setAttribute('transform','translate('+(x+w/2)+' '+(y+h/2)+') scale('+w/22+' '+h/20+')');p.setAttribute('fill','none');p.setAttribute('stroke',rect.getAttribute('fill'));p.setAttribute('stroke-width','2');p.setAttribute('stroke-linecap','round');p.setAttribute('data-aries-vector','');p.style.pointerEvents='none';rect.style.opacity='0';rect.after(p);
 }
}

let studioChartFocus='',studioChartScroll=0;
function closeStudioChartFocus(){
 if(!studioChartFocus)return;
 studioChartFocus='';$('moduleStudio').classList.remove('studioChartFocus');
 for(const n of $('studioYBody').querySelectorAll('.chartFocus'))n.classList.remove('chartFocus');
 for(const b of $('studioYBody').querySelectorAll('.studyFullscreen')){b.textContent='⛶';b.setAttribute('aria-label','Tam ekran');b.title='Tam ekran';b.setAttribute('aria-pressed','false')}
 $('studioYBody').scrollTop=studioChartScroll;
}
function restoreStudioChartFocus(){
 if(!studioChartFocus)return;
 const root=[...$('studioYBody').querySelectorAll('.chartControlFrame')].find(x=>x.dataset.focusKey===studioChartFocus);
 if(!root){closeStudioChartFocus();return}
 root.classList.add('chartFocus');$('moduleStudio').classList.add('studioChartFocus');
 const b=root.querySelector('.studyFullscreen');b.textContent='×';b.setAttribute('aria-label','Tam ekrandan çık');b.title='Tam ekrandan çık';b.setAttribute('aria-pressed','true');
}
function toggleStudioChartFocus(root){
 if(studioChartFocus===root.dataset.focusKey){closeStudioChartFocus();return}
 closeStudioChartFocus();studioChartScroll=$('studioYBody').scrollTop;studioChartFocus=root.dataset.focusKey;restoreStudioChartFocus();
}
// A single chart-appearance dialog; show only options consumed by the current renderer.
function showChartDisplay(host=null){
 const key=host?.closest('.chartControlFrame')?.dataset.focusKey;
 const resolveHost=()=>key?[...$('studioYBody').querySelectorAll('.chartControlFrame')].find(x=>x.dataset.focusKey===key)?.querySelector('.chartViewport,.dialViewport'):null;
 const type=!host?'main':host.classList.contains('dialViewport')?'dial':host.closest('.stack[data-views]')?'ring':'special';
 const content=detailForm('Harita görünümü');content.classList.add('chartAppearance');
 const getSvg=()=>type==='main'?nativeDoc().querySelector('#wheel svg'):resolveHost()?.querySelector('svg');
 const redraw=()=>{if(type==='main')refreshChart();else renderStudio()};
 const ringKeys=new Set(['glyphs','deg','min','sign','retro','ticks','guides','degreeRuler','hideHouses','hideAxes','hLines','hNums','axes','axisNames','rim','cusps','rimDeg','rimMin','rimSign','aspect','a60','a90','a120','a180']);
 const sections=el('div',null,'appearanceSections');content.append(sections);
 const group=(name,entries,apply)=>{
  if(!entries.length)return;
  const section=el('details',null,'appearanceGroup');section.append(el('summary',name));
  for(const entry of entries){const l=el('label',null,'optionRow'),input=el('input');input.type='checkbox';input.checked=entry.checked;input.dataset.viewKey=entry.key;input.onchange=()=>safe(()=>{apply(entry.key,input.checked);redraw();sync()});l.append(input,el('span',entry.name));section.append(l)}
  sections.append(section);
 };
 const groups=()=>api().view();
 const sync=()=>{const entries=type==='dial'?api().dialAppearance().entries:groups().flatMap(g=>g.entries);for(const input of sections.querySelectorAll('[data-view-key]')){const entry=entries.find(e=>e.key===input.dataset.viewKey);if(entry)input.checked=entry.checked}if(minute)minute.value=api().minute();if(direction)direction.value=api().dialAppearance().clockwise?'cw':'ccw'};
 let minute=null,direction=null;
 if(type==='main'||type==='ring'){
  const isRing=type==='ring'||[2,4].includes(api().screen().mode);
  for(const g of groups())group(g.title,g.entries.filter(e=>!isRing||ringKeys.has(e.key)),api().setView);
  const l=el('label','Derece-dakika gösterimi');minute=el('select');for(const [v,t] of [['floor','Tamamlanan dakika'],['nearest','En yakın dakika (burç içi)']]){const option=el('option',t);option.value=v;minute.append(option)}minute.value=api().minute();minute.onchange=()=>safe(()=>{api().setMinute(minute.value);redraw()});l.append(minute);sections.append(l)
 }else if(type==='dial'){
  const entries=api().dialAppearance().entries;
  for(const [title,keys] of [['Cisim etiketleri',['sym','degree','minute']],['Kadran ölçeği',['ruler','ticks']],['Kılavuz ve odak',['link','focus','hits','center']]])group(title,entries.filter(e=>keys.includes(e.key)),api().setDialAppearance);
  const l=el('label','Derecelendirme yönü');direction=el('select');for(const [v,t] of [['ccw','Saat yönünün tersine'],['cw','Saat yönünde']]){const option=el('option',t);option.value=v;direction.append(option)}direction.value=api().dialAppearance().clockwise?'cw':'ccw';direction.onchange=()=>safe(()=>{api().setDialAppearance('clockwise',direction.value==='cw');redraw()});l.append(direction);sections.append(l)
 }
 if(sections.firstElementChild?.tagName==='DETAILS')sections.firstElementChild.open=true;
 if(type!=='special')content.append(button('Görünümü varsayılana döndür',()=>safe(()=>{if(!confirm('Harita görünümü varsayılana dönsün mü?'))return;if(type==='dial')api().setDialAppearance('reset',false);else api().resetChartAppearance();redraw();sync()})));
 const jump=(selector,open)=>{const stack=resolveHost()?.closest('.stack'),target=stack?.querySelector(selector);if(!target)return;$('detail').close();closeStudioChartFocus();if(open)open(target);requestAnimationFrame(()=>{if(target.isConnected)target.scrollIntoView({block:'start'})})};
 if(host?.closest('.stack')?.querySelector('.tracks'))content.append(button('Halka seçimi',()=>jump('.tracks')));
 if(host?.closest('.stack')?.querySelector('.r40Panel')?.textContent.trim())content.append(button('Açı kalıpları ve harita şekilleri',()=>jump('.r40Panel')));
 const exports=el('details',null,'appearanceGroup');exports.append(el('summary','Harita görselini dışa aktar'),button('Harita Görselini Dışa Aktar (SVG)',()=>safe(()=>{if(type==='main')api().exportChart();else exportChartSvg(getSvg())})),button('PNG olarak dışa aktar',()=>exportPng(getSvg())));content.append(exports);
}
function exportChartSvg(source){
 if(!source)throw Error('Harita hazır değil.');const svg=source.cloneNode(true);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.removeAttribute('style');const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'})),a=el('a');a.href=url;a.download='AstroNova-harita.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function addStudioChartControls(host,bar,key){
 const root=el('div',null,'chartControlFrame');root.dataset.focusKey=currentModule+'|'+currentPage+'|'+key;host.before(root);root.append(host,bar);
 bar.classList.add('sharedChartControls');bar.setAttribute('aria-label','Harita kontrolleri');
 const full=button('⛶',()=>toggleStudioChartFocus(root),'studyFullscreen');full.setAttribute('aria-label','Tam ekran');full.title='Tam ekran';full.setAttribute('aria-pressed','false');
 const display=button('Harita görünümü',()=>safe(()=>showChartDisplay(host)),'studyDisplay');display.setAttribute('aria-label','Harita görünümü');
 bar.append(full,display);
}

function setupDialViewport(svg){
 if(svg.closest('.dialViewport'))return;
 const host=el('div',null,'dialViewport');svg.before(host);host.append(svg);
 let z=1,x=0,y=0,start=null,drag=null,paint=0;
 const flush=()=>{if(paint){cancelAnimationFrame(paint);paint=0}if(host.isConnected)apply()};
 const schedule=()=>{if(!paint)paint=requestAnimationFrame(()=>{paint=0;if(host.isConnected)apply()})};
 const apply=()=>{const lim=host.clientWidth*Math.max(0,z-1)/2;x=Math.max(-lim,Math.min(lim,x));y=Math.max(-lim,Math.min(lim,y));svg.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';host.dataset.zoom=String(z)};
 const zoom=v=>{z=Math.max(.7,Math.min(5,v));if(z<=1)x=y=0;apply()};
 const bar=el('div',null,'tabs');for(const [label,fn,aria] of [['−',()=>zoom(z-.25),'Uzaklaştır'],['Sığdır',()=>zoom(1),'Sığdır'],['+',()=>zoom(z+.25),'Yakınlaştır']]){const b=button(label,fn);b.setAttribute('aria-label',aria);bar.append(b)}host.after(bar);addStudioChartControls(host,bar,'dial');
 host.addEventListener('touchstart',e=>{if(e.touches.length===2){e.preventDefault();drag=null;start={d:touchDistance(e),z}}else if(e.touches.length===1&&z>1)drag={x:e.touches[0].clientX,y:e.touches[0].clientY,px:x,py:y}},{passive:false});
 host.addEventListener('touchmove',e=>{if(start&&e.touches.length===2){e.preventDefault();z=Math.max(.7,Math.min(5,start.z*touchDistance(e)/Math.max(1,start.d)));if(z<=1)x=y=0;schedule()}else if(drag&&e.touches.length===1){const dx=e.touches[0].clientX-drag.x,dy=e.touches[0].clientY-drag.y;if(!drag.axis){if(Math.hypot(dx,dy)<6)return;drag.axis=!host.closest('.chartFocus')&&Math.abs(dy)>Math.abs(dx)?'vertical':'pan'}if(drag.axis==='vertical')return;if(e.cancelable)e.preventDefault();x=drag.px+dx;y=drag.py+dy;schedule()}},{passive:false});
 for(const type of ['touchend','touchcancel'])host.addEventListener(type,()=>{flush();start=drag=null});apply();
}



 // A presentation-only viewport for native chart stacks. The engine SVG and
 // its mapped planet/ring click handlers remain intact.
function setupStackViewport(svg,index,previous){
 const host=el('div',null,'chartViewport'),surface=el('div',null,'chartZoomSurface');
 host.dataset.chartIndex=String(index);
 const box=svg.viewBox?.baseVal;if(box?.width>0&&box?.height>0)host.style.aspectRatio=box.width+' / '+box.height;
 svg.before(host);host.append(surface);surface.append(svg);
 let z=previous?Number(previous.dataset.zoom)||1:1,x=previous?Number(previous.dataset.panX)||0:0,y=previous?Number(previous.dataset.panY)||0:0;
 let pinch=null,drag=null,paint=0,ignoreUntil=0;
 const bar=el('div',null,'tabs stackZoom');bar.setAttribute('aria-label','Harita yakınlaştırma');
 const minus=button('−',()=>zoom(z-.25)),fit=button('Sığdır',()=>zoom(1)),plus=button('+',()=>zoom(z+.25));
 minus.setAttribute('aria-label','Uzaklaştır');plus.setAttribute('aria-label','Yakınlaştır');bar.append(minus,fit,plus);host.after(bar);addStudioChartControls(host,bar,'stack-'+index);
 function apply(){
  const w=host.clientWidth,h=host.clientHeight;
  if(w&&h){const lx=w*Math.max(0,z-1)/2,ly=h*Math.max(0,z-1)/2;x=Math.max(-lx,Math.min(lx,x));y=Math.max(-ly,Math.min(ly,y))}
  host.dataset.zoom=String(z);host.dataset.panX=String(x);host.dataset.panY=String(y);
  surface.style.transform=z===1&&!x&&!y?'':'translate('+x+'px,'+y+'px) scale('+z+')';
  minus.disabled=z<=.7;fit.disabled=z===1&&!x&&!y;plus.disabled=z>=5;
 }
 function zoom(value){z=Math.max(.7,Math.min(5,value));if(z<=1)x=y=0;apply()}
 function schedule(){if(!paint)paint=requestAnimationFrame(()=>{paint=0;if(host.isConnected)apply()})}
 host.addEventListener('touchstart',e=>{
  if(e.touches.length===2){if(e.cancelable)e.preventDefault();drag=null;pinch={d:touchDistance(e),z};ignoreUntil=Date.now()+500}
  else if(e.touches.length===1&&z>1){drag={x:e.touches[0].clientX,y:e.touches[0].clientY,px:x,py:y}}
 },{passive:false});
 host.addEventListener('touchmove',e=>{
  if(pinch&&e.touches.length===2){if(e.cancelable)e.preventDefault();z=Math.max(.7,Math.min(5,pinch.z*touchDistance(e)/Math.max(1,pinch.d)));if(z<=1)x=y=0;ignoreUntil=Date.now()+500;schedule()}
  else if(drag&&e.touches.length===1){const dx=e.touches[0].clientX-drag.x,dy=e.touches[0].clientY-drag.y;if(!drag.axis){if(Math.hypot(dx,dy)<6)return;drag.axis=!host.closest('.chartFocus')&&Math.abs(dy)>Math.abs(dx)?'vertical':'pan'}if(drag.axis==='vertical')return;if(e.cancelable)e.preventDefault();x=drag.px+dx;y=drag.py+dy;ignoreUntil=Date.now()+500;schedule()}
 },{passive:false});
 for(const type of ['touchend','touchcancel'])host.addEventListener(type,()=>{if(paint){cancelAnimationFrame(paint);paint=0}if(host.isConnected)apply();pinch=drag=null});
 host.addEventListener('click',e=>{if(Date.now()<ignoreUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
 apply();requestAnimationFrame(()=>{if(host.isConnected)apply()});
}

// Use real details/summary semantics throughout; no duplicate native controls.
function styleModuleSections(root){
 const counts=new Map();
 for(const d of root.querySelectorAll('details')){
  const summary=d.querySelector(':scope > summary');if(!summary)continue;
  const key=d.id|| (d.classList.contains('anpDialSettings')?'dial-settings':summary.textContent.trim());
  const i=counts.get(key)||0;counts.set(key,i+1);d.dataset.sectionKey=key+'|'+i;
  if(d.classList.contains('anpSection'))continue;
  d.classList.add('anpSection');summary.classList.add('anpSectionTitle');
  const content=el('div',null,'anpSectionContent');
  for(const child of [...d.childNodes])if(child!==summary)content.append(child);
  d.append(content);
 }
}
// Native controls can rebuild their result DOM after each calculation.
// Remember only presentation state, never override a native section's open state.
function captureProjectedSections(dest){
 const sections=new Map();
 for(const d of dest.querySelectorAll('details[data-section-key]')){
  const content=d.querySelector(':scope > .anpSectionContent');
  sections.set(d.dataset.sectionKey,{open:d.open,top:content?.scrollTop||0,left:content?.scrollLeft||0});
 }
 return {sections,top:dest.scrollTop,left:dest.scrollLeft};
}
function restoreProjectedSections(dest){
 const cache=mirrorCache.get(dest),snapshot=cache?.sectionSnapshot;
 if(!cache)return;
 delete cache.sectionSnapshot;
 if(!snapshot){if(dest.id==='studioYBody'){dest.scrollTop=0;dest.scrollLeft=0}return}
 // Reopen shell-only groups before restoring nested scroll offsets.
 for(const d of dest.querySelectorAll('details[data-section-key]')){
  const saved=snapshot.sections.get(d.dataset.sectionKey);
  if(saved&&d.classList.contains('anpDialSettings'))d.open=saved.open;
 }
 for(const d of dest.querySelectorAll('details[data-section-key]')){
  const saved=snapshot.sections.get(d.dataset.sectionKey),content=d.querySelector(':scope > .anpSectionContent');
  if(saved&&content&&d.open){content.scrollTop=saved.top;content.scrollLeft=saved.left}
 }
 dest.scrollTop=snapshot.top;dest.scrollLeft=snapshot.left;
}
function prioritizeDial(root){
 const wheel=root.querySelector('.dialViewport')?.closest('.twocol');if(!wheel)return;
 const parent=wheel.parentElement;if(parent.dataset.dialLayout)return;parent.dataset.dialLayout='1';
 const settings=el('details',null,'anpDialSettings'),summary=el('summary','Kadran ayarları ve analizler');
 settings.append(summary);settings.open=[...parent.querySelectorAll('details[open]')].some(d=>!wheel.contains(d));
 const before=[...parent.childNodes].slice(0,[...parent.childNodes].indexOf(wheel));
 for(const node of before){if(node.nodeType===1&&node.classList.contains('northInfo'))continue;settings.append(node)}
 wheel.after(settings);
 styleModuleSections(parent);
}

// General development and source-profile status is centralized in Settings.
// Do not remove native calculation limitations, medical cautions or library content.
function removeModuleStatus(root){
 const badgeText=/^(Kısmi kapsam|Bağımsız doğrulama bekliyor)$/i;
 for(const node of root.querySelectorAll('.warn,.chip,#native-ui-sourceProfile,.note,details.rcNotes')){
  const title=node.matches('details.rcNotes')?node.querySelector(':scope > summary')?.textContent.trim()||'':'';
  if((node.matches('.warn,.chip')&&badgeText.test(node.textContent.trim()))||
    node.id==='native-ui-sourceProfile'||
    (node.matches('.note')&&/^Kaynak profili belirlenmedi\./i.test(node.textContent.trim()))||
    /Geliştirme geçmişi/i.test(title))node.remove();
 }
}

// Suppress only internal navigation already provided by the active module's tabs.
function removeDuplicateModuleLinks(copy){
 const pages=routes[currentModule]||[];
 const titles=new Set(pages.filter(i=>i!==currentPage).map(i=>norm(api().titles()[i-1]||'')));
 if(currentPage===63&&pages.includes(69))titles.add(norm('Hayat olaylarıyla puanlama'));
 for(const link of copy.querySelectorAll('a[href]')){
  if(!titles.has(norm(link.textContent.trim())))continue;
  const original=mirrorMap.get(link);
  if(!original)continue;
  const href=original.getAttribute('href')||'';
  let internal=/^(#|javascript:)/i.test(href);
  try{const url=new URL(href,original.ownerDocument.baseURI),base=new URL(original.ownerDocument.baseURI);internal ||= url.origin===base.origin&&url.pathname.replace(/(?:runtime|index)\.html$/,'')===base.pathname.replace(/(?:runtime|index)\.html$/,'')}catch{}
  if(internal||(currentPage===63&&pages.includes(69)&&norm(link.textContent)===norm('Hayat olaylarıyla puanlama')))link.remove();
 }
}

function cloneProjection(root){
 const copy=root.cloneNode(true);for(const node of copy.querySelectorAll('svg text')){if(/^[♈-♓☉☽☿♀♂♃♄♅♆♇☊☋]$/u.test(node.textContent.trim())){node.textContent=node.textContent.trim()+'\uFE0E';node.style.fontFamily='Arial, DejaVu Sans, Noto Sans Symbols 2, sans-serif';node.style.fontVariantEmoji='text'}} const a=[root,...root.querySelectorAll('*')], b=[copy,...copy.querySelectorAll('*')]; const ids=new Map();
 for(let i=0;i<a.length;i++){const source=a[i],target=b[i];mirrorMap.set(target,source);if(target.id){ids.set(target.id,'native-ui-'+target.id);target.id=ids.get(target.id)}if(source instanceof frame.contentWindow.HTMLInputElement||source instanceof frame.contentWindow.HTMLSelectElement||source instanceof frame.contentWindow.HTMLTextAreaElement){if(source.type!=='file')target.value=source.value;if('checked'in source)target.checked=source.checked;target.removeAttribute('form')}if(source.tagName==='DETAILS')target.open=source.open;for(const v of [...target.attributes])if(v.name.startsWith('on'))target.removeAttribute(v.name);}
 for(const t of b){for(const attr of ['for','list','aria-controls','aria-labelledby'])if(ids.has(t.getAttribute(attr)))t.setAttribute(attr,ids.get(t.getAttribute(attr)));}

 return {copy,sources:a};
}
function syncProjectionInputs(dest){
 for(const target of dest.querySelectorAll('input,select,textarea')){
  const source=mirrorMap.get(target);if(!source||!source.isConnected||source.type==='file')continue;
  if(target.value!==source.value)target.value=source.value;
  if('checked'in source&&target.checked!==source.checked)target.checked=source.checked;
 }
}
function forgetProjection(dest){mirrorCache.get(dest)?.watch?.disconnect();mirrorCache.delete(dest);}
function queueProjectionRecords(cache,records){
 if(cache.overflow)return;
 if(cache.records.length+records.length>128){cache.overflow=true;cache.records.length=0;return;}
 cache.records.push(...records);
}
function watchProjection(dest,cache){
 forgetProjection(dest);cache.records=[];cache.overflow=false;
 cache.watch=new frame.contentWindow.MutationObserver(records=>queueProjectionRecords(cache,records));
 cache.watch.observe(cache.root,{childList:true,subtree:true,attributes:true,characterData:true});
 mirrorCache.set(dest,cache);
}
function wrapProjectionTables(copy){
 for(const t of copy.querySelectorAll('table')){const sc=el('div',null,'native-table-scroll');sc.style.overflowX='auto';if(currentPage===59){sc.classList.add('aspectMatrixScroll');sc.tabIndex=0;sc.setAttribute('aria-label','Açı matrisi — yatay ve dikey kaydırılabilir');}t.before(sc);sc.append(t);}
}
// Native animation changes only the result area, play label and scrub value.
// Preserve the controls and their event mappings; fall back to the full projection for any other change.
function patchAnimation(root,dest,cache,records){
 if(currentPage!==61||dest.id!=='studioYBody'||!records.length)return false;
 const area=root.querySelector('#animated'),visible=dest.querySelector('#native-ui-animated'),play=root.querySelector('#playT'),scrub=root.querySelector('#scrub'),playCopy=dest.querySelector('#native-ui-playT'),scrubCopy=dest.querySelector('#native-ui-scrub');
 if(!area||!visible||mirrorMap.get(visible)!==area||!play||!scrub||mirrorMap.get(playCopy)!==play||mirrorMap.get(scrubCopy)!==scrub)return false;
 if(!records.every(r=>area.contains(r.target)||((r.target===play||play.contains(r.target))&&(r.type!=='attributes'))||(r.target===scrub&&r.type==='attributes'&&r.attributeName==='value')))return false;
 if(records.some(r=>area.contains(r.target))){
   const snapshot=captureProjectedSections(dest),active=document.activeElement,wasFocused=visible.contains(active),focusId=wasFocused?active.id:null;
   const focusIndex=wasFocused?[...visible.querySelectorAll('input,select,textarea,button')].indexOf(active):-1;
   const {copy}=cloneProjection(area);
   [...copy.querySelectorAll('.stackImg > svg')].forEach((svg,index)=>setupStackViewport(svg,index,visible.querySelector('.chartViewport[data-chart-index="'+index+'"]')));
   wrapProjectionTables(copy);styleModuleSections(copy);visible.replaceWith(copy);
   cache.sectionSnapshot=snapshot;restoreStudioChartFocus();restoreProjectedSections(dest);
   if(wasFocused){const next=focusId?document.getElementById(focusId):copy.querySelectorAll('input,select,textarea,button')[focusIndex];next?.focus({preventScroll:true});}
 }
 if(playCopy.textContent!==play.textContent)playCopy.textContent=play.textContent;
 syncProjectionInputs(dest);cache.markup=null;cache.sources=null;return true;
}
function mirror(root,dest,variant=''){
 const cached=mirrorCache.get(dest);
 const compatible=cached?.root===root&&cached.variant===variant&&cached.wrapper.parentNode===dest;
 if(compatible){
   queueProjectionRecords(cached,cached.watch.takeRecords());
   const records=cached.records,overflow=cached.overflow;cached.records=[];cached.overflow=false;
   if(!overflow&&!records.length){syncProjectionInputs(dest);return false;}
   if(!overflow&&patchAnimation(root,dest,cached,records))return false;
 }
 const markup=root.outerHTML;
 // A changed attribute may serialize to the same value. Retain native bindings only if every original node still exists.
 if(compatible&&cached.markup===markup&&cached.sources?.every(n=>root.contains(n))){syncProjectionInputs(dest);return false;}
 const sectionSnapshot=cached&&cached.variant===variant&&cached.wrapper.parentNode===dest?captureProjectedSections(dest):null;
 const {copy,sources:a}=cloneProjection(root);
 for(const svg of copy.querySelectorAll('svg[aria-label^="Uranyen"]')){repairDial(svg);setupDialViewport(svg)}
 if(dest.id==='studioYBody'){
  removeDuplicateModuleLinks(copy);
  const prior=cached?.variant===variant?cached.wrapper:null;
  [...copy.querySelectorAll('.stackImg > svg')].forEach((svg,index)=>setupStackViewport(svg,index,prior?.querySelector('.chartViewport[data-chart-index="'+index+'"]')));
 }
 const old=dest.querySelector(':focus'), oldId=old?.id, caret=old?.selectionStart, oldIndex=Array.from(dest.querySelectorAll('input,select,textarea,button')).indexOf(old); const wrap=el('div',null,'native-work');wrap.append(copy);dest.replaceChildren(wrap);if(dest.id==='studioYBody')restoreStudioChartFocus();
 wrapProjectionTables(copy);
 const next=oldId?document.getElementById(oldId):oldIndex>=0?dest.querySelectorAll('input,select,textarea,button')[oldIndex]:null;if(next){next.focus({preventScroll:true});if(caret!=null)try{next.setSelectionRange(caret,caret)}catch{}}
 watchProjection(dest,{root,markup,variant,wrapper:wrap,sources:a,sectionSnapshot});
 if(dest.id!=='studioYBody'){styleModuleSections(dest);restoreProjectedSections(dest)}
 return true;
}
function mirrorForms(e){
 const src=mirrorMap.get(e.target);if(!src)return;const win=frame.contentWindow;
 if(e.type==='input'||e.type==='change'){
  // Formula preview updates are synchronous and must not rebuild the text
  // fields on blur before the Save button receives its click.
  if(currentPage===7&&['fnName','fnExpr'].includes(src.id)){
    const dest=$('studioYBody'),cached=mirrorCache.get(dest),root=nativeDoc().getElementById('out'),before=root?.outerHTML;
    src.value=e.target.value;src.dispatchEvent(new win.Event(e.type,{bubbles:true,cancelable:true}));
    if(cached?.root===root&&cached.markup===before&&cached.wrapper.parentNode===dest){
      const preview=root.querySelector('#fnPreview'),visible=dest.querySelector('#native-ui-fnPreview');
      if(preview&&visible){visible.className=preview.className;visible.innerHTML=preview.innerHTML;cached.markup=root.outerHTML;cached.sources=[root,...root.querySelectorAll('*')];return}
    }
    scheduleNativeSync();return;
  }
  if(e.target.type==='file'){try{const files=new win.DataTransfer();for(const f of e.target.files)files.items.add(f);src.files=files.files}catch(err){fail(err);return}}else {src.value=e.target.value;if('checked'in src)src.checked=e.target.checked}src.dispatchEvent(new win.Event(e.type,{bubbles:true,cancelable:true}));}
 else if(e.type==='click'){
  if(e.target.closest('summary')){const summary=e.target.closest('summary'),nativeSummary=mirrorMap.get(summary);if(nativeSummary){e.preventDefault();nativeSummary.click();scheduleNativeSync(30)}return}
  const anchor=e.target.closest('a[href]');if(currentPage===63&&anchor&&/hayat olaylarıyla puanlama/i.test(anchor.textContent)){e.preventDefault();safe(()=>{currentPage=69;api().openPage(69);applySavedModule();renderStudyToolbar(true);renderStudio();$('studioYBody').scrollTop=0});return}if(anchor){const original=mirrorMap.get(anchor);if(original&&/^https?:$/i.test(original.protocol)){anchor.href=original.href;anchor.target='_blank';anchor.rel='noopener noreferrer';return}}
  if(e.target.matches('input,select,textarea,label,option'))return;
  e.preventDefault();src.dispatchEvent(new win.MouseEvent('click',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY}));
  if(src.hasAttribute('data-run')&&!nativeDoc().getElementById('modal').open&&!api().screen().studio){$('detail').close();closeStudio();home();activeSlot();return}
 }else if(e.type==='submit'){e.preventDefault();src.dispatchEvent(new win.Event('submit',{bubbles:true,cancelable:true}));}
 else if(e.type==='keydown'){src.dispatchEvent(new win.KeyboardEvent('keydown',{key:e.key,bubbles:true,cancelable:true}));}
 // A native change can replace result nodes synchronously. Rebind the
 // visible projection before a second selection can target a detached node.
 // Keep live score/search inputs immediate as before.
 // Animation step buttons synchronously redraw the native chart. Project that
 // completed frame in the same event so the next gesture never starts on stale DOM.
 const animationButton=currentPage===61&&e.type==='click'&&!!src.closest('button');
 if($('moduleStudio').open&&(animationButton||e.type==='change'||(e.type==='input'&&[11,75].includes(currentPage))))syncNative();
 else if(e.type!=='input')scheduleNativeSync()
}
for(const id of ['studioYBody','detailContent','analysisRows','settingsRows','personForm'])for(const evt of ['input','change','click','submit','keydown'])$(id).addEventListener(evt,mirrorForms);
function syncModal(){const doc=nativeDoc(),m=doc.getElementById('modal'),minor=doc.getElementById('minorCard');const active=minor.open?minor:m.open?m:null;if(active){$('detailContent').classList.remove('chartAppearance');$('pwaSettings').hidden=true;$('detail').dataset.nativeModal='1';$('detailTitle').textContent=active.querySelector('h3,h2')?.textContent||'Bilgi';mirror(active,$('detailContent'));const mirrored=$('detailContent').querySelector('dialog');if(mirrored){mirrored.removeAttribute('id');mirrored.setAttribute('open','');mirrored.style.cssText='position:static;display:block;width:100%;max-width:none;margin:0;padding:0;border:0;box-shadow:none;background:transparent;color:inherit;max-height:none';}if(!$('detail').open)$('detail').showModal();}else if($('detail').open&&$('detail').dataset.nativeModal){forgetProjection($('detailContent'));delete $('detail').dataset.nativeModal;$('detail').close()}}
$('closeDetail').onclick=()=>{forgetProjection($('detailContent'));if(apiReady)api().closeModal();$('detail').close();if(apiReady&&$('personEditor').open)renderPeople()};
$('detail').addEventListener('cancel',()=>{forgetProjection($('detailContent'));if(apiReady)api().closeModal()});
function showStudio(){const dialog=$('moduleStudio'),body=$('studioYBody');if(!dialog.open)dialog.showModal();body.scrollTop=0;body.scrollLeft=0}
let scanGeneration=0;
function closeStudio(){scanGeneration++;closeStudioChartFocus();closeStudioOptions();$('studioYBody').scrollTop=0;$('studioYBody').scrollLeft=0;delete $('moduleStudio').dataset.uranian;forgetProjection($('studioYBody'));$('studioYBody').replaceChildren();const tech=$('analysisRows').querySelector('.technicalMenu');if(tech)tech.dataset.revision='';if($('moduleStudio').open)$('moduleStudio').close();if(apiReady){if(currentPage===-1)api().closeStation();if(currentPage===-3||currentPage===-4)api().closeDetailScreen();api().home();}currentModule='';currentPage=0;firstStudioFocus='';lastStudyToolbar='';pairActive=false;relationshipPending=false;medicalPanelIndex=null}
$('studioYBack').onclick=()=>{const saved=catalogReturn;closeStudio();returnToCatalog(saved)};$('studioYChart').onclick=()=>{closeStudio();api().choose(0);home()};$('moduleStudio').addEventListener('cancel',e=>{if(studioChartFocus){e.preventDefault();closeStudioChartFocus()}else closeStudio()});
const timedPages=new Set([17,18,19,20,21,22,23,24,25,26,30,38,39,42,43,44,47,48,49,50,51,52,54,55,56,57,58,61,62,63,64,65,66,67,69,71,72]);
const uranianFocus={'Orta Noktalar':'uFocusTree','Gezegen Resimleri':'pictures','Asteroitler':'uAstPick','Hipotetik Gezegenler':'hypothetical','Katmanlar':'dialView','Uranyen Kesin Temaslar':'exact'};
let firstStudioFocus='',lastStudyToolbar='',stationPending=true,contactPending=true,contactFormState=null,pairActive=false,relationshipPending=false,medicalPanelIndex=null;
const medicalPanels={'Medikal Astrolojik Göstergeler':0,'Organ ve Sistem Kütüphanesi':1,'Mizaç Teorisi':2,'Mizaç Kaymaları':3,'Besin ve Mizaç Kütüphanesi':4,'Hazırlama ve Kombinasyonlar':5,'Medikal Kaynaklar ve Yöntemler':6,'Mizaç Hesaplama':2};
const stagePageTitles={45:'Analiz Arşivi',68:'Analiz Arşivi',11:'Element Analizi',12:'Mizaç Hesaplama',44:'Astrocartography',53:'Yer Değiştirme',72:'Paran kesişimleri',57:'Doğuş ve batış',75:'Medikal Astrolojik Göstergeler'};
function medProjection(){
 const out=nativeDoc().getElementById('out');
 if(medicalPanelIndex===null)medicalPanelIndex=medicalPanels[currentModule]??0;
 if(api().medicalPanel()!==medicalPanelIndex)api().openMedical(medicalPanelIndex);
 const root=out.querySelector('[data-med-panel="'+medicalPanelIndex+'"]');
 if(!root)return;
 const body=$('studioYBody');if(!mirror(root,body,currentModule))return;
 const panel=body.querySelector('[data-med-panel]');
 const notice=el('p','Tarihsel ve sembolik çalışma alanı. Sağlık durumu, tanı, tedavi, hastalık riski veya kişisel beslenme önerisi üretmez.','workNotice medCaution');
 panel.prepend(notice);
 // The native theory and A/B/C calculator share a source panel; only the requested part is visible.
 if(medicalPanelIndex===2){
   const children=[...panel.children],start=children.findIndex(n=>/^Astrolojik mizaç hesaplama$/i.test(n.textContent.trim())&&/^H[1-6]$/.test(n.tagName));
   if(start>=0){for(const [i,n] of children.entries()){if(n===notice)continue;if(currentModule==='Mizaç Hesaplama'?i<start:i>=start)n.hidden=true;}}
 }
 for(const b of body.querySelectorAll('[data-jump="12"]'))b.onclick=e=>{e.stopPropagation();safe(()=>openModule('Mizaç Hesaplama'))};
 removeModuleStatus(panel);styleModuleSections(body);restoreProjectedSections(body);
}
function projectElements(){
 const body=$('studioYBody'),root=body.querySelector('#native-ui-elementF'),result=root?.querySelector('[data-result]');if(!result)return;
 // Keep the exact native tables, chart SVGs, weights and event sources, changing presentation only.
 const resultTables=[...result.querySelectorAll(':scope > .scroll, :scope > .native-table-scroll')];
 const pieGroup=[...result.children].find(n=>n.querySelector('svg[aria-label="Element dağılımı"]'));
 const mode=currentModule;
 if(resultTables.length>=2){
   if(mode==='Element Analizi')resultTables[1].hidden=true;
   if(mode==='Nitelik Analizi')resultTables[0].hidden=true;
   if(mode==='Grafikler')for(const t of resultTables)t.hidden=true;
 }
 if(pieGroup&&mode!=='Grafikler')pieGroup.hidden=true;
 const controls=el('details',null,'elementWeights');controls.id='elementWeights';controls.open=elementWeightsOpen;
 const summary=el('summary','Gösterge konumları ve ağırlıkları');controls.append(summary);
 summary.onclick=e=>{e.preventDefault();elementWeightsOpen=!controls.open;controls.open=elementWeightsOpen};
 controls.ontoggle=()=>{if(controls.isConnected)elementWeightsOpen=controls.open};
 // Native source note and inputs remain together, below the requested result.
 const children=[...root.children];const sourceNote=children.find(n=>n.matches('.note')),sourceLink=children.find(n=>n.matches('p')&&n.querySelector('a'));
 for(const child of children)if(child!==result&&child!==sourceNote&&child!==sourceLink)controls.append(child);
 root.append(controls);
 if(sourceNote)root.append(sourceNote);if(sourceLink)root.append(sourceLink);
 if(mode==='Grafikler')controls.hidden=true;
}
let elementWeightsOpen=false,relocationSequence=0;
function relocationToolbar(){
 const current=api().relocationState(),details=el('details');details.id='relocationDetails';
 details.append(el('summary','Yer seçimi · '+current.name+' ('+current.lat+'°, '+current.lon+'°)'));
 const f=el('form',null,'workForm relocationForm'),q=el('input'),results=el('div',null,'relocationResults'),search=el('label','Şehir ara');
 q.id='relocationSearch';q.type='search';q.placeholder='Şehir adı';search.classList.add('wideField');search.append(q);f.append(search,results);
 const fields={};
 for(const [k,name] of [['name','Yer adı'],['lat','Enlem'],['lon','Boylam']]){
   const label=el('label',name),input=el('input');input.name=k;input.value=current[k];input.required=true;if(k!=='name')input.inputMode='decimal';else input.maxLength=160;label.append(input);f.append(label);fields[k]=input;
 }
 q.oninput=async()=>{const seq=++relocationSequence;try{const rows=await api().searchCities(q.value);if(seq!==relocationSequence||!q.isConnected)return;results.replaceChildren();for(const [city,country,region,lat,lon] of rows){const option=button([city,region,country].filter(Boolean).join(' · '),()=>{++relocationSequence;fields.name.value=city+', '+country;fields.lat.value=lat;fields.lon.value=lon;results.replaceChildren();q.value=city});results.append(option)}}catch(e){if(seq===relocationSequence)results.textContent='Şehir araması yapılamadı. Koordinatları elle girebilirsiniz.'}};
 const run=el('button','Yer değiştirme haritasını hesapla','workApply');run.id='relocationRun';run.type='submit';
 f.append(el('p','Doğum anı ve natal kayıt değişmez. Hesap yeni yerin koordinatlarına göre yapılır.','workNotice'),run);
 f.onsubmit=e=>{e.preventDefault();safe(()=>{api().relocate(Object.fromEntries(Object.entries(fields).map(([k,input])=>[k,input.value])));renderStudyToolbar(true);renderStudio();})};
 details.append(f);return details;
}

const pairPages=new Set([26,50,51]);
const traditionalFocus={'Yıllık ve aylık profeksiyon':'tlProfections','Firdaria':'tlFirdaria','Zodiacal Releasing L1–L4':'tlZR'};
function pairToolbar(){
 const form=el('form',null,'workForm'), selects={}, records=api().list();
 for(const slot of ['A','B']){
  const label=el('label','Kişi '+slot), select=el('select');select.id='relationship'+slot;
  select.append(new Option('Kişi seçin',''));
  const profile=slots[slot];if(profile?.name&&profile.name!=='Adsız kişi')select.append(new Option(profile.name+' · '+profile.p.date+' · '+profile.p.place,'slot'));
  for(const r of records)select.append(new Option(r.name+' · '+r.p.date+' · '+r.p.place,'case:'+r.index));
  select.value=select.options[1]?.value==='slot'?'slot':'';label.append(select);form.append(label);selects[slot]=select;
 }
 const notice=el('p',relationshipPending?'İki kişinin doğum kaydını seçin.':'Yeni seçimleri uygulamak için tekrar hesaplayın.','workNotice');
 const run=el('button','İlişki Haritasını Hesapla','workApply');run.id='relationshipRun';run.type='submit';
 function validate(){run.disabled=!selects.A.value||!selects.B.value}
 selects.A.onchange=selects.B.onchange=validate;validate();form.append(notice,run);
 form.onsubmit=e=>{e.preventDefault();safe(()=>{
   const chosen=Object.fromEntries(['A','B'].map(slot=>[slot,selects[slot].value==='slot'?slots[slot]:api().recordSnapshot(+selects[slot].value.split(':')[1])]));
   api().openRelationship(currentPage,chosen.A,chosen.B);slots=chosen;selected='A';editingSlot='A';relationshipPending=false;applySavedModule();renderStudyToolbar(true);renderStudio();refreshChart();
 })};return form;
}
function studySaveToolbar(){
 const details=el('details');details.id='studySaveDetails';details.append(el('summary','Analizi kaydet'));
 const f=el('form',null,'workForm'),label=el('label','Analiz adı'),input=el('input');input.id='studySaveName';input.required=true;input.maxLength=160;input.value=api().presentationState().name+' · '+currentModule;label.append(input);
 const save=el('button','Kaydet','workApply');save.id='studySaveRun';save.type='submit';const notice=el('p','','workNotice');notice.id='studySaveStatus';notice.setAttribute('role','status');
 f.append(label,save,notice);f.onsubmit=e=>{e.preventDefault();safe(()=>{api().saveStudy(input.value);notice.textContent='Analiz bu cihazdaki arşive kaydedildi.';})};
 details.append(f);return details;
}
let archiveQuery='',archiveSignature='';
function archiveNav(){const row=el('div',null,'tabs');for(const [page,title] of [[-2,'Kayıtlı analizler'],[68,'Gösterge ara'],[45,'Raporlar']]){const b=button(title,()=>safe(()=>{currentPage=page;if(page===-2)api().home();else api().openPage(page);renderStudyToolbar(true);renderStudio()}));b.dataset.archivePage=page;b.classList.toggle('active',currentPage===page);row.append(b)}const past=button('Harita geçmişi',()=>safe(()=>{api().openHistory();syncModal()}));past.id='archiveHistory';row.append(past);return row}
function renderStudyArchive(){
 const body=$('studioYBody'),records=api().studyRecords(),signature=JSON.stringify(records);
 if(archiveSignature===signature&&body.querySelector('#archiveSearch'))return;archiveSignature=signature;
 body.replaceChildren();const search=el('input');search.type='search';search.id='archiveSearch';search.placeholder='Analiz veya teknik ara';search.value=archiveQuery;search.setAttribute('aria-label','Analiz arşivinde ara');const list=el('div');body.append(search,list);
 function draw(){archiveQuery=search.value;list.replaceChildren();const visible=records.filter(r=>norm(r.name+' '+r.title).includes(norm(archiveQuery)));if(!visible.length){list.append(el('p',records.length?'Aramaya uyan analiz yok.':'Henüz kaydedilmiş analiz yok.','muted'));return}
 for(const r of visible){const card=el('article',null,'personCard'),b=button('',()=>safe(()=>{api().loadStudy(r.index);currentPage=api().screen().page;currentModule=stagePageTitles[currentPage]||r.title;$('studioYTitle').textContent=currentModule;pairActive=false;relationshipPending=false;medicalPanelIndex=medicalPanels[currentModule]??null;renderStudyToolbar(true);renderStudio();refreshChart()}),'archiveStudy');b.dataset.studyRecord=r.index;b.append(el('strong',r.name),el('small',[r.title,r.at].filter(Boolean).join(' · ')));const del=button('Analizi sil',()=>safe(()=>{if(confirm(r.name+' silinsin mi?')){api().archiveDelete(r.index);archiveSignature='';renderStudyArchive()}}));del.dataset.deleteStudy=r.index;card.append(b,del);list.append(card)}}
 search.oninput=draw;draw();
}
function contactToolbar(){
 const opts=api().contactOptions();if(!contactFormState)contactFormState={days:7,step:8,moving:1,target:0,angle:0};
 const fields=[['days','Tarama süresi',[7,30,90,180,365].map(x=>[x,x+' gün'])],['step','Tarama adımı',[[8,'3 saat'],[24,'1 saat'],[48,'30 dakika'],[96,'15 dakika']]],['moving','Transit cismi',opts.moving.map((v,i)=>[i,v])],['angle','Açı',[0,22.5,30,45,60,67.5,72,90,112.5,120,135,144,150,157.5,180].map(x=>[x,x+'°'])],['target','Natal gösterge',opts.target.map((v,i)=>[i,v])]];
 const f=el('form',null,'workForm'),selects={};for(const [key,title,values] of fields){const l=el('label',title),select=el('select');select.id='contact-'+key;for(const [v,name] of values)select.append(new Option(name,v));select.value=contactFormState[key];select.onchange=()=>contactFormState[key]=Number(select.value);l.append(select);f.append(l);selects[key]=select}
 const run=el('button','Kesin temasları tara','workApply');run.id='contactRun';run.type='submit';f.append(run);f.onsubmit=e=>{e.preventDefault();run.disabled=true;const generation=++scanGeneration;contactFormState=Object.fromEntries(Object.entries(selects).map(([k,v])=>[k,Number(v.value)]));contactPending=true;$('studioYBody').replaceChildren(el('p','Kesin temas taraması çalışıyor…','muted'));closeStudioOptions();requestAnimationFrame(()=>setTimeout(()=>safe(()=>{try{if(generation!==scanGeneration||currentPage!==-3)return;api().detailScreen('contacts',contactFormState);contactPending=false;renderStudio()}finally{run.disabled=false}}),40))};return f
}
function jumpUranian(target){
 const body=$('studioYBody');let node;
 if(target==='hypothetical'){node=body.querySelector('[data-u="uh"]')?.closest('label');}
 else if(target==='exact'){node=[...body.querySelectorAll('details')].find(x=>x.querySelector('summary')?.textContent.includes('Kesin transit temasları · ayarlar'));}
 else node=body.querySelector('#native-ui-'+target);
 if(node){for(let p=node.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'){p.open=true;const original=mirrorMap.get(p);if(original)original.open=true;}if(node.tagName==='DETAILS'){node.open=true;const original=mirrorMap.get(node);if(original)original.open=true;}node.scrollIntoView({block:'start'})}
}
function closeStudioOptions(){const popup=$('studioOptionsDialog');if(popup?.open)popup.close()}

const scanPrefsKey='anDesignScanPrefs';
function scanPrefs(){try{return JSON.parse(localStorage.getItem(scanPrefsKey)||'{}')||{}}catch{return {}}}
function savedScan(kind){return scanPrefs()[kind]||null}
function writeScan(kind,value){const prefs=scanPrefs();if(value)prefs[kind]=value;else delete prefs[kind];localStorage.setItem(scanPrefsKey,JSON.stringify(prefs))}
function modulePreferenceToolbar(){
 const d=el('details');d.id='modulePreferenceDetails';d.append(el('summary','Modül ayarları'));
 const row=el('div',null,'person-actions'),status=el('p','','muted small');status.setAttribute('role','status');
 const save=button('Ayarları kaydet',()=>safe(()=>{
   if(currentPage===-1)writeScan('station',{duration:$('stationDuration').value,step:$('stationStep').value});
   else if(currentPage===-3)writeScan('contact',{...contactFormState});
   else api().setModuleSave(currentPage);
   status.textContent='Ayarlar sonraki haritalar için kaydedildi.';
 }));save.id='modulePrefsSave';
 const reset=button('Varsayılana dön',()=>safe(()=>{
   const extra=currentPage===7?' Kişisel formüller silinecek.':'';
   if(!confirm('Bu modülün kayıtlı tercihleri sıfırlansın mı?'+extra))return;
   if(currentPage===-1){writeScan('station',null);$('stationDuration').selectedIndex=0;$('stationStep').selectedIndex=0;}
   else if(currentPage===-3){writeScan('contact',null);contactFormState={days:7,step:8,moving:1,target:0,angle:0};for(const [k,v] of Object.entries(contactFormState))if($('contact-'+k))$('contact-'+k).value=v;}
   else {api().resetModuleSave(currentPage);renderStudio();}
   status.textContent='Varsayılan ayarlar uygulandı.';
 }));reset.id='modulePrefsReset';
 row.append(save,reset);d.append(row,status);
 if(currentPage===7)d.append(el('small','Formüllerin kendi kaydetme işlemi kalıcıdır. Bu sıfırlama kişisel formülleri de siler.','muted'));
 return d;
}
function applySavedModule(){if(currentPage>0&&api().screen().studio&&!relationshipPending)api().applyModuleSave(currentPage)}
function openUpdateSettings(){
 const d=detailForm('Güncelleme Kontrolü');d.append(el('p','Kurulu sürüm ve çevrimdışı kullanım durumu.','muted'));$('pwaSettings').hidden=false;
}
function openDefaultSettings(){
 const d=detailForm('Varsayılan Ayarlar');
 d.append(el('p','Hesaplama tercihleri, orb, tema, görünüm, modül tercihleri ve kişisel formüller fabrika ayarlarına döner. Kişiler, notlar, gruplar, kişisel sözlük ve kayıtlı analizler korunur.'));
 const reset=button('Bütün ayarları varsayılana döndür',()=>safe(()=>{
   if(!confirm('Tüm ayarlar ve kişisel formüller sıfırlansın mı? Kişiler ve kayıtlı analizler silinmeyecek.'))return;
   api().resetAllPreferences();setTheme('dark',false);activeSlot();lastChartControls='';refreshChart();renderAnalysis();d.append(el('p','Varsayılan ayarlar uygulandı.','workNotice'));
 }));reset.id='resetAllPreferences';d.append(reset);
}
function openDevelopment(){
 const d=detailForm('Geliştirme Durumu'),info=api().moduleDevelopment(),byId=new Map(info.map(v=>[v.page,v]));
 d.append(el('p','Her modül ayrı listelenir. Yüzde, belgelenmiş dört geliştirme aşamasının puanıdır; doğruluk oranı değildir. Aynı hesap motorunu kullanan modüller aynı kaynak kanıtını paylaşabilir.','muted'));
 const search=el('input');search.type='search';search.placeholder='Modül ara';search.setAttribute('aria-label','Geliştirme durumunda modül ara');
 const filters=el('select');filters.setAttribute('aria-label','Modül aşamasına göre filtrele');for(const [v,n] of [['all','Bütün aşamalar'],['1','1 · Geliştirildi'],['2','2 · Ana kaynak tanımlı'],['3','3 · Kısmi denetim'],['admin','Yönetim / kullanıcı tanımlı']])filters.append(new Option(n,v));
 const list=el('div',null,'developmentList');list.id='developmentList';const count=el('small','','muted');
 d.append(search,filters,count,list);
 const stageFor=records=>{const source=records.length>0&&records.every(v=>v.source),evidence=source&&records.every(v=>v.evidence);return evidence?3:source?2:1};
 const stages=['','Geliştirildi · kaynak kabulü bekliyor','Ana kaynak tanımlı · yöntem denetimi bekliyor','Belgelenmiş kısmi denetim · bağımsız tam kabul bekliyor'];
 const progressFor=(name,stage)=>{const p=el('progress');p.max=4;p.value=stage;p.setAttribute('aria-label',name+' geliştirme aşaması '+stage+'/4');return p};
 const draw=()=>{list.replaceChildren();const q=norm(search.value);let total=0;
 for(const [group,,items] of groups){
  const heading=el('h3',group);let groupRows=0;
  for(const [,name] of items){
   if(!norm(group+' '+name).includes(q))continue;
   const ids=routes[name]||[],native=ids.map(n=>byId.get(n)).filter(Boolean),admin=group==='Kişiler'||group==='Ayarlar'||name==='Formül atölyesi'||name==='Kaynaklar';
   const stage=admin?'admin':String(stageFor(native));if(filters.value!=='all'&&filters.value!==stage)continue;
   if(!groupRows++)list.append(heading);total++;
   const card=el('article',null,'developmentRow');card.dataset.moduleStatus=name;card.dataset.stage=stage;card.append(el('strong',name));
   if(admin){card.append(el('small',name==='Formül atölyesi'?'Çalışıyor · kişisel formüllerin geçerliliği kullanıcı formülüne bağlı':'Çalışıyor · yöntem doğrulama yüzdesi uygulanmaz','muted'));}
   else{const n=Number(stage);card.append(el('span','%'+n*25),el('small','Aşama '+n+' / 4 · '+stages[n],'developmentStage'),progressFor(name,n));
    if(native.some(v=>v.partial))card.append(el('small','Kapsam: kısmi','muted'));
    if(native.length===1)card.append(el('small','Kaynak durumu: '+native[0].status,'muted'));
    else if(native.length>1){for(const v of native)card.append(el('small',v.title+' · Aşama '+stageFor([v])+'/4 · '+v.status,'muted'));}
    else card.append(el('small','Bu özelliğe özgü bağımsız yöntem denetimi kaydı henüz burada tanımlı değil.','muted'));
   }
   if(native.length){
    const sources=el('details',null,'developmentSources');sources.append(el('summary','Kaynak ve doğrulama'));
    for(const v of native){
      if(native.length>1)sources.append(el('h4',v.title));
      sources.append(el('p',v.status,'muted small'));if(v.note)sources.append(el('p',v.note,'muted small'));
      for(const profile of v.references||[]){
        if(profile.separate)sources.append(el('h4',profile.title));
        sources.append(el('p','Ana kaynak: '+(profile.primary.join(' · ')||'Henüz kabul edilmiş ana kaynak yok')));
        if(profile.support.length)sources.append(el('p','Karşılaştırma: '+profile.support.join(' · ')));
        if(profile.rule)sources.append(el('p',profile.rule,'muted small'));
      }
    }
    card.append(sources);
   }
   list.append(card);
  }
 }count.textContent=total+' modül';};search.oninput=draw;filters.onchange=draw;draw();
}

function mountStudioOptions(tools,controls){
 if(!controls.length)return;
 const popup=el('dialog');popup.id='studioOptionsDialog';popup.setAttribute('aria-labelledby','studioOptionsTitle');popup.addEventListener('cancel',e=>e.stopPropagation());
 const head=el('div',null,'studioOptionsHead'),title=el('h3','Analiz araçları');title.id='studioOptionsTitle';
 const close=button('Kapat',()=>popup.close());close.id='studioOptionsClose';head.append(title,close);
 const body=el('div',null,'studioOptionsBody');body.append(...controls);popup.append(head,body);
 const trigger=button('☷',()=>{if(!popup.open){popup.showModal();for(const f of popup.querySelectorAll('.transitForm'))f.dispatchEvent(new Event('transit-refresh'))}});trigger.id='studioOptionsOpen';trigger.setAttribute('aria-label','Analiz araçları');trigger.title='Analiz araçları';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',popup.id);
 $('studioYHead').insertBefore(trigger,$('studioYChart'));$('moduleStudio').append(popup);tools.hidden=!tools.children.length;
}
function renderStudyToolbar(force=false){
 const tools=$('studioYTools'),state=api().screen(),p=api().presentationState().p,studio=$('moduleStudio');
 const isDial=currentPage===17,controls=[];
 if(isDial)studio.dataset.uranian='true';else delete studio.dataset.uranian;
 const pages=routes[currentModule]||[],key=JSON.stringify([currentModule,currentPage,p.transit,p.tt,p.tz,state.studio,pairActive,relationshipPending,medicalPanelIndex,currentPage===53?api().relocationState():null]);
 if(!force&&lastStudyToolbar===key)return;lastStudyToolbar=key;closeStudioOptions();$('studioOptionsOpen')?.remove();$('studioOptionsDialog')?.remove();tools.replaceChildren();tools.hidden=false;
 if(pages.length>1){const row=el('div',null,'tabs studyRouteTabs');for(const i of pages){const b=button(api().titles()[i-1],()=>safe(()=>{currentPage=i;api().openPage(i);applySavedModule();renderStudyToolbar(true);renderStudio()}));b.classList.toggle('active',currentPage===i);row.append(b)}tools.append(row)}
 if(pairActive&&pairPages.has(currentPage))tools.append(pairToolbar());
 if(currentModule==='Analiz Arşivi')tools.append(archiveNav());
 if(currentPage===-2)return;
 if(currentPage===-3){const date=el('details');date.id='studioTransitDetails';date.append(el('summary','Transit başlangıcı · '+p.transit+' '+p.tt+' UTC'+p.tz),transitForm(()=>{renderStudyToolbar(true);renderStudio()}));controls.push(date,contactToolbar(),modulePreferenceToolbar());mountStudioOptions(tools,controls);return;}
 if(currentPage===-4){const b=button('CL referans verisi',()=>safe(()=>{api().openCL();syncModal()}));b.id='auditCL';tools.append(b);return;}
 if(currentModule==='Mizaç Hesaplama'){const b=button(currentPage===12?'A/B/C hesaplamasına dön':'Eski dört gösterge modelini aç',()=>safe(()=>{currentPage=currentPage===12?75:12;if(currentPage===75)api().openMedical(2);else api().openPage(12);applySavedModule();renderStudyToolbar(true);renderStudio()}));b.id='legacyTemperament';tools.append(b)}
 if(currentPage===53)controls.push(relocationToolbar());
 if(currentPage===43){const row=el('div',null,'tabs');for(const [name,target] of [['Profeksiyon','tlProfections'],['Firdaria','tlFirdaria'],['Zodiacal Releasing','tlZR']])row.append(button(name,()=>jumpUranian(target)));tools.append(row)}
 if(currentPage===66)tools.append(el('p','Dört ayrı gerçek harita ve ortak konum tablosu.','workNotice'));
 if(currentPage===17){
  const row=el('div',null,'tabs uranianScaleBar');row.setAttribute('aria-label','Kadran ölçeği');for(const n of [360,90,45,22.5]){const b=button(n+'°',()=>safe(()=>{api().dial(n);renderStudio();renderStudyToolbar(true);if(/^\d+(?:\.\d+)?° Kadran$/.test(currentModule))$('studioYBody').scrollTop=0}));b.dataset.dialScale=n;b.classList.toggle('active',state.dial===n);b.setAttribute('aria-pressed',String(state.dial===n));row.append(b)}tools.append(row)
 }
 if((timedPages.has(currentPage)||currentPage===-1||(currentPage===75&&medicalPanelIndex===0))&&!relationshipPending){const d=el('details');d.id='studioTransitDetails';d.append(el('summary','Hedef / transit · '+p.transit+' '+p.tt+' UTC'+p.tz),transitForm(()=>{renderStudyToolbar(true);renderStudio()}));controls.push(d)}
 if(currentPage===-1){
  const f=el('form',null,'workForm'),duration=el('select'),step=el('select'),durationLabel=el('label','Tarama süresi'),stepLabel=el('label','Tarama adımı');
  duration.id='stationDuration';step.id='stationStep';
  for(const v of [7,30,90,180,365]){const o=el('option',v+' gün');o.value=v;duration.append(o)}
  for(const [v,n] of [[8,'3 saat'],[24,'1 saat'],[48,'30 dakika'],[96,'15 dakika']]){const o=el('option',n);o.value=v;step.append(o)}
  const saved=savedScan('station');if(saved){if([...duration.options].some(o=>o.value===saved.duration))duration.value=saved.duration;if([...step.options].some(o=>o.value===saved.step))step.value=saved.step;}durationLabel.append(duration);stepLabel.append(step);f.append(durationLabel,stepLabel);
  const run=el('button','Durağanlıkları Tara','workApply');run.id='stationRun';run.type='submit';f.append(run);
  f.onsubmit=e=>{e.preventDefault();run.disabled=true;const generation=++scanGeneration;const requestedDuration=duration.value,requestedStep=step.value;run.textContent='Taranıyor…';$('studioYBody').replaceChildren(el('p','Hassas durağanlık taraması çalışıyor. Seçilen aralığa göre uzun sürebilir.','muted'));stationPending=true;closeStudioOptions();
    requestAnimationFrame(()=>setTimeout(()=>safe(()=>{try{if(generation!==scanGeneration||currentPage!==-1)return;api().stationScreen(requestedDuration,requestedStep);stationPending=false;renderStudio();}finally{run.disabled=false;run.textContent='Durağanlıkları Tara'}}),40));
  };controls.push(f);
 }
 if(state.studio&&![11,44,53,57,72,74,75].includes(currentPage)){const d=el('details');d.id='studioOrbDetails';d.append(el('summary','Orb ayarı'));const row=el('div',null,'workToolbar'),label=el('label','Orb (°)'),input=el('input');input.type='number';input.min=0;input.max=15;input.step=.1;input.value=state.orb;input.style.width='75px';label.append(input);row.append(label,button('Orbu uygula',()=>safe(()=>{api().studyOrb(input.value);renderStudio();closeStudioOptions()})));d.append(row);controls.push(d)}
 if(state.studio&&currentPage>0&&![11,75].includes(currentPage)&&!(pairActive&&relationshipPending)){
  controls.push(studySaveToolbar());const report=el('details');report.id='studioReportDetails';report.append(el('summary','Analiz raporu'));const row=el('div',null,'person-actions');for(const [key,title] of [['reportAdd','Rapora ekle'],['reportOpen','Raporu aç'],['csvReport','CSV indir'],['xls','Excel indir'],['pdf','Yazdır / PDF']]){const b=button(title,()=>safe(()=>{api().reportAction(key);syncModal()}));b.id='report-'+key;row.append(b)}report.append(row);controls.push(report);
 }
 if(currentPage===46){const row=el('div',null,'person-actions'),b=button('CL referans verisi',()=>safe(()=>{api().openCL();syncModal()}));b.id='openCL';const delta=button('Swiss / Moshier fark tablosu',()=>safe(()=>{currentPage=-4;currentModule='Hesaplama Araçları';$('studioYTitle').textContent='Motor farkları';api().detailScreen('audit');renderStudyToolbar(true);renderStudio()}));delta.id='motorDifferences';row.append(b,delta);tools.append(row)}
 if(currentPage===-1||(currentPage>0&&state.studio&&!(pairActive&&relationshipPending)&&currentModule!=='Analiz Arşivi'))controls.push(modulePreferenceToolbar());
 mountStudioOptions(tools,controls);
 tools.hidden=!tools.children.length;
}
// Do not infer a result's time basis from the natal offset: event dates can have different DST.
function showTimeBasisNotice(){
 const body=$('studioYBody');
 const pages=new Set([-3,-1,18,19,20,21,22,23,24,25,26,37,38,39,42,43,44,47,48,49,50,51,53,54,55,56,57,58,61,62,63,64,65,66,67,69,71,72]);
 if(!pages.has(currentPage))return;
 let note=body.querySelector('#studyTimeBasis');
 if(!note){note=el('p',null,'workNotice');note.id='studyTimeBasis';body.prepend(note)}
 const p=api().presentationState().p;
 const text='Saat standardı: UTC / UT = UTC+00:00 (sivil saat gösterimi). UTC olarak belirtilen sonuçları yerel saate çevirmek için olayın tarih ve konumundaki UTC farkını uygulayın. Saat dilimi belirtilmeyen sonuçları yerel saat olarak varsaymayın. Doğum UTC farkı: '+p.zone+' · Hedef UTC farkı: '+p.tz+'. Bu farklar farklı tarihlerde değişebilir.';
 setTextIfChanged(note,text);
}
function renderStudio(){
 if(currentPage===-2){renderStudyArchive();return}
 if(pairActive&&relationshipPending){$('studioYBody').replaceChildren(el('p','İlişki haritası için A ve B kişilerini seçip hesaplayın.','muted'));return}
 const state=api().screen();if(currentPage>0&&state.studio&&state.page!==currentPage){
   currentPage=state.page;
   if(currentPage===12){currentModule='Mizaç Hesaplama';$('studioYTitle').textContent=currentModule;medicalPanelIndex=2;}
   if(!(routes[currentModule]||[]).includes(currentPage)){currentModule=stagePageTitles[currentPage]||api().titles()[currentPage-1];$('studioYTitle').textContent=currentModule;pairActive=false;relationshipPending=false;medicalPanelIndex=medicalPanels[currentModule]??null;}
   renderStudyToolbar(true);
 }
 if(currentPage===75){medProjection();return}
 if(currentPage===-3&&contactPending){if(!$('studioYBody').textContent.includes('tarama çalışıyor'))$('studioYBody').replaceChildren(el('p','Transit cismini, açıyı, natal göstergeyi ve dönemini seçin.','muted'));return}
 if(currentPage===-1&&stationPending){if(!$('studioYBody').textContent.includes('tarama çalışıyor'))$('studioYBody').replaceChildren(el('p','Başlangıç tarihini, süreyi ve tarama adımını seçin.','muted'));return}
 const out=nativeDoc().getElementById([-1,-3,-4].includes(currentPage)?'detail':'out');if(!out)return;
 // Preserve the actual fold state synchronously, including before the browser's toggle event.
 if(currentPage===11&&$('moduleStudio').open&&$('elementWeights'))elementWeightsOpen=$('elementWeights').open;
 const replaced=mirror(out,$('studioYBody'),currentModule+'|'+currentPage);
 showTimeBasisNotice();
 if(replaced){
  const projection=$('studioYBody').querySelector('#native-ui-out');if(projection)removeModuleStatus(projection);
  if(currentPage===17){prioritizeDial($('studioYBody'));if(currentModule!=='Katmanlar')$('studioYBody').querySelector('#native-ui-dialView')?.remove();}
  if(currentPage===11)projectElements();
  styleModuleSections($('studioYBody'));restoreProjectedSections($('studioYBody'));
 }
 if(currentPage===61){const stamp=$('studioYBody').querySelector('#native-ui-animated h3'),time=api().animationTime();if(stamp&&time){const label=time.local+' UTC'+time.offset+' · '+time.step+' adım';if(stamp.textContent!==label)stamp.textContent=label;stamp.title=time.utc+' UTC';}}
 if(currentPage===-3){const bar=$('studioYBody').querySelector('.bar');if(bar)bar.hidden=true}
 if(currentPage===68){for(const id of ['backup','restoreFile','readbackup']){const n=$('studioYBody').querySelector('#native-ui-'+id);if(n)n.hidden=true}}
 if(currentPage===45){const n=$('native-ui-archive');if(n)n.hidden=true}
 if(currentPage===12){if(!$('legacyTemperamentNotice')){const note=el('p','Eski model · tarihsel sembolik yöntem; A/B/C hesaplamasından ayrıdır. Sağlık veya beslenme değerlendirmesi değildir.','workNotice');note.id='legacyTemperamentNotice';$('studioYBody').prepend(note)}}
 if(currentPage===53){const old=$('studioYBody').querySelector('[data-text="rel"]')?.closest('.bar');if(old)old.hidden=true;}
 if(pairActive&&pairPages.has(currentPage))for(const panel of $('studioYBody').querySelectorAll('.partner17'))panel.hidden=true;
 if(firstStudioFocus){const t=firstStudioFocus;firstStudioFocus='';requestAnimationFrame(()=>jumpUranian(t));}
 if(currentPage===17){const oldScale=$('studioYBody').querySelector('#native-ui-urange');if(oldScale)oldScale.hidden=true;
 if(/^\d+(?:\.\d+)?° Kadran$/.test(currentModule))$('studioYTitle').textContent=state.dial+'° Kadran';
 for(const b of $('studioYTools').querySelectorAll('[data-dial-scale]')){const active=Number(b.dataset.dialScale)===state.dial;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))}

 const pics=$('studioYBody').querySelector('#native-ui-gotoPics');if(pics)pics.onclick=e=>{e.stopPropagation();jumpUranian('pictures')};
 }
}
function openModule(title){
 if(title==='Kişi Kütüphanesi')return openPeople();
 if(title==='Kişi İçe/Dışa Aktar')return openTransfer();
 if(title==='Analiz Arşivi'){archiveSignature='';archiveQuery='';currentModule=title;currentPage=-2;api().home();$('studioYTitle').textContent=title;renderStudyToolbar(true);renderStudyArchive();showStudio();return}
 if(title==='Uygulama Görünümü')return openAppearance();
 if(title==='Güncelleme Kontrolü')return openUpdateSettings();
 if(title==='Varsayılan Ayarlar')return openDefaultSettings();
 if(title==='Geliştirme Durumu')return openDevelopment();
 if(title==='Yedekleme ve Geri Yükleme')return openTransfer(true);
 if(title==='Orb Ayarları')return openOrbSettings();
 if(title==='Çift Harita'||title==='Üçlü Harita'){api().choose(title==='Çift Harita'?2:4);home();return}
 if(title==='Natal Harita'){api().choose(0);home();return}
 if(title==='Transit'){api().transit(currentTransit());api().choose(1);activeSlot();home();return}
 const prefs={'Hesaplama Motoru':['engine'],'Zodyak ve Ayanamsa':['z'],'Ev Sistemleri':['h'],'Astrolojik Hesaplama Tercihleri':['node']};
 if(Object.hasOwn(prefs,title))return openPreferences(title,prefs[title]);
 if(title==='Kesin Temaslar'){currentModule=title;currentPage=-3;contactPending=true;contactFormState=savedScan('contact');api().home();$('studioYTitle').textContent=title;renderStudyToolbar(true);renderStudio();showStudio();return}
 if(title==='Durağanlıklar'){currentModule=title;currentPage=-1;stationPending=true;api().home();$('studioYTitle').textContent=title;renderStudyToolbar(true);renderStudio();showStudio();return}
 const pages=routes[title];if(!pages?.length){$('detailTitle').textContent=title;$('detailContent').replaceChildren(el('p','Bu menünün özel bağlantısı henüz tamamlanmadı.'));$('detail').showModal();return}
 currentModule=title;currentPage=pages[0];$('studioYTitle').textContent=title;medicalPanelIndex=medicalPanels[title]??null;elementWeightsOpen=false;
 if(pairPages.has(currentPage)){activeSlot();pairActive=true;relationshipPending=true;api().home();}
 else if(medicalPanelIndex!==null)api().openMedical(medicalPanelIndex);
 else if(title.includes('° Kadran'))api().dial(Number(title.split('°')[0]));
 else {api().openPage(currentPage);if(currentPage===17)firstStudioFocus=uranianFocus[title]||'';if(currentPage===43)firstStudioFocus=traditionalFocus[title]||'';}
 applySavedModule();renderStudyToolbar(true);renderStudio();showStudio();
}
function detailForm(title){$('pwaSettings').hidden=true;delete $('detail').dataset.nativeModal;$('detailTitle').textContent=title;const d=$('detailContent');forgetProjection(d);d.classList.remove('chartAppearance');d.replaceChildren();if(!$('detail').open)$('detail').showModal();return d}
function openPreferences(title,keys){const d=detailForm(title),f=nativeDoc().getElementById('f'),selects=[];for(const key of keys){const s=f.elements[key];if(!s)continue;const l=el('label',s.closest('label')?.childNodes[0]?.textContent||key),c=s.cloneNode(true);c.id='pref-'+key;c.removeAttribute('name');c.value=s.value;l.append(c);d.append(l);selects.push([key,c])}const apply=button('Uygula',()=>safe(()=>{if(!api().setPreferences(Object.fromEntries(selects.map(([k,c])=>[k,c.value]))))throw Error('Hesaplama başarısız');activeSlot();$('detail').close();refreshChart();renderAnalysis()}));apply.id='prefApply';d.append(apply)}
function openOrbSettings(){const d=detailForm('Orb Ayarları'),o=api().orbPrefs(),f=el('form',null,'workForm'),inputs={};for(const [key,title] of [['chart','Harita açı orbu (°)'],['study','Analiz başlangıç orbu (°)']]){const l=el('label',title),c=el('input');c.id=key+'Orb';c.type='number';c.min=0;c.max=15;c.step=.1;c.required=true;c.value=o[key];inputs[key]=c;l.append(c);f.append(l)}const apply=el('button','Kaydet');apply.id='orbSave';apply.type='submit';const reset=button('Varsayılana dön',()=>{inputs.chart.value=6;inputs.study.value=1});reset.id='orbReset';f.append(el('p','Medikal analizlerin kendi orb ayarları ayrıdır.','muted small'),apply,reset);f.onsubmit=e=>{e.preventDefault();safe(()=>{api().setOrbPrefs(+inputs.chart.value,+inputs.study.value);$('detail').close();refreshChart();renderAnalysis()})};d.append(f)}
function openAppearance(){const d=detailForm('Uygulama Görünümü'),row=el('div',null,'person-actions');for(const [mode,title] of [['dark','Koyu'],['light','Açık']]){const b=button(title,()=>{setTheme(mode);openAppearance()});b.id='theme-'+mode;b.classList.toggle('active',document.body.classList.contains('light')===(mode==='light'));row.append(b)}d.append(row)}
async function exportPng(source=nativeDoc().querySelector('#wheel svg')){
 try{const svg=source?.cloneNode(true);if(!svg)throw Error('Harita hazır değil.');svg.setAttribute('xmlns','http://www.w3.org/2000/svg');const box=svg.viewBox.baseVal,w=box.width||640,h=box.height||640;const scale=1600/Math.max(w,h),canvas=document.createElement('canvas');canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);svg.setAttribute('width',canvas.width);svg.setAttribute('height',canvas.height);svg.removeAttribute('style');const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'}));try{const img=new Image();img.src=url;await img.decode();canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('PNG oluşturulamadı.');const link=el('a'),out=URL.createObjectURL(blob);link.href=out;link.download='AstroNova-harita.png';link.click();setTimeout(()=>URL.revokeObjectURL(out),1500)}finally{URL.revokeObjectURL(url)}}catch(e){fail(e)}
}
function downloadJSON(data,filename){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=el('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function openTransfer(full=false){
 const d=detailForm(full?'Yedekleme ve Geri Yükleme':'Kişi İçe/Dışa Aktar');
 const note=el('p',full?'Kişiler, grup ve notlar, kayıtlı analizler ve desteklenen ayarları yedekler. Geçici geçmiş ve harici JPL dosyası dahil değildir.':'Kişi arşivi, grup ve notları içerir. Eski AstroNova1 JSON arşivleri de içe aktarılabilir.','muted small');
 const exportBtn=button(full?'Çalışma alanını dışa aktar (JSON)':'Kişileri dışa aktar (JSON)',()=>safe(()=>{const data=full?api().exportWorkspace():api().exportPeople();if(full)data.theme=document.body.classList.contains('light')?'light':'dark';downloadJSON(data,full?'AstroNova-calisma-alani.json':'AstroNova-kisiler.json')}));
 exportBtn.id=full?'workspaceExport':'peopleExport';
 const l=el('label',full?'Çalışma alanı yedeğini seç':'Kişi arşivini seç'),input=el('input');input.type='file';input.accept='.json,application/json';input.id='archiveInput';l.append(input);
 const status=el('p','Dosya seçilmedi.','workNotice');status.id='archiveStatus';status.setAttribute('role','status');
 const preview=el('div',null,'archivePreview');preview.id='archivePreview';preview.hidden=true;
 let data=null,sequence=0;
 function showPreview(plan){
  preview.replaceChildren();const grid=el('dl',null,'archivePreviewGrid');
  for(const [label,value] of [['Yeni kişi',plan.people],['Yeni analiz',plan.analyses],['Yeni grup',plan.groupsAdded],['Atlanacak mevcut kayıt',plan.skipped]]){grid.append(el('dt',label),el('dd',String(value)))}
  preview.append(grid);
  if(full){
   preview.append(el('h3','Ayar değişiklikleri'));
   if(plan.changes.length){const list=el('ul');for(const c of plan.changes){list.append(el('li',c.label+': '+c.before+' → '+c.after))}preview.append(list)}
   else preview.append(el('p','Motor, zodyak, ev sistemi, düğüm, orb ve tema değerleri aynı.','muted small'));
   preview.append(el('p','Gösterge katmanları, görünüm ve diğer desteklenen ayarlar da yedekten uygulanır.','muted small'));
  }
  preview.hidden=false;
 }
 const apply=button('İçe aktar',()=>{
  if(!data)return;
  if(full&&!confirm('Kayıtlar birleştirilecek; hesaplama ve görünüm ayarları yedekten uygulanacak. Devam edilsin mi?'))return;
  apply.disabled=true;
  try{
   const x=api().importArchive(data,full);
   if(full&&['light','dark'].includes(data.theme))setTheme(data.theme,false);
   status.textContent=x.people+' kişi, '+x.analyses+' analiz, '+x.groupsAdded+' grup eklendi; '+x.skipped+' mevcut kayıt atlandı.';
   data=null;input.value='';preview.hidden=true;
   activeSlot();refreshChart();renderAnalysis();if($('personEditor').open)renderPeople();
  }catch(e){
   status.textContent='İçe aktarılamadı: '+e.message;
   // Retain the selected file for retry only if no commit succeeded.
   apply.disabled=!data||e.message.includes('geri alınması doğrulanamadı');
  }
 });apply.id='archiveApply';apply.disabled=true;
 input.onchange=async()=>{
  const seq=++sequence;data=null;apply.disabled=true;preview.hidden=true;status.textContent='Dosya denetleniyor…';
  const file=input.files[0];if(!file){status.textContent='Dosya seçilmedi.';return}
  try{
   if(file.size>8*1024*1024)throw Error('Dosya 8 MB sınırını aşıyor.');
   const parsed=JSON.parse(await file.text());if(seq!==sequence||!input.isConnected||!$('detail').open)return;
   const plan=api().previewImport(parsed,full);data=parsed;showPreview(plan);status.textContent='Dosya kabul edildi. Mevcut kayıtların üzerine yazılmaz.';apply.disabled=false;
  }catch(e){if(seq!==sequence||!input.isConnected)return;preview.hidden=true;status.textContent='Dosya kabul edilmedi: '+e.message}
 };
 d.append(note,exportBtn,l,status,preview,apply);
 if(!full){const sf=button('Solar Fire dosyasından içe aktar',()=>safe(()=>{api().openSF();syncModal()}));sf.id='solarFireImport';d.append(sf)}
 d.append(el('p','Kişisel verileri içeren yedek dosyalarını güvenli bir yerde saklayın.','muted small'))
}
// Native layer catalogue and view choices. Inline settings never scroll into results or catalog.
function closeInline(){settings.hidden=true;currentSettings='';$('indicatorOptions').classList.remove('active');$('viewOptions').classList.remove('active');$('workspace').scrollTop=0}
function settingsRow(data,fn){const l=el('label',null,'optionRow'),c=el('input'),t=el('span',(data.tag?data.tag+' ':'')+data.name);c.type='checkbox';c.checked=data.checked;c.onchange=()=>safe(()=>{fn(data.key,c.checked);refreshChart()});l.append(c,t);return l}
function categories(){if(currentSettings==='Astrolojik Göstergeler'){const a=api().layers();a[0].title='Gezegenler ve Ay düğümü';return a}return [{title:'Görünüm',entries:[{key:'aspect',name:'Açı çizgileri'},{key:'hLines',name:'Ev çizgileri'},{key:'deg',name:'Gösterge dereceleri'}].map(x=>({...x,checked:api().view().flatMap(g=>g.entries).find(v=>v.key===x.key)?.checked}))},...api().view()]}
function drawSettings(){const rows=$('settingsRows');rows.replaceChildren();const indicator=currentSettings==='Astrolojik Göstergeler',g=categories().find(g=>g.title===currentCategory);if(!g)return;for(const r of g.entries.filter(v=>norm(v.name).includes(norm($('settingsSearch').value))))rows.append(settingsRow(r,indicator?api().layer:api().setView));if(!indicator&&currentCategory==='Görünüm'){rows.append(button('Tam ekran',fullscreen),button('Harita Görselini Dışa Aktar (SVG)',()=>api().exportChart()),button('PNG olarak dışa aktar',()=>exportPng()));const l=el('label','Derece-dakika gösterimi'),s=el('select');for(const [v,t] of [['floor','Tamamlanan dakika'],['nearest','En yakın dakika (burç içi)']]){const o=el('option',t);o.value=v;s.append(o)}s.value=api().minute();s.onchange=()=>{api().setMinute(s.value);refreshChart()};l.append(s);rows.append(l)}}
function openInline(name){safe(()=>{if(currentSettings===name)return closeInline();currentSettings=name;settings.hidden=false;$('settingsTitle').textContent=name;$('settingsSearch').hidden=name!=='Astrolojik Göstergeler';$('settingsSearch').value='';$('indicatorOptions').classList.toggle('active',name==='Astrolojik Göstergeler');$('viewOptions').classList.toggle('active',name==='Harita Görünümü');const cats=$('settingsCats');cats.replaceChildren();const groups=categories();currentCategory=groups[0].title;for(const g of groups){const b=button(g.title,()=>{currentCategory=g.title;$('settingsSearch').value='';for(const c of cats.children)c.classList.toggle('active',c===b);drawSettings();$('settingsRows').scrollTop=0});b.classList.toggle('active',g.title===currentCategory);cats.append(b)}drawSettings();settings.scrollIntoView({block:'nearest'})})}
$('settingsSearch').oninput=drawSettings;$('indicatorOptions').onclick=()=>openInline('Astrolojik Göstergeler');$('viewOptions').onclick=()=>safe(()=>{closeInline();showChartDisplay()});$('chartFullscreen').onclick=fullscreen;$('settingsReset').onclick=()=>safe(()=>{if(currentSettings==='Astrolojik Göstergeler')api().resetLayers();else api().resetView();drawSettings();refreshChart()});
async function fullscreen(){const w=$('workspace'),active=w.classList.contains('anp-fullscreen');if(active){if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});document.body.classList.remove('anp-fullscreen-fallback');w.classList.remove('anp-fullscreen');$('chartFullscreen').textContent='⛶';$('chartFullscreen').setAttribute('aria-label','Tam ekran');$('chartFullscreen').title='Tam ekran';$('viewOptions').hidden=false;home();return}closeInline();w.classList.add('anp-fullscreen');document.body.classList.add('anp-fullscreen-fallback');$('chartFullscreen').textContent='×';$('chartFullscreen').setAttribute('aria-label','Tam ekrandan çık');$('chartFullscreen').title='Tam ekrandan çık';$('viewOptions').hidden=true;try{await w.requestFullscreen?.()}catch{}}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&$('workspace').classList.contains('anp-fullscreen')){document.body.classList.remove('anp-fullscreen-fallback');$('workspace').classList.remove('anp-fullscreen');$('chartFullscreen').textContent='⛶';$('chartFullscreen').setAttribute('aria-label','Tam ekran');$('chartFullscreen').title='Tam ekran';$('viewOptions').hidden=false}});
// Actual native results instead of prototype positions.
const technicalMenus=[
 ['Astronomik koordinatlar','coordinates'],['Gezegen hızları','speeds'],['Ev koordinatları','houses'],
 ['Açı matrisi',59],['Açısal uzaklıklar','distances'],['Paralel ve kontraparalel',10],['Deklinasyon dışı',4],
 ['Antisya ve kontra-antisya',3],['Temel asaletler','dignities'],['Element ve nitelik puanları',11],
 ['Almuten Figuris puanları',13],['Nokta Almuten’i',14],['Karşılıklı ağırlama',15],['Kura noktaları dereceleri',6],['Orta noktalar','midpoints']
];
function technicalTable(panel,key,title){
 const data=api().technicalData(key),scroll=el('div',null,'technicalTableScroll'),table=el('table',null,key==='coordinates'?'numericPositions':'technicalValues');
 scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label',title+' tablosu');table.dataset.kind=key;
 const head=el('thead'),hr=el('tr');for(const v of data.headers){const th=el('th',v);th.scope='col';hr.append(th)}head.append(hr);
 const body=el('tbody');for(const values of data.rows){const row=el('tr');values.forEach((v,i)=>{const c=el(i===0?'th':'td',v);if(i===0)c.scope='row';row.append(c)});body.append(row)}
 table.append(head,body);scroll.append(table);panel.replaceChildren();if(data.note)panel.append(el('p',data.note,'technicalNote'));panel.append(scroll);
}
function closeTechnical(menu){
 for(const b of menu.querySelectorAll('[aria-expanded=true]')){
  b.setAttribute('aria-expanded','false');b.querySelector('.technicalChevron').textContent='›';
  const panel=document.getElementById(b.getAttribute('aria-controls'));panel.hidden=true;panel.replaceChildren();
 }
}
function renderTechnical(d){
 const s=api().presentationState(),revision=JSON.stringify([s.name,s.p]);
 let menu=d.querySelector('.technicalMenu');
 if(menu){
  if(menu.dataset.revision===revision)return;
  menu.dataset.revision=revision;d.querySelector('.technicalContext').textContent=['Natal',s.p.engine,s.p.z,s.p.date,s.p.time,'UTC'+s.p.zone].join(' · ');
  const b=menu.querySelector('[aria-expanded=true]');if(b)technicalTable(document.getElementById(b.getAttribute('aria-controls')),b.dataset.technical,b.dataset.title);
  return;
 }
 d.replaceChildren(el('p',['Natal',s.p.engine,s.p.z,s.p.date,s.p.time,'UTC'+s.p.zone].join(' · '),'technicalContext'));
 menu=el('div',null,'technicalMenu');menu.dataset.revision=revision;menu.setAttribute('aria-label','Teknik tablolar');d.append(menu);
 for(const [title,key] of technicalMenus){
  const inline=typeof key==='string',card=el('div',null,'technicalCard');
  const b=button(null,()=>safe(()=>{
   const wasOpen=b.getAttribute('aria-expanded')==='true';closeTechnical(menu);
   if(!inline){openNativePage(key,title);return}
   if(wasOpen){b.scrollIntoView({block:'nearest',inline:'nearest'});return}
   const panel=document.getElementById('technical-'+key);technicalTable(panel,key,title);panel.hidden=false;b.setAttribute('aria-expanded','true');chevron.textContent='⌄';b.scrollIntoView({block:'nearest',inline:'nearest'});
  }),'technicalTitle');b.dataset.technical=String(key);b.dataset.title=title;
  const mark=el('span','☷','technicalIcon'),chevron=el('span','›','technicalChevron');mark.setAttribute('aria-hidden','true');chevron.setAttribute('aria-hidden','true');
  b.append(mark,el('span',title),chevron);card.append(b);
  if(inline){b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','technical-'+key);const panel=el('div',null,'technicalPanel');panel.id='technical-'+key;panel.hidden=true;card.append(panel)}
  menu.append(card);
 }
}
const tabs=['Konumlar','Açılar','Evler','Açı Kalıpları','Harita Şekli','Tablolar'];for(const t of tabs){const b=button(t,()=>safe(()=>{analysis=t;renderAnalysis()}));$('analysisTabs').append(b)}
function renderAnalysis(){if(!apiReady)return;const d=$('analysisRows');[...$('analysisTabs').children].forEach(x=>x.classList.toggle('active',x.textContent===analysis));
 // Keep technical rows and folds mounted during unchanged native observer refreshes.
 if(analysis==='Tablolar'){if(d.dataset.analysisKind!=='Tablolar'){forgetProjection(d);d.replaceChildren();d.dataset.analysisKind='Tablolar';}delete d.dataset.positionSignature;renderTechnical(d);return}
 const singlePositions=analysis==='Konumlar'&&!api().rings();
 const kind=singlePositions?'single':analysis;
 if(d.dataset.analysisKind!==kind){forgetProjection(d);d.replaceChildren();delete d.dataset.positionSignature;d.dataset.analysisKind=kind;}
 let rows=null;if(singlePositions){const g=nativeDoc().getElementById('groups');if(g.children[0]&&!g.children[0].classList.contains('on'))g.children[0].click();rows=api().chartData();const signature=JSON.stringify(rows);if(d.dataset.positionSignature===signature&&d.querySelector('.resultRow'))return;d.dataset.positionSignature=signature;}else delete d.dataset.positionSignature;
 if(singlePositions)d.replaceChildren();
 if(analysis==='Konumlar'&&!singlePositions){mirror(nativeDoc().getElementById('positions'),d,'ring-positions');return}
 if(singlePositions){for(const p of rows){const row=el('div',null,'resultRow'),pos=el('span');pos.append(document.createTextNode(p.glyph+' '+p.name+' · '));const val=el('span');val.innerHTML=p.position;pos.append(val);const info=button('ⓘ',()=>showPointInfo(p.index));info.setAttribute('aria-label',p.name+' bilgisi');const c=el('input');c.type='checkbox';c.checked=p.checked;c.onchange=()=>{api().layer('hide'+p.index,c.checked);refreshChart()};row.append(pos,info,c);d.append(row)}}
 else if(analysis==='Evler'){const b=nativeDoc().getElementById('groups');if(b.children[2]&&!b.children[2].classList.contains('on'))b.children[2].click();mirror(nativeDoc().getElementById('positions'),d,'houses')}
 else if(analysis==='Açı Kalıpları'||analysis==='Harita Şekli'){
 const root=nativeDoc().getElementById('r40Main'),toggle=root.querySelector('[data-r40="open"]');if(toggle?.getAttribute('aria-expanded')==='false')toggle.click();
 const changed=mirror(root,d,analysis);if(changed){const titles=[...d.querySelectorAll('.r40Title')],results=[...d.querySelectorAll('.r40Results')],hide=analysis==='Açı Kalıpları'?1:0;for(const n of [titles[hide],results[hide]])if(n)n.hidden=true;const btn=d.querySelector('.r40Toggle');if(btn)btn.hidden=true;d.append(button('Diğer haritalarda incele',()=>safe(()=>openNativePage(60,'Açı Kalıpları ve Harita Şekilleri'))))}
 refreshChart();
 }
 else if(analysis==='Açılar'&&!d.children.length){d.append(button('Açı matrisi',()=>safe(()=>openNativePage(59,'Açı matrisi'))),button('Paralel ve kontraparalel',()=>safe(()=>openNativePage(10,'Paralel açılar'))))}
}
function openNativePage(i,title){currentPage=i;currentModule=title;api().openPage(i);applySavedModule();$('studioYTitle').textContent=title;renderStudyToolbar(true);renderStudio();showStudio()}
// Person archive: native records plus stable IDs, groups and notes.
const personForm=$('personForm'),pf=personForm.elements;
let editingPersonId=null,citySequence=0;
function formStatus(text){$('personStatus').textContent=text}
function fillGroups(target,all=false){const old=target.value;target.replaceChildren();for(const [key,label] of [...(all?[['','Tümü'],['__none','Grupsuz']]:[['','Grup yok']]),...api().groups().map(n=>[n,n])]){const o=el('option',label);o.value=key;target.append(o)}if([...target.options].some(o=>o.value===old))target.value=old}
function peopleTab(id){$('savedTab').hidden=id!=='listTab';personForm.hidden=id!=='infoTab';$('groupsTab').hidden=id!=='groupTab';for(const key of ['listTab','infoTab','groupTab'])$(key).classList.toggle('active',key===id);$('peopleBody').scrollTop=0}
function openPeople(){safe(()=>{peopleTab('listTab');$('peopleSearch').value='';formStatus('');renderPeople();if(!$('personEditor').open)$('personEditor').showModal()})}
function renderPeople(){
 const all=api().list();fillGroups($('peopleGroupFilter'),true);const filter=$('peopleGroupFilter').value,q=norm($('peopleSearch').value),sort=$('peopleSort').value;
 const list=all.filter(c=>(!filter||(filter==='__none'?!c.personGroup:c.personGroup===filter))&&norm([c.name,c.p.place,c.p.date,c.notes].join(' ')).includes(q));
 if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name,'tr'));else if(sort==='date')list.sort((a,b)=>a.p.date.split('.').reverse().join('').localeCompare(b.p.date.split('.').reverse().join('')));
 $('peopleCount').textContent=list.length+' / '+all.length+' kişi';$('savedPeople').replaceChildren();for(const s of ['A','B'])$('edit'+s).textContent=s+' · '+(slots[s]?.name||'Kişi seçilmedi');
 for(const c of list){const a=el('article',null,'personCard');a.dataset.personId=c.personId;a.append(el('strong',c.name),el('p',[c.p.date,c.p.time,c.p.place].join(' · '),'muted small'));if(c.personGroup)a.append(el('p','Grup: '+c.personGroup,'small'));if(c.notes)a.append(el('p',c.notes,'personNote small'));
 const row=el('div',null,'person-actions');for(const s of ['A','B'])row.append(button(s+' · Haritayı Aç',()=>safe(()=>{activeSlot();selected=editingSlot=s;api().loadRecord(c.index);activeSlot();$('personEditor').close();home()})));
 const edit=button('Düzenle',()=>safe(()=>editPerson(c.personId)));edit.dataset.personEdit=c.personId;const del=button('Sil',()=>safe(()=>{if(!confirm(c.name+' silinsin mi?'))return;api().deletePerson(c.personId);for(const s of ['A','B'])if(slots[s]?.personId===c.personId)slots[s]=s===selected?api().snapshot():null;formStatus('Kişi silindi.');renderPeople()}));del.dataset.personDelete=c.personId;row.append(edit,del);a.append(row);$('savedPeople').append(a)}
 if(!list.length)$('savedPeople').append(el('p',all.length?'Aramaya uyan kişi yok.':'Kayıtlı kişi yok. Yeni kişi ekleyin.','muted'));
}
function refreshOffsets(){try{const date=pf.date.value,time=pf.time.value||'12:00:00',zone=pf.zone.value.trim();$('zoneChoices').replaceChildren();if(!zone){$('zoneInfo').textContent='Sabit UTC farkı kullanılacak.';return}const opts=api().offsets(date,time,zone);if(opts.length===1){pf.offset.value=opts[0];$('zoneInfo').textContent='UTC'+opts[0]}else {if(!opts.includes(pf.offset.value))pf.offset.value='';$('zoneInfo').textContent=opts.length?'Çakışan yerel saat: UTC seçin.':'Atlanan yerel saat.';for(const choice of opts)$('zoneChoices').append(button('UTC'+choice,()=>{pf.offset.value=choice;$('zoneInfo').textContent='UTC'+choice}))}}catch(e){pf.offset.value='';$('zoneInfo').textContent='Geçerli tarih, saat ve saat dilimi girin.'}}
function setupPersonForm(){++citySequence;personForm.reset();fillGroups(pf.group);$('cityResults').replaceChildren();$('zoneInfo').textContent='';$('zoneChoices').replaceChildren();peopleTab('infoTab');formStatus('')}
function editPerson(key){const r=api().personById(key);setupPersonForm();editingPersonId=key;editingSlot=selected;for(const s of ['A','B'])if(slots[s]?.personId===key)editingSlot=s;$('personEditTitle').textContent='Kişiyi Düzenle';for(const k of ['date','time','place','lat','lon'])pf[k].value=r.p[k];pf.name.value=r.name;pf.zone.value=r.atlasTimeZone||'';pf.offset.value=r.p.zone;pf.timeAccuracy.value=r.timeAccuracy||({'Biliniyor':'exact','Yaklaşık':'approx','Bilinmiyor':'unknown'})[r.p.birthTimeStatus]||'unspecified';pf.group.value=r.personGroup||'';pf.notes.value=r.notes||'';refreshOffsets()}
$('peopleSearch').oninput=()=>safe(renderPeople);$('peopleGroupFilter').onchange=$('peopleSort').onchange=()=>safe(renderPeople);
$('exitPeople').onclick=()=>$('personEditor').close();$('listTab').onclick=()=>safe(()=>{peopleTab('listTab');renderPeople()});
$('infoTab').onclick=()=>safe(()=>{setupPersonForm();editingPersonId=null;$('personEditTitle').textContent='Yeni Kişi · '+editingSlot;pf.time.value='12:00:00'});
pf.place.addEventListener('input',async()=>{const seq=++citySequence;const rows=await api().searchCities(pf.place.value);if(seq!==citySequence)return;$('cityResults').replaceChildren();for(const [name,country,region,lat,lon,zone] of rows)$('cityResults').append(button([name,region,country].join(' · '),()=>{++citySequence;pf.place.value=name+', '+country;pf.lat.value=lat;pf.lon.value=lon;pf.zone.value=zone;$('cityResults').replaceChildren();refreshOffsets()}))});
for(const field of [pf.date,pf.time,pf.zone])field.addEventListener('change',refreshOffsets);
$('pickDate').onclick=()=>{try{$('nativeDate').showPicker()}catch{}};
$('nativeDate').onchange=()=>{pf.date.value=$('nativeDate').value.split('-').reverse().join('.');refreshOffsets()};
$('pickTime').onclick=()=>{try{$('nativeTime').showPicker()}catch{}};
$('nativeTime').onchange=()=>{pf.time.value=$('nativeTime').value;refreshOffsets()};
$('cancelPerson').onclick=()=>$('listTab').click();
personForm.onsubmit=e=>{e.preventDefault();safe(()=>{if(!pf.offset.value)throw Error('Geçerli UTC farkını belirleyin.');const input=Object.fromEntries(new FormData(personForm));input.zone=input.zone.trim();if(!input.time&&input.timeAccuracy==='unknown')input.time='12:00:00';if(!input.time)throw Error('Doğum saati girin.');activeSlot();const next=api().commitPerson(input,true,editingPersonId);for(const s of ['A','B'])if(editingPersonId&&slots[s]?.personId===editingPersonId)slots[s]=next;selected=editingSlot;slots[selected]=next;formStatus('Kişi kaydedildi.');if(e.submitter?.id==='saveOpenPerson'){$('personEditor').close();home()}else $('listTab').click();refreshChart();renderAnalysis()})};
function renderGroups(){const all=api().list(),list=$('peopleGroupList');list.replaceChildren();for(const name of api().groups()){const a=el('article',null,'personCard'),input=el('input');input.value=name;input.maxLength=60;input.setAttribute('aria-label',name+' grup adı');input.dataset.groupName=name;const row=el('div',null,'person-actions'),rename=button('Adını değiştir',()=>safe(()=>{api().editGroup('rename',name,input.value);renderGroups()})),remove=button('Grubu sil',()=>safe(()=>{if(confirm(name+' grubu silinsin mi? Kişiler silinmez.')){api().editGroup('delete',name,'');renderGroups()}}));rename.dataset.groupRename=name;remove.dataset.groupRemove=name;a.append(el('strong',name+' · '+all.filter(c=>c.personGroup===name).length+' kişi'),input);row.append(rename,remove);a.append(row);list.append(a)}if(!list.children.length)list.append(el('p','Henüz grup yok.','muted'))}
$('groupTab').onclick=()=>safe(()=>{peopleTab('groupTab');formStatus('');renderGroups()});$('addPeopleGroup').onclick=()=>safe(()=>{api().editGroup('create','',$('newGroupName').value);$('newGroupName').value='';renderGroups()});
$('peopleTransfer').onclick=()=>safe(()=>openTransfer(false));$('editA').onclick=()=>switchPerson('A');$('editB').onclick=()=>switchPerson('B');$('swapPeople').onclick=()=>safe(()=>{activeSlot();if(!slots.A||!slots.B)return;[slots.A,slots.B]=[slots.B,slots.A];api().loadSnapshot(slots[selected]);renderPeople();refreshChart()});
let animDrag=null,animFrame=0,animValue=0,animIgnoreUntil=0;
const studioBody=$('studioYBody');
function animApply(value){const input=nativeDoc().getElementById('scrub');if(!input||currentPage!==61)return;const k=Math.max(-180,Math.min(180,value));if(+input.value===k)return;input.value=k;input.dispatchEvent(new frame.contentWindow.Event('input',{bubbles:true}));renderStudio()}
studioBody.addEventListener('pointerdown',e=>{if(currentPage!==61)return;if(!e.isPrimary){if(animFrame){cancelAnimationFrame(animFrame);animFrame=0}animDrag=null;return}if(e.button!==0)return;const pic=e.target.closest('.stackImg'),range=nativeDoc().getElementById('scrub'),viewport=e.target.closest('.chartViewport');if(!pic||!range||!viewport||Number(viewport.dataset.zoom)>1)return;animDrag={id:e.pointerId,x:e.clientX,y:e.clientY,k:+range.value,step:Math.max(8,Math.min(16,pic.clientWidth/30)),active:false}});
studioBody.addEventListener('pointermove',e=>{if(!animDrag||animDrag.id!==e.pointerId)return;const dx=e.clientX-animDrag.x,dy=e.clientY-animDrag.y;if(!animDrag.active){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)*1.3){animDrag=null;if(studioBody.hasPointerCapture(e.pointerId))studioBody.releasePointerCapture(e.pointerId);return}if(Math.abs(dx)<6||Math.abs(dx)<=Math.abs(dy))return;animDrag.active=true;studioBody.setPointerCapture(e.pointerId);}if(e.cancelable)e.preventDefault();animValue=animDrag.k+Math.round(dx/animDrag.step);if(!animFrame)animFrame=requestAnimationFrame(()=>{animFrame=0;animApply(animValue)})});
function endAnimationDrag(e){if(animDrag?.id!==e.pointerId)return;if(animDrag.active){if(animFrame){cancelAnimationFrame(animFrame);animFrame=0}animApply(animValue);animIgnoreUntil=Date.now()+400}animDrag=null;if(studioBody.hasPointerCapture(e.pointerId))studioBody.releasePointerCapture(e.pointerId)}
studioBody.addEventListener('pointerup',endAnimationDrag);studioBody.addEventListener('pointercancel',e=>{if(animDrag?.id!==e.pointerId)return;if(animFrame){cancelAnimationFrame(animFrame);animFrame=0}animDrag=null;if(studioBody.hasPointerCapture(e.pointerId))studioBody.releasePointerCapture(e.pointerId)});
studioBody.addEventListener('click',e=>{if(Date.now()<animIgnoreUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
let nativeSyncTimer=0,nativeSyncDelay=0;
function scheduleNativeSync(delay=0){if(nativeSyncTimer){if(delay>=nativeSyncDelay)return;clearTimeout(nativeSyncTimer)}nativeSyncDelay=delay;nativeSyncTimer=setTimeout(()=>{nativeSyncTimer=0;syncNative()},delay)}
function syncNative(){if(nativeSyncTimer){clearTimeout(nativeSyncTimer);nativeSyncTimer=0}if(!apiReady||updating)return;updating=true;try{if(!$('workspace').hidden&&!$('moduleStudio').open&&!$('personEditor').open)refreshChart();syncModal();if($('moduleStudio').open){const screen=api().screen();if(currentPage>0&&!relationshipPending&&!screen.studio){closeStudio();home();activeSlot();return}renderStudio();}if(!$('workspace').hidden&&!$('personEditor').open&&!$('moduleStudio').open&&!currentSettings)renderAnalysis()}catch(e){console.error(e)}finally{updating=false}}
let attempts=0;
const timer=setInterval(()=>{try{if(!api()?.ready()){if(++attempts===240){clearInterval(timer);$('engineStatus').textContent='Hesaplama motoru başlatılamadı. Sayfayı yeniden yükleyin.'}return}clearInterval(timer);apiReady=true;activeSlot();refreshChart();renderAnalysis();frameObserver=new frame.contentWindow.MutationObserver(()=>scheduleNativeSync(60));['wheel','modal','minorCard','studio','detail','r40Main'].forEach(id=>{const node=nativeDoc().getElementById(id);if(node)frameObserver.observe(node,{childList:true,subtree:true,attributes:true,characterData:true})});document.documentElement.dataset.engine='ready'}catch(e){console.error(e)}},250);
