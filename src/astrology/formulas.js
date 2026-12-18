// formulas.js
var key = (x) => x.trim().toLocaleLowerCase("tr").normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i").replace(/\s+/g, " ");
function calcExpression(source, names2, values) {
  if (typeof source !== "string" || !source.trim() || source.length > 360) throw Error("1–360 karakterlik bir ifade girin.");
  if (!Array.isArray(names2) || !Array.isArray(values) || names2.length !== values.length) throw Error("Gösterge verileri uyumsuz.");
  const table2 = new Map();
  names2.forEach((name, idx) => {
    const k = key(name);
    if (table2.has(k)) throw Error("Belirsiz gösterge adı · " + name);
    table2.set(k, values[idx]);
  });
  const tokens = source.replace(/[−–]/g, "-").replaceAll("×", "*").replaceAll("÷", "/").match(/\[[^\]]+\]|\d+(?:[.,]\d+)?°?|[\p{L}_][\p{L}_\d]*|[^\s]/gu) || [];
  let i2 = 0, missing = false;
  function requireToken(t2) {
    if (tokens[i2++] !== t2) throw Error("Beklenen işaret " + t2);
  }
  function atom() {
    const t2 = tokens[i2++];
    if (!t2) throw Error("İfade eksik. Bir gösterge veya sayı ekleyin.");
    if (t2 === "-" || t2 === "+") return (t2 === "-" ? -1 : 1) * atom();
    if (t2 === "(") {
      const x = sum();
      requireToken(")");
      return x;
    }
    if (/^\d/.test(t2)) return Number(t2.replace(",", ".").replace("°", ""));
    if (["antisya", "kontraantisya"].includes(key(t2)) && tokens[i2] === "(") {
      i2++;
      const x = sum();
      requireToken(")");
      return (((key(t2) === "antisya" ? 180 : 0) - x) % 360 + 360) % 360;
    }
    if (key(t2) === "orta" && tokens[i2] === "(") {
      i2++;
      const x = sum();
      requireToken(";");
      const y = sum();
      requireToken(")");
      const d = ((y - x) % 360 + 540) % 360 - 180;
      if (Math.abs(Math.abs(d) - 180) <= 1e-10) throw Error("Tam karşıtlıkta iki orta nokta vardır.");
      return ((x + d / 2) % 360 + 360) % 360;
    }
    const k = key(t2.startsWith("[") ? t2.slice(1, -1) : t2);
    if (!table2.has(k)) throw Error("Tanınmayan gösterge veya işaret " + t2);
    const raw = table2.get(k), v = typeof raw === "function" ? raw() : raw;
    if (!Number.isFinite(v)) {
      missing = true;
      return NaN;
    }
    return v;
  }
  function product() {
    let x = atom();
    while (["*", "/"].includes(tokens[i2])) {
      const op = tokens[i2++], y = atom();
      if (op === "/" && y === 0) throw Error("Sıfıra bölme yapılamaz.");
      x = op === "*" ? x * y : x / y;
    }
    return x;
  }
  function sum() {
    let x = product();
    while (["+", "-"].includes(tokens[i2])) {
      const op = tokens[i2++], y = product();
      x = op === "+" ? x + y : x - y;
    }
    return x;
  }
  const result = sum();
  if (i2 !== tokens.length) throw Error("İşlemi kontrol edin · " + tokens[i2]);
  if (missing) return null;
  if (!Number.isFinite(result) || Math.abs(result) > 1e10) throw Error("Sonuç hesaplama sınırını aşıyor.");
  return (result % 360 + 360) % 360;
}
function evaluateList(items, names2, values) {
  if (!Array.isArray(items) || items.length > 100) throw Error("En fazla 100 formül kullanılabilir.");
  const N = names2.slice(), X = values.slice();
  return items.map((row, i2) => {
    if (!Array.isArray(row) || ![2, 4].includes(row.length) || typeof row[0] !== "string") throw Error("Geçersiz formül dosyası.");
    let name = row[0].trim();
    if (row.length === 4) {
      const base = name.replace(/[<>\[\]\r\n]/g, " ").trim().slice(0, 52) || "Formül";
      name = base;
      for (let j = 2; N.some((n2) => key(n2) === key(name)); j++) name = base + " " + j;
    }
    if (!name || name.length > 60 || /[<>\[\]\r\n]/.test(name)) throw Error("Geçerli bir formül adı girin.");
    if (N.some((n2) => key(n2) === key(name))) throw Error("Bu ad zaten kullanılıyor · " + name);
    const expr = row.length === 2 ? row[1] : row.slice(1).map((k) => {
      if (!Number.isInteger(k) || k < 0 || k >= 39 + i2) throw Error("Geçersiz eski formül.");
      return "[" + N[k < 39 ? k : names2.length + k - 39] + "]";
    }).reduce((a2, b, j) => a2 + (j === 1 ? " + " : " - ") + b);
    const x = calcExpression(expr, N, X);
    N.push(name);
    X.push(x);
    return { name, expr, x };
  });
}

