function normalizeSearch(s2) {
  return s2.toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replaceAll("ı", "i").trim();
}
const analysisEnglish = ["Royal Stars", "Behenian Fixed Stars", "Antiscia Contra Antiscia", "Out of Bounds OOB", "Moon Phase Lunar Phase", "Arabic Parts Lots", "Formula Workshop", "House System Comparison", "Zodiac Comparison", "Parallel Contra Parallel Declination", "Elements Modalities", "Temperament", "Almuten Figuris", "Point Almuten", "Mutual Reception", "Synthesis Shadow", "Uranian Dial Midpoints 90 45 22.5", "Eclipses", "Transit Sky", "Transit Natal Chart", "Solar Return SR", "Solar Arc Güneş Yayı", "Lunar Return LR", "Secondary Progressions", "Minor Progressions", "Synastry", "Draconic Chart", "Divisional Charts Varga", "Nakshatra Pada", "Vimshottari Dasha", "Vedic Yogas", "Graha Rashi Drishti", "Ashtakavarga", "Shadbala", "Atmakaraka", "Rahu Ketu", "Multiple Chart Comparison", "Aspect Scanner Exact Contact", "Daily Ephemeris", "Minor Bodies Asteroids Chiron", "Fixed Star Catalog", "Horary Astrology", "Time Lords Profections", "Astrocartography", "Reports Archive", "Tools Center", "Dynamic Event Report", "Graphic Ephemeris", "Electional Astrology", "Composite Chart", "Davison Chart", "Harmonics Age Harmonic", "Relocation", "Planet Asteroid Returns", "Lunar Phase Return", "Prenatal Lunation", "Rising Setting", "Planetary Hours", "Aspect Matrix", "Aspect Patterns Chart Shapes Grand Trine Grand Cross Yod", "Transit Animation", "Lunar Calendar Void of Course Moon VOC", "Birth Time Scan Rectification", "Tertiary Progressions", "Symbolic Directions", "Four Charts", "Sky Aspect Calendar", "Archive Search", "Event Rectification", "JPL Swiss Ephemeris DE440 BSP", "Primary Directions", "Paran Crossings", "Engine Tests", "Sources References Bibliography", "Medical Astrology"];
function filterButtons(node, q) {
  let terms = normalizeSearch(q).split(/\s+/), shown2 = 0, heading;
  const directMatch = terms.some(Boolean) && [...node.querySelectorAll("button[data-page]")].some((b) => terms.every((t2) => normalizeSearch(b.textContent+" "+(analysisEnglish[Number(b.dataset.page)-1]||"")).includes(t2)));
  for (const b of node.children) {
    if (b.tagName === "H4") {
      heading = b;
      b.hidden = true;
      continue;
    }
    if (b.tagName !== "BUTTON") continue;
    const keys = { 1: "natal", 42: "horary soru", 63: "rektifikasyon doğum saati", 69: "rektifikasyon", 17: "uranian dial 22,5 22.5 90 orta nokta", 21: "solar return", 23: "lunar return", 40: "asteroit asteroid chiron", 70: "de440 bsp", 73: "motor testler cl",74:"nihai kaynak referans bibliyografya kitap pdf" };
    let raw = normalizeSearch([directMatch ? "" : heading?.textContent, b.textContent, analysisEnglish[Number(b.dataset.page)-1], keys[b.dataset.page]].join(" "));
    b.hidden = !terms.every((t2) => raw.includes(t2));
    if (!b.hidden) {
      shown2++;
      if (heading) heading.hidden = false;
    }
  }
  node.scrollTop = 0;
  return shown2;
}

const assert=require('node:assert/strict');
const titles=analysisEnglish.map((_,i)=>i===20?'Güneş dönüşü':i===22?'Ay dönüşü':'Analiz '+(i+1));
const buttons=titles.map((textContent,i)=>({tagName:'BUTTON',dataset:{page:String(i+1)},textContent,hidden:false}));
const node={children:buttons,querySelectorAll:()=>buttons};
let count=0;for(let i=0;i<75;i++){filterButtons(node,analysisEnglish[i]);assert.equal(buttons[i].hidden,false);count++;}
for(const q of ['solar return','SOLAR RETURN','SR','gunes donusu','Güneş Dönüşü']){filterButtons(node,q);assert.equal(buttons[20].hidden,false);count++;}
filterButtons(node,'zzzz-no-match');assert.equal(buttons.every(b=>b.hidden),true);count++;console.log(count+' passed');
