function draw() {
  refreshChartIdentity();
  syncView();
  const V = drawOptions;
  [...$("controls").children].forEach((b2, i2) => {
    b2.title = ["Uzaklaştır", "Yakınlaştır", $("chart").classList.contains("max") ? "Tam ekrandan çık" : "Tam ekran"][i2];
    b2.setAttribute("aria-label", b2.title);
  });
  $("timeHome").hidden = mode === 0;
  $("natalTools").hidden = mode !== 0;
  if (mode !== 0) toggleExtra(false);
  else natalPanel();
  $("declLegend").hidden = mode !== 0;
  $("refHouse").textContent = mode === 3 ? "" : stacked() ? "Evler · " + $("tracks").querySelector("select").selectedOptions[0].textContent + " (iç halka)" : "Evler · " + (mode === 1 ? "Transit" : "Natal");
  $("layerList").hidden = true;
  const keys = new Set(layerKeys);
  const layersOn = natalReady && mode === 0 && !birthTimeUncertain(p.birthTimeStatus);
  if (stacked()) {
    $("wheel").style.setProperty("--scale", zoom);
    const displayAll=mainLayers(true), displayShown=orders[mode].map(i=>displayAll[i]||profileLayer(ringProfiles[i-5],true));
    html("wheel", svgLayers(displayShown, (group === 1 ? range(6, 11) : range(11)).filter((i2) => !keys.has("hide" + i2)), { ...drawOptions, zoom }));r40Mount($("r40Main"),displayShown,true);
    html("key", shown.map((q, i2) => '<b style="color:' + inks[i2] + '">' + (i2 + 1) + " · " + q.name + "</b>").join(" → ") + (drawOptions.aspect ? " · İç halkayla açılar" : ""));
    return;
  }
  let a2 = layer()?active():chartDisplayTimeFilter(charts[0][E2],p.birthTimeStatus), dial = false, M = dial ? 22.5 : 360, A2 = dial ? M / 4 : a2[29]?.[0] || 0, xy = (x, r2) => [
    320 - r2 * Math.cos((dial ? -x - M / 4 : x - A2) * 2 * Math.PI / M),
    320 + r2 * Math.sin((dial ? -x - M / 4 : x - A2) * 2 * Math.PI / M)
  ], s2 = "", navy = "#243c63", line = (x, r2, y, t2, c, w = 1, o2 = 1) => {
    let [u, v] = xy(x, r2), [g, h2] = xy(y, t2);
    s2 += '<line x1="' + u + '" y1="' + v + '" x2="' + g + '" y2="' + h2 + '" stroke="' + c + '" stroke-width="' + w + '" opacity="' + o2 + '"/>';
  }, circle = (r2, c, f2 = "white", w = 1) => s2 += '<circle cx="320" cy="320" r="' + r2 + '" fill="' + f2 + '" stroke="' + (V.rings === false ? "none" : c) + '" stroke-width="' + w + '"/>', txt = (x, r2, t2, c, size, i2 = "") => {
    let [u, v] = xy(x, r2);
    s2 += '<text x="' + u + '" y="' + (v + size * 0.33) + '" text-anchor="middle" fill="' + c + '" font-size="' + size + '" font-weight="500" paint-order="stroke" stroke="' + (c === "white" || r2 === 284 + gap ? "none" : "white") + '" stroke-width="3" data-i="' + i2 + '">' + t2 + "</text>";
  };
  const extra = layersOn && V.extras !== false ? drawNatalLayers(keys, A2, group) : { border: 0, svg: "" };
  if (V.extras === false) {
    $("layersReset").hidden = !keys.size;
    $("layersBtn").textContent = "Astrolojik Göstergeler · Gizli";
    $("declLegend").textContent = "";
    overlayPoints = [];
  }
  const gap = extra.border, edge = 302 + gap;
  const showCusps = drawOptions.cusps && a2[17] && !keys.has("hideHouses");
  circle(edge, navy, "white", 1.25);
  circle(259 + gap, navy, "white", 1.1);
  circle(243, "#8b98ac");
  s2 += extra.background || "";
  circle(153, "#8798b1", "#f3f6fb");
  circle(127, navy);
  if (!dial && a2[17] && !keys.has("hideHouses"))
    for (let i2 = 0; i2 < 12; i2++) {
      let x = a2[17 + i2][0], y = a2[17 + (i2 + 1) % 12][0], mid = x + mod2(y - x) / 2;
      if (V.hLines !== false) line(x, 127, x, 259 + gap, i2 % 3 ? "#a8b2c0" : navy, i2 % 3 ? 0.85 : 1.8);
      if (V.hNums !== false) txt(mid, 140, i2 + 1, navy, 14);
    }
  if (!dial && a2[29] && !keys.has("hideAxes"))
    for (let [x, n2] of [
      [a2[29][0], "AC"],
      [a2[30][0], "MC"],
      [a2[29][0] + 180, "DC"],
      [a2[30][0] + 180, "IC"]
    ]) {
      if (V.axes !== false) line(x, 127, x, 259 + gap, navy, 2);
      if (V.axisNames !== false) s2 += axisMarker(x, xy, 259 + gap, n2);
    }
  let list = (!layersOn && group === 1 ? range(6, 11) : range(11)).filter((i2) => !keys.has("hide" + i2)), b = mode === 2 ? charts[1][E2] : a2;
  s2+='<g data-r40-ordinary="1">';
  for (let i2 of list)
    for (let j of list) {
      if (a2 === b && j <= i2 || !a2[i2] || !b[j]) continue;
      let x = a2[i2][0], y = b[j][0], d = Math.abs(diff(x, y)), ang = [60, 90, 120, 180].find((k) => Math.abs(k - d) <= drawOptions.orb);
      if (drawOptions.aspect && V["a" + ang] !== false && (dial ? Math.abs(diff(16 * x, 16 * y)) < 16 : ang))
        line(
          x,
          126,
          y,
          126,
          ang === 90 || ang === 180 ? "#d85259" : "#326bd0",
          1.35,
          0.8
        );
    }
  s2+="</g>";
  if (layersOn && V.extras !== false && ["oob", "parallels", "contra", "minorLines"].some((k) => keys.has(k))) {
    const planets = list.filter((i2) => i2 < 10 && a2[i2]);
    const dec = planets.map((i2) => at(dates[0], i2, 2048)[1]), limit = sw.swe_calc_ut(dates[0], -1, 2)[0];
    planets.forEach((i2, n2) => {
      const x = a2[i2][0];
      if (keys.has("oob") && Math.abs(dec[n2]) > limit) txt(x, 234, dec[n2] < 0 ? "G" : "K", "#af2440", 13, i2);
      planets.slice(n2 + 1).forEach((j, k) => {
        const y = a2[j][0], other = dec[n2 + 1 + k], parallel = other * dec[n2] >= 0;
        if (keys.has(parallel ? "parallels" : "contra") && Math.abs(Math.abs(dec[n2]) - Math.abs(other)) <= orb)
          line(x, 121, y, 121, parallel ? "#048878" : "#9927ad", 2.3, 0.88);
        if (keys.has("minorLines") && [30, 45, 72, 135, 144, 150].some((v) => Math.abs(Math.abs(diff(x, y)) - v) <= drawOptions.orb))
          line(x, 118, y, 118, "#b07d2c", 1.2, 0.7);
      });
    });
  }
  function ring(data2, r2, outer) {
    let arr = list.filter((i2) => data2[i2]).map((i2) => ({ i: i2, x: data2[i2][0], y: mod2(data2[i2][0], M) })).sort((a3, b2) => a3.y - b2.y);
    if (!dial) arr = placeInHouses(arr, a2.map((v) => v?.[0]), r2, 42);
    else for (let k = 0; k < 100; k++)
      arr.forEach((v, i2) => {
        let next = arr[(i2 + 1) % arr.length], gap2 = next.y - v.y + (i2 === arr.length - 1 ? M : 0), move = Math.max(0, (M * (mode === 2 ? 0.032 : 0.026) - gap2) / 2);
        v.y -= move;
        next.y += move;
      });
    for (let { x, y, i: i2, h: h2, scale = 1 } of arr) {
      let c = outer ? "#b46a19" : colors[i2] || "#674d9f";
      if (V.guides !== false) line(x, 126, y, r2 - 17, c, 0.85, 0.65);
      if (V.guides !== false) line(x, 242, y, r2 + 17, c, 0.9, 0.75);
      if (!dial && V.ticks !== false) line(x, 243, x, 237, c, 2.5);
      const [cx, cy] = xy(y, r2);
      s2 += '<g data-house="' + (h2 ?? "") + '" data-lon="' + x + '" data-anchor="' + y + '" transform="translate(' + cx + " " + cy + ") scale(" + scale + ") translate(" + -cx + " " + -cy + ')"><title>' + esc(names[i2]+" · "+bodyLabel(minuteLabel(x,drawOptions.rounded),signs,{})) + (h2 ? " · " + h2 + ". ev" : "") + "</title>";
      if (V.glyphs !== false) txt(y, r2 + (drawOptions.labels ? 28 : 0), glyph[i2] + "︎", c, 26, i2);
      if (mode !== 2 && drawOptions.labels) {
        const m = minuteLabel(x, drawOptions.rounded);
        if (V.deg !== false) txt(y, r2 + 5, Math.floor(m / 60) % 30 + "°", navy, 14, i2);
        if (V.sign !== false) txt(y, r2 - 12, signs[Math.floor(m / 1800)] + "︎", element[Math.floor(m / 1800) % 4], 16, i2);
        if (V.min !== false) txt(y, r2 - 28, pad(m % 60) + "′", navy, 13, i2);
      }
      if (V.retro !== false && data2[i2][1] < 0) txt(y + M * 0.011, r2 + 15, "℞", "#bb3545", 11, i2);
      s2 += "</g>";
    }
  }
  ring(a2, mode === 2 ? 175 : 198, false);
  if (mode === 2) ring(b, 220, true);
  s2 += extra.svg;
  const border = gap - 10;
  if (!dial) s2 += zodiacDegreeRuler(xy, 259 + gap, V);
  if (V.rim !== false) s2 += houseRim(a2.map((q) => q?.[0]), xy, 259 + gap, edge, signs, showCusps, V);
  const profLayer=mode===0&&V.extras!==false?r29ProfLayers(keys,dates[0],dates[1],p.date,birthTimeUncertain(p.birthTimeStatus)?null:a2[29]?.[0],xy,edge):{svg:"",labels:[]};
  s2+=profLayer.svg;
  html(
    "wheel",
    '<svg viewBox="' + [-border, -border, 640 + border * 2, 640 + border * 2].join(" ") + '" style="width:' + zoom * 98 + "%;max-height:" + zoom * ($("chart").classList.contains("max") ? 82 : 70) + 'vh;font-family:DejaVu Sans,Arial,sans-serif" role="img" aria-label="Astroloji haritası">' + s2 + "</svg>"
  );
  html(
    "key",
    !drawOptions.aspect ? "Açı çizgileri kapalı" : dial ? "22,5° kadran · ↑ 0° sabit · " + names[focus] : mode === 2 ? 'İç halka · Natal &nbsp; <span style="color:#b46a19">Dış halka · Transit</span>' : '<i style="background:#326bd0"></i> Üçgen / Altmışlık &nbsp; <i style="background:#d85259"></i> Kare / Karşıt &nbsp; <span class=red>℞</span> Retro'
  );
  r40Mount($("r40Main"),[{name:mode===1?"Transit":"Natal",v:a2.map(q=>q?.[0])}],true);
  if(profLayer.labels.length)$("key").insertAdjacentHTML("beforeend",' · '+profLayer.labels.join(" · "));
}
