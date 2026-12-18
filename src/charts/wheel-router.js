function wheel(a2, b = [], labels = names, M = 360, mark = [], offset = 0) {
  if (M === 360 && labels === names) return studioStack([{ name: "Natal", v: a2 }, ...b.length ? [{ name: "Transit", v: b }] : []], b.length ? [0, 1] : [0]);
  return pointWheel(a2, b, labels, offset);
}
