// index.js?v=8
function e2(e3, t2, s2) {
  const _2 = e3.slice(0, t2);
  for (; _2.length < t2; ) _2.push(s2 ?? null);
  return _2;
}
function t(e3) {
  return e3 < 0 ? `${Math.abs(e3)} BC` : 0 === e3 ? "1 BC" : `${e3} AD`;
}
var s = (function() {
  const e3 = [];
  let s2 = -5401;
  const _2 = [{ prefix: "pl", category: "SE Planetary Ephemeris" }, { prefix: "mo", category: "SE Moon Ephemeris" }, { prefix: "as", category: "SE Asteroid Ephemeris" }];
  for (; s2 < 5400; ) {
    let r2 = s2 + 599;
    s2 <= 0 && r2 >= 0 && (s2 += 1, r2 += 1);
    const a2 = String(Math.floor(Math.abs(s2) / 100)).padStart(2, "0"), E3 = r2 < 0 ? "m" : "_";
    for (const i2 of _2) e3.push({ name: `se${i2.prefix}${E3}${a2}.se1`, desc: `${t(s2)} - ${t(r2)}`, category: i2.category });
    s2 += 600;
  }
  return e3.sort((e4, t2) => {
    const s3 = e4.category.localeCompare(t2.category);
    return 0 !== s3 ? s3 : e4.name.localeCompare(t2.name);
  }), e3;
})().concat([{ name: "de200.eph", desc: "1599 AD - 2169 AD", category: "JPL Ephemeris" }, { name: "de403.eph", desc: "3000 BC - 3000 AD", category: "JPL Ephemeris" }, { name: "de404.eph", desc: "3000 BC - 3000 AD", category: "JPL Ephemeris" }, { name: "de405.eph", desc: "1600 AD - 2200 AD", category: "JPL Ephemeris" }, { name: "de406.eph", desc: "3000 BC - 3000 AD", category: "JPL Ephemeris" }, { name: "de431.eph", desc: "13201 BC - 17191 AD", category: "JPL Ephemeris" }], [{ name: "fixstars.cat", desc: "Static", category: "Fixed Stars Catalog" }, { name: "sefstars.txt", desc: "Static", category: "Fixed Stars Names" }, { name: "seasnam.txt", desc: "Static", category: "Asteroid Names" }, { name: "seorbel.txt", desc: "Epoch-based (varies)", category: "Orbital Elements (Asteroids)" }]);
var _ = class __ extends Error {
  flag;
  error;
  constructor(e3, t2) {
    super(e3), this.error = e3, this.name = "SweError", this.flag = t2, Object.setPrototypeOf(this, __.prototype);
  }
};
var r = Object.defineProperty;
var a = (e3, t2, s2) => ((e4, t3, s3) => t3 in e4 ? r(e4, t3, { enumerable: true, configurable: true, writable: true, value: s3 }) : e4[t3] = s3)(e3, "symbol" != typeof t2 ? t2 + "" : t2, s2);
var E = { i8: Int8Array.BYTES_PER_ELEMENT, i16: Int16Array.BYTES_PER_ELEMENT, i32: Int32Array.BYTES_PER_ELEMENT, i64: BigInt64Array.BYTES_PER_ELEMENT, float: Float32Array.BYTES_PER_ELEMENT, double: Float64Array.BYTES_PER_ELEMENT };
var i = class {
  constructor(e3, t2) {
    a(this, "_ptr", 0), a(this, "wasm"), this.wasm = e3, this._ptr = t2;
  }
  get ptr() {
    return this._ptr;
  }
  get isValid() {
    return 0 !== this._ptr;
  }
  validatePointer() {
    if (!this.isValid) throw new Error("Cannot operate on freed or invalid pointer");
  }
  free() {
    0 !== this._ptr && (this.wasm._free(this._ptr), this._ptr = 0);
  }
  readAndFree() {
    this.validatePointer();
    const e3 = this.read();
    return this.free(), e3;
  }
  toString() {
    return `${this.constructor.name}(ptr=${this._ptr}, valid=${this.isValid})`;
  }
};
var o = class _o extends i {
  constructor(e3, t2, s2, _2) {
    super(e3, _2 ?? e3._malloc(s2 * E[t2])), a(this, "type"), a(this, "length"), this.type = t2, this.length = s2;
  }
  static from(e3, t2, s2, _2 = []) {
    const r2 = _o.alloc(e3, t2, s2);
    return r2.write(_2), r2;
  }
  static alloc(e3, t2, s2) {
    return new _o(e3, t2, s2);
  }
  add(e3, t2) {
    if (this.validatePointer(), !(e3 >= 0 && e3 < this.length)) throw new Error(`Out-of-bounds access: tried to write at index ${e3} in array of length ${this.length}`);
    this.wasm.setValue(this.ptr + e3 * E[this.type], t2, this.type);
  }
  read() {
    this.validatePointer();
    const e3 = E[this.type];
    return (function(e4, t2) {
      const s2 = e4.slice(0, t2);
      for (; s2.length < t2; ) s2.push(null);
      return s2;
    })(Array.from({ length: this.length }, (t2, s2) => this.wasm.getValue(this.ptr + s2 * e3, this.type)), this.length);
  }
  write(e3) {
    if (this.validatePointer(), e3.length > this.length) throw new Error(`Array length mismatch. Expected ${this.length}, got ${e3.length}`);
    e3.forEach((e4, t2) => this.add(t2, e4));
  }
};
var h = class {
  static boolToC(e3) {
    return e3 ? 1 : 0;
  }
  static boolFromC(e3) {
    return !!e3;
  }
  static charToC(e3) {
    if ("string" != typeof e3 || 1 !== e3.length) throw new Error("Input must be exactly one character");
    const t2 = e3.charCodeAt(0);
    if (t2 < 0 || t2 > 255) throw new Error(`Character '${e3}' is outside ASCII range (0-255)`);
    return t2;
  }
  static charFromC(e3) {
    if (!Number.isInteger(e3) || e3 < 0 || e3 > 255) throw new Error(`Invalid ASCII code: ${e3}. Must be 0-255`);
    return String.fromCharCode(e3);
  }
  static validateNumberType(e3) {
    if (!(e3 in E)) throw new Error(`Unsupported number type: ${e3}`);
    return true;
  }
  static getTypeSize(e3) {
    return this.validateNumberType(e3), E[e3];
  }
};
var n = class extends i {
  constructor() {
    super({}, 0);
  }
  read() {
    throw new Error("Cannot read from a NullPointer");
  }
};
var S = class _S extends i {
  constructor(e3, t2, s2) {
    super(e3, s2 ?? e3._malloc(E[t2])), a(this, "type"), this.type = t2;
  }
  static from(e3, t2, s2) {
    const _2 = _S.alloc(e3, t2);
    return _2.write(s2), _2;
  }
  write(e3) {
    this.validatePointer(), this.add(e3);
  }
  static alloc(e3, t2) {
    return new _S(e3, t2);
  }
  add(e3) {
    this.validatePointer(), this.wasm.setValue(this.ptr, e3, this.type);
  }
  read() {
    return this.validatePointer(), this.wasm.getValue(this.ptr, this.type);
  }
};
var l = class _l extends i {
  constructor(e3, t2, s2) {
    super(e3, s2 ?? e3._malloc(t2 * E.i8)), a(this, "length"), this.length = t2;
  }
  static from(e3, t2, s2 = "") {
    const _2 = _l.alloc(e3, t2 + 1);
    return _2.write(s2), _2;
  }
  static alloc(e3, t2) {
    return new _l(e3, t2);
  }
  write(e3) {
    if (this.validatePointer(), e3.length + 1 > this.length) throw new Error("String length exceeds buffer size");
    this.wasm.stringToUTF8(e3, this.ptr, this.length);
  }
  read() {
    return this.validatePointer(), this.wasm.UTF8ToString(this.ptr, this.length);
  }
};
// Swiss C contract: SE_MAX_STNAME=256; returned traditional name + Bayer
// require 2*SE_MAX_STNAME bytes (swephexp.h). SWI_STAR_LENGTH=40 search bytes.
// Reserve 512 + 16 guard bytes; check guard and NUL before reading.
function r33SafeStarCall(w,method,name,j,flags){
  const mag=method==="swe_fixstar_mag"||method==="swe_fixstar2_mag";
  if(!["swe_fixstar","swe_fixstar_ut","swe_fixstar2","swe_fixstar2_ut","swe_fixstar_mag","swe_fixstar2_mag"].includes(method))throw Error("Geçersiz yıldız işlevi.");
  if(typeof name!=="string"||!name.trim()||/[\u0000-\u001f\u007f]/.test(name)||new TextEncoder().encode(name).length>40)throw Error("Geçersiz yıldız arama adı (en çok 40 UTF-8 baytı).");
  if(!mag&&(!Number.isFinite(j)||!Number.isInteger(flags)))throw Error("Geçersiz yıldız zamanı/bayrağı.");
  let n=null,out=null,err=null;
  try{
    n=l.alloc(w,528);n.validatePointer();
    out=mag?S.alloc(w,"double"):o.alloc(w,"double",6);out.validatePointer();
    err=l.alloc(w,256);err.validatePointer();
    w.setValue(err.ptr,0,"i8");
    for(let k=512;k<528;k++)w.setValue(n.ptr+k,0x5a,"i8");
    w.stringToUTF8(name,n.ptr,512);
    const native=w["_"+method];
    if(typeof native!=="function")throw Error("Yıldız işlevi eksik.");
    const code=mag?native(n.ptr,out.ptr,err.ptr):native(n.ptr,j,flags,out.ptr,err.ptr);
    for(let k=512;k<528;k++)if(w.getValue(n.ptr+k,"i8")!==0x5a)throw Error("Yıldız adı belleği sınır ihlali.");
    const warning=err.read().trim();
    if(code<0)throw new _(warning||"Yıldız hesaplanamadı.",code);
    let nul=false;for(let k=0;k<512;k++)if(w.getValue(n.ptr+k,"i8")===0){nul=true;break;}
    if(!nul)throw Error("Yıldız adı C-sonlandırıcısı eksik.");
    const star_name=w.UTF8ToString(n.ptr,512),data=out.read();
    if(!star_name||!(mag?Number.isFinite(data):data.length===6&&data.every(Number.isFinite)))throw Error("Geçersiz yıldız çıktısı.");
    return mag?{star_name,mag:data,magnitude:data,flags:code,warning}:{star_name,data,flags:code,warning};
  }finally{err?.free();out?.free();n?.free();}
}
function r33StarKey(name){return String(name).replace(/\s/g,"").toLowerCase();}
function r33StarCatalog(txt){
 const map=new Map();
 for(const line of txt.split("\n")){
  if(!/^[A-Za-z][^,]*,/.test(line))continue;
  const [n,b]=line.split(",").map(v=>v.trim());if(!n||!b)continue;
  const k=r33StarKey(n),set=map.get(k)||new Set();set.add(b);map.set(k,set);
 }
 return map;
}
function r33StarIdentity(catalog,name){
 const ids=catalog.get(r33StarKey(name));return ids?.size===1?[...ids][0]:null;
}
// The C fixstar2 implementation returns its incoming iflag, not the
// internal Earth ephemeris's final flag. Verify Sun and Moon file/engine
// availability up front as well as returned flag and warning. Do not claim
// to detect every possible internal fallback.
function r33CheckedStar(read,preflight,identity,name,J,engine,coord=0){
 if(![0,1].includes(engine)||![0,2048,65536].includes(coord)||!Number.isFinite(J)||!identity)return null;
 const f=engine?4:2;
 try{
   if(!preflight(J,engine))return null;
   // Bayer exact match, avoids ambiguous traditional name / partial prefix.
   const r=read(","+identity,J,f|coord);
   if(!r||!Number.isInteger(r.flags)||(r.flags&7)!==f||(r.flags&(2048|65536))!==coord||r.warning||r.star_name?.split(",").at(-1)?.trim()!==identity)return null;
   const d=r.data;
   if(!Array.isArray(d)||d.length!==6||!d.every(Number.isFinite)||d[0]<0||d[0]>=360||Math.abs(d[1])>90||d[2]<=0)return null;
   return {name,canonical:r.star_name,identity,longitude:d[0],latitude:d[1],distance:d[2],eq:coord===2048?[d[0],d[1],d[2]]:null,flags:r.flags};
 }catch{return null;}
}
function r33StarAt(name,J,engine=E2,coord=sid()){
 const identity=r33StarIdentity(r33Catalog,name);
 return r33CheckedStar(sw.swe_fixstar2_ut,(j,e)=>{
   // Swiss Earth vector used for annual aberration, deflection, parallax.
   checkedEphemeris(j,0,e,0);checkedEphemeris(j,1,e,0);return true;
 },identity,name,J,engine,coord);
}

var A = class _A {
  TRUE = 1;
  FALSE = 0;
  OK = 0;
  ERR = -1;
  NOT_AVAILABLE = -2;
  BEYOND_EPH_LIMITS = -3;
  ODEGREE_STRING = "°";
  HUGE = 17e307;
  M_PI = Math.PI;
  AS_MAXCH = 256;
  RADTODEG = 180 / this.M_PI;
  DEGTORAD = this.M_PI / 180;
  DEG = 36e4;
  DEG7_30 = 27e5;
  DEG15 = 15 * this.DEG;
  DEG24 = 24 * this.DEG;
  DEG30 = 30 * this.DEG;
  DEG60 = 60 * this.DEG;
  DEG90 = 90 * this.DEG;
  DEG120 = 120 * this.DEG;
  DEG150 = 150 * this.DEG;
  DEG180 = 180 * this.DEG;
  DEG270 = 270 * this.DEG;
  DEG360 = 360 * this.DEG;
  CSTORAD = this.DEGTORAD / 36e4;
  RADTOCS = 36e4 * this.RADTODEG;
  CS2DEG = 1 / 36e4;
  BFILE_R_ACCESS = "rb";
  BFILE_RW_ACCESS = "r+b";
  BFILE_W_CREATE = "wb";
  BFILE_A_ACCESS = "a+b";
  PATH_SEPARATOR = ";";
  OPEN_MODE = "0666";
  FILE_R_ACCESS = "rt";
  FILE_RW_ACCESS = "r+t";
  FILE_W_CREATE = "wt";
  FILE_A_ACCESS = "a+t";
  DIR_GLUE = "\\";
  SE_AUNIT_TO_KM = 1495978707e-1;
  SE_AUNIT_TO_LIGHTYEAR = 1 / 63241.07708427;
  SE_AUNIT_TO_PARSEC = 1 / 206264.8062471;
  SE_JUL_CAL = 0;
  SE_GREG_CAL = 1;
  SE_ECL_NUT = -1;
  SE_SUN = 0;
  SE_MOON = 1;
  SE_MERCURY = 2;
  SE_VENUS = 3;
  SE_MARS = 4;
  SE_JUPITER = 5;
  SE_SATURN = 6;
  SE_URANUS = 7;
  SE_NEPTUNE = 8;
  SE_PLUTO = 9;
  SE_MEAN_NODE = 10;
  SE_TRUE_NODE = 11;
  SE_MEAN_APOG = 12;
  SE_OSCU_APOG = 13;
  SE_EARTH = 14;
  SE_CHIRON = 15;
  SE_PHOLUS = 16;
  SE_CERES = 17;
  SE_PALLAS = 18;
  SE_JUNO = 19;
  SE_VESTA = 20;
  SE_INTP_APOG = 21;
  SE_INTP_PERG = 22;
  SE_NPLANETS = 23;
  SE_PLMOON_OFFSET = 9e3;
  SE_AST_OFFSET = 1e4;
  SE_VARUNA = this.SE_AST_OFFSET + 2e4;
  SE_FICT_OFFSET = 40;
  SE_FICT_OFFSET_1 = 39;
  SE_FICT_MAX = 999;
  SE_NFICT_ELEM = 15;
  SE_COMET_OFFSET = 1e3;
  SE_NALL_NAT_POINTS = this.SE_NPLANETS + this.SE_NFICT_ELEM;
  SE_CUPIDO = 40;
  SE_HADES = 41;
  SE_ZEUS = 42;
  SE_KRONOS = 43;
  SE_APOLLON = 44;
  SE_ADMETOS = 45;
  SE_VULKANUS = 46;
  SE_POSEIDON = 47;
  SE_ISIS = 48;
  SE_NIBIRU = 49;
  SE_HARRINGTON = 50;
  SE_NEPTUNE_LEVERRIER = 51;
  SE_NEPTUNE_ADAMS = 52;
  SE_PLUTO_LOWELL = 53;
  SE_PLUTO_PICKERING = 54;
  SE_VULCAN = 55;
  SE_WHITE_MOON = 56;
  SE_PROSERPINA = 57;
  SE_WALDEMATH = 58;
  SE_FIXSTAR = -10;
  SE_ASC = 0;
  SE_MC = 1;
  SE_ARMC = 2;
  SE_VERTEX = 3;
  SE_EQUASC = 4;
  SE_COASC1 = 5;
  SE_COASC2 = 6;
  SE_POLASC = 7;
  SE_NASCMC = 8;
  SEFLG_JPLEPH = 1;
  SEFLG_SWIEPH = 2;
  SEFLG_MOSEPH = 4;
  SEFLG_HELCTR = 8;
  SEFLG_TRUEPOS = 16;
  SEFLG_J2000 = 32;
  SEFLG_NONUT = 64;
  SEFLG_SPEED3 = 128;
  SEFLG_SPEED = 256;
  SEFLG_NOGDEFL = 512;
  SEFLG_NOABERR = 1024;
  SEFLG_ASTROMETRIC = this.SEFLG_NOABERR | this.SEFLG_NOGDEFL;
  SEFLG_EQUATORIAL = 2048;
  SEFLG_XYZ = 4096;
  SEFLG_RADIANS = 8192;
  SEFLG_BARYCTR = 16384;
  SEFLG_TOPOCTR = 32768;
  SEFLG_ORBEL_AA = this.SEFLG_TOPOCTR;
  SEFLG_TROPICAL = 0;
  SEFLG_SIDEREAL = 65536;
  SEFLG_ICRS = 131072;
  SEFLG_DPSIDEPS_1980 = 262144;
  SEFLG_JPLHOR = this.SEFLG_DPSIDEPS_1980;
  SEFLG_JPLHOR_APPROX = 524288;
  SEFLG_CENTER_BODY = 1048576;
  SEFLG_TEST_PLMOON = 2097152 | this.SEFLG_J2000 | this.SEFLG_ICRS | this.SEFLG_HELCTR | this.SEFLG_TRUEPOS;
  SE_SIDBITS = 256;
  SE_SIDBIT_ECL_T0 = 256;
  SE_SIDBIT_SSY_PLANE = 512;
  SE_SIDBIT_USER_UT = 1024;
  SE_SIDBIT_ECL_DATE = 2048;
  SE_SIDBIT_NO_PREC_OFFSET = 4096;
  SE_SIDBIT_PREC_ORIG = 8192;
  SE_SIDM_FAGAN_BRADLEY = 0;
  SE_SIDM_LAHIRI = 1;
  SE_SIDM_DELUCE = 2;
  SE_SIDM_RAMAN = 3;
  SE_SIDM_USHASHASHI = 4;
  SE_SIDM_KRISHNAMURTI = 5;
  SE_SIDM_DJWHAL_KHUL = 6;
  SE_SIDM_YUKTESHWAR = 7;
  SE_SIDM_JN_BHASIN = 8;
  SE_SIDM_BABYL_KUGLER1 = 9;
  SE_SIDM_BABYL_KUGLER2 = 10;
  SE_SIDM_BABYL_KUGLER3 = 11;
  SE_SIDM_BABYL_HUBER = 12;
  SE_SIDM_BABYL_ETPSC = 13;
  SE_SIDM_ALDEBARAN_15TAU = 14;
  SE_SIDM_HIPPARCHOS = 15;
  SE_SIDM_SASSANIAN = 16;
  SE_SIDM_GALCENT_0SAG = 17;
  SE_SIDM_J2000 = 18;
  SE_SIDM_J1900 = 19;
  SE_SIDM_B1950 = 20;
  SE_SIDM_SURYASIDDHANTA = 21;
  SE_SIDM_SURYASIDDHANTA_MSUN = 22;
  SE_SIDM_ARYABHATA = 23;
  SE_SIDM_ARYABHATA_MSUN = 24;
  SE_SIDM_SS_REVATI = 25;
  SE_SIDM_SS_CITRA = 26;
  SE_SIDM_TRUE_CITRA = 27;
  SE_SIDM_TRUE_REVATI = 28;
  SE_SIDM_TRUE_PUSHYA = 29;
  SE_SIDM_GALCENT_RGILBRAND = 30;
  SE_SIDM_GALEQU_IAU1958 = 31;
  SE_SIDM_GALEQU_TRUE = 32;
  SE_SIDM_GALEQU_MULA = 33;
  SE_SIDM_GALALIGN_MARDYKS = 34;
  SE_SIDM_TRUE_MULA = 35;
  SE_SIDM_GALCENT_MULA_WILHELM = 36;
  SE_SIDM_ARYABHATA_522 = 37;
  SE_SIDM_BABYL_BRITTON = 38;
  SE_SIDM_TRUE_SHEORAN = 39;
  SE_SIDM_GALCENT_COCHRANE = 40;
  SE_SIDM_GALEQU_FIORENZA = 41;
  SE_SIDM_VALENS_MOON = 42;
  SE_SIDM_LAHIRI_1940 = 43;
  SE_SIDM_LAHIRI_VP285 = 44;
  SE_SIDM_KRISHNAMURTI_VP291 = 45;
  SE_SIDM_LAHIRI_ICRC = 46;
  SE_SIDM_USER = 255;
  SE_NSIDM_PREDEF = 47;
  SE_NODBIT_MEAN = 1;
  SE_NODBIT_OSCU = 2;
  SE_NODBIT_OSCU_BAR = 4;
  SE_NODBIT_FOPOINT = 256;
  SEFLG_DEFAULTEPH = this.SEFLG_SWIEPH;
  SE_MAX_STNAME = 256;
  SE_ECL_CENTRAL = 1;
  SE_ECL_NONCENTRAL = 2;
  SE_ECL_TOTAL = 4;
  SE_ECL_ANNULAR = 8;
  SE_ECL_PARTIAL = 16;
  SE_ECL_ANNULAR_TOTAL = 32;
  SE_ECL_HYBRID = 32;
  SE_ECL_PENUMBRAL = 64;
  SE_ECL_ALLTYPES_SOLAR = this.SE_ECL_CENTRAL | this.SE_ECL_NONCENTRAL | this.SE_ECL_TOTAL | this.SE_ECL_ANNULAR | this.SE_ECL_PARTIAL | this.SE_ECL_ANNULAR_TOTAL;
  SE_ECL_ALLTYPES_LUNAR = this.SE_ECL_TOTAL | this.SE_ECL_PARTIAL | this.SE_ECL_PENUMBRAL;
  SE_ECL_VISIBLE = 128;
  SE_ECL_MAX_VISIBLE = 256;
  SE_ECL_1ST_VISIBLE = 512;
  SE_ECL_PARTBEG_VISIBLE = 512;
  SE_ECL_2ND_VISIBLE = 1024;
  SE_ECL_TOTBEG_VISIBLE = 1024;
  SE_ECL_3RD_VISIBLE = 2048;
  SE_ECL_TOTEND_VISIBLE = 2048;
  SE_ECL_4TH_VISIBLE = 4096;
  SE_ECL_PARTEND_VISIBLE = 4096;
  SE_ECL_PENUMBBEG_VISIBLE = 8192;
  SE_ECL_PENUMBEND_VISIBLE = 16384;
  SE_ECL_OCC_BEG_DAYLIGHT = 8192;
  SE_ECL_OCC_END_DAYLIGHT = 16384;
  SE_ECL_ONE_TRY = 32768;
  SE_CALC_RISE = 1;
  SE_CALC_SET = 2;
  SE_CALC_MTRANSIT = 4;
  SE_CALC_ITRANSIT = 8;
  SE_BIT_DISC_CENTER = 256;
  SE_BIT_DISC_BOTTOM = 8192;
  SE_BIT_GEOCTR_NO_ECL_LAT = 128;
  SE_BIT_NO_REFRACTION = 512;
  SE_BIT_CIVIL_TWILIGHT = 1024;
  SE_BIT_NAUTIC_TWILIGHT = 2048;
  SE_BIT_ASTRO_TWILIGHT = 4096;
  SE_BIT_FIXED_DISC_SIZE = 16384;
  SE_BIT_FORCE_SLOW_METHOD = 32768;
  SE_BIT_HINDU_RISING = this.SE_BIT_DISC_CENTER | this.SE_BIT_NO_REFRACTION | this.SE_BIT_GEOCTR_NO_ECL_LAT;
  SE_ECL2HOR = 0;
  SE_EQU2HOR = 1;
  SE_HOR2ECL = 0;
  SE_HOR2EQU = 1;
  SE_TRUE_TO_APP = 0;
  SE_APP_TO_TRUE = 1;
  SE_DE_NUMBER = 431;
  SE_FNAME_DE200 = "de200.eph";
  SE_FNAME_DE403 = "de403.eph";
  SE_FNAME_DE404 = "de404.eph";
  SE_FNAME_DE405 = "de405.eph";
  SE_FNAME_DE406 = "de406.eph";
  SE_FNAME_DE431 = "de431.eph";
  SE_FNAME_DFT = this.SE_FNAME_DE431;
  SE_FNAME_DFT2 = this.SE_FNAME_DE406;
  SE_STARFILE_OLD = "fixstars.cat";
  SE_STARFILE = "sefstars.txt";
  SE_ASTNAMFILE = "seasnam.txt";
  SE_FICTFILE = "seorbel.txt";
  SE_SPLIT_DEG_ROUND_SEC = 1;
  SE_SPLIT_DEG_ROUND_MIN = 2;
  SE_SPLIT_DEG_ROUND_DEG = 4;
  SE_SPLIT_DEG_ZODIACAL = 8;
  SE_SPLIT_DEG_NAKSHATRA = 1024;
  SE_SPLIT_DEG_KEEP_SIGN = 16;
  SE_SPLIT_DEG_KEEP_DEG = 32;
  SE_HELIACAL_RISING = 1;
  SE_HELIACAL_SETTING = 2;
  SE_MORNING_FIRST = this.SE_HELIACAL_RISING;
  SE_EVENING_LAST = this.SE_HELIACAL_SETTING;
  SE_EVENING_FIRST = 3;
  SE_MORNING_LAST = 4;
  SE_ACRONYCHAL_RISING = 5;
  SE_ACRONYCHAL_SETTING = 6;
  SE_COSMICAL_SETTING = this.SE_ACRONYCHAL_SETTING;
  SE_HELFLAG_LONG_SEARCH = 128;
  SE_HELFLAG_HIGH_PRECISION = 256;
  SE_HELFLAG_OPTICAL_PARAMS = 512;
  SE_HELFLAG_NO_DETAILS = 1024;
  SE_HELFLAG_SEARCH_1_PERIOD = 2048;
  SE_HELFLAG_VISLIM_DARK = 4096;
  SE_HELFLAG_VISLIM_NOMOON = 8192;
  SE_HELFLAG_VISLIM_PHOTOPIC = 16384;
  SE_HELFLAG_VISLIM_SCOTOPIC = 32768;
  SE_HELFLAG_AV = 65536;
  SE_HELFLAG_AVKIND_VR = 65536;
  SE_HELFLAG_AVKIND_PTO = 1 << 17;
  SE_HELFLAG_AVKIND_MIN7 = 1 << 18;
  SE_HELFLAG_AVKIND_MIN9 = 1 << 19;
  SE_HELFLAG_AVKIND = this.SE_HELFLAG_AVKIND_VR | this.SE_HELFLAG_AVKIND_PTO | this.SE_HELFLAG_AVKIND_MIN7 | this.SE_HELFLAG_AVKIND_MIN9;
  TJD_INVALID = 99999999;
  SIMULATE_VICTORVB = 1;
  SE_HELIACAL_LONG_SEARCH = 128;
  SE_HELIACAL_HIGH_PRECISION = 256;
  SE_HELIACAL_OPTICAL_PARAMS = 512;
  SE_HELIACAL_NO_DETAILS = 1024;
  SE_HELIACAL_SEARCH_1_PERIOD = 2048;
  SE_HELIACAL_VISLIM_DARK = 4096;
  SE_HELIACAL_VISLIM_NOMOON = 8192;
  SE_HELIACAL_VISLIM_PHOTOPIC = 16384;
  SE_HELIACAL_AVKIND_VR = 32768;
  SE_HELIACAL_AVKIND_PTO = 65536;
  SE_HELIACAL_AVKIND_MIN7 = 1 << 17;
  SE_HELIACAL_AVKIND_MIN9 = 1 << 18;
  SE_HELIACAL_AVKIND = this.SE_HELFLAG_AVKIND_VR | this.SE_HELFLAG_AVKIND_PTO | this.SE_HELFLAG_AVKIND_MIN7 | this.SE_HELFLAG_AVKIND_MIN9;
  SE_PHOTOPIC_FLAG = 0;
  SE_SCOTOPIC_FLAG = 1;
  SE_MIXEDOPIC_FLAG = 2;
  SE_TIDAL_DE200 = -23.8946;
  SE_TIDAL_DE403 = -25.58;
  SE_TIDAL_DE404 = -25.58;
  SE_TIDAL_DE405 = -25.826;
  SE_TIDAL_DE406 = -25.826;
  SE_TIDAL_DE421 = -25.85;
  SE_TIDAL_DE422 = -25.85;
  SE_TIDAL_DE430 = -25.82;
  SE_TIDAL_DE431 = -25.8;
  SE_TIDAL_DE441 = -25.936;
  SE_TIDAL_26 = -26;
  SE_TIDAL_STEPHENSON_2016 = -25.85;
  SE_TIDAL_DEFAULT = this.SE_TIDAL_DE431;
  SE_TIDAL_AUTOMATIC = 999999;
  SE_TIDAL_MOSEPH = this.SE_TIDAL_DE404;
  SE_TIDAL_SWIEPH = this.SE_TIDAL_DEFAULT;
  SE_TIDAL_JPLEPH = this.SE_TIDAL_DEFAULT;
  SE_DELTAT_AUTOMATIC = -1e-10;
  SE_MODEL_DELTAT = 0;
  SE_MODEL_PREC_LONGTERM = 1;
  SE_MODEL_PREC_SHORTTERM = 2;
  SE_MODEL_NUT = 3;
  SE_MODEL_BIAS = 4;
  SE_MODEL_JPLHOR_MODE = 5;
  SE_MODEL_JPLHORA_MODE = 6;
  SE_MODEL_SIDT = 7;
  NSE_MODELS = 8;
  SEMOD_NPREC = 11;
  SEMOD_PREC_IAU_1976 = 1;
  SEMOD_PREC_LASKAR_1986 = 2;
  SEMOD_PREC_WILL_EPS_LASK = 3;
  SEMOD_PREC_WILLIAMS_1994 = 4;
  SEMOD_PREC_SIMON_1994 = 5;
  SEMOD_PREC_IAU_2000 = 6;
  SEMOD_PREC_BRETAGNON_2003 = 7;
  SEMOD_PREC_IAU_2006 = 8;
  SEMOD_PREC_VONDRAK_2011 = 9;
  SEMOD_PREC_OWEN_1990 = 10;
  SEMOD_PREC_NEWCOMB = 11;
  SEMOD_PREC_DEFAULT = this.SEMOD_PREC_VONDRAK_2011;
  SEMOD_PREC_DEFAULT_SHORT = this.SEMOD_PREC_VONDRAK_2011;
  SEMOD_NNUT = 5;
  SEMOD_NUT_IAU_1980 = 1;
  SEMOD_NUT_IAU_CORR_1987 = 2;
  SEMOD_NUT_IAU_2000A = 3;
  SEMOD_NUT_IAU_2000B = 4;
  SEMOD_NUT_WOOLARD = 5;
  SEMOD_NUT_DEFAULT = this.SEMOD_NUT_IAU_2000B;
  SEMOD_NSIDT = 4;
  SEMOD_SIDT_IAU_1976 = 1;
  SEMOD_SIDT_IAU_2006 = 2;
  SEMOD_SIDT_IERS_CONV_2010 = 3;
  SEMOD_SIDT_LONGTERM = 4;
  SEMOD_SIDT_DEFAULT = this.SEMOD_SIDT_LONGTERM;
  SEMOD_NBIAS = 3;
  SEMOD_BIAS_NONE = 1;
  SEMOD_BIAS_IAU2000 = 2;
  SEMOD_BIAS_IAU2006 = 3;
  SEMOD_BIAS_DEFAULT = this.SEMOD_BIAS_IAU2006;
  SEMOD_NJPLHOR = 2;
  SEMOD_JPLHOR_LONG_AGREEMENT = 1;
  SEMOD_JPLHOR_DEFAULT = this.SEMOD_JPLHOR_LONG_AGREEMENT;
  SEMOD_NJPLHORA = 3;
  SEMOD_JPLHORA_1 = 1;
  SEMOD_JPLHORA_2 = 2;
  SEMOD_JPLHORA_3 = 3;
  SEMOD_JPLHORA_DEFAULT = this.SEMOD_JPLHORA_3;
  SEMOD_NDELTAT = 5;
  SEMOD_DELTAT_STEPHENSON_MORRISON_1984 = 1;
  SEMOD_DELTAT_STEPHENSON_1997 = 2;
  SEMOD_DELTAT_STEPHENSON_MORRISON_2004 = 3;
  SEMOD_DELTAT_ESPENAK_MEEUS_2006 = 4;
  SEMOD_DELTAT_STEPHENSON_ETC_2016 = 5;
  SEMOD_DELTAT_DEFAULT = this.SEMOD_DELTAT_STEPHENSON_ETC_2016;
  wasm;
  constructor(e3) {
    this.wasm = e3;
  }
  static async init() {
    const { bytes: bytes2 } = await Promise.resolve().then(() => (init_ephemeris_v2(), ephemeris_v2_exports));
    const { default: factory } = await Promise.resolve().then(() => (init_swisseph(), swisseph_exports));
    const m = await factory({ wasmBinary: bytes2("swisseph.wasm") });
    m.FS.mkdir("/ephe");
    m.FS.createDataFile("/ephe", "sefstars.txt", new TextEncoder().encode((await Promise.resolve().then(() => (init_stars(), stars_exports))).default), true, true, true);
    for (const file of ["seas_18.se1", "sepl_18.se1", "semo_18.se1"]) m.FS.createDataFile("/ephe", file, bytes2(file), true, true, true);
    for (const [name, b64] of Object.entries((await Promise.resolve().then(() => (init_minor(), minor_exports))).default)) m.FS.createDataFile("/ephe", name, Uint8Array.from(atob(b64), (x) => x.charCodeAt(0)), true, true, true);
    const path = l.from(m, 6, "/ephe");
    m._swe_set_ephe_path(path.ptr);
    path.free();
    return new _A(m);
  }
  swe_azalt_rev(e3, t2, s2, _2) {
    const r2 = o.from(this.wasm, "double", 3, s2), a2 = o.from(this.wasm, "double", 2, _2), E3 = o.alloc(this.wasm, "double", 2);
    return this.wasm._swe_azalt_rev(e3, t2, r2.ptr, a2.ptr, E3.ptr), a2.free(), r2.free(), E3.readAndFree();
  }
  swe_azalt(e3, t2, s2, _2, r2, a2) {
    const E3 = o.from(this.wasm, "double", 3, s2), i2 = o.from(this.wasm, "double", 3, a2), h2 = o.alloc(this.wasm, "double", 3);
    return this.wasm._swe_azalt(e3, t2, E3.ptr, _2, r2, i2.ptr, h2.ptr), E3.free(), i2.free(), h2.readAndFree();
  }
  swe_calc_pctr(e3, t2, s2, r2) {
    const a2 = o.alloc(this.wasm, "double", 6), E3 = l.alloc(this.wasm, this.AS_MAXCH), i2 = this.wasm._swe_calc_pctr(e3, t2, s2, r2, a2.ptr, E3.ptr), h2 = E3.readAndFree();
    if (i2 < this.OK) throw new _(h2, i2);
    return a2.readAndFree();
  }
  swe_calc_ut(e3, t2, s2) {
    const r2 = o.alloc(this.wasm, "double", 6), a2 = l.alloc(this.wasm, this.AS_MAXCH), E3 = this.wasm._swe_calc_ut(e3, t2, s2, r2.ptr, a2.ptr);
    if (E3 < this.OK) {
      r2.free();
      throw new _(a2.readAndFree(), E3);
    }
    a2.readAndFree();
    return [...r2.readAndFree(), E3];
  }
  swe_calc(e3, t2, s2) {
    const r2 = o.alloc(this.wasm, "double", 6), a2 = l.alloc(this.wasm, this.AS_MAXCH), E3 = this.wasm._swe_calc(e3, t2, s2, r2.ptr, a2.ptr);
    if (E3 < this.OK) {
      r2.free();
      throw new _(a2.readAndFree(), E3);
    }
    a2.readAndFree();
    return [...r2.readAndFree(), E3];
  }
  swe_close() {
    this.wasm._swe_close();
  }
  swe_cotrans_sp(e3, t2) {
    const s2 = o.from(this.wasm, "double", 6, e3), _2 = o.alloc(this.wasm, "double", 6);
    return this.wasm._swe_cotrans_sp(s2.ptr, _2.ptr, t2), s2.free(), _2.readAndFree();
  }
  swe_cotrans(e3, t2) {
    const s2 = o.from(this.wasm, "double", 3, e3), _2 = o.alloc(this.wasm, "double", 3);
    return this.wasm._swe_cotrans(s2.ptr, _2.ptr, t2), s2.free(), _2.readAndFree();
  }
  swe_cs2degstr(e3) {
    const t2 = l.alloc(this.wasm, this.AS_MAXCH);
    return this.wasm._swe_cs2degstr(e3, t2.ptr), t2.readAndFree();
  }
  swe_cs2lonlatstr(e3, t2, s2) {
    const _2 = l.alloc(this.wasm, this.AS_MAXCH);
    return this.wasm._swe_cs2lonlatstr(e3, h.charToC(t2), h.charToC(s2), _2.ptr), _2.readAndFree();
  }
  swe_cs2timestr(e3, t2, s2) {
    const _2 = l.alloc(this.wasm, this.AS_MAXCH);
    return this.wasm._swe_cs2lonlatstr(e3, h.charToC(t2), h.boolToC(s2), _2.ptr), _2.readAndFree();
  }
  swe_csnorm(e3) {
    return this.wasm._swe_csnorm(e3);
  }
  swe_csroundsec(e3) {
    return this.wasm._swe_csroundsec(e3);
  }
  swe_d2l(e3) {
    return this.wasm._swe_d2l(e3);
  }
  swe_date_conversion(e3, t2, s2, r2, a2 = "j") {
    const E3 = S.alloc(this.wasm, "double"), i2 = this.wasm._swe_date_conversion(e3, t2, s2, r2, h.charToC(a2), E3.ptr);
    if (i2 < this.OK) throw new _("illegal date", i2);
    return E3.readAndFree();
  }
  swe_day_of_week(e3) {
    return this.wasm._swe_day_of_week(e3);
  }
  swe_degnorm(e3) {
    return this.wasm._swe_degnorm(e3);
  }
  swe_deltat_ex(e3, t2) {
    const s2 = l.alloc(this.wasm, this.AS_MAXCH), r2 = this.wasm._swe_deltat_ex(e3, t2, s2.ptr), a2 = s2.readAndFree();
    if (a2.trim().length > 1) throw new _(a2, this.ERR);
    return r2;
  }
  swe_deltat(e3) {
    return this.wasm._swe_deltat(e3);
  }
  swe_difcs2n(e3, t2) {
    return this.wasm._swe_difcs2n(e3, t2);
  }
  swe_difcsn(e3, t2) {
    return this.wasm._swe_difcsn(e3, t2);
  }
  swe_difdeg2n(e3, t2) {
    return this.wasm._swe_difdeg2n(e3, t2);
  }
  swe_difdegn(e3, t2) {
    return this.wasm._swe_difdegn(e3, t2);
  }
  swe_fixstar_mag(e3) { return r33SafeStarCall(this.wasm,"swe_fixstar_mag",e3); }
  swe_fixstar_ut(e3,t2,s2) { return r33SafeStarCall(this.wasm,"swe_fixstar_ut",e3,t2,s2); }
  swe_fixstar(e3,t2,s2) { return r33SafeStarCall(this.wasm,"swe_fixstar",e3,t2,s2); }
  swe_fixstar2_mag(e3) { return r33SafeStarCall(this.wasm,"swe_fixstar2_mag",e3); }
  swe_fixstar2_ut(e3,t2,s2) { return r33SafeStarCall(this.wasm,"swe_fixstar2_ut",e3,t2,s2); }
  swe_fixstar2(e3,t2,s2) { return r33SafeStarCall(this.wasm,"swe_fixstar2",e3,t2,s2); }
  swe_gauquelin_sector(e3, t2, s2, r2, a2, E3, i2, h2) {
    const A2 = o.from(this.wasm, "double", 3, E3), w = l.alloc(this.wasm, this.AS_MAXCH), d = s2 ? l.from(this.wasm, s2.length, s2) : new n(), c = S.alloc(this.wasm, "double"), m = this.wasm._swe_gauquelin_sector(e3, t2, d.ptr, r2, a2, A2.ptr, i2, h2, c.ptr, w.ptr);
    if (d.free(), m < this.OK) throw new _(w.read(), m);
    return w.free(), c.readAndFree();
  }
  swe_get_ayanamsa_ex_ut(e3, t2) {
    const s2 = S.alloc(this.wasm, "double"), r2 = l.alloc(this.wasm, this.AS_MAXCH), a2 = this.wasm._swe_get_ayanamsa_ex_ut(e3, t2, s2.ptr, r2.ptr);
    if (a2 < this.OK) throw new _(r2.read(), a2);
    return r2.free(), s2.readAndFree();
  }
  swe_get_ayanamsa_ex(e3, t2) {
    const s2 = S.alloc(this.wasm, "double"), r2 = l.alloc(this.wasm, this.AS_MAXCH), a2 = this.wasm._swe_get_ayanamsa_ex(e3, t2, s2.ptr, r2.ptr);
    if (a2 < this.OK) throw new _(r2.read(), a2);
    return r2.free(), s2.readAndFree();
  }
  swe_get_ayanamsa_ex_checked(j, flags) {
    const value = S.alloc(this.wasm, "double"), error = l.alloc(this.wasm, this.AS_MAXCH);
    try {
      const ret = this.wasm._swe_get_ayanamsa_ex(j, flags, value.ptr, error.ptr);
      if(ret < this.OK) throw new _(error.read(), ret);
      return {flags:ret, value:value.read()};
    } finally { value.free(); error.free(); }
  }
  swe_get_ayanamsa_name(e3) {
    return this.wasm.UTF8ToString(this.wasm._swe_get_ayanamsa_name(e3));
  }
  swe_get_ayanamsa_ut(e3) {
    return this.wasm._swe_get_ayanamsa_ut(e3);
  }
  swe_get_ayanamsa(e3) {
    return this.wasm._swe_get_ayanamsa(e3);
  }
  swe_get_current_file_data(e3) {
    const t2 = S.alloc(this.wasm, "double"), s2 = S.alloc(this.wasm, "double"), _2 = S.alloc(this.wasm, "double");
    return { path: this.wasm.UTF8ToString(this.wasm._swe_get_current_file_data(e3, t2.ptr, s2.ptr, _2.ptr)), start: t2.readAndFree(), end: s2.readAndFree(), denum: _2.readAndFree() };
  }
  swe_get_library_path() {
    const e3 = l.alloc(this.wasm, this.AS_MAXCH);
    return this.wasm._swe_get_library_path(e3.ptr), e3.readAndFree();
  }
  swe_get_orbital_elements(t2, s2, r2) {
    const a2 = o.alloc(this.wasm, "double", 50), E3 = l.alloc(this.wasm, this.AS_MAXCH), i2 = this.wasm._swe_get_orbital_elements(t2, s2, r2, a2.ptr, E3.ptr);
    if (i2 < this.OK) throw new _(E3.read(), i2);
    return E3.free(), e2(a2.readAndFree(), 17);
  }
  swe_get_planet_name(e3) {
    const t2 = l.alloc(this.wasm, this.AS_MAXCH);
    return this.wasm._swe_get_planet_name(e3, t2.ptr), t2.readAndFree();
  }
  swe_get_tid_acc() {
    return this.wasm._swe_get_tid_acc();
  }
  swe_heliacal_pheno_ut(t2, s2, r2, a2, E3, i2, h2) {
    const n2 = o.from(this.wasm, "double", 3, s2), S3 = o.from(this.wasm, "double", 4, r2), A2 = o.from(this.wasm, "double", 6, a2), w = l.from(this.wasm, E3.length, E3), d = o.alloc(this.wasm, "double", 50), c = l.alloc(this.wasm, this.AS_MAXCH), m = this.wasm._swe_heliacal_pheno_ut(t2, n2.ptr, S3.ptr, A2.ptr, w.ptr, i2, h2, d.ptr, c.ptr);
    if (m < this.OK) throw new _(c.read(), m);
    return c.free(), n2.free(), S3.free(), A2.free(), w.free(), e2(d.readAndFree(), 30);
  }
  swe_heliacal_ut(t2, s2, r2, a2, E3, i2, h2) {
    const n2 = o.from(this.wasm, "double", 3, s2), S3 = o.from(this.wasm, "double", 4, r2), A2 = o.from(this.wasm, "double", 6, a2), w = l.from(this.wasm, E3.length, E3), d = o.alloc(this.wasm, "double", 50), c = l.alloc(this.wasm, this.AS_MAXCH), m = this.wasm._swe_heliacal_ut(t2, n2.ptr, S3.ptr, A2.ptr, w.ptr, i2, h2, d.ptr, c.ptr);
    if (m < this.OK) throw new _(c.read(), m);
    return c.free(), n2.free(), S3.free(), A2.free(), w.free(), e2(d.readAndFree(), 3);
  }
  swe_helio_cross_ut(e3, t2, s2, r2, a2) {
    const E3 = S.alloc(this.wasm, "double"), i2 = l.alloc(this.wasm, this.AS_MAXCH), o2 = this.wasm._swe_helio_cross_ut(e3, t2, s2, r2, a2, E3.ptr, i2.ptr);
    if (o2 < this.OK) throw new _(i2.readAndFree(), o2);
    return i2.free(), E3.readAndFree();
  }
  swe_helio_cross(e3, t2, s2, r2, a2) {
    const E3 = S.alloc(this.wasm, "double"), i2 = l.alloc(this.wasm, this.AS_MAXCH), o2 = this.wasm._swe_helio_cross(e3, t2, s2, r2, a2, E3.ptr, i2.ptr);
    if (o2 < this.OK) throw new _(i2.read(), o2);
    return i2.free(), E3.readAndFree();
  }
  swe_house_name(e3) {
    return this.wasm.UTF8ToString(this.wasm._swe_house_name(h.charToC(e3)));
  }
  swe_house_pos(e3, t2, s2, r2, a2) {
    const E3 = o.from(this.wasm, "double", 2, a2), i2 = l.alloc(this.wasm, this.AS_MAXCH), n2 = this.wasm._swe_house_pos(e3, t2, s2, h.charToC(r2), E3.ptr, i2.ptr), S3 = i2.readAndFree();
    if (S3.trim().length > 1) throw new _(S3, this.ERR);
    return n2;
  }
  swe_houses_armc_ex2(t2, s2, r2, a2, E3) {
    const i2 = "G" === a2 ? 37 : 13, n2 = o.alloc(this.wasm, "double", 37), S3 = o.alloc(this.wasm, "double", 37), A2 = o.alloc(this.wasm, "double", 10), w = o.alloc(this.wasm, "double", 10), d = l.alloc(this.wasm, this.AS_MAXCH);
    void 0 === E3 || isNaN(E3) || A2.add(9, E3);
    const c = this.wasm._swe_houses_armc_ex2(t2, s2, r2, h.charToC(a2), n2.ptr, A2.ptr, S3.ptr, w.ptr, d.ptr);
    if (c < this.OK) throw new _(d.readAndFree(), c);
    d.free();
    const m = {};
    return m.cusps = e2(n2.readAndFree(), i2, 0), m.ascmc = e2(A2.readAndFree(), 8), m.cusp_speed = e2(S3.readAndFree(), i2, 0), m.ascmc_speed = e2(w.readAndFree(), 8), m;
  }
  swe_houses_armc(t2, s2, r2, a2, E3) {
    const i2 = "G" === a2 ? 37 : 13, n2 = o.alloc(this.wasm, "double", 37), S3 = o.alloc(this.wasm, "double", 10);
    void 0 === E3 || isNaN(E3) || S3.add(9, E3);
    const l2 = this.wasm._swe_houses_armc(t2, s2, r2, h.charToC(a2), n2.ptr, S3.ptr);
    if (l2 < this.OK) throw new _("swe_houses_armc", l2);
    const A2 = {};
    return A2.cusps = e2(n2.readAndFree(), i2, 0), A2.ascmc = e2(S3.readAndFree(), 8), A2;
  }
  swe_houses_ex(t2, s2, r2, a2, E3) {
    const i2 = "G" === E3 ? 37 : 13, n2 = o.alloc(this.wasm, "double", 37), S3 = o.alloc(this.wasm, "double", 10), l2 = this.wasm._swe_houses_ex(t2, s2, r2, a2, h.charToC(E3), n2.ptr, S3.ptr);
    if (l2 < this.OK) {
      n2.free();
      S3.free();
      throw new _("swe_houses_ex", l2);
    }
    const A2 = {};
    return A2.cusps = e2(n2.readAndFree(), i2, 0), A2.ascmc = e2(S3.readAndFree(), 8), A2;
  }
  swe_houses_ex2(t2, s2, r2, a2, E3) {
    const i2 = "G" === E3 ? 37 : 13, n2 = o.alloc(this.wasm, "double", 37), S3 = o.alloc(this.wasm, "double", 10), A2 = o.alloc(this.wasm, "double", 37), w = o.alloc(this.wasm, "double", 10), d = l.alloc(this.wasm, this.AS_MAXCH), c = this.wasm._swe_houses_ex2(t2, s2, r2, a2, h.charToC(E3), n2.ptr, S3.ptr, A2.ptr, w.ptr, d.ptr);
    if (c < this.OK) throw new _(d.readAndFree(), c);
    d.free();
    const m = {};
    return m.cusps = e2(n2.readAndFree(), i2, 0), m.ascmc = e2(S3.readAndFree(), 8), m.cusp_speed = e2(A2.readAndFree(), i2, 0), m.ascmc_speed = e2(w.readAndFree(), 8), m;
  }
  swe_houses(t2, s2, r2, a2) {
    const E3 = "G" === a2 ? 37 : 13, i2 = o.alloc(this.wasm, "double", 37), n2 = o.alloc(this.wasm, "double", 10), S3 = this.wasm._swe_houses(t2, s2, r2, h.charToC(a2), i2.ptr, n2.ptr);
    if (S3 < this.OK) throw new _("swe_houses", S3);
    const l2 = {};
    return l2.cusps = e2(i2.readAndFree(), E3, 0), l2.ascmc = e2(n2.readAndFree(), 8), l2;
  }
  swe_jdet_to_utc(e3, t2) {
    const s2 = S.alloc(this.wasm, "i32"), _2 = S.alloc(this.wasm, "i32"), r2 = S.alloc(this.wasm, "i32"), a2 = S.alloc(this.wasm, "i32"), E3 = S.alloc(this.wasm, "i32"), i2 = S.alloc(this.wasm, "double");
    return this.wasm._swe_jdet_to_utc(e3, t2, s2.ptr, _2.ptr, r2.ptr, a2.ptr, E3.ptr, i2.ptr), { year: s2.readAndFree(), month: _2.readAndFree(), day: r2.readAndFree(), hour: a2.readAndFree(), minute: E3.readAndFree(), second: i2.readAndFree() };
  }
  swe_jdut1_to_utc(e3, t2) {
    const s2 = S.alloc(this.wasm, "i32"), _2 = S.alloc(this.wasm, "i32"), r2 = S.alloc(this.wasm, "i32"), a2 = S.alloc(this.wasm, "i32"), E3 = S.alloc(this.wasm, "i32"), i2 = S.alloc(this.wasm, "double");
    return this.wasm._swe_jdut1_to_utc(e3, t2, s2.ptr, _2.ptr, r2.ptr, a2.ptr, E3.ptr, i2.ptr), { year: s2.readAndFree(), month: _2.readAndFree(), day: r2.readAndFree(), hour: a2.readAndFree(), minute: E3.readAndFree(), second: i2.readAndFree() };
  }
  swe_julday(e3, t2, s2, _2, r2) {
    return this.wasm._swe_julday(e3, t2, s2, _2, r2);
  }
  swe_lat_to_lmt(e3, t2) {
    const s2 = S.alloc(this.wasm, "double"), r2 = l.alloc(this.wasm, this.AS_MAXCH), a2 = this.wasm._swe_lat_to_lmt(e3, t2, s2.ptr, r2.ptr);
    if (a2 < this.OK) throw new _(r2.readAndFree(), a2);
    return r2.free(), s2.readAndFree();
  }
  swe_lmt_to_lat(e3, t2) {
    const s2 = S.alloc(this.wasm, "double"), r2 = l.alloc(this.wasm, this.AS_MAXCH), a2 = this.wasm._swe_lmt_to_lat(e3, t2, s2.ptr, r2.ptr);
    if (a2 < this.OK) throw new _(r2.readAndFree(), a2);
    return r2.free(), s2.readAndFree();
  }
  swe_lun_eclipse_how(t2, s2, r2) {
    const a2 = o.from(this.wasm, "double", 3, r2), E3 = o.alloc(this.wasm, "double", 20), i2 = l.alloc(this.wasm, this.AS_MAXCH), h2 = this.wasm._swe_lun_eclipse_how(t2, s2, a2.ptr, E3.ptr, i2.ptr);
    if (h2 < this.OK) throw new _(i2.readAndFree(), h2);
    return i2.free(), e2(E3.readAndFree(), 11);
  }
  swe_lun_eclipse_when_loc(t2, s2, r2, a2) {
    const E3 = o.from(this.wasm, "double", 3, r2), i2 = o.alloc(this.wasm, "double", 10), n2 = o.alloc(this.wasm, "double", 20), S3 = l.alloc(this.wasm, this.AS_MAXCH), A2 = this.wasm._swe_lun_eclipse_when_loc(t2, s2, E3.ptr, i2.ptr, n2.ptr, h.boolToC(a2), S3.ptr);
    if (E3.free(), A2 < this.OK) throw new _(S3.readAndFree(), A2);
    return S3.free(), { data: i2.readAndFree(), Array: e2(n2.readAndFree(), 11) };
  }
  swe_lun_eclipse_when(t2, s2, r2, a2) {
    const E3 = o.alloc(this.wasm, "double", 10), i2 = l.alloc(this.wasm, this.AS_MAXCH), n2 = this.wasm._swe_lun_eclipse_when(t2, s2, r2, E3.ptr, h.boolToC(a2), i2.ptr);
    if (n2 < this.OK) {
      E3.free();
      throw new _(i2.readAndFree(), n2);
    }
    i2.free();
    return Object.assign(e2(E3.readAndFree(), 8), { flags: n2 });
  }
  swe_lun_occult_when_glob(e3, t2, s2, r2, a2, E3) {
    const i2 = s2 ? l.from(this.wasm, s2.length, s2) : new n(), S3 = o.alloc(this.wasm, "double", 10), A2 = l.alloc(this.wasm, this.AS_MAXCH), w = this.wasm._swe_lun_occult_when_glob(e3, t2, i2.ptr, r2, a2, S3.ptr, h.boolToC(E3), A2.ptr);
    if (i2.free(), w < this.OK) throw new _(A2.read(), w);
    return A2.free(), S3.readAndFree();
  }
  swe_lun_occult_when_loc(t2, s2, r2, a2, E3, i2) {
    const S3 = o.from(this.wasm, "double", 3, E3), A2 = o.alloc(this.wasm, "double", 10), w = o.alloc(this.wasm, "double", 20), d = l.alloc(this.wasm, this.AS_MAXCH), c = r2 ? l.from(this.wasm, r2.length, r2) : new n(), m = this.wasm._swe_lun_occult_when_loc(t2, s2, c.ptr, a2, S3.ptr, A2.ptr, w.ptr, h.boolToC(i2), d.ptr);
    if (S3.free(), c.free(), m < this.OK) throw new _(d.read(), m);
    return d.free(), { data: e2(A2.readAndFree(), 7), Array: e2(w.readAndFree(), 8) };
  }
  swe_lun_occult_where(t2, s2, r2, a2) {
    const E3 = o.alloc(this.wasm, "double", 10), i2 = o.alloc(this.wasm, "double", 20), h2 = l.alloc(this.wasm, this.AS_MAXCH), S3 = r2 ? l.from(this.wasm, r2.length, r2) : new n(), A2 = this.wasm._swe_lun_occult_where(t2, s2, S3.ptr, a2, E3.ptr, i2.ptr, h2.ptr);
    if (S3.free(), A2 < this.OK) throw new _(h2.read(), A2);
    return h2.free(), { data: E3.readAndFree(), Array: e2(i2.readAndFree(), 8) };
  }
  swe_mooncross_node_ut(e3, t2) {
    const s2 = l.alloc(this.wasm, this.AS_MAXCH), r2 = S.alloc(this.wasm, "double"), a2 = S.alloc(this.wasm, "double"), E3 = this.wasm._swe_mooncross_node_ut(e3, t2, r2.ptr, a2.ptr, s2.ptr);
    if (t2 < this.OK) throw new _(s2.readAndFree(), t2);
    return s2.free(), { jd: E3, longitude: r2.readAndFree(), latitude: a2.readAndFree() };
  }
  swe_mooncross_node(e3, t2) {
    const s2 = l.alloc(this.wasm, this.AS_MAXCH), r2 = S.alloc(this.wasm, "double"), a2 = S.alloc(this.wasm, "double"), E3 = this.wasm._swe_mooncross_node(e3, t2, r2.ptr, a2.ptr, s2.ptr);
    if (t2 < this.OK) throw new _(s2.readAndFree(), t2);
    return s2.free(), { jd: E3, longitude: r2.readAndFree(), latitude: a2.readAndFree() };
  }
  swe_mooncross_ut(e3, t2, s2) {
    const r2 = l.alloc(this.wasm, this.AS_MAXCH), a2 = this.wasm._swe_mooncross_ut(e3, t2, s2, r2.ptr);
    if (s2 < this.OK) throw new _(r2.readAndFree(), s2);
    return r2.free(), a2;
  }
  swe_mooncross(e3, t2, s2) {
    const r2 = l.alloc(this.wasm, this.AS_MAXCH), a2 = this.wasm._swe_mooncross(e3, t2, s2, r2.ptr);
    if (s2 < this.OK) throw new _(r2.readAndFree(), s2);
    return r2.free(), a2;
  }
  swe_nod_aps_ut(e3, t2, s2, r2) {
    const a2 = o.alloc(this.wasm, "double", 6), E3 = o.alloc(this.wasm, "double", 6), i2 = o.alloc(this.wasm, "double", 6), h2 = o.alloc(this.wasm, "double", 6), n2 = l.alloc(this.wasm, this.AS_MAXCH), S3 = this.wasm._swe_nod_aps_ut(e3, t2, s2, r2, a2.ptr, E3.ptr, i2.ptr, h2.ptr, n2.ptr);
    if (S3 < this.OK) throw new _(n2.readAndFree(), S3);
    return n2.free(), { ascending: a2.readAndFree(), descending: E3.readAndFree(), perihelion: i2.readAndFree(), aphelion: h2.readAndFree() };
  }
  swe_nod_aps(e3, t2, s2, r2) {
    const a2 = o.alloc(this.wasm, "double", 6), E3 = o.alloc(this.wasm, "double", 6), i2 = o.alloc(this.wasm, "double", 6), h2 = o.alloc(this.wasm, "double", 6), n2 = l.alloc(this.wasm, this.AS_MAXCH), S3 = this.wasm._swe_nod_aps(e3, t2, s2, r2, a2.ptr, E3.ptr, i2.ptr, h2.ptr, n2.ptr);
    if (S3 < this.OK) throw new _(n2.readAndFree(), S3);
    return n2.free(), { ascending: a2.readAndFree(), descending: E3.readAndFree(), perihelion: i2.readAndFree(), aphelion: h2.readAndFree() };
  }
  swe_orbit_max_min_true_distance(e3, t2, s2) {
    const r2 = S.alloc(this.wasm, "double"), a2 = S.alloc(this.wasm, "double"), E3 = S.alloc(this.wasm, "double"), i2 = l.alloc(this.wasm, this.AS_MAXCH), o2 = this.wasm._swe_orbit_max_min_true_distance(e3, t2, s2, r2.ptr, a2.ptr, E3.ptr, i2.ptr);
    if (o2 < this.OK) throw new _(i2.readAndFree(), o2);
    return i2.free(), { max: r2.readAndFree(), min: a2.readAndFree(), true: E3.readAndFree() };
  }
  swe_pheno_ut(t2, s2, r2) {
    const a2 = o.alloc(this.wasm, "double", 20), E3 = l.alloc(this.wasm, this.AS_MAXCH), i2 = this.wasm._swe_pheno_ut(t2, s2, r2, a2.ptr, E3.ptr);
    if (i2 < this.OK) throw new _(E3.readAndFree(), i2);
    return E3.free(), e2(a2.readAndFree(), 5);
  }
  swe_pheno(t2, s2, r2) {
    const a2 = o.alloc(this.wasm, "double", 20), E3 = l.alloc(this.wasm, this.AS_MAXCH), i2 = this.wasm._swe_pheno(t2, s2, r2, a2.ptr, E3.ptr);
    if (i2 < this.OK) throw new _(E3.readAndFree(), i2);
    return E3.free(), e2(a2.readAndFree(), 5);
  }
  swe_radnorm(e3) {
    return this.wasm._swe_radnorm(e3);
  }
  swe_refrac_extended(t2, s2, _2, r2, a2, E3) {
    const i2 = o.alloc(this.wasm, "double", 20);
    return { altitude: this.wasm._swe_refrac_extended(t2, s2, _2, r2, a2, E3, i2.ptr), extended: e2(i2.readAndFree(), 4) };
  }
  swe_refrac(e3, t2, s2, _2) {
    return this.wasm._swe_refrac(e3, t2, s2, _2);
  }
  swe_revjul(e3, t2) {
    const s2 = S.alloc(this.wasm, "i32"), _2 = S.alloc(this.wasm, "i32"), r2 = S.alloc(this.wasm, "i32"), a2 = S.alloc(this.wasm, "double");
    return this.wasm._swe_revjul(e3, t2, s2.ptr, _2.ptr, r2.ptr, a2.ptr), { year: s2.readAndFree(), month: _2.readAndFree(), day: r2.readAndFree(), hour: a2.readAndFree() };
  }
  swe_rise_trans_true_hor(e3, t2, s2, r2, a2, E3, i2, h2, A2) {
    const w = o.from(this.wasm, "double", 3, E3), d = S.alloc(this.wasm, "double"), c = l.alloc(this.wasm, this.AS_MAXCH), m = s2 ? l.from(this.wasm, s2.length, s2) : new n(), L2 = this.wasm._swe_rise_trans_true_hor(e3, t2, m.ptr, r2, a2, w.ptr, i2, h2, A2, d.ptr, c.ptr);
    if (w.free(), m.free(), L2 < this.OK) throw new _(c.readAndFree(), L2);
    return c.free(), d.readAndFree();
  }
  swe_rise_trans(e3, t2, s2, r2, a2, E3, i2, h2) {
    const A2 = o.from(this.wasm, "double", 3, E3), w = S.alloc(this.wasm, "double"), d = l.alloc(this.wasm, this.AS_MAXCH), c = s2 ? l.from(this.wasm, s2.length, s2) : new n(), m = this.wasm._swe_rise_trans(e3, t2, c.ptr, r2, a2, A2.ptr, i2, h2, w.ptr, d.ptr);
    A2.free();
    if (s2) c.free();
    if (m < this.OK) {
      w.free();
      throw new _(d.readAndFree(), m);
    }
    return d.free(), w.readAndFree();
  }
  swe_set_delta_t_userdef(e3) {
    return this.wasm._swe_set_delta_t_userdef(e3);
  }
  async swe_set_ephe_path(e3 = "https://ptprashanttripathi.github.io/sweph-wasm/ephe/", t2 = ["seas_18.se1", "sepl_18.se1", "semo_18.se1"]) {
    const r2 = "/ephe";
    this.wasm.FS.analyzePath(r2, true).exists || this.wasm.FS.mkdir(r2);
    const a2 = (function(e4) {
      let t3 = e4.replace(/\/+$/, "");
      const s2 = t3.split("/").pop();
      return s2 && /\.[a-z0-9]+$/i.test(s2) && (t3 = t3.substring(0, t3.lastIndexOf("/"))), t3;
    })(e3), E3 = s.filter(({ name: e4 }) => !t2 || t2.includes(e4)), i2 = (await Promise.all(E3.map(async ({ name: e4, desc: t3, category: s2 }) => {
      try {
        const _2 = await fetch(`${a2}/${e4}`);
        if (_2.ok && 200 === _2.status) {
          const a3 = await _2.arrayBuffer(), E4 = new Uint8Array(a3), i3 = `${r2}/${e4}`;
          return this.wasm.FS.analyzePath(i3).exists && this.wasm.FS.unlink(i3), this.wasm.FS.createDataFile(r2, e4, E4, true, true, true), `${e4.padEnd(14)}: ${s2.padEnd(28)} [${t3}]`;
        }
      } catch (t4) {
        console.error(`Skipped ${e4} due to error:`, t4);
      }
      return null;
    }))).filter(Boolean);
    if (0 === i2.length) throw new _(`No ephemeris files loaded from "${e3}"`, this.ERR);
    console.log(i2.join("\n")), console.log(`Total ephemeris files loaded: ${i2.length}`);
    const o2 = l.from(this.wasm, 5, r2);
    this.wasm._swe_set_ephe_path(o2.ptr), o2.free();
  }
  swe_set_jpl_file(e3) {
    const t2 = l.from(this.wasm, e3.length, e3);
    this.wasm._swe_set_jpl_file(t2.ptr), t2.free();
  }
  swe_set_sid_mode(e3, t2, s2) {
    this.wasm._swe_set_sid_mode(e3, t2, s2);
  }
  swe_set_tid_acc(e3) {
    this.wasm._swe_set_tid_acc(e3);
  }
  swe_set_topo(e3, t2, s2) {
    this.wasm._swe_set_topo(e3, t2, s2);
  }
  swe_sidtime(e3) {
    return this.wasm._swe_sidtime(e3);
  }
  swe_sidtime0(e3, t2, s2) {
    return this.wasm._swe_sidtime0(e3, t2, s2);
  }
  swe_sol_eclipse_how(t2, s2, r2) {
    const a2 = o.from(this.wasm, "double", 3, r2), E3 = o.alloc(this.wasm, "double", 20), i2 = l.alloc(this.wasm, this.AS_MAXCH), h2 = this.wasm._swe_sol_eclipse_how(t2, s2, a2.ptr, E3.ptr, i2.ptr);
    if (a2.free(), h2 < this.OK) throw new _(i2.readAndFree(), h2);
    return i2.free(), e2(E3.readAndFree(), 11);
  }
  swe_sol_eclipse_when_glob(e3, t2, s2, r2) {
    const a2 = o.alloc(this.wasm, "double", 10), E3 = l.alloc(this.wasm, this.AS_MAXCH), i2 = this.wasm._swe_sol_eclipse_when_glob(e3, t2, s2, a2.ptr, h.boolToC(r2), E3.ptr);
    if (i2 < this.OK) throw new _(E3.readAndFree(), i2);
    return E3.free(), Object.assign(a2.readAndFree(), { flags: i2 });
  }
  swe_sol_eclipse_when_loc(t2, s2, r2, a2) {
    const E3 = o.from(this.wasm, "double", 3, r2), i2 = o.alloc(this.wasm, "double", 10), n2 = o.alloc(this.wasm, "double", 20), S3 = l.alloc(this.wasm, this.AS_MAXCH), A2 = this.wasm._swe_sol_eclipse_when_loc(t2, s2, E3.ptr, i2.ptr, n2.ptr, h.boolToC(a2), S3.ptr);
    E3.free();
    const w = S3.readAndFree();
    if (A2 < this.OK) throw new _(w, A2);
    return { eclipseContactTimes: e2(i2.readAndFree(), 7), eclipseAttributes: e2(n2.readAndFree(), 11) };
  }
  swe_sol_eclipse_where(t2, s2) {
    const r2 = o.alloc(this.wasm, "double", 10), a2 = o.alloc(this.wasm, "double", 20), E3 = l.alloc(this.wasm, this.AS_MAXCH), i2 = this.wasm._swe_sol_eclipse_where(t2, s2, r2.ptr, a2.ptr, E3.ptr);
    if (i2 < this.OK) throw new _(E3.readAndFree(), i2);
    return E3.free(), { data: r2.readAndFree(), Array: e2(a2.readAndFree(), 11) };
  }
  swe_solcross_ut(e3, t2, s2) {
    const r2 = l.alloc(this.wasm, this.AS_MAXCH), a2 = this.wasm._swe_solcross_ut(e3, t2, s2, r2.ptr);
    if (s2 < this.OK) throw new _(r2.readAndFree(), s2);
    return r2.free(), a2;
  }
  swe_solcross(e3, t2, s2) {
    const r2 = l.alloc(this.wasm, this.AS_MAXCH), a2 = this.wasm._swe_solcross(e3, t2, s2, r2.ptr);
    if (s2 < this.OK) throw new _(r2.readAndFree(), s2);
    return r2.free(), a2;
  }
  swe_split_deg(e3, t2) {
    const s2 = S.alloc(this.wasm, "i32"), _2 = S.alloc(this.wasm, "i32"), r2 = S.alloc(this.wasm, "i32"), a2 = S.alloc(this.wasm, "double"), E3 = S.alloc(this.wasm, "i32");
    return this.wasm._swe_split_deg(e3, t2, s2.ptr, _2.ptr, r2.ptr, a2.ptr, E3.ptr), { degree: s2.readAndFree(), minute: _2.readAndFree(), second: r2.readAndFree(), fraction: a2.readAndFree(), sign: E3.readAndFree() };
  }
  swe_time_equ(e3) {
    const t2 = S.alloc(this.wasm, "double"), s2 = l.alloc(this.wasm, this.AS_MAXCH), r2 = this.wasm._swe_time_equ(e3, t2.ptr, s2.ptr);
    if (r2 < this.OK) throw new _(s2.readAndFree(), r2);
    return s2.free(), t2.readAndFree();
  }
  swe_utc_time_zone(e3, t2, s2, _2, r2, a2, E3) {
    const i2 = S.alloc(this.wasm, "i32"), o2 = S.alloc(this.wasm, "i32"), h2 = S.alloc(this.wasm, "i32"), n2 = S.alloc(this.wasm, "i32"), l2 = S.alloc(this.wasm, "i32"), A2 = S.alloc(this.wasm, "double");
    return this.wasm._swe_utc_time_zone(e3, t2, s2, _2, r2, a2, E3, i2.ptr, o2.ptr, h2.ptr, n2.ptr, l2.ptr, A2.ptr), { year: i2.readAndFree(), month: o2.readAndFree(), day: h2.readAndFree(), hour: n2.readAndFree(), minute: l2.readAndFree(), second: A2.readAndFree() };
  }
  swe_utc_to_jd(e3, t2, s2, r2, a2, E3, i2) {
    const h2 = o.alloc(this.wasm, "double", 2), n2 = l.alloc(this.wasm, this.AS_MAXCH), S3 = this.wasm._swe_utc_to_jd(e3, t2, s2, r2, a2, E3, i2, h2.ptr, n2.ptr);
    if (S3 < this.OK) throw new _(n2.readAndFree(), S3);
    return n2.free(), h2.readAndFree();
  }
  swe_version() {
    const e3 = l.alloc(this.wasm, this.AS_MAXCH);
    return this.wasm._swe_version(e3.ptr), e3.readAndFree();
  }
  swe_vis_limit_mag(e3, t2, s2, r2, a2, E3) {
    const i2 = o.from(this.wasm, "double", 3, t2), h2 = o.from(this.wasm, "double", 4, s2), n2 = o.from(this.wasm, "double", 6, r2), S3 = o.alloc(this.wasm, "double", 8), A2 = l.from(this.wasm, a2.length, a2), w = l.alloc(this.wasm, this.AS_MAXCH), d = this.wasm._swe_vis_limit_mag(e3, i2.ptr, h2.ptr, n2.ptr, A2.ptr, E3, S3.ptr, w.ptr);
    if (i2.free(), h2.free(), n2.free(), A2.free(), d < this.OK) throw new _(w.readAndFree(), d);
    return w.free(), S3.readAndFree();
  }
};

