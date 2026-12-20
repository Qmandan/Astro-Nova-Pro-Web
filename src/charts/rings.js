// rings.js
function bodyLabel(m, signs2, v) {
  return (v.deg !== false ? Math.floor(m / 60) % 30 + "°" : "") + (v.sign !== false ? signs2[Math.floor(m / 1800)] + "︎" : "") + (v.min !== false ? String(m % 60).padStart(2, "0") + "′" : "");
}
var mod = (x) => { const r = x % 360; return r < 0 ? (r + 360) % 360 : r === 0 ? 0 : r; };
function distribute(data2, r2) {
  const pts = data2.map((p2) => ({ ...p2, y: mod(p2.x) })).sort((a2, b) => a2.y - b.y);
  if (pts.length < 2) return pts;
  const min = Math.min(359 / pts.length, 360 * Math.asin(35 / r2) / Math.PI);
  for (let n2 = 0; n2 < 350; n2++) {
    let worst = 0;
    for (let i2 = 0; i2 < pts.length; i2++) {
      const p2 = pts[i2], q = pts[(i2 + 1) % pts.length];
      let d = min - (q.y - p2.y + (i2 === pts.length - 1 ? 360 : 0));
      if (d > 0) {
        p2.y -= d / 2;
        q.y += d / 2;
        worst = Math.max(worst, d);
      }
    }
    if (worst < 1e-6) break;
  }
  return pts;
}
var inks = ["#193e70", "#a04a18", "#007267"];
function ringLabelOffset(cx,cy,w,h,occupied,inner,outer,center=460,z=1){
 const overlap=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2+2&&Math.abs(a.y-b.y)<(a.h+b.h)/2+2;
 for(const [dx,dy] of [[0,29*z],[0,-49*z],[w/2+21*z,-10*z],[-w/2-21*z,-10*z]]){
  const a={x:cx+dx,y:cy+dy,w,h};
  const r=Math.hypot(a.x-center,a.y-center),margin=Math.hypot(w,h)/2;
  if(r-margin<inner||r+margin>outer||occupied.some(b=>overlap(a,b)))continue;
  occupied.push(a);return {dx,dy};
 }return null;
}
function ringSvg({ layers, list, glyph: glyph2, names: names2, signs: signs2, element: element2, colors: colors2, aspect: aspect2, orb: orb2, labels, zoom: zoom2 = 1, cusps = true, rounded = false, sourceGlyph, view: V = {} }) {
  const n2 = layers.length, base = layers[0].v, origin = base[29] ?? 0, xy = (x, r2) => [460 - r2 * Math.cos((x - origin) * Math.PI / 180), 460 + r2 * Math.sin((x - origin) * Math.PI / 180)], width = n2 === 3 ? 84 : n2 === 2 ? 105 : 145, core = 388 - width * n2, inner = core - 30;
  let s2 = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 920" role="img" aria-label="Eş merkezli harita" style="width:' + zoom2 * 99 + '%;font-family:DejaVu Sans,Arial,sans-serif" text-anchor="middle">';
  function circle(r2, c, f2 = "none", w = 1) {
    s2 += '<circle cx="460" cy="460" r="' + r2 + '" stroke="' + (V.rings === false ? "none" : c) + '" fill="' + f2 + '" stroke-width="' + w + '"/>';
  }
  function line(x, r2, y, t2, c, w = 1, o2 = 1) {
    const [a2, b] = xy(x, r2), [u, v] = xy(y, t2);
    s2 += '<line x1="' + a2 + '" y1="' + b + '" x2="' + u + '" y2="' + v + '" stroke="' + c + '" stroke-width="' + w + '" opacity="' + o2 + '"/>';
  }
  function text(x, r2, dy, str, size, c, extra = "") {
    const [a2, b] = xy(x, r2);
    s2 += '<text x="' + a2 + '" y="' + (b + dy + size * 0.34) + '" font-size="' + size + '" fill="' + c + '" ' + extra + ">" + str + "</text>";
  }
  circle(454, "#20344c", "white", 1.7);
  circle(400, "#415169", "white", 1.5);
  for (let k = n2 - 1; k >= 0; k--) circle(core + (k + 1) * width, inks[k], ["#f3f7ff", "#fff8ef", "#edf9f6"][k], 1.6);
  circle(core, inks[0], "#e7edf5");
  circle(inner, "#637894", "white");
  for (let i2 = 0; i2 < 12; i2++) {
    const x = base[i2 + 17], y = base[17 + (i2 + 1) % 12];
    if (x == null || y == null) continue;
    if (!V.hideHouses && V.hLines !== false) line(x, inner, x, 400, "#465468", i2 % 3 ? 1 : 1.6, 0.75);
    if (!V.hideHouses && V.hNums !== false) text(x + mod(y - x) / 2, core - 15, 0, i2 + 1, 17, "#254261");
  }
  for (const [i2, l2] of [[29, "AC"], [30, "MC"], [29, "DC"], [30, "IC"]]) {
    if (base[i2] == null) continue;
    let x = base[i2] + (["DC", "IC"].includes(l2) ? 180 : 0);
    if (!V.hideAxes && V.axes !== false) line(x, inner, x, 399, "#203e62", 2, 0.84);
    if (!V.hideAxes && V.axisNames !== false) s2 += axisMarker(x, xy, 400, l2);
  }
  s2+='<g data-r40-ordinary="1">';
  if (aspect2) for (let k = n2 === 1 ? 0 : 1; k < n2; k++) for (const i2 of list) for (const j of list) {
    const x = base[i2], y = layers[k].v[j];
    if (x == null || y == null || !k && i2 >= j) continue;
    const d = Math.abs(mod(x - y + 180) - 180);
    const a2 = [60, 90, 120, 180].find((a3) => Math.abs(a3 - d) <= orb2);
    if (a2 && V["a" + a2] !== false) line(x, inner - 2, y, inner - 2, a2 === 90 || a2 === 180 ? "#d54954" : "#236cc5", 1.6, n2 === 3 ? 0.52 : 0.76);
  }
  s2+="</g>";
  layers.forEach(({ v, speed }, k) => {
    let r2 = core + (k + 0.5) * width, edge = r2 + width / 2;
    let pts = placeInHouses(list.map((i2) => ({ i: i2, x: v[i2] })), base, r2, labels ? 77 : 60);
    const compact = new Set(pts.filter((p2) => p2.h && p2.scale < 0.84).map((p2) => p2.h));
    if (compact.size) {
      const packed = placeInHouses(list.map((i2) => ({ i: i2, x: v[i2] })), base, r2 - 21, 36);
      pts = pts.filter((p2) => !compact.has(p2.h)).concat(packed.filter((p2) => compact.has(p2.h)));
    }
for (const { x, y } of pts) {
      if (V.ticks !== false) line(x, edge, x, edge - 9, inks[k], 3);
      if (V.guides !== false) line(x, edge - 9, y, r2, inks[k], 1.25, 0.67);
    }
    
    for (const { x, y, i: i2, h: h2, scale } of pts) {
      const m = minuteLabel(x, rounded), d = Math.floor(m / 60) % 30, mm = String(m % 60).padStart(2, "0");
      const label = d + "°" + mm + "′", retro = V.retro !== false && speed?.[i2] < 0, attr = 'data-i="' + i2 + '" data-track="' + k + '" paint-order="stroke" stroke="' + ["#f3f7ff", "#fff8ef", "#edf9f6"][k] + '" stroke-width="5" font-weight="600"';
      const [cx, cy] = xy(y, r2);
      s2 += '<g data-house="' + (h2 ?? "") + '" data-lon="' + x + '" data-anchor="' + y + '" transform="translate(' + cx + " " + cy + ") scale(" + scale + ") translate(" + -cx + " " + -cy + ')" style="cursor:pointer"><title>' + names2[i2] + " · " + (h2 ? h2 + ". ev" : "Ev verisi eksik") + " · " + signs2[Math.floor(m / 1800)] + " " + label + (retro ? " ℞" : "") + "</title>";
      if (compact.has(h2)) {
        const rr = labels ? r2 - 21 : r2;
        if (V.glyphs !== false) {const [rad,dy,size]=[rr,0,27];const [gx,gy]=xy(y,rad);const image=sourceGlyph?.(i2,gx,gy+dy,size,k);if(image)s2+=image;else text(y, rr, 0, glyph2[i2] + "︎", 27, k ? inks[k] : colors2[i2] || inks[k], attr);};
        if (labels) {
          const [tx, ty] = xy(y, r2 + 16);
          const rotation = mod(origin - y + 90) % 180 - 90;
         const str=bodyLabel(m,signs2,V);
         if(str)text(y,r2+16,0,str,14,inks[k],attr+' data-position-label="1" textLength="'+(str.length*6)+'" lengthAdjust="spacingAndGlyphs" transform="rotate('+rotation+' '+tx+' '+ty+')"');
        }
        if (retro) text(y, rr, 10, "℞", 10, "#bd3345", attr + ' dx="10"');
      } else {
        if (V.glyphs !== false) {const [rad,dy,size]=[r2,labels?-10:0,n2===3?32:36];const [gx,gy]=xy(y,rad);const image=sourceGlyph?.(i2,gx,gy+dy,size,k);if(image)s2+=image;else text(y, r2, labels ? -10 : 0, glyph2[i2] + "︎", n2 === 3 ? 32 : 36, k ? inks[k] : colors2[i2] || inks[k], attr);};
        if(labels){const str=bodyLabel(m,signs2,V);if(str)text(y,r2,18,str,15,inks[k],attr+' data-position-label="1"');}
        if (retro) text(y, r2, labels ? -10 : 0, "℞", 14, "#bd3345", attr + ' dx="22"');
      }
      s2 += "</g>";
    }
  });
  s2 += zodiacDegreeRuler(xy, 400, V);
  if (V.rim !== false) s2 += houseRim(base, xy, 400, 454, signs2, cusps && !V.hideHouses, V);
  return s2 + "</svg>";
}
function houseIndex(x, base) {
  if (!Number.isFinite(x) || !base) return null;
  const cusps = base.slice(17, 29);
  if (cusps.length !== 12 || !Array.from(cusps).every(Number.isFinite)) return null;
  let found = null, total = 0;
  for (let h2 = 0; h2 < 12; h2++) {
    const start = cusps[h2], span = mod(cusps[(h2 + 1) % 12] - start);
    if (!span) return null;
    total += span;
    if (mod(x - start) < span) found = h2 + 1;
  }
  return Math.abs(total - 360) < 1e-6 ? found : null;
}
function placeInHouses(points, base, r2, diameter) {
  const buckets = Array.from({ length: 13 }, () => []);
  for (const p2 of points) {
    if (!Number.isFinite(p2.x)) continue;
    const h2 = houseIndex(p2.x, base);
    buckets[h2 ?? 0].push({ ...p2, h: h2, y: p2.x, scale: 1 });
  }
  const output = distribute(buckets[0], r2);
  const ideal = 360 * Math.asin(Math.min(1, diameter / (2 * r2))) / Math.PI;
  for (let h2 = 1; h2 <= 12; h2++) {
    const group2 = buckets[h2], n2 = group2.length;
    if (!n2) continue;
    const lo = base[16 + h2], width = mod(base[17 + h2 % 12] - lo);
    group2.sort((a2, b) => mod(a2.x - lo) - mod(b.x - lo));
    const gap = Math.min(ideal, width / n2);
    const blocks = [];
    group2.forEach((p2, j2) => {
      blocks.push({ sum: mod(p2.x - lo) - j2 * gap, count: 1 });
      while (blocks.length > 1) {
        const a2 = blocks.at(-2), b = blocks.at(-1);
        if (a2.sum / a2.count <= b.sum / b.count) break;
        a2.sum += b.sum;
        a2.count += b.count;
        blocks.pop();
      }
    });
    let j = 0;
    for (const block of blocks) {
      const start = Math.max(gap / 2, Math.min(width - (n2 - 0.5) * gap, block.sum / block.count));
      for (let k = 0; k < block.count; k++, j++) {
        const p2 = group2[j], y = mod(lo + start + j * gap);
        output.push({ ...p2, y, scale: Math.min(1, Math.sin(gap * Math.PI / 360) * 2 * r2 / diameter) });
      }
    }
  }
  return output;
}
function axisMarker(x, xy, r2, label) {
  const tip = xy(x, r2), left = xy(x - 1.45, r2 * 0.965), right = xy(x + 1.45, r2 * 0.965);
  return '<path data-axis="' + label + '" d="M' + tip + " L" + left + " L" + right + ' Z" fill="#172d49"><title>' + label + "</title></path>";
}
function zodiacDegreeRuler(xy, r, V={}) {
  if(V.degreeRuler===false) return '';
  let out='<g data-degree-ruler="360" pointer-events="none" aria-label="Bir derecelik zodyak cetveli">';
  for(let d=0;d<360;d++){
    const length=d%30===0?15:d%10===0?12:d%5===0?9:4;
    const [x,y]=xy(d,r),[a,b]=xy(d,r-length);
    out+=`<line data-ruler-degree="${d}" x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="#34465b" stroke-width="${d%5===0?1.2:.65}"/>`;
    if(d%5===0&&d%30!==0){const [tx,ty]=xy(d,r-20);out+=`<text x="${tx}" y="${ty+3}" font-size="9" text-anchor="middle" fill="#34465b">${d%30}</text>`;}
  }
  return out+'</g>';
}
function houseRim(base, xy, inner, outer, signs2, show2, V = {}) {
  const cs = base.slice(17, 29), r2 = (inner + outer) / 2, ink = "#17263b";
  const colors2 = ["#d52535", "#15834c", "#008495", "#2657ce"];
  const items = [];
  const exact = show2 && cs.length === 12 && Array.from(cs).every(Number.isFinite);
  if (exact) cs.forEach((x, i2) => items.push({ x, i: i2, sign: Math.floor(mod(x) / 30) }));
  for (let sign2 = 0; sign2 < 12; sign2++) {
    if (!items.some((t2) => t2.sign === sign2)) items.push({ x: sign2 * 30 + 15, sign: sign2 });
  }
  items.sort((a2, b) => a2.x - b.x);
  function text(angle2, value, size, color, bold = false) {
    const [x, y] = xy(angle2, r2);
    return '<text x="' + x + '" y="' + (y + size * 0.34) + '" fill="' + color + '" stroke="none" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="' + size + '" font-weight="' + (bold ? 600 : 400) + '">' + value + "</text>";
  }
  let s2 = '<g data-rim="' + (exact ? "houses" : "signs") + '">';
  items.forEach(({ x, sign: sign2, i: i2 }, j) => {
    const prev = items[(j + items.length - 1) % items.length], next = items[(j + 1) % items.length];
    const span = Math.min(mod(x - prev.x), mod(next.x - x));
    const size = Math.min((outer - inner) * 0.36, r2 * span * Math.PI / 180 / 5.8);
    const symbol = signs2[sign2] + "︎", color = colors2[sign2 % 4];
    if (i2 == null) {
      if (V.rimSign === false) return;
      s2 += '<g data-sign="' + sign2 + '"><title>' + (exact ? "Kıstırılmış burç · " : "") + symbol + "</title>" + text(x, symbol, size * 1.4, color, true) + "</g>";
      return;
    }
    const minutes = Math.min(1799, Math.round(mod(x - sign2 * 30) * 60));
    const degree = String(Math.floor(minutes / 60)).padStart(2, "0") + "°";
    const minute = String(minutes % 60).padStart(2, "0") + "′";
    const [cx, cy] = xy(x, 0), [px, py] = xy(x, r2);
    const flip = Math.abs(px - cx) >= Math.abs(py - cy) ? px > cx : py < cy;
    const off = size * 1.94 / r2 * 180 / Math.PI * (flip ? -1 : 1);
    const title = i2 + 1 + ". ev · " + degree + " " + symbol + " " + minute;
    s2 += '<g data-cusp="' + (i2 + 1) + '" data-degree="' + x + '" aria-label="' + title + '"><title>' + title + " · " + x.toFixed(6) + "°</title>";
    s2 += (V.rimDeg !== false ? text(x - off, degree, size, ink) : "") + (V.rimSign !== false ? text(x, symbol, size * 1.45, color, true) : "") + (V.rimMin !== false ? text(x + off, minute, size, ink) : "") + "</g>";
  });
  return s2 + "</g>";
}
function minuteLabel(x, rounded = false) {
  const n2 = mod(x) * 60;
  return rounded ? Math.min(Math.floor(n2 / 1800) * 1800 + 1799, Math.round(n2)) : Math.floor(n2);
}

