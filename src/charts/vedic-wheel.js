function r42Wheel(v,asc,mc,q,focus){
 const ctr=180,rad=139,inner=93,at=(x,r)=>{const theta=(180+asc-x)*Math.PI/180;return [ctr+r*Math.cos(theta),ctr+r*Math.sin(theta)]},
 xy=(x,r)=>at(x,r).map(k=>k.toFixed(3)).join(' '),arc=(a,b,r)=>'M '+xy(a,r)+' A '+r+' '+r+' 0 '+(r39Mod(b-a)>180?1:0)+' 0 '+xy(b,r),
 selected=new Set(focus?.houses||[]),members=new Set(focus?.planets||[]),sort=v.map((x,i)=>({x,i})).sort((a,b)=>a.x-b.x);
 let svg='<svg id="r42Wheel" viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Nabhasa D1 yerleşim haritası" style="display:block;width:100%;max-width:520px;margin:0 auto;font-family:system-ui,sans-serif">';
 // Outer ring: actual whole-sign or Sripati intervals; labels use actual mid-angles.
 for(let j=0;j<12;j++){const a=q.start[j],b=q.start[(j+1)%12],m=r39Mod(a+r39Mod(b-a)/2),[x,y]=at(m,153);
  svg+='<path data-r42-house="'+(j+1)+'" d="'+arc(a,b,rad)+' L '+xy(b,inner)+' A '+inner+' '+inner+' 0 '+(r39Mod(b-a)>180?1:0)+' 1 '+xy(a,inner)+' Z" fill="'+(selected.has(j+1)?'#a4dbd0':'#edf1f6')+'" stroke="#6a819c" stroke-width=".8"/>';
  svg+='<text x="'+x+'" y="'+(y+3)+'" text-anchor="middle" font-size="10" fill="#365067">'+(j+1)+'</text>';
 }
 // Actual zodiac sign markers independent of Sripati sectors.
 for(let j=0;j<12;j++){const [x,y]=at(j*30+15,126);svg+='<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="14" fill="#374e68">'+esc(signs[j])+'</text>';}
 // Preserve actual degree anchors. Spread ONLY glyph labels on an inner ring,
 // cut at the largest empty arc, and maintain zodiac order with minimum spacing.
 const gap=sort.map((r,i)=>r39Mod(sort[(i+1)%sort.length].x-r.x)),cut=(gap.indexOf(Math.max(...gap))+1)%sort.length;
 const ordered=[...sort.slice(cut),...sort.slice(0,cut)],base=ordered[0].x;
 const raw=ordered.map(r=>base+r39Mod(r.x-base)),label=raw.slice(),minimum=30;
 for(let k=1;k<label.length;k++)label[k]=Math.max(raw[k],label[k-1]+minimum);
 if(label[label.length-1]-label[0]>360-minimum){
  label[label.length-1]=label[0]+360-minimum;for(let k=label.length-2;k>=0;k--)label[k]=Math.min(label[k],label[k+1]-minimum);
 }
 const shift=label.reduce((t,x,k)=>t+x-raw[k],0)/label.length;
 let leaders='',labels='';
 for(const [k,{x,i}] of ordered.entries()){
  const adjusted=label[k]-shift,[gx,gy]=at(adjusted,72),[px,py]=at(x,inner),clr=members.has(i)?'#0b7768':'#a1a7af';
  leaders+='<line x1="'+px+'" y1="'+py+'" x2="'+gx+'" y2="'+gy+'" stroke="'+clr+'" stroke-width="'+(members.has(i)?1.3:0.8)+'" opacity=".8"/><circle cx="'+px+'" cy="'+py+'" r="2.5" fill="'+clr+'"/>';
  const degIn=Math.floor(x%30),minIn=Math.floor((x%1)*60);
  labels+='<g data-r42-planet="'+i+'" aria-label="'+esc(r34Nm(i)+' · '+r34Pos(x)+' · '+q.houses[i]+'. ev')+'"><title>'+esc(r34Nm(i)+' · '+r34Pos(x)+' · '+q.houses[i]+'. ev')+'</title><circle cx="'+gx+'" cy="'+gy+'" r="14" fill="#fff" stroke="'+clr+'" stroke-width=".7"/><text x="'+gx+'" y="'+(gy+1)+'" text-anchor="middle" font-size="17" font-weight="600" fill="#294868">'+esc(glyph[i])+'</text><text x="'+gx+'" y="'+(gy+10)+'" text-anchor="middle" font-size="7.3" fill="#365067">'+degIn+'°'+String(minIn).padStart(2,'0')+'′</text></g>';
 }
 svg+=leaders+labels;
 const [ax,ay]=at(asc,166);svg+='<text x="'+ax+'" y="'+(ay+4)+'" text-anchor="middle" font-weight="700" font-size="9" fill="#294868">ASC</text></svg>';
 return svg;
}
