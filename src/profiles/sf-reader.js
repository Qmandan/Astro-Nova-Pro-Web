// sf-reader.js
function readSF(buffer, charset = "windows-1254") {
  const v = new DataView(buffer), decode = new TextDecoder(charset), rows = [];
  const u = (i2) => v.getUint32(i2, true), f2 = (i2) => v.getFloat32(i2, true), b = (i2) => v.getUint8(i2);
  const str = (i2, len) => decode.decode(new Uint8Array(buffer, i2, len)).replace(/[\x00-\x1F]/g, " ").trim();
  const pad2 = (x) => String(x).padStart(2, "0");
  const fail = () => {
    throw Error("Dosya eksik veya desteklenmeyen SFcht sürümü.");
  };
  if (v.byteLength < 86 || v.getUint16(0, true) !== 3 || u(82) > 2e4) fail();
  let at2 = 86;
  function fields2(i2) {
    const y = v.getInt16(i2 + 98, true), m = b(i2 + 100), day = b(i2 + 101), h2 = b(i2 + 102), min = b(i2 + 103), s2 = b(i2 + 104);
    const sec = Math.round(-3600 * f2(i2 + 105)), lat = f2(i2 + 94), lon = -f2(i2 + 90), tz = str(i2 + 109, 5);
    const date = pad2(day) + "." + pad2(m) + "." + y, time = [h2, min, s2].map(pad2).join(":");
    const z = Math.abs(sec), zone = (sec < 0 ? "-" : "+") + pad2(Math.floor(z / 3600)) + ":" + pad2(Math.floor(z / 60) % 60) + (z % 60 ? ":" + pad2(z % 60) : "");
    const issue = y < 1801 || y > 2398 ? "Tarih aralık dışında" : m < 1 || m > 12 || day < 1 || day > new Date(Date.UTC(y, m, 0)).getUTCDate() || h2 > 23 || min > 59 || s2 > 59 ? "Tarih veya saat geçersiz" : !(Math.abs(lat) < 90 && Math.abs(lon) <= 180 && z <= 50400) ? "Koordinat veya UTC hatası" : tz === "LAT" ? "Görünür yerel zaman" : "";
    return { name: str(i2, 50), place: [str(i2 + 50, 20), str(i2 + 70, 20)].filter(Boolean).join(", "), date, time, lat: lat.toFixed(7), lon: lon.toFixed(7), zone, tz, issue };
  }
  for (let k = 0; k < u(82); k++) {
    if (at2 + 300 > v.byteLength) fail();
    const row = fields2(at2 + 2), count = u(at2 + 292);
    if (b(at2) !== 1 || b(at2 + 1) !== 1) row.issue = "Özel kayıt türü";
    if (count > 2e3) fail();
    row.events = [];
    at2 += 296;
    for (let q = 0; q < count; q++) {
      if (at2 + 119 > v.byteLength) fail();
      row.events.push(fields2(at2));
      at2 += 119 + u(at2 + 115);
    }
    if (at2 + 4 > v.byteLength) fail();
    at2 += 4 + u(at2);
    rows.push(row);
  }
  if (at2 !== v.byteLength && !(at2 + 2 === v.byteLength && b(at2) === 13 && b(at2 + 1) === 10)) fail();
  return rows;
}
function poleArc(prom, target2, ramc, latitude) {
  const r2 = Math.PI / 180, H = (ramc - target2[0]) * r2, phi = latitude * r2, d = target2[1] * r2;
  const y = Math.cos(d) * Math.sin(H) * Math.sin(phi);
  const x = Math.cos(d) * Math.cos(phi) * Math.cos(H) + Math.sin(d) * Math.sin(phi);
  const pole = Math.asin(Math.max(-1, Math.min(1, y / Math.hypot(x, y))));
  const arc = oblique(prom[0], prom[1], pole / r2) - oblique(target2[0], target2[1], pole / r2);
  return Number.isFinite(arc) ? arc : null;
}
async function chartFiles(file) {
  if (!/\.zip$/i.test(file.name)) {
    if (file.size > 2e7) throw Error("Boyut");
    return [file];
  }
  const view = async (start, n2) => new DataView(await file.slice(start, start + n2).arrayBuffer());
  const size = Math.min(file.size, 65557), tail = await view(file.size - size, size);
  let i2 = size - 22;
  while (i2 >= 0 && tail.getUint32(i2, true) !== 101010256) i2--;
  if (i2 < 0 || tail.getUint32(i2 + 12, true) > 12e6) throw Error("ZIP dizini");
  const dir = await view(tail.getUint32(i2 + 16, true), tail.getUint32(i2 + 12, true));
  let p2 = 0, total = 0, files = [];
  for (let n2 = 0; n2 < tail.getUint16(i2 + 10, true); n2++) {
    if (dir.getUint32(p2, true) !== 33639248) throw Error("ZIP kaydı");
    const u = (k) => dir.getUint16(p2 + k, true), l2 = (k) => dir.getUint32(p2 + k, true);
    const name = new TextDecoder(u(8) & 2048 ? "utf-8" : "windows-1254").decode(new Uint8Array(dir.buffer, p2 + 46, u(28))).split(/[\\/]/).pop();
    if (/\.sfcht$/i.test(name)) {
      const offset = l2(42), method = u(10), len = l2(20), raw = l2(24), crc = l2(16);
      if (u(8) & 1 || ![0, 8].includes(method) || len > 2e7 || raw > 2e7 || (total += raw) > 64e6) throw Error("ZIP sınırı");
      files.push({ name, async arrayBuffer() {
        const local = await view(offset, 30);
        if (local.getUint32(0, true) !== 67324752) throw Error("ZIP başlığı");
        const start = offset + 30 + local.getUint16(26, true) + local.getUint16(28, true);
        const slice = file.slice(start, start + len);
        const stream = method ? slice.stream().pipeThrough(new DecompressionStream("deflate-raw")) : slice.stream();
        const reader = stream.getReader(), bytes2 = new Uint8Array(raw);
        let j = 0, c = -1;
        for (; ; ) {
          const { done, value } = await reader.read();
          if (done) break;
          if (j + value.length > raw) {
            await reader.cancel();
            throw Error("Boyut uyuşmuyor");
          }
          bytes2.set(value, j);
          j += value.length;
          for (let v of value) {
            c ^= v;
            for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 3988292384 : 0);
          }
        }
        if (j !== raw || ~c >>> 0 !== crc) throw Error("CRC");
        return bytes2.buffer;
      } });
    }
    p2 += 46 + u(28) + u(30) + u(32);
  }
  if (!files.length) throw Error("SFcht bulunamadı");
  return files;
}
function oblique(ra, dec, pole) {
  const r2 = Math.PI / 180;
  return ra + Math.asin(Math.tan(dec * r2) * Math.tan(pole * r2)) / r2;
}

