function pointTracks(points, base, r2, maxPerRing) {
  let n2 = Math.max(1, Math.ceil(points.length / maxPerRing));
  while (n2 < 3 && points.length > n2) {
    const crowded = range(n2).some((k) => placeInHouses(points.filter((_2, i2) => i2 % n2 === k), base, r2 + 58 * k, 82).some((pt) => pt.scale < 0.72));
    if (!crowded) break;
    n2++;
  }
  return n2;
}
function pointText(x) {
  const m = minuteLabel(x, drawOptions.rounded);
  return bodyLabel(m, signs, { deg: drawOptions.pointDeg, min: drawOptions.pointMin, sign: drawOptions.pointSign });
}
function focusLabel(svg, name, x, house, c) {
  svg.querySelector(".focus17")?.remove();
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.setAttribute("class", "focus17");
  g.setAttribute("transform", "translate(" + c + " " + c + ")");
  g.setAttribute("text-anchor", "middle");
  g.innerHTML = '<circle r="98" fill="#f5fafc" stroke="#7f9bab"/><text y="-34" fill="#13584e" font-size="21">' + esc(pointTag(name)) + '</text><text y="7" font-size="27" font-weight="bold" fill="#103459">' + bodyLabel(minuteLabel(x, drawOptions.rounded), signs, {}) + '</text><text y="44" fill="#315371" font-size="22">' + (house ? house + ". ev" : "—") + "</text>";
  g.onclick = () => g.remove();
  svg.append(g);
}
function pointHeader() {
  return "<div class=pointOpts>" + [["tags", "Ad"], ["pointDeg", "Derece °"], ["pointSign", "Burç"], ["pointMin", "Dakika ′"]].map(([k, n2]) => '<label><input type=checkbox data-pointopt="' + k + '" ' + (drawOptions[k] !== false ? "checked" : "") + ">" + n2 + "</label>").join("") + "</div>";
}
function pointTag(n2) {
  const name = String(n2).split(" • ")[0];
  return name.length > 10 ? name.slice(0, 9) + "…" : name;
}
function pointLabel(n2, x, color) {
  const title = drawOptions.tags === false ? "" : pointTag(n2), val = pointText(x);
  return (title ? '<text data-pointname="" y="' + (val ? -2 : 5) + '" font-size="' + (title.length > 7 ? 11 : title.length > 4 ? 13 : 15) + '" font-weight="bold" fill="' + color + '">' + esc(title) + "</text>" : "") + (val ? '<text data-pointpos="" y="' + (title ? 16 : 5) + '" font-size="15" fill="#173655">' + val + "</text>" : "") + (!title && !val ? '<circle r="4" fill="' + color + '"/>' : "");
}
