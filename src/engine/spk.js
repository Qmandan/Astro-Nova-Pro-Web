// spk.js
function readKernel(data2) {
  const view = new DataView(data2), text = (i2, n2) => new TextDecoder().decode(new Uint8Array(data2, i2, n2)).trim();
  if (text(0, 8) !== "DAF/SPK" || text(88, 8) !== "LTL-IEEE")
    throw Error("Küçük uçlu DAF/SPK dosyası bekleniyor.");
  const int = (i2) => view.getInt32(i2, true), real = (i2) => view.getFloat64(i2, true), val = (w) => real((w - 1) * 8);
  if (int(8) !== 2 || int(12) !== 6) throw Error("SPK özet yapısı uyumsuz.");
  let record = int(76), seen = /* @__PURE__ */ new Set(), segments = [];
  while (record) {
    if (!Number.isInteger(record) || record < 1 || seen.has(record))
      throw Error("Bozuk özet zinciri");
    seen.add(record);
    let base = (record - 1) * 1024, n2 = real(base + 16);
    if (!Number.isInteger(n2) || n2 < 0 || n2 > 25)
      throw Error("Özet boyutu hatalı");
    for (let i2 = 0; i2 < n2; i2++) {
      let b = base + 24 + 40 * i2, [id, center, frame, type, first, last] = Array.from(
        { length: 6 },
        (_2, j) => int(b + 16 + 4 * j)
      );
      if (type !== 2 || frame !== 1) continue;
      let count = val(last), length = val(last - 1), dt = val(last - 2), epoch = val(last - 3), terms = (length - 2) / 3;
      if (!Number.isInteger(count) || count < 1 || !Number.isInteger(terms) || terms < 1 || terms > 128 || !(dt > 0) || first < 1 || last - first + 1 !== count * length + 4)
        throw Error("Geçersiz Chebyshev kaydı");
      segments.push({
        id,
        center,
        first,
        last,
        epoch,
        count,
        length,
        dt,
        terms,
        from: real(b),
        to: real(b + 8)
      });
    }
    record = real(base);
  }
  if (!segments.some((s2) => s2.id === 399))
    throw Error("Dünya merkezi verisi eksik");
  function coord(id, t2, depth = 0) {
    if (!id) return [0, 0, 0];
    const s2 = segments.findLast((v) => v.id === id && t2 >= v.from && t2 <= v.to);
    if (!s2 || depth > 6) throw Error("Kapsam dışı veya eksik SPK hedefi " + id);
    const offset = Math.min(s2.count - 1, Math.floor((t2 - s2.epoch) / s2.dt)), start = s2.first + offset * s2.length, x = (t2 - val(start)) / val(start + 1);
    if (offset < 0 || !(Math.abs(x) <= 1.0000001))
      throw Error("Zaman kapsam dışında");
    return coord(s2.center, t2, depth + 1).map((center, k) => {
      let a2 = 0, b = 0, base = start + 2 + k * s2.terms;
      for (let i2 = s2.terms - 1; i2 > 0; i2--) {
        let next = 2 * x * a2 - b + val(base + i2);
        b = a2;
        a2 = next;
      }
      return center + x * a2 - b + val(base);
    });
  }
  return { segments, coord };
}
function compareKernel(sw2, kernel2, jd2) {
  const tt = sw2.timeScales ? sw2.timeScales(jd2).tt : jd2 + sw2.swe_deltat(jd2), g = (357.53 + 0.9856003 * (tt - 2451545)) * Math.PI / 180;
  const t2 = (tt - 2451545) * 86400 + 1657e-6 * Math.sin(g) + 22e-6 * Math.sin(2 * g), earth = kernel2.coord(399, t2);
  const eps = 84381.448 * Math.PI / 648e3, lon = ([x, y, z]) => (Math.atan2(y * Math.cos(eps) + z * Math.sin(eps), x) * 180 / Math.PI + 360) % 360;
  return [10, 301, 199, 299, 4, 5, 6, 7, 8, 9].map((id, i2) => {
    try {
      let vector = kernel2.coord(id, t2).map((v, k) => v - earth[k]), a2 = lon(vector);
      let swiss = sw2.swe_calc(
        tt,
        i2,
        2 + 16 + 32 + 64 + 512 + 1024 + 2048 + 4096 + 131072
      );
      if (!(swiss[6] & 2)) throw Error("Swiss verisi eksik");
      let b = lon(swiss), delta = ((a2 - b + 540) % 360 - 180) * 3600;
      if (!Number.isFinite(delta)) throw Error("Geçersiz vektör");
      return { id, a: a2, b, delta };
    } catch (e3) {
      return { id, error: e3.message };
    }
  });
}

