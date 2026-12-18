// lib.js
var __create = Object.create;
var __defProp2 = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames2 = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod3) => function __require() {
  try {
    return mod3 || (0, cb[__getOwnPropNames2(cb)[0]])((mod3 = { exports: {} }).exports, mod3), mod3.exports;
  } catch (e3) {
    throw mod3 = 0, e3;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key2 of __getOwnPropNames2(from))
      if (!__hasOwnProp.call(to, key2) && key2 !== except)
        __defProp2(to, key2, { get: () => from[key2], enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod3, isNodeMode, target2) => (target2 = mod3 != null ? __create(__getProtoOf(mod3)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod3 || !mod3.__esModule ? __defProp2(target2, "default", { value: mod3, enumerable: true }) : target2,
  mod3
));
var require_constants = __commonJS({
  "node_modules/jyotish-calc/src/vargas/constants.js"(exports, module) {
    var SIGNS = [
      "Aries",
      "Taurus",
      "Gemini",
      "Cancer",
      "Leo",
      "Virgo",
      "Libra",
      "Scorpio",
      "Sagittarius",
      "Capricorn",
      "Aquarius",
      "Pisces"
    ];
    var SIGNS_SHORT = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];
    var SIGN_LORDS = {
      0: "Mars",
      // Aries
      1: "Venus",
      // Taurus
      2: "Mercury",
      // Gemini
      3: "Moon",
      // Cancer
      4: "Sun",
      // Leo
      5: "Mercury",
      // Virgo
      6: "Venus",
      // Libra
      7: "Mars",
      // Scorpio
      8: "Jupiter",
      // Sagittarius
      9: "Saturn",
      // Capricorn
      10: "Saturn",
      // Aquarius
      11: "Jupiter"
      // Pisces
    };
    var MOVABLE_SIGNS = [0, 3, 6, 9];
    var FIXED_SIGNS = [1, 4, 7, 10];
    var DUAL_SIGNS = [2, 5, 8, 11];
    var ODD_SIGNS = [0, 2, 4, 6, 8, 10];
    var EVEN_SIGNS = [1, 3, 5, 7, 9, 11];
    var FIRE_SIGNS = [0, 4, 8];
    var EARTH_SIGNS = [1, 5, 9];
    var AIR_SIGNS = [2, 6, 10];
    var WATER_SIGNS = [3, 7, 11];
    var VARGAS = {
      D1: {
        id: "D1",
        name: "Rashi",
        divisions: 1,
        degreesPerDivision: 30,
        focus: "Overall life, body, health, general promise"
      },
      D2: {
        id: "D2",
        name: "Hora",
        divisions: 2,
        degreesPerDivision: 15,
        focus: "Wealth, prosperity, food, resources"
      },
      D3: {
        id: "D3",
        name: "Drekkana",
        divisions: 3,
        degreesPerDivision: 10,
        focus: "Siblings, courage, efforts"
      },
      D4: {
        id: "D4",
        name: "Chaturthamsha",
        divisions: 4,
        degreesPerDivision: 7.5,
        focus: "Fortune, property, fixed and movable assets"
      },
      D5: {
        id: "D5",
        name: "Panchamsha",
        divisions: 5,
        degreesPerDivision: 6,
        focus: "Purva punya, inherent talent, creative intelligence"
      },
      D6: {
        id: "D6",
        name: "Shashtamsha",
        divisions: 6,
        degreesPerDivision: 5,
        focus: "Diseases, obstacles, enemies, debt"
      },
      D7: {
        id: "D7",
        name: "Saptamsha",
        divisions: 7,
        degreesPerDivision: 30 / 7,
        focus: "Children, progeny, creativity passed to next generation"
      },
      D8: {
        id: "D8",
        name: "Ashtamsha",
        divisions: 8,
        degreesPerDivision: 3.75,
        focus: "Longevity, sudden events, transformations"
      },
      D9: {
        id: "D9",
        name: "Navamsha",
        divisions: 9,
        degreesPerDivision: 30 / 9,
        focus: "Marriage, spouse, dharma, inner strength, maturity of planets"
      },
      D10: {
        id: "D10",
        name: "Dashamsha",
        divisions: 10,
        degreesPerDivision: 3,
        focus: "Profession, status, karma in action"
      },
      D11: {
        id: "D11",
        name: "Rudramsha",
        divisions: 11,
        degreesPerDivision: 30 / 11,
        focus: "Gains, destruction, sudden rise or fall"
      },
      D12: {
        id: "D12",
        name: "Dvadashamsha",
        divisions: 12,
        degreesPerDivision: 2.5,
        focus: "Parents, ancestry, heredity, lineage"
      },
      D16: {
        id: "D16",
        name: "Shodasamsha",
        divisions: 16,
        degreesPerDivision: 1.875,
        focus: "Vehicles, comforts, luxuries"
      },
      D20: {
        id: "D20",
        name: "Vimsamsha",
        divisions: 20,
        degreesPerDivision: 1.5,
        focus: "Spiritual inclination, mantra, sadhana"
      },
      D24: {
        id: "D24",
        name: "Chaturvimshamsha",
        divisions: 24,
        degreesPerDivision: 1.25,
        focus: "Education, learning, scriptural knowledge"
      },
      D27: {
        id: "D27",
        name: "Saptavimshamsha",
        divisions: 27,
        degreesPerDivision: 30 / 27,
        focus: "Strengths and weaknesses, resilience, internal grit"
      },
      D30: {
        id: "D30",
        name: "Trimsamsha",
        divisions: 30,
        degreesPerDivision: 1,
        focus: "Mishaps, misfortunes, character, inner flaws"
      },
      D32: {
        id: "D32",
        name: "Trimshadvamsha",
        divisions: 32,
        degreesPerDivision: 30 / 32,
        focus: "Misfortunes, specific karmic debts, subtle strengths"
      },
      D40: {
        id: "D40",
        name: "Khavedamsha",
        divisions: 40,
        degreesPerDivision: 0.75,
        focus: "Auspicious and inauspicious results, family karma"
      },
      D45: {
        id: "D45",
        name: "Akshavedamsha",
        divisions: 45,
        degreesPerDivision: 30 / 45,
        focus: "Character, conduct, general auspiciousness"
      },
      D60: {
        id: "D60",
        name: "Shashtyamsha",
        divisions: 60,
        degreesPerDivision: 0.5,
        focus: "Past-life karma, fine destiny, minute strengths/weaknesses"
      }
    };
    var TRIMSAMSHA_ODD = [
      { start: 0, end: 5, planet: "Mars", sign: 0 },
      // 0°-5° → Aries
      { start: 5, end: 10, planet: "Saturn", sign: 10 },
      // 5°-10° → Aquarius
      { start: 10, end: 18, planet: "Jupiter", sign: 8 },
      // 10°-18° → Sagittarius
      { start: 18, end: 25, planet: "Mercury", sign: 2 },
      // 18°-25° → Gemini
      { start: 25, end: 30, planet: "Venus", sign: 6 }
      // 25°-30° → Libra
    ];
    var TRIMSAMSHA_EVEN = [
      { start: 0, end: 5, planet: "Venus", sign: 1 },
      // 0°-5° → Taurus
      { start: 5, end: 12, planet: "Mercury", sign: 5 },
      // 5°-12° → Virgo
      { start: 12, end: 20, planet: "Jupiter", sign: 11 },
      // 12°-20° → Pisces
      { start: 20, end: 25, planet: "Saturn", sign: 9 },
      // 20°-25° → Capricorn
      { start: 25, end: 30, planet: "Mars", sign: 7 }
      // 25°-30° → Scorpio
    ];
    var SHASHTYAMSHA_NAMES = [
      { name: "Ghora", nature: "inauspicious" },
      { name: "Rakshasa", nature: "inauspicious" },
      { name: "Deva", nature: "auspicious" },
      { name: "Kubera", nature: "auspicious" },
      { name: "Yaksha", nature: "auspicious" },
      { name: "Kinnara", nature: "auspicious" },
      { name: "Bhrashta", nature: "inauspicious" },
      { name: "Kulaghna", nature: "inauspicious" },
      { name: "Garala", nature: "inauspicious" },
      { name: "Vahni", nature: "inauspicious" },
      { name: "Maya", nature: "inauspicious" },
      { name: "Purishaka", nature: "inauspicious" },
      { name: "Apampati", nature: "auspicious" },
      { name: "Marut", nature: "auspicious" },
      { name: "Kaala", nature: "inauspicious" },
      { name: "Sarpa", nature: "inauspicious" },
      { name: "Amrita", nature: "auspicious" },
      { name: "Indu", nature: "auspicious" },
      { name: "Mridu", nature: "auspicious" },
      { name: "Komala", nature: "auspicious" },
      { name: "Heramba", nature: "auspicious" },
      { name: "Brahma", nature: "auspicious" },
      { name: "Vishnu", nature: "auspicious" },
      { name: "Maheshwara", nature: "auspicious" },
      { name: "Deva", nature: "auspicious" },
      { name: "Ardra", nature: "inauspicious" },
      { name: "Kalinasha", nature: "auspicious" },
      { name: "Kshiteesa", nature: "auspicious" },
      { name: "Kamalakara", nature: "auspicious" },
      { name: "Gulika", nature: "inauspicious" },
      { name: "Mrityu", nature: "inauspicious" },
      { name: "Kaala", nature: "inauspicious" },
      { name: "Davagni", nature: "inauspicious" },
      { name: "Ghora", nature: "inauspicious" },
      { name: "Yama", nature: "inauspicious" },
      { name: "Kantaka", nature: "inauspicious" },
      { name: "Sudha", nature: "auspicious" },
      { name: "Amrita", nature: "auspicious" },
      { name: "Poornachandra", nature: "auspicious" },
      { name: "Vishadagdha", nature: "inauspicious" },
      { name: "Kulanasha", nature: "inauspicious" },
      { name: "Vamshakshaya", nature: "inauspicious" },
      { name: "Utpata", nature: "inauspicious" },
      { name: "Kaala", nature: "inauspicious" },
      { name: "Saumya", nature: "auspicious" },
      { name: "Komala", nature: "auspicious" },
      { name: "Sheetala", nature: "auspicious" },
      { name: "Karala", nature: "inauspicious" },
      { name: "Chandramukhi", nature: "auspicious" },
      { name: "Praveena", nature: "auspicious" },
      { name: "Kalagni", nature: "inauspicious" },
      { name: "Dandayudha", nature: "inauspicious" },
      { name: "Nirmala", nature: "auspicious" },
      { name: "Saumya", nature: "auspicious" },
      { name: "Kroora", nature: "inauspicious" },
      { name: "Atisheetala", nature: "auspicious" },
      { name: "Amrita", nature: "auspicious" },
      { name: "Payodhi", nature: "auspicious" },
      { name: "Brahma", nature: "auspicious" },
      { name: "Chandrarekha", nature: "auspicious" }
    ];
    module.exports = {
      // Sign data
      SIGNS,
      SIGNS_SHORT,
      SIGN_LORDS,
      // Sign classifications
      MOVABLE_SIGNS,
      FIXED_SIGNS,
      DUAL_SIGNS,
      ODD_SIGNS,
      EVEN_SIGNS,
      FIRE_SIGNS,
      EARTH_SIGNS,
      AIR_SIGNS,
      WATER_SIGNS,
      // Varga definitions
      VARGAS,
      // Special varga data
      TRIMSAMSHA_ODD,
      TRIMSAMSHA_EVEN,
      SHASHTYAMSHA_NAMES
    };
  }
});
var require_utils = __commonJS({
  "node_modules/jyotish-calc/src/vargas/utils.js"(exports, module) {
    var {
      MOVABLE_SIGNS,
      FIXED_SIGNS,
      DUAL_SIGNS,
      ODD_SIGNS,
      EVEN_SIGNS,
      FIRE_SIGNS,
      EARTH_SIGNS,
      AIR_SIGNS,
      WATER_SIGNS
    } = require_constants();
    function normalizeLongitude(longitude) {
      if (typeof longitude !== "number" || isNaN(longitude)) {
        throw new TypeError("Longitude must be a valid number");
      }
      return (longitude % 360 + 360) % 360;
    }
    function getSignIndex(longitude) {
      const normalized = normalizeLongitude(longitude);
      return Math.floor(normalized / 30);
    }
    function getDegreeInSign(longitude) {
      const normalized = normalizeLongitude(longitude);
      return normalized % 30;
    }
    function normalizeSign(signIndex) {
      return (signIndex % 12 + 12) % 12;
    }
    function isOddSign(signIndex) {
      return ODD_SIGNS.includes(normalizeSign(signIndex));
    }
    function isEvenSign(signIndex) {
      return EVEN_SIGNS.includes(normalizeSign(signIndex));
    }
    function isMovableSign(signIndex) {
      return MOVABLE_SIGNS.includes(normalizeSign(signIndex));
    }
    function isFixedSign(signIndex) {
      return FIXED_SIGNS.includes(normalizeSign(signIndex));
    }
    function isDualSign(signIndex) {
      return DUAL_SIGNS.includes(normalizeSign(signIndex));
    }
    function getSignQuality(signIndex) {
      const normalized = normalizeSign(signIndex);
      if (MOVABLE_SIGNS.includes(normalized)) return "movable";
      if (FIXED_SIGNS.includes(normalized)) return "fixed";
      return "dual";
    }
    function getElement(signIndex) {
      const normalized = normalizeSign(signIndex);
      if (FIRE_SIGNS.includes(normalized)) return "fire";
      if (EARTH_SIGNS.includes(normalized)) return "earth";
      if (AIR_SIGNS.includes(normalized)) return "air";
      return "water";
    }
    function isFireSign(signIndex) {
      return FIRE_SIGNS.includes(normalizeSign(signIndex));
    }
    function isEarthSign(signIndex) {
      return EARTH_SIGNS.includes(normalizeSign(signIndex));
    }
    function isAirSign(signIndex) {
      return AIR_SIGNS.includes(normalizeSign(signIndex));
    }
    function isWaterSign(signIndex) {
      return WATER_SIGNS.includes(normalizeSign(signIndex));
    }
    function getDivisionIndex(degreeInSign, divisions) {
      const degreesPerDivision = 30 / divisions;
      let divIndex = Math.floor(degreeInSign / degreesPerDivision);
      if (divIndex >= divisions) divIndex = divisions - 1;
      return divIndex;
    }
    module.exports = {
      normalizeLongitude,
      getSignIndex,
      getDegreeInSign,
      normalizeSign,
      isOddSign,
      isEvenSign,
      isMovableSign,
      isFixedSign,
      isDualSign,
      getSignQuality,
      getElement,
      isFireSign,
      isEarthSign,
      isAirSign,
      isWaterSign,
      getDivisionIndex
    };
  }
});
var require_varga = __commonJS({
  "node_modules/jyotish-calc/src/vargas/varga.js"(exports, module) {
    var {
      SIGNS,
      SIGNS_SHORT,
      VARGAS,
      TRIMSAMSHA_ODD,
      TRIMSAMSHA_EVEN,
      SHASHTYAMSHA_NAMES
    } = require_constants();
    var {
      normalizeLongitude,
      getSignIndex,
      getDegreeInSign,
      normalizeSign,
      isOddSign,
      isMovableSign,
      isFixedSign,
      isDualSign,
      isFireSign,
      isEarthSign,
      isAirSign,
      getDivisionIndex
    } = require_utils();
    function calculateD1(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      return { signIndex, degreeInSign, divisionIndex: 0 };
    }
    function calculateD2(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 2);
      let resultSign;
      if (isOddSign(signIndex)) {
        resultSign = divisionIndex === 0 ? 4 : 3;
      } else {
        resultSign = divisionIndex === 0 ? 3 : 4;
      }
      const horaLord = resultSign === 4 ? "Sun" : "Moon";
      return { signIndex: resultSign, degreeInSign, divisionIndex, horaLord };
    }
    function calculateD3(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 3);
      const offset = divisionIndex * 4;
      const resultSign = normalizeSign(signIndex + offset);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD4(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 4);
      const offset = divisionIndex * 3;
      const resultSign = normalizeSign(signIndex + offset);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD5(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 5);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = signIndex;
      } else {
        startSign = normalizeSign(signIndex + 6);
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD6(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 6);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = signIndex;
      } else {
        startSign = normalizeSign(signIndex + 6);
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD7(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 7);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = signIndex;
      } else {
        startSign = normalizeSign(signIndex + 6);
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD8(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 8);
      let startSign;
      if (isMovableSign(signIndex)) {
        startSign = 0;
      } else if (isFixedSign(signIndex)) {
        startSign = 4;
      } else {
        startSign = 8;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD9(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 9);
      const positionInElement = Math.floor(signIndex / 4);
      let baseStart;
      if (isFireSign(signIndex)) {
        baseStart = 0;
      } else if (isEarthSign(signIndex)) {
        baseStart = 9;
      } else if (isAirSign(signIndex)) {
        baseStart = 6;
      } else {
        baseStart = 3;
      }
      const startSign = normalizeSign(baseStart + positionInElement * 9);
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD10(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 10);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = signIndex;
      } else {
        startSign = normalizeSign(signIndex + 8);
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD11(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 11);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = signIndex;
      } else {
        startSign = normalizeSign(signIndex + 6);
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD12(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 12);
      const resultSign = normalizeSign(signIndex + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD16(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 16);
      let startSign;
      if (isMovableSign(signIndex)) {
        startSign = 0;
      } else if (isFixedSign(signIndex)) {
        startSign = 4;
      } else {
        startSign = 8;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD20(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 20);
      let startSign;
      if (isMovableSign(signIndex)) {
        startSign = 0;
      } else if (isFixedSign(signIndex)) {
        startSign = 8;
      } else {
        startSign = 4;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD24(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 24);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = 4;
      } else {
        startSign = 3;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD27(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 27);
      let startSign;
      if (isFireSign(signIndex)) {
        startSign = 0;
      } else if (isEarthSign(signIndex)) {
        startSign = 3;
      } else if (isAirSign(signIndex)) {
        startSign = 6;
      } else {
        startSign = 9;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD30(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const segments = isOddSign(signIndex) ? TRIMSAMSHA_ODD : TRIMSAMSHA_EVEN;
      let resultSign = 0;
      let planet = "";
      let divisionIndex = 0;
      for (let i2 = 0; i2 < segments.length; i2++) {
        const seg = segments[i2];
        if (degreeInSign >= seg.start && degreeInSign < seg.end) {
          resultSign = seg.sign;
          planet = seg.planet;
          divisionIndex = i2;
          break;
        }
        if (degreeInSign >= 30 - 1e-4) {
          const lastSeg = segments[segments.length - 1];
          resultSign = lastSeg.sign;
          planet = lastSeg.planet;
          divisionIndex = segments.length - 1;
        }
      }
      return { signIndex: resultSign, degreeInSign, divisionIndex, trimsamshaLord: planet };
    }
    function calculateD32(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 32);
      let startSign;
      if (isMovableSign(signIndex)) {
        startSign = 0;
      } else if (isFixedSign(signIndex)) {
        startSign = 4;
      } else {
        startSign = 8;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD40(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 40);
      let startSign;
      if (isOddSign(signIndex)) {
        startSign = 0;
      } else {
        startSign = 6;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD45(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 45);
      let startSign;
      if (isMovableSign(signIndex)) {
        startSign = 0;
      } else if (isFixedSign(signIndex)) {
        startSign = 4;
      } else {
        startSign = 8;
      }
      const resultSign = normalizeSign(startSign + divisionIndex);
      return { signIndex: resultSign, degreeInSign, divisionIndex };
    }
    function calculateD60(longitude) {
      const signIndex = getSignIndex(longitude);
      const degreeInSign = getDegreeInSign(longitude);
      const divisionIndex = getDivisionIndex(degreeInSign, 60);
      const resultSign = normalizeSign(signIndex + divisionIndex);
      const shashtyamshaInfo = SHASHTYAMSHA_NAMES[divisionIndex] || { name: "Unknown", nature: "neutral" };
      return {
        signIndex: resultSign,
        degreeInSign,
        divisionIndex,
        shashtyamshaName: shashtyamshaInfo.name,
        shashtyamshaNature: shashtyamshaInfo.nature
      };
    }
    var VARGA_CALCULATORS = {
      D1: calculateD1,
      D2: calculateD2,
      D3: calculateD3,
      D4: calculateD4,
      D5: calculateD5,
      D6: calculateD6,
      D7: calculateD7,
      D8: calculateD8,
      D9: calculateD9,
      D10: calculateD10,
      D11: calculateD11,
      D12: calculateD12,
      D16: calculateD16,
      D20: calculateD20,
      D24: calculateD24,
      D27: calculateD27,
      D30: calculateD30,
      D32: calculateD32,
      D40: calculateD40,
      D45: calculateD45,
      D60: calculateD60
    };
    function calculateVarga2(longitude, vargaId, options = {}) {
      const { useFullNames = true } = options;
      const calculator = VARGA_CALCULATORS[vargaId];
      if (!calculator) {
        throw new Error(`Unknown varga: ${vargaId}. Valid: ${Object.keys(VARGA_CALCULATORS).join(", ")}`);
      }
      const normalized = normalizeLongitude(longitude);
      const natalSignIndex = getSignIndex(normalized);
      const natalDegreeInSign = getDegreeInSign(normalized);
      const result = calculator(normalized);
      const vargaInfo = VARGAS[vargaId];
      const sign2 = useFullNames ? SIGNS[result.signIndex] : SIGNS_SHORT[result.signIndex];
      if (vargaId === "D1") {
        return {
          varga: vargaId,
          vargaName: vargaInfo.name,
          longitude: normalized,
          natalSign: sign2,
          natalSignIndex: result.signIndex,
          sign: sign2,
          signIndex: result.signIndex,
          degreeInVarga: result.degreeInSign,
          divisionIndex: result.divisionIndex,
          degreeInSign: result.degreeInSign
        };
      }
      const numDivisions = vargaInfo.divisions;
      const divisionSize = 30 / numDivisions;
      const degreeWithinDivision = natalDegreeInSign % divisionSize;
      const divisionalDegree = degreeWithinDivision * numDivisions;
      const divisionalLongitude = result.signIndex * 30 + divisionalDegree;
      const divisionalResult = {
        varga: vargaId,
        vargaName: vargaInfo.name,
        sign: sign2,
        signIndex: result.signIndex,
        longitude: divisionalLongitude,
        degreeInSign: divisionalDegree,
        divisionIndex: result.divisionIndex
      };
      const vargaSpecificFields = Object.fromEntries(
        Object.entries(result).filter(
          ([key2]) => !["signIndex", "degreeInSign", "divisionIndex"].includes(key2)
        )
      );
      return {
        ...divisionalResult,
        ...vargaSpecificFields
      };
    }
    function calculateAllVargas(longitude, options = {}) {
      const results = {};
      for (const vargaId of Object.keys(VARGA_CALCULATORS)) {
        results[vargaId] = calculateVarga2(longitude, vargaId, options);
      }
      return results;
    }
    function calculateVargaChart(planetLongitudes, vargaId, options = {}) {
      const chart = {};
      for (const [planet, longitude] of Object.entries(planetLongitudes)) {
        chart[planet] = calculateVarga2(longitude, vargaId, options);
      }
      return chart;
    }
    function getVargaInfo(vargaId) {
      const info = VARGAS[vargaId];
      if (!info) {
        throw new Error(`Unknown varga: ${vargaId}`);
      }
      return { ...info };
    }
    function getSupportedVargas() {
      return Object.keys(VARGAS);
    }
    module.exports = {
      // Main API
      calculateVarga: calculateVarga2,
      calculateAllVargas,
      calculateVargaChart,
      getVargaInfo,
      getSupportedVargas,
      // Individual calculators (for advanced use)
      calculateD1,
      calculateD2,
      calculateD3,
      calculateD4,
      calculateD5,
      calculateD6,
      calculateD7,
      calculateD8,
      calculateD9,
      calculateD10,
      calculateD11,
      calculateD12,
      calculateD16,
      calculateD20,
      calculateD24,
      calculateD27,
      calculateD30,
      calculateD32,
      calculateD40,
      calculateD45,
      calculateD60,
      // Calculator map
      VARGA_CALCULATORS
    };
  }
});
var require_constants2 = __commonJS({
  "node_modules/jyotish-calc/src/strengths/constants.js"(exports, module) {
    var SUN = 0;
    var MOON = 1;
    var MARS = 2;
    var MERCURY = 3;
    var JUPITER = 4;
    var VENUS = 5;
    var SATURN = 6;
    var RAHU = 7;
    var KETU = 8;
    var PLANETS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
    var PLANETS_ALL = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
    var SIGNS = [
      "Aries",
      "Taurus",
      "Gemini",
      "Cancer",
      "Leo",
      "Virgo",
      "Libra",
      "Scorpio",
      "Sagittarius",
      "Capricorn",
      "Aquarius",
      "Pisces"
    ];
    var ODD_SIGNS = [0, 2, 4, 6, 8, 10];
    var EVEN_SIGNS = [1, 3, 5, 7, 9, 11];
    var HOUSE_OWNERS = [MARS, VENUS, MERCURY, MOON, SUN, MERCURY, VENUS, MARS, JUPITER, SATURN, SATURN, JUPITER];
    var _ADHISATHRU_GREATENEMY = 0;
    var _SATHRU_ENEMY = 1;
    var _SAMAM_NEUTRAL = 2;
    var _MITHRA_FRIEND = 3;
    var _ADHIMITRA_GREATFRIEND = 4;
    var _OWNER_RULER = 5;
    var _EXALTED_UCCHAM = 6;
    var _DEBILITATED_NEECHAM = -1;
    var MASCULINE_PLANETS = [SUN, MARS, JUPITER];
    var FEMININE_PLANETS = [MOON, VENUS, SATURN];
    var NATURAL_BENEFICS = [MOON, MERCURY, JUPITER, VENUS];
    var NATURAL_MALEFICS = [SUN, MARS, SATURN, RAHU, KETU];
    var PLANET_DEEP_EXALTATION = [10, 33, 298, 165, 95, 357, 200];
    var PLANET_DEEP_DEBILITATION = [190, 213, 118, 345, 275, 177, 20];
    var MOOLA_TRIKONA_SIGNS = [4, 1, 0, 5, 8, 6, 10];
    var FRIENDLY_PLANETS = {
      [SUN]: [MOON, MARS, JUPITER],
      [MOON]: [SUN, MERCURY],
      [MARS]: [SUN, MOON, JUPITER],
      [MERCURY]: [SUN, VENUS],
      [JUPITER]: [SUN, MOON, MARS],
      [VENUS]: [MERCURY, SATURN],
      [SATURN]: [MERCURY, VENUS]
    };
    var ENEMY_PLANETS = {
      [SUN]: [VENUS, SATURN],
      [MOON]: [],
      [MARS]: [MERCURY],
      [MERCURY]: [MOON],
      [JUPITER]: [MERCURY, VENUS],
      [VENUS]: [SUN, MOON],
      [SATURN]: [SUN, MOON, MARS]
    };
    var NEUTRAL_PLANETS = {
      [SUN]: [MERCURY],
      [MOON]: [MARS, JUPITER, VENUS, SATURN],
      [MARS]: [VENUS, SATURN],
      [MERCURY]: [MARS, JUPITER, SATURN],
      [JUPITER]: [SATURN],
      [VENUS]: [MARS, JUPITER],
      [SATURN]: [JUPITER]
    };
    var HOUSE_STRENGTHS = [
      // Sun: Exalted in Aries, Debilitated in Libra, Own Leo
      [6, 2, 3, 1, 5, 2, -1, 1, 3, 1, 1, 3],
      // Moon: Exalted in Taurus, Debilitated in Scorpio, Own Cancer
      [3, 6, 2, 5, 2, 2, 2, -1, 2, 2, 2, 2],
      // Mars: Exalted in Capricorn, Debilitated in Cancer, Own Aries/Scorpio
      [5, 1, 2, -1, 3, 1, 2, 5, 3, 6, 2, 3],
      // Mercury: Exalted in Virgo, Debilitated in Pisces, Own Gemini/Virgo
      [3, 3, 5, 1, 3, 6, 3, 1, 2, 2, 2, -1],
      // Jupiter: Exalted in Cancer, Debilitated in Capricorn, Own Sag/Pisces
      [3, 1, 1, 6, 3, 1, 1, 1, 5, -1, 2, 5],
      // Venus: Exalted in Pisces, Debilitated in Virgo, Own Taurus/Libra
      [1, 5, 3, 1, 1, -1, 5, 2, 2, 3, 3, 6],
      // Saturn: Exalted in Libra, Debilitated in Aries, Own Cap/Aquarius
      [-1, 2, 3, 1, 1, 3, 6, 2, 1, 5, 5, 1]
    ];
    var COMPOUND_PLANET_RELATIONS = [
      // Sun's relation with other planets
      [5, 4, 4, 2, 4, 1, 0],
      // Moon's relation with other planets
      [4, 5, 2, 4, 2, 2, 2],
      // Mars's relation with other planets
      [4, 4, 5, 1, 4, 2, 2],
      // Mercury's relation with other planets
      [4, 1, 2, 5, 2, 4, 2],
      // Jupiter's relation with other planets
      [4, 4, 4, 1, 5, 1, 2],
      // Venus's relation with other planets
      [0, 1, 2, 4, 1, 5, 4],
      // Saturn's relation with other planets
      [0, 1, 1, 4, 2, 4, 5]
    ];
    var NAISARGIKA_BALA = [60, 51.43, 17.14, 25.7, 34.28, 42.85, 8.57];
    var HARSHA_BALA_HOUSES = {
      [SUN]: 11,
      // 12th from Lagna
      [MOON]: 2,
      // 3rd from Lagna
      [MARS]: 5,
      // 6th from Lagna
      [MERCURY]: 0,
      // 1st from Lagna (Lagna itself)
      [JUPITER]: 10,
      // 11th from Lagna
      [VENUS]: 4,
      // 5th from Lagna
      [SATURN]: 8
      // 9th from Lagna
    };
    var HARSHA_BALA_FEMININE_HOUSES = [1, 3, 5, 7, 9, 11];
    var HARSHA_BALA_MASCULINE_HOUSES = [0, 2, 4, 6, 8, 10];
    var HADDA_LORDS = [
      // Aries
      [[JUPITER, 6], [VENUS, 12], [MERCURY, 20], [MARS, 25], [SATURN, 30]],
      // Taurus
      [[VENUS, 8], [MERCURY, 14], [JUPITER, 22], [SATURN, 27], [MARS, 30]],
      // Gemini
      [[MERCURY, 6], [JUPITER, 12], [VENUS, 17], [MARS, 24], [SATURN, 30]],
      // Cancer
      [[MARS, 7], [VENUS, 13], [MERCURY, 19], [JUPITER, 26], [SATURN, 30]],
      // Leo
      [[JUPITER, 6], [VENUS, 11], [SATURN, 18], [MERCURY, 24], [MARS, 30]],
      // Virgo
      [[MERCURY, 7], [VENUS, 17], [JUPITER, 21], [MARS, 28], [SATURN, 30]],
      // Libra
      [[SATURN, 6], [MERCURY, 14], [JUPITER, 21], [VENUS, 28], [MARS, 30]],
      // Scorpio
      [[MARS, 7], [VENUS, 11], [MERCURY, 19], [JUPITER, 24], [SATURN, 30]],
      // Sagittarius
      [[JUPITER, 12], [VENUS, 17], [MERCURY, 21], [SATURN, 26], [MARS, 30]],
      // Capricorn
      [[MERCURY, 7], [JUPITER, 14], [VENUS, 22], [SATURN, 26], [MARS, 30]],
      // Aquarius
      [[MERCURY, 7], [VENUS, 13], [JUPITER, 20], [MARS, 25], [SATURN, 30]],
      // Pisces
      [[VENUS, 12], [JUPITER, 16], [MERCURY, 19], [MARS, 28], [SATURN, 30]]
    ];
    var HADDA_POINTS = [15, 7.5, 3.75];
    var POWERLESS_HOUSES = [3, 9, 3, 6, 6, 9, 0];
    var PLANET_DISC_DIAMETERS = [0, 0, 0.07, 0.06, 0.1, 0.08, 0.12];
    var EPOCH_YEAR = 1900;
    var DOB_EPOCH = [1900, 1, 1];
    var TOB_EPOCH = [0, 0, 0];
    var PLACE_EPOCH_LONGITUDE = 76;
    var PLANET_MEAN_POSITIONS_AT_EPOCH = [257.4568, -1, 270.22, 164, 220.04, 328.51, 236.74];
    var PLANET_SPEED_AT_EPOCH = [0.9856, -1, 0.524, 4.0923, 0.0831, 1.60215, 0.033439];
    var PLANET_CORRECTION_FACTORS = [
      [1, 0, 0],
      // Sun
      [1, 0, 0],
      // Moon
      [1, 0, 0],
      // Mars
      [1, 6.67, -133e-5],
      // Mercury
      [-1, 3.3, 67e-4],
      // Jupiter
      [-1, 5, 1e-4],
      // Venus
      [1, 5, 1e-3]
      // Saturn
    ];
    var UJJAIN_EPOCH_TABLE = {
      [SUN]: {
        1: [0.9856, 98.5602, 265.6026, 136.0265],
        2: [1.9712, 197.1205, 171.2053, 272.0531],
        3: [2.9568, 295.6808, 76.808, 48.0796],
        4: [3.9424, 34.2411, 342.4106, 184.1062],
        5: [4.928, 132.8013, 248.0133, 320.1327],
        6: [5.9136, 231.3616, 153.6159, 96.1593],
        7: [6.8992, 329.9218, 59.2186, 232.1868],
        8: [7.8848, 68.4821, 324.8212, 8.2124],
        9: [8.8704, 167.0424, 230.4239, 144.2389]
      },
      [MARS]: {
        1: [0.524, 52.4, 164.02, 200.19],
        2: [1.048, 104.8, 328.04, 40.39],
        3: [1.572, 157.21, 132.06, 240.58],
        4: [2.096, 209.61, 296.08, 80.78],
        5: [2.62, 262.01, 100.1, 280.97],
        6: [3.144, 314.41, 264.12, 121.16],
        7: [3.668, 6.81, 68.14, 321.36],
        8: [4.192, 59.22, 232.15, 161.55],
        9: [4.716, 111.62, 36.17, 1.74]
      },
      [MERCURY]: {
        1: [4.09, 40.92, 49.23, 132.32, 243.18],
        2: [8.18, 81.84, 98.46, 264.64, 126.36],
        3: [12.28, 122.77, 147.7, 36.95, 9.54],
        4: [16.37, 163.69, 196.93, 169.27, 252.72],
        5: [20.46, 204.62, 246.16, 301.59, 135.9],
        6: [24.55, 245.54, 295.39, 73.91, 19.08],
        7: [28.65, 286.46, 344.62, 206.23, 262.26],
        8: [32.74, 327.38, 33.85, 338.54, 145.44],
        9: [36.83, 8.31, 83.09, 110.86, 28.63]
      },
      [JUPITER]: {
        1: [0.08, 0.83, 8.31, 83.1, 110.96],
        2: [0.17, 1.66, 16.62, 166.19, 221.93],
        3: [0.25, 2.49, 24.93, 249.29, 332.89],
        4: [0.33, 3.32, 33.24, 332.39, 83.85],
        5: [0.41, 4.15, 41.55, 55.48, 194.82],
        6: [0.5, 4.99, 49.86, 138.58, 305.78],
        7: [0.58, 5.82, 58.17, 221.67, 56.74],
        8: [0.66, 6.65, 66.48, 304.77, 167.71],
        9: [0.75, 7.48, 74.79, 27.87, 278.67]
      },
      [VENUS]: {
        1: [1.6, 16.02, 160.21, 162.15, 181.46],
        2: [3.2, 32.04, 320.43, 324.29, 2.93],
        3: [4.81, 48.06, 120.64, 126.44, 184.39],
        4: [6.41, 64.09, 280.86, 288.59, 5.86],
        5: [8.01, 80.11, 81.07, 90.73, 187.32],
        6: [9.61, 96.13, 241.29, 252.88, 8.78],
        7: [11.21, 112.15, 41.5, 55.02, 190.25],
        8: [12.82, 128.17, 201.72, 217.17, 11.71],
        9: [14.42, 144.19, 1.93, 19.32, 193.18]
      },
      [SATURN]: {
        1: [0.03, 0.33, 3.34, 33.44, 334.39],
        2: [0.07, 0.67, 6.69, 66.88, 308.79],
        3: [0.1, 1, 10.03, 100.32, 283.18],
        4: [0.13, 1.34, 13.38, 133.76, 257.57],
        5: [0.17, 1.67, 16.72, 167.2, 231.97],
        6: [0.2, 2.01, 20.06, 200.64, 206.36],
        7: [0.23, 2.34, 23.41, 234.08, 180.75],
        8: [0.27, 2.68, 26.75, 267.51, 155.14],
        9: [0.3, 3.01, 30.1, 300.95, 129.54]
      }
    };
    var MINIMUM_BHAVA_BALA_RUPA = 5;
    var NARA_RASI_LONGITUDES = [[0, 30], [150, 180], [210, 240]];
    var JALACHARA_RASI_LONGITUDES = [[90, 120], [270, 285], [330, 360]];
    var CHATUSHPADA_RASIS = [[0, 30], [120, 150], [240, 255]];
    var KEETA_RASIS = [[60, 90], [210, 240]];
    var SHADBALA_REQUIRED = [5, 6, 5, 7, 6.5, 5.5, 5];
    module.exports = {
      // Planet indices
      SUN,
      MOON,
      MARS,
      MERCURY,
      JUPITER,
      VENUS,
      SATURN,
      RAHU,
      KETU,
      PLANETS,
      PLANETS_ALL,
      // Signs
      SIGNS,
      ODD_SIGNS,
      EVEN_SIGNS,
      HOUSE_OWNERS,
      // Relationship constants
      _ADHISATHRU_GREATENEMY,
      _SATHRU_ENEMY,
      _SAMAM_NEUTRAL,
      _MITHRA_FRIEND,
      _ADHIMITRA_GREATFRIEND,
      _OWNER_RULER,
      _EXALTED_UCCHAM,
      _DEBILITATED_NEECHAM,
      // Planet classifications
      MASCULINE_PLANETS,
      FEMININE_PLANETS,
      NATURAL_BENEFICS,
      NATURAL_MALEFICS,
      // Exaltation/Debilitation
      PLANET_DEEP_EXALTATION,
      PLANET_DEEP_DEBILITATION,
      MOOLA_TRIKONA_SIGNS,
      // Relationships
      FRIENDLY_PLANETS,
      ENEMY_PLANETS,
      NEUTRAL_PLANETS,
      HOUSE_STRENGTHS,
      COMPOUND_PLANET_RELATIONS,
      // Strength constants
      NAISARGIKA_BALA,
      HARSHA_BALA_HOUSES,
      HARSHA_BALA_FEMININE_HOUSES,
      HARSHA_BALA_MASCULINE_HOUSES,
      HADDA_LORDS,
      HADDA_POINTS,
      POWERLESS_HOUSES,
      PLANET_DISC_DIAMETERS,
      // Chesta Bala
      EPOCH_YEAR,
      DOB_EPOCH,
      TOB_EPOCH,
      PLACE_EPOCH_LONGITUDE,
      PLANET_MEAN_POSITIONS_AT_EPOCH,
      PLANET_SPEED_AT_EPOCH,
      PLANET_CORRECTION_FACTORS,
      UJJAIN_EPOCH_TABLE,
      // Bhava Bala
      MINIMUM_BHAVA_BALA_RUPA,
      NARA_RASI_LONGITUDES,
      JALACHARA_RASI_LONGITUDES,
      CHATUSHPADA_RASIS,
      KEETA_RASIS,
      SHADBALA_REQUIRED
    };
  }
});
var require_utils2 = __commonJS({
  "node_modules/jyotish-calc/src/strengths/utils.js"(exports, module) {
    var {
      SUN,
      MOON,
      MARS,
      MERCURY,
      JUPITER,
      VENUS,
      SATURN,
      ODD_SIGNS,
      EVEN_SIGNS,
      HOUSE_OWNERS,
      FRIENDLY_PLANETS,
      ENEMY_PLANETS,
      NEUTRAL_PLANETS,
      HOUSE_STRENGTHS,
      COMPOUND_PLANET_RELATIONS,
      _ADHISATHRU_GREATENEMY,
      _SATHRU_ENEMY,
      _SAMAM_NEUTRAL,
      _MITHRA_FRIEND,
      _ADHIMITRA_GREATFRIEND,
      _OWNER_RULER,
      _EXALTED_UCCHAM
    } = require_constants2();
    function normalizeAngle(angle2) {
      return (angle2 % 360 + 360) % 360;
    }
    function getSignFromLongitude(longitude) {
      return Math.floor(normalizeAngle(longitude) / 30);
    }
    function getDegreeInSign(longitude) {
      return normalizeAngle(longitude) % 30;
    }
    function isOddSign(signIndex) {
      return ODD_SIGNS.includes(signIndex % 12);
    }
    function isEvenSign(signIndex) {
      return EVEN_SIGNS.includes(signIndex % 12);
    }
    function getHouseOwner(signIndex) {
      return HOUSE_OWNERS[signIndex % 12];
    }
    function julianDayNumber(date, time = [0, 0, 0]) {
      const [year, month, day] = date;
      const [hour, minute, second] = time;
      let y = year;
      let m = month;
      if (m <= 2) {
        y -= 1;
        m += 12;
      }
      const A2 = Math.floor(y / 100);
      const B = 2 - A2 + Math.floor(A2 / 4);
      const jd2 = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
      const timeDecimal = hour + minute / 60 + second / 3600;
      return jd2 + timeDecimal / 24;
    }
    function jdToGregorian(jd2) {
      const Z = Math.floor(jd2 + 0.5);
      const F = jd2 + 0.5 - Z;
      let A2;
      if (Z < 2299161) {
        A2 = Z;
      } else {
        const alpha = Math.floor((Z - 186721625e-2) / 36524.25);
        A2 = Z + 1 + alpha - Math.floor(alpha / 4);
      }
      const B = A2 + 1524;
      const C = Math.floor((B - 122.1) / 365.25);
      const D = Math.floor(365.25 * C);
      const E3 = Math.floor((B - D) / 30.6001);
      const day = B - D - Math.floor(30.6001 * E3);
      const month = E3 < 14 ? E3 - 1 : E3 - 13;
      const year = month > 2 ? C - 4716 : C - 4715;
      const hourDecimal = F * 24;
      return [year, month, day, hourDecimal];
    }
    function isLeapYear(year) {
      return year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
    }
    function getDayOfWeek(jd2) {
      return Math.floor(jd2 + 1.5) % 7;
    }
    function getVaara(jd2) {
      const dayOfWeek = getDayOfWeek(jd2);
      const vaaraOrder = [SUN, MOON, MARS, MERCURY, JUPITER, VENUS, SATURN];
      return vaaraOrder[dayOfWeek];
    }
    function getNaturalRelationship(planet1, planet2) {
      if (planet1 === planet2) return _OWNER_RULER;
      if (FRIENDLY_PLANETS[planet1]?.includes(planet2)) return _MITHRA_FRIEND;
      if (ENEMY_PLANETS[planet1]?.includes(planet2)) return _SATHRU_ENEMY;
      return _SAMAM_NEUTRAL;
    }
    function getCompoundRelationship(planet1, planet2) {
      if (planet1 >= 7 || planet2 >= 7) return _SAMAM_NEUTRAL;
      return COMPOUND_PLANET_RELATIONS[planet1][planet2];
    }
    function getPlanetStrengthInSign(planet, signIndex) {
      if (planet >= 7) return _SAMAM_NEUTRAL;
      return HOUSE_STRENGTHS[planet][signIndex % 12];
    }
    function getKendras(ascHouse) {
      return [1, 4, 7, 10].map((h2) => (ascHouse + h2 - 1) % 12);
    }
    function getPanapharas(ascHouse) {
      return [2, 5, 8, 11].map((h2) => (ascHouse + h2 - 1) % 12);
    }
    function getApoklimas(ascHouse) {
      return [3, 6, 9, 12].map((h2) => (ascHouse + h2 - 1) % 12);
    }
    function getPlanetHouseDictionary(planetPositions) {
      const dict = {};
      for (const [planet, [sign2, degree]] of planetPositions) {
        dict[planet] = sign2;
      }
      return dict;
    }
    function getAbsoluteLongitudes(planetPositions) {
      const longs = [];
      for (const [planet, [sign2, degree]] of planetPositions) {
        longs.push(sign2 * 30 + degree);
      }
      return longs;
    }
    function getAbsoluteLongitude(sign2, degree) {
      return sign2 * 30 + degree;
    }
    function getSunrise(jd2, latitude) {
      const dayOfYear = Math.floor(jd2 % 365.25);
      const declination = 23.45 * Math.sin(360 / 365 * (dayOfYear - 81) * Math.PI / 180);
      const hourAngle = Math.acos(-Math.tan(latitude * Math.PI / 180) * Math.tan(declination * Math.PI / 180));
      const sunrise = 12 - hourAngle * 180 / Math.PI / 15;
      return Math.max(4, Math.min(8, sunrise));
    }
    function getSunset(jd2, latitude) {
      const sunrise = getSunrise(jd2, latitude);
      const dayLength = 24 - 2 * sunrise;
      return sunrise + dayLength;
    }
    function getMidnight(jd2, place) {
      return 0;
    }
    function getTithi(sunLong, moonLong) {
      const diff2 = normalizeAngle(moonLong - sunLong);
      return Math.floor(diff2 / 12) + 1;
    }
    var JD_EPOCH = julianDayNumber([1900, 1, 1], [0, 0, 0]);
    function getDaysFromEpoch(jd2, longitude = 76) {
      return jd2 - JD_EPOCH + (76 - longitude) / 15 / 24;
    }
    function daysElapsedSinceBase(year, baseYear = 1951, baseDays = 174) {
      const totalYears = year - baseYear;
      let leapYears = 0;
      for (let y = baseYear + 1; y <= year; y++) {
        if (isLeapYear(y)) leapYears++;
      }
      const nonLeapYears = totalYears - leapYears;
      return baseDays + leapYears * 366 + nonLeapYears * 365;
    }
    module.exports = {
      // Basic utilities
      normalizeAngle,
      getSignFromLongitude,
      getDegreeInSign,
      isOddSign,
      isEvenSign,
      getHouseOwner,
      // Julian Day
      julianDayNumber,
      jdToGregorian,
      isLeapYear,
      getDayOfWeek,
      getVaara,
      // Relationships
      getNaturalRelationship,
      getCompoundRelationship,
      getPlanetStrengthInSign,
      // Kendras
      getKendras,
      getPanapharas,
      getApoklimas,
      // Planet positions
      getPlanetHouseDictionary,
      getAbsoluteLongitudes,
      getAbsoluteLongitude,
      // Time
      getSunrise,
      getSunset,
      getMidnight,
      getTithi,
      // Epoch
      JD_EPOCH,
      getDaysFromEpoch,
      daysElapsedSinceBase
    };
  }
});
var require_shadbala = __commonJS({
  "node_modules/jyotish-calc/src/strengths/shadbala.js"(exports, module) {
    var {
      SUN,
      MOON,
      MARS,
      MERCURY,
      JUPITER,
      VENUS,
      SATURN,
      PLANETS,
      PLANET_DEEP_DEBILITATION,
      MOOLA_TRIKONA_SIGNS,
      HOUSE_STRENGTHS,
      COMPOUND_PLANET_RELATIONS,
      NAISARGIKA_BALA,
      POWERLESS_HOUSES,
      HADDA_LORDS,
      HADDA_POINTS,
      FRIENDLY_PLANETS,
      ENEMY_PLANETS,
      ODD_SIGNS,
      EVEN_SIGNS,
      MASCULINE_PLANETS,
      FEMININE_PLANETS,
      _ADHISATHRU_GREATENEMY,
      _SATHRU_ENEMY,
      _SAMAM_NEUTRAL,
      _MITHRA_FRIEND,
      _ADHIMITRA_GREATFRIEND,
      _OWNER_RULER,
      _EXALTED_UCCHAM,
      PLANET_MEAN_POSITIONS_AT_EPOCH,
      PLANET_SPEED_AT_EPOCH,
      PLANET_CORRECTION_FACTORS,
      UJJAIN_EPOCH_TABLE,
      EPOCH_YEAR,
      PLANET_DISC_DIAMETERS,
      SHADBALA_REQUIRED,
      HOUSE_OWNERS
    } = require_constants2();
    var {
      normalizeAngle,
      getSignFromLongitude,
      getDegreeInSign,
      isOddSign,
      isEvenSign,
      getHouseOwner,
      julianDayNumber,
      jdToGregorian,
      getDayOfWeek,
      getVaara,
      getKendras,
      getPanapharas,
      getApoklimas,
      getPlanetHouseDictionary,
      getAbsoluteLongitude,
      getSunrise,
      getSunset,
      getTithi,
      getDaysFromEpoch,
      daysElapsedSinceBase
    } = require_utils2();
    function calculateUchchaBala(planetPositions) {
      const ub = [];
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2, degree] = planetPositions[p2];
        const pLong = getAbsoluteLongitude(sign2, degree);
        let pd = normalizeAngle(pLong - PLANET_DEEP_DEBILITATION[p2]);
        if (pd > 180) pd = 360 - pd;
        const ubv = Math.round(pd / 3 * 100) / 100;
        ub.push(ubv);
      }
      return ub;
    }
    function calculateSaptavargajaBala(planetPositions, compoundRelations = null) {
      const svb = [];
      const sbFac = {
        [_ADHISATHRU_GREATENEMY]: 1.875,
        [_SATHRU_ENEMY]: 3.75,
        [_SAMAM_NEUTRAL]: 7.5,
        [_MITHRA_FRIEND]: 15,
        [_ADHIMITRA_GREATFRIEND]: 22.5
      };
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2, degree] = planetPositions[p2];
        const owner = HOUSE_OWNERS[sign2];
        if (sign2 === MOOLA_TRIKONA_SIGNS[p2]) {
          svb.push(45);
        } else if (HOUSE_STRENGTHS[p2][sign2] === _OWNER_RULER) {
          svb.push(30);
        } else {
          const relation = compoundRelations ? compoundRelations[p2][owner] : COMPOUND_PLANET_RELATIONS[p2][owner];
          svb.push(sbFac[relation] || 7.5);
        }
      }
      return svb;
    }
    function calculateOjayugamaBala(rasiPositions, navamsaPositions = null) {
      const ob = [];
      for (let p2 = 0; p2 < 7; p2++) {
        let bala = 0;
        const [rasiSign] = rasiPositions[p2];
        const navSign = navamsaPositions ? navamsaPositions[p2][0] : rasiSign;
        if (p2 === MOON || p2 === VENUS) {
          if (EVEN_SIGNS.includes(rasiSign)) bala += 15;
          if (EVEN_SIGNS.includes(navSign)) bala += 15;
        } else {
          if (ODD_SIGNS.includes(rasiSign)) bala += 15;
          if (ODD_SIGNS.includes(navSign)) bala += 15;
        }
        ob.push(bala);
      }
      return ob;
    }
    function calculateKendraBala(planetPositions, ascendant) {
      const kb = [];
      const kendras = getKendras(ascendant);
      const panapharas = getPanapharas(ascendant);
      const apoklimas = getApoklimas(ascendant);
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2] = planetPositions[p2];
        if (kendras.includes(sign2)) {
          kb.push(60);
        } else if (panapharas.includes(sign2)) {
          kb.push(30);
        } else if (apoklimas.includes(sign2)) {
          kb.push(15);
        } else {
          kb.push(0);
        }
      }
      return kb;
    }
    function calculateDrekkanaBala(planetPositions) {
      const db = [];
      const drekPlanets = [[SUN, MARS, JUPITER], [MERCURY, SATURN], [MOON, VENUS]];
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2, degree] = planetPositions[p2];
        const drekIndex = Math.floor(degree / 10);
        if (drekPlanets[drekIndex].includes(p2)) {
          db.push(15);
        } else {
          db.push(0);
        }
      }
      return db;
    }
    function calculateSthanaBala(planetPositions, ascendant, navamsaPositions = null) {
      const ub = calculateUchchaBala(planetPositions);
      const svb = calculateSaptavargajaBala(planetPositions);
      const ob = calculateOjayugamaBala(planetPositions, navamsaPositions);
      const kb = calculateKendraBala(planetPositions, ascendant);
      const db = calculateDrekkanaBala(planetPositions);
      const sthanaBala = [];
      for (let p2 = 0; p2 < 7; p2++) {
        const total = ub[p2] + svb[p2] + ob[p2] + kb[p2] + db[p2];
        sthanaBala.push(Math.round(total * 100) / 100);
      }
      return sthanaBala;
    }
    function calculateDigBala2(planetPositions, bhavaMadhya) {
      const db = [];
      const powerlessHouseLongs = POWERLESS_HOUSES.map((h2) => h2 * 30 + 15);
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2, degree] = planetPositions[p2];
        const pLong = getAbsoluteLongitude(sign2, degree);
        const powerlessLong = bhavaMadhya ? bhavaMadhya[POWERLESS_HOUSES[p2]] : powerlessHouseLongs[p2];
        let diff2 = Math.abs(normalizeAngle(pLong - powerlessLong));
        if (diff2 > 180) diff2 = 360 - diff2;
        const digBala = Math.round(diff2 / 3 * 100) / 100;
        db.push(digBala);
      }
      return db;
    }
    function calculateNathonnathBala(jd2, latitude) {
      const nb = [0, 0, 0, 0, 0, 0, 0];
      const [, , , hourDecimal] = jdToGregorian(jd2);
      const midnight = 0;
      let tDiff;
      if (hourDecimal < 12) {
        tDiff = (hourDecimal - midnight) * 60 / 12;
      } else {
        tDiff = (24 + midnight - hourDecimal) * 60 / 12;
      }
      nb[SUN] = Math.round(tDiff * 100) / 100;
      nb[JUPITER] = Math.round(tDiff * 100) / 100;
      nb[VENUS] = Math.round(tDiff * 100) / 100;
      nb[MOON] = Math.round((60 - tDiff) * 100) / 100;
      nb[MARS] = Math.round((60 - tDiff) * 100) / 100;
      nb[SATURN] = Math.round((60 - tDiff) * 100) / 100;
      nb[MERCURY] = 60;
      return nb;
    }
    function calculatePakshaBala(sunLong, moonLong, benefics = null) {
      const pb = [];
      const diff2 = normalizeAngle(moonLong - sunLong);
      const baseBala = Math.round(Math.abs(diff2) / 3 * 100) / 100;
      const defaultBenefics = [MOON, MERCURY, JUPITER, VENUS];
      const defaultMalefics = [SUN, MARS, SATURN];
      const actualBenefics = benefics || defaultBenefics;
      for (let p2 = 0; p2 < 7; p2++) {
        if (actualBenefics.includes(p2)) {
          pb.push(baseBala);
        } else {
          pb.push(Math.round((60 - baseBala) * 100) / 100);
        }
      }
      pb[MOON] *= 2;
      return pb;
    }
    function calculateTribhagaBala(jd2, latitude) {
      const tb = [0, 0, 0, 0, 0, 0, 0];
      const [, , , hourDecimal] = jdToGregorian(jd2);
      const sunrise = getSunrise(jd2, latitude);
      const sunset = getSunset(jd2, latitude);
      const dayLength = sunset - sunrise;
      const nightLength = 24 - dayLength;
      const dayInc = dayLength / 3;
      const nightInc = nightLength / 3;
      tb[JUPITER] = 60;
      if (hourDecimal >= sunrise && hourDecimal < sunrise + dayInc) {
        tb[MERCURY] = 60;
      } else if (hourDecimal >= sunrise + dayInc && hourDecimal < sunrise + 2 * dayInc) {
        tb[SUN] = 60;
      } else if (hourDecimal >= sunrise + 2 * dayInc && hourDecimal < sunset) {
        tb[SATURN] = 60;
      } else if (hourDecimal >= sunset && hourDecimal < sunset + nightInc) {
        tb[MOON] = 60;
      } else if (hourDecimal >= sunset + nightInc && hourDecimal < 24 || hourDecimal >= 0 && hourDecimal < sunrise - nightInc) {
        tb[VENUS] = 60;
      } else if (hourDecimal >= sunrise - nightInc && hourDecimal < sunrise) {
        tb[MARS] = 60;
      }
      return tb;
    }
    function calculateAbdaBala(jd2) {
      const ab = [0, 0, 0, 0, 0, 0, 0];
      const weekday = getDayOfWeek(jd2);
      const vaaraOrder = [SUN, MOON, MARS, MERCURY, JUPITER, VENUS, SATURN];
      ab[vaaraOrder[weekday]] = 15;
      return ab;
    }
    function calculateMasaBala(jd2) {
      const mb = [0, 0, 0, 0, 0, 0, 0];
      const weekday = getDayOfWeek(jd2);
      const vaaraOrder = [SUN, MOON, MARS, MERCURY, JUPITER, VENUS, SATURN];
      mb[vaaraOrder[weekday]] = 30;
      return mb;
    }
    function calculateVaaraBala(jd2, latitude) {
      const vb = [0, 0, 0, 0, 0, 0, 0];
      let weekday = getDayOfWeek(jd2);
      const [, , , hourDecimal] = jdToGregorian(jd2);
      const sunrise = getSunrise(jd2, latitude);
      if (hourDecimal < sunrise) {
        weekday = (weekday - 1 + 7) % 7;
      }
      const vaaraOrder = [SUN, MOON, MARS, MERCURY, JUPITER, VENUS, SATURN];
      vb[vaaraOrder[weekday]] = 45;
      return vb;
    }
    function calculateHoraBala(jd2, latitude) {
      const hb = [0, 0, 0, 0, 0, 0, 0];
      let weekday = getDayOfWeek(jd2);
      const [, , , hourDecimal] = jdToGregorian(jd2);
      let sunrise = getSunrise(jd2, latitude);
      if (hourDecimal < sunrise) {
        weekday = (weekday - 1 + 7) % 7;
        sunrise -= 24;
      }
      const horaOrder = [SATURN, JUPITER, MARS, SUN, VENUS, MERCURY, MOON];
      const hoursSinceSunrise = hourDecimal - sunrise;
      const hora = Math.floor(hoursSinceSunrise + weekday + 1) % 7;
      hb[horaOrder[hora]] = 60;
      return hb;
    }
    function calculateAyanaBala(planetLongitudes) {
      const ab = [];
      const obliquity = 23.45;
      for (let p2 = 0; p2 < 7; p2++) {
        const long2 = planetLongitudes[p2];
        const declination = obliquity * Math.sin(long2 * Math.PI / 180);
        let bala = Math.round((24 + declination) * 1.25 * 100) / 100;
        if (p2 === SUN) bala *= 2;
        ab.push(bala);
      }
      return ab;
    }
    function calculateKaalaBala(jd2, latitude, sunLong, moonLong, planetLongitudes) {
      const nb = calculateNathonnathBala(jd2, latitude);
      const pb = calculatePakshaBala(sunLong, moonLong);
      const tb = calculateTribhagaBala(jd2, latitude);
      const ab = calculateAbdaBala(jd2);
      const mb = calculateMasaBala(jd2);
      const vb = calculateVaaraBala(jd2, latitude);
      const hb = calculateHoraBala(jd2, latitude);
      const ayb = calculateAyanaBala(planetLongitudes);
      const kaalaBala = [];
      for (let p2 = 0; p2 < 7; p2++) {
        const total = nb[p2] + pb[p2] + tb[p2] + ab[p2] + mb[p2] + vb[p2] + hb[p2] + ayb[p2];
        kaalaBala.push(Math.round(total * 100) / 100);
      }
      return kaalaBala;
    }
    function getPlanetMeanLongitude(jd2, placeLongitude, planetIndex) {
      if (planetIndex === MOON) return 0;
      const daysFromEpoch = getDaysFromEpoch(jd2, placeLongitude);
      const speed = PLANET_SPEED_AT_EPOCH[planetIndex];
      const [sign2, base, perYear] = PLANET_CORRECTION_FACTORS[planetIndex];
      const [year] = jdToGregorian(jd2);
      const yearsSinceEpoch = year - EPOCH_YEAR;
      const correction = sign2 * (base + perYear * yearsSinceEpoch);
      const meanPosition = (PLANET_MEAN_POSITIONS_AT_EPOCH[planetIndex] + daysFromEpoch * speed + correction) % 360;
      return normalizeAngle(meanPosition);
    }
    function calculateCheshtaBala(jd2, placeLongitude, planetPositions) {
      const cb = [0, 0, 0, 0, 0, 0, 0];
      const sunMeanLong = getPlanetMeanLongitude(jd2, placeLongitude, SUN);
      for (const p2 of [MARS, MERCURY, JUPITER, VENUS, SATURN]) {
        let meanLong = getPlanetMeanLongitude(jd2, placeLongitude, p2);
        let seegrocha = sunMeanLong;
        if (p2 === MERCURY || p2 === VENUS) {
          seegrocha = meanLong;
          meanLong = sunMeanLong;
        }
        const [sign2, degree] = planetPositions[p2];
        const trueLong = getAbsoluteLongitude(sign2, degree);
        const aveLong = (trueLong + meanLong) / 2;
        const reducedCheshtaKendra = Math.abs(seegrocha - aveLong);
        cb[p2] = Math.round(reducedCheshtaKendra / 3 * 100) / 100;
      }
      return cb;
    }
    function getNaisargikaBala() {
      return [...NAISARGIKA_BALA];
    }
    function calculateDrikBalaValue(angle2, aspectingPlanet) {
      let value = 0;
      if (angle2 >= 0 && angle2 < 30) {
        value = 0;
      } else if (angle2 >= 30 && angle2 < 60) {
        value = 0.5 * (angle2 - 30);
      } else if (angle2 >= 60 && angle2 < 90) {
        value = angle2 - 60 + 15;
        if (aspectingPlanet === SATURN) value += 45;
      } else if (angle2 >= 90 && angle2 < 120) {
        value = 0.5 * (120 - angle2) + 30;
        if (aspectingPlanet === MARS) value += 15;
      } else if (angle2 >= 120 && angle2 < 150) {
        value = 150 - angle2;
        if (aspectingPlanet === JUPITER) value += 30;
      } else if (angle2 >= 150 && angle2 < 180) {
        value = 2 * (angle2 - 150);
      } else if (angle2 >= 180 && angle2 < 300) {
        value = 0.5 * (300 - angle2);
        if (aspectingPlanet === MARS && angle2 >= 210 && angle2 < 240) value += 15;
        if (aspectingPlanet === JUPITER && angle2 >= 240 && angle2 < 270) value += 30;
        if (aspectingPlanet === SATURN && angle2 >= 270 && angle2 < 300) value += 45;
      } else {
        value = 0;
      }
      return value;
    }
    function calculateDrikBala(planetPositions, benefics = null) {
      const dk = Array(7).fill(0).map(() => Array(7).fill(0));
      const longs = planetPositions.map(([sign2, deg2]) => getAbsoluteLongitude(sign2, deg2));
      const subhaGrahas = benefics || [MOON, MERCURY, JUPITER, VENUS];
      const asubhaGrahas = [SUN, MARS, SATURN].filter((p2) => !subhaGrahas.includes(p2));
      for (let p1 = 0; p1 < 7; p1++) {
        for (let p2 = 0; p2 < 7; p2++) {
          const angle2 = normalizeAngle(longs[p1] - longs[p2]);
          dk[p1][p2] = Math.round(calculateDrikBalaValue(angle2, p2) * 100) / 100;
        }
      }
      const dkp = Array(7).fill(0);
      const dkm = Array(7).fill(0);
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 7; col++) {
          if (subhaGrahas.includes(row)) {
            dkp[col] += dk[row][col];
          }
          if (asubhaGrahas.includes(row)) {
            dkm[col] += dk[row][col];
          }
        }
      }
      return dkp.map((p2, i2) => Math.round((p2 - dkm[i2]) / 4 * 100) / 100);
    }
    function calculateShadbala2(planetPositions, ascendant, jd2, latitude, longitude) {
      const planetLongitudes = planetPositions.map(([sign2, deg2]) => getAbsoluteLongitude(sign2, deg2));
      const sunLong = planetLongitudes[SUN];
      const moonLong = planetLongitudes[MOON];
      const sthanaBala = calculateSthanaBala(planetPositions, ascendant);
      const digBala = calculateDigBala2(planetPositions, null);
      const kaalaBala = calculateKaalaBala(jd2, latitude, sunLong, moonLong, planetLongitudes);
      const cheshtaBala = calculateCheshtaBala(jd2, longitude, planetPositions);
      const naisargikaBala = getNaisargikaBala();
      const drikBala = calculateDrikBala(planetPositions);
      const shadBalaTotal = [];
      for (let p2 = 0; p2 < 7; p2++) {
        const total = sthanaBala[p2] + digBala[p2] + kaalaBala[p2] + cheshtaBala[p2] + naisargikaBala[p2] + drikBala[p2];
        shadBalaTotal.push(Math.round(total * 100) / 100);
      }
      const shadBalaRupa = shadBalaTotal.map((sb) => Math.round(sb / 60 * 100) / 100);
      const shadBalaStrength = shadBalaRupa.map((rupa, p2) => Math.round(rupa / SHADBALA_REQUIRED[p2] * 100) / 100);
      return {
        sthanaBala,
        digBala,
        kaalaBala,
        cheshtaBala,
        naisargikaBala,
        drikBala,
        total: shadBalaTotal,
        rupa: shadBalaRupa,
        strength: shadBalaStrength,
        required: SHADBALA_REQUIRED,
        planets: PLANETS
      };
    }
    function calculateHarshaBala(planetPositions, ascendant, isDaytime) {
      const hb = {};
      for (let p2 = 0; p2 < 7; p2++) {
        hb[p2] = 0;
        const [sign2] = planetPositions[p2];
        const houseFromAsc = (sign2 - ascendant + 12) % 12;
        const harshaBalaHouses = {
          [SUN]: 11,
          [MOON]: 2,
          [MARS]: 5,
          [MERCURY]: 0,
          [JUPITER]: 10,
          [VENUS]: 4,
          [SATURN]: 8
        };
        if (harshaBalaHouses[p2] === houseFromAsc) {
          hb[p2] += 5;
        }
        if (HOUSE_STRENGTHS[p2][sign2] > _MITHRA_FRIEND || HOUSE_STRENGTHS[p2][sign2] === _OWNER_RULER) {
          hb[p2] += 5;
        }
        const femHouses = [1, 3, 5, 7, 9, 11];
        const mascHouses = [0, 2, 4, 6, 8, 10];
        if (FEMININE_PLANETS.includes(p2) && femHouses.includes(houseFromAsc)) {
          hb[p2] += 5;
        } else if (MASCULINE_PLANETS.includes(p2) && mascHouses.includes(houseFromAsc)) {
          hb[p2] += 5;
        }
        if (isDaytime && MASCULINE_PLANETS.includes(p2)) {
          hb[p2] += 5;
        } else if (!isDaytime && FEMININE_PLANETS.includes(p2)) {
          hb[p2] += 5;
        }
      }
      return hb;
    }
    function calculatePanchaVargeeyaBala(planetPositions) {
      const ub = calculateUchchaBala(planetPositions);
      return ub.map((u) => Math.round(u / 4 * 100) / 100);
    }
    function calculateDwadhasaVargeeyaBala(planetPositions) {
      const dvb = {};
      for (let p2 = 0; p2 < 7; p2++) {
        const [sign2] = planetPositions[p2];
        if (HOUSE_STRENGTHS[p2][sign2] >= _MITHRA_FRIEND) {
          dvb[p2] = 1;
        } else {
          dvb[p2] = 0;
        }
      }
      return dvb;
    }
    module.exports = {
      // Sthana Bala
      calculateUchchaBala,
      calculateSaptavargajaBala,
      calculateOjayugamaBala,
      calculateKendraBala,
      calculateDrekkanaBala,
      calculateSthanaBala,
      // Dig Bala
      calculateDigBala: calculateDigBala2,
      // Kaala Bala
      calculateNathonnathBala,
      calculatePakshaBala,
      calculateTribhagaBala,
      calculateAbdaBala,
      calculateMasaBala,
      calculateVaaraBala,
      calculateHoraBala,
      calculateAyanaBala,
      calculateKaalaBala,
      // Cheshta Bala
      getPlanetMeanLongitude,
      calculateCheshtaBala,
      // Naisargika Bala
      getNaisargikaBala,
      // Drik Bala
      calculateDrikBalaValue,
      calculateDrikBala,
      // Main
      calculateShadbala: calculateShadbala2,
      // Other balas
      calculateHarshaBala,
      calculatePanchaVargeeyaBala,
      calculateDwadhasaVargeeyaBala
    };
  }
});
var require_constants3 = __commonJS({
  "node_modules/jyotish-calc/src/ashtakavarga/constants.js"(exports, module) {
    var CONTRIBUTIONS = {
      Sun: {
        Sun: [1, 2, 4, 7, 8, 9, 10, 11],
        Moon: [3, 6, 10, 11],
        Mars: [1, 2, 4, 7, 8, 9, 10, 11],
        Mercury: [3, 5, 6, 9, 10, 11, 12],
        Jupiter: [5, 6, 9, 11],
        Venus: [6, 7, 12],
        Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
        Ascendant: [3, 4, 6, 10, 11, 12]
      },
      Moon: {
        Moon: [1, 3, 6, 7, 10, 11],
        Sun: [3, 6, 7, 8, 10, 11],
        Mars: [2, 3, 5, 6, 9, 10, 11],
        Mercury: [1, 3, 4, 5, 7, 8, 10, 11],
        Jupiter: [1, 4, 7, 8, 10, 11, 12],
        Venus: [3, 4, 5, 7, 9, 10, 11],
        Saturn: [3, 5, 6, 11],
        Ascendant: [3, 6, 10, 11]
      },
      Mars: {
        Mars: [1, 2, 4, 7, 8, 10, 11],
        Sun: [3, 5, 6, 10, 11],
        Moon: [3, 6, 11],
        Mercury: [3, 5, 6, 11],
        Jupiter: [6, 10, 11, 12],
        Venus: [6, 8, 11, 12],
        Saturn: [1, 4, 7, 8, 10, 11, 12],
        // Added 12th house (total 7)
        Ascendant: [1, 3, 6, 10, 11]
      },
      Mercury: {
        Mercury: [1, 3, 5, 6, 9, 10, 11, 12],
        Sun: [5, 6, 9, 11, 12],
        Moon: [2, 4, 6, 8, 10, 11],
        Mars: [1, 2, 4, 7, 8, 9, 10, 11],
        Jupiter: [6, 8, 11, 12],
        Venus: [1, 2, 3, 4, 5, 8, 9, 11],
        Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
        Ascendant: [1, 2, 4, 6, 8, 10, 11]
      },
      Jupiter: {
        Jupiter: [1, 2, 3, 4, 7, 8, 10, 11],
        Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11],
        Moon: [2, 5, 7, 9, 11],
        Mars: [1, 2, 4, 7, 8, 10, 11],
        Mercury: [1, 2, 4, 5, 6, 9, 10, 11],
        Venus: [2, 5, 6, 9, 10, 11],
        Saturn: [3, 5, 6, 12],
        Ascendant: [1, 2, 4, 5, 6, 7, 9, 10, 11]
      },
      Venus: {
        Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
        Sun: [8, 11, 12],
        Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12],
        Mars: [3, 5, 6, 9, 11, 12],
        Mercury: [3, 5, 6, 9, 11],
        Jupiter: [5, 8, 9, 10, 11],
        Saturn: [3, 4, 5, 8, 9, 10, 11],
        Ascendant: [1, 2, 3, 4, 5, 8, 9, 11]
      },
      Saturn: {
        Saturn: [3, 5, 6, 11],
        Sun: [1, 2, 4, 7, 8, 10, 11],
        Moon: [3, 6, 11],
        Mars: [3, 5, 6, 10, 11],
        // Added 10th house (total 5)
        Mercury: [6, 8, 9, 10, 11, 12],
        Jupiter: [3, 5, 6, 11, 12],
        // Added 3rd house (total 5)
        Venus: [6, 11, 12],
        Ascendant: [1, 3, 4, 6, 10, 11]
      }
    };
    var PLANET_TOTALS = {
      Sun: 48,
      Moon: 49,
      Mars: 39,
      Mercury: 54,
      Jupiter: 56,
      Venus: 52,
      Saturn: 39
    };
    var TOTAL_BINDUS = 337;
    var PLANET_NAMES = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];
    var REFERENCE_POINTS = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Ascendant"];
    module.exports = {
      CONTRIBUTIONS,
      PLANET_TOTALS,
      TOTAL_BINDUS,
      PLANET_NAMES,
      REFERENCE_POINTS
    };
  }
});
var require_bav = __commonJS({
  "node_modules/jyotish-calc/src/ashtakavarga/bav.js"(exports, module) {
    var { CONTRIBUTIONS, PLANET_TOTALS, PLANET_NAMES, REFERENCE_POINTS } = require_constants3();
    function getHouseNumber(longitude) {
      return Math.floor(longitude / 30) + 1;
    }
    function calculateBAV2(planet, positions) {
      const bindus = Array(12).fill(0);
      const contributions = CONTRIBUTIONS[planet];
      if (!contributions) {
        throw new Error(`Unknown planet: ${planet}`);
      }
      const planetHouse = getHouseNumber(positions[planet]);
      for (const refPoint of REFERENCE_POINTS) {
        if (!positions[refPoint]) {
          console.warn(`Missing position for ${refPoint}, skipping`);
          continue;
        }
        const refHouse = getHouseNumber(positions[refPoint]);
        const contributionList = contributions[refPoint];
        if (!contributionList) {
          continue;
        }
        for (const offset of contributionList) {
          let targetHouse = refHouse + offset - 1;
          if (targetHouse > 12) targetHouse -= 12;
          if (targetHouse < 1) targetHouse += 12;
          bindus[targetHouse - 1]++;
        }
      }
      return bindus;
    }
    function calculateAllBAV(positions) {
      const bavCharts = {};
      for (const planet of PLANET_NAMES) {
        if (!positions[planet]) {
          throw new Error(`Missing position for planet: ${planet}`);
        }
        bavCharts[planet] = calculateBAV2(planet, positions);
      }
      return bavCharts;
    }
    function validateBAV(bavCharts) {
      const errors = [];
      for (const planet of PLANET_NAMES) {
        const total = bavCharts[planet].reduce((a2, b) => a2 + b, 0);
        const expected = PLANET_TOTALS[planet];
        if (total !== expected) {
          errors.push(`${planet}: Expected ${expected} bindus, got ${total}`);
        }
      }
      return {
        valid: errors.length === 0,
        errors
      };
    }
    function interpretPlanetaryHouseStrength(bindus) {
      if (bindus >= 5) return "Very Strong";
      if (bindus >= 4) return "Strong";
      if (bindus === 3) return "Moderate";
      if (bindus >= 1) return "Weak";
      return "Very Weak";
    }
    function calculateDetailedBAV(positions) {
      const bavCharts = calculateAllBAV(positions);
      const validation = validateBAV(bavCharts);
      const detailed = {};
      for (const planet of PLANET_NAMES) {
        detailed[planet] = {
          bindus: bavCharts[planet],
          total: bavCharts[planet].reduce((a2, b) => a2 + b, 0),
          interpretations: bavCharts[planet].map((b) => interpretPlanetaryHouseStrength(b)),
          houses: bavCharts[planet].map((bindus, idx) => ({
            house: idx + 1,
            bindus,
            strength: interpretPlanetaryHouseStrength(bindus)
          }))
        };
      }
      return {
        bav: bavCharts,
        detailed,
        validation
      };
    }
    module.exports = {
      calculateBAV: calculateBAV2,
      calculateAllBAV,
      validateBAV,
      interpretPlanetaryHouseStrength,
      calculateDetailedBAV,
      getHouseNumber
    };
  }
});
var import_varga = __toESM(require_varga());
var import_shadbala = __toESM(require_shadbala());
var import_bav = __toESM(require_bav());
function identity_default(x) {
  return x;
}
function transform_default(transform) {
  if (transform == null) return identity_default;
  var x0, y0, kx = transform.scale[0], ky = transform.scale[1], dx = transform.translate[0], dy = transform.translate[1];
  return function(input, i2) {
    if (!i2) x0 = y0 = 0;
    var j = 2, n2 = input.length, output = new Array(n2);
    output[0] = (x0 += input[0]) * kx + dx;
    output[1] = (y0 += input[1]) * ky + dy;
    while (j < n2) output[j] = input[j], ++j;
    return output;
  };
}
function reverse_default(array, n2) {
  var t2, j = array.length, i2 = j - n2;
  while (i2 < --j) t2 = array[i2], array[i2++] = array[j], array[j] = t2;
}
function feature_default(topology, o2) {
  if (typeof o2 === "string") o2 = topology.objects[o2];
  return o2.type === "GeometryCollection" ? { type: "FeatureCollection", features: o2.geometries.map(function(o22) {
    return feature(topology, o22);
  }) } : feature(topology, o2);
}
function feature(topology, o2) {
  var id = o2.id, bbox = o2.bbox, properties = o2.properties == null ? {} : o2.properties, geometry = object(topology, o2);
  return id == null && bbox == null ? { type: "Feature", properties, geometry } : bbox == null ? { type: "Feature", id, properties, geometry } : { type: "Feature", id, bbox, properties, geometry };
}
function object(topology, o2) {
  var transformPoint = transform_default(topology.transform), arcs = topology.arcs;
  function arc(i2, points) {
    if (points.length) points.pop();
    for (var a2 = arcs[i2 < 0 ? ~i2 : i2], k = 0, n2 = a2.length; k < n2; ++k) {
      points.push(transformPoint(a2[k], k));
    }
    if (i2 < 0) reverse_default(points, n2);
  }
  function point2(p2) {
    return transformPoint(p2);
  }
  function line(arcs2) {
    var points = [];
    for (var i2 = 0, n2 = arcs2.length; i2 < n2; ++i2) arc(arcs2[i2], points);
    if (points.length < 2) points.push(points[0]);
    return points;
  }
  function ring(arcs2) {
    var points = line(arcs2);
    while (points.length < 4) points.push(points[0]);
    return points;
  }
  function polygon(arcs2) {
    return arcs2.map(ring);
  }
  function geometry(o22) {
    var type = o22.type, coordinates;
    switch (type) {
      case "GeometryCollection":
        return { type, geometries: o22.geometries.map(geometry) };
      case "Point":
        coordinates = point2(o22.coordinates);
        break;
      case "MultiPoint":
        coordinates = o22.coordinates.map(point2);
        break;
      case "LineString":
        coordinates = line(o22.arcs);
        break;
      case "MultiLineString":
        coordinates = o22.arcs.map(line);
        break;
      case "Polygon":
        coordinates = polygon(o22.arcs);
        break;
      case "MultiPolygon":
        coordinates = o22.arcs.map(polygon);
        break;
      default:
        return null;
    }
    return { type, coordinates };
  }
  return geometry(o2);
}
var land_110m_default = { type: "Topology", objects: { land: { type: "GeometryCollection", geometries: [{ type: "MultiPolygon", arcs: [[[0]], [[1]], [[2]], [[3]], [[4]], [[5]], [[6]], [[7]], [[8]], [[9]], [[10]], [[11]], [[12]], [[13]], [[14]], [[15]], [[16, 18]], [[19]], [[20]], [[21]], [[22]], [[23]], [[24]], [[25]], [[26]], [[27]], [[28]], [[29]], [[30]], [[31]], [[32]], [[33]], [[34]], [[35]], [[36]], [[37]], [[38]], [[39]], [[40]], [[41]], [[42]], [[43]], [[44]], [[45]], [[46]], [[47]], [[48]], [[49]], [[50]], [[51]], [[52]], [[53]], [[54]], [[55]], [[56]], [[57]], [[58]], [[59]], [[60]], [[61]], [[62]], [[63]], [[64]], [[65]], [[66]], [[67]], [[68]], [[69]], [[70]], [[71]], [[72]], [[73]], [[74]], [[75]], [[76]], [[77]], [[78]], [[79]], [[80]], [[81]], [[82]], [[83]], [[84]], [[85]], [[86]], [[87]], [[88]], [[89]], [[90]], [[91]], [[92, 115], [114]], [[94]], [[95]], [[96]], [[97]], [[98]], [[99]], [[100]], [[101]], [[102]], [[103]], [[104]], [[105]], [[106]], [[107]], [[108]], [[109]], [[110]], [[111]], [[112]], [[113]], [[116]], [[117]], [[118]], [[119]], [[120]], [[121]], [[122]], [[123]], [[124]], [[125]], [[126]], [[127]], [[128]], [[129]]] }] } }, arcs: [[[33452, 3290], [-82, -301], [-81, -266], [-582, 81], [-621, -35], [-348, 197], [0, 23], [-152, 174], [625, -23], [599, -58], [207, 243], [147, 208], [288, -243]], [[5775, 3611], [-533, -81], [-364, 208], [-163, 209], [-11, 35], [-180, 162], [169, 220], [517, -93], [277, -185], [212, -209], [76, -266]], [[37457, 4468], [342, -255], [120, -359], [33, -254], [11, -301], [-430, -186], [-452, -150], [-522, -139], [-582, -116], [-658, 35], [-365, 197], [49, 243], [593, 162], [239, 197], [174, 254], [126, 220], [168, 209], [180, 243], [141, 0], [414, 127], [419, -127]], [[16330, 7154], [359, -93], [332, 104], [-158, -208], [-261, -151], [-386, 47], [-278, 208], [60, 197], [332, -104]], [[15122, 7165], [425, -231], [-164, 23], [-359, 58], [-381, 162], [202, 127], [277, -139]], [[22505, 8080], [305, -81], [304, 69], [163, -335], [-217, 46], [-337, -23], [-343, 23], [-376, -35], [-283, 116], [-146, 243], [174, 104], [353, -81], [403, -46]], [[30985, 8657], [33, -266], [-49, -231], [-76, -220], [-326, -81], [-311, -116], [-364, 11], [136, 232], [-327, -81], [-310, -81], [-212, 174], [-16, 243], [305, 231], [190, 70], [321, -23], [82, 301], [16, 219], [-6, 475], [158, 278], [256, 93], [147, -220], [65, -220], [120, -267], [92, -254], [76, -267]], [[0, 529], [16, -5], [245, 344], [501, -185], [32, 21], [78, 49], [94, 61], [81, 52], [41, 26], [41, -1], [29, -10], [402, -246], [352, 246], [63, 34], [816, 104], [265, -138], [130, -71], [419, -196], [789, -151], [625, -185], [1072, -139], [800, 162], [1181, -116], [669, -185], [734, 174], [773, 162], [60, 278], [-1094, 23], [-898, 139], [-234, 231], [-745, 128], [49, 266], [103, 243], [104, 220], [-55, 243], [-462, 162], [-212, 209], [-430, 185], [675, -35], [642, 93], [402, -197], [495, 173], [457, 220], [223, 197], [-98, 243], [-359, 162], [-408, 174], [-571, 35], [-500, 81], [-539, 58], [-180, 220], [-359, 185], [-217, 208], [-87, 672], [136, -58], [250, -185], [457, 58], [441, 81], [228, -255], [441, 58], [370, 127], [348, 162], [315, 197], [419, 58], [-11, 220], [-97, 220], [81, 208], [359, 104], [163, -196], [425, 115], [321, 151], [397, 12], [375, 57], [376, 139], [299, 128], [337, 127], [218, -35], [190, -46], [414, 81], [370, -104], [381, 11], [364, 81], [375, -57], [414, -58], [386, 23], [403, -12], [413, -11], [381, 23], [283, 174], [337, 92], [349, -127], [331, 104], [300, 208], [179, -185], [98, -208], [180, -197], [288, 174], [332, -220], [375, -70], [321, -162], [392, 35], [354, 104], [418, -23], [376, -81], [381, -104], [147, 254], [-180, 197], [-136, 209], [-359, 46], [-158, 220], [-60, 220], [-98, 440], [213, -81], [364, -35], [359, 35], [327, -93], [283, -174], [119, -208], [376, -35], [359, 81], [381, 116], [342, 70], [283, -139], [370, 46], [239, 451], [224, -266], [321, -104], [348, 58], [228, -232], [365, -23], [337, -69], [332, -128], [218, 220], [108, 209], [278, -232], [381, 58], [283, -127], [190, -197], [370, 58], [288, 127], [283, 151], [337, 81], [392, 69], [354, 81], [272, 127], [163, 186], [65, 254], [-32, 244], [-87, 231], [-98, 232], [-87, 231], [-71, 209], [-16, 231], [27, 232], [130, 220], [109, 243], [44, 231], [-55, 255], [-32, 232], [136, 266], [152, 173], [180, 220], [190, 186], [223, 173], [109, 255], [152, 162], [174, 151], [267, 34], [174, 186], [196, 115], [228, 70], [202, 150], [157, 186], [218, 69], [163, -151], [-103, -196], [-283, -174], [-120, -127], [-206, 92], [-229, -58], [-190, -139], [-202, -150], [-136, -174], [-38, -231], [17, -220], [130, -197], [-190, -139], [-261, -46], [-153, -197], [-163, -185], [-174, -255], [-44, -220], [98, -243], [147, -185], [229, -139], [212, -185], [114, -232], [60, -220], [82, -232], [130, -196], [82, -220], [38, -544], [81, -220], [22, -232], [87, -231], [-38, -313], [-152, -243], [-163, -197], [-370, -81], [-125, -208], [-169, -197], [-419, -220], [-370, -93], [-348, -127], [-376, -128], [-223, -243], [-446, -23], [-489, 23], [-441, -46], [-468, 0], [87, -232], [424, -104], [311, -162], [174, -208], [-310, -185], [-479, 58], [-397, -151], [-17, -243], [-11, -232], [327, -196], [60, -220], [353, -220], [588, -93], [500, -162], [398, -185], [506, -186], [690, -92], [681, -162], [473, -174], [517, -197], [272, -278], [136, -220], [337, 209], [457, 173], [484, 186], [577, 150], [495, 162], [691, 12], [680, -81], [560, -139], [180, 255], [386, 173], [702, 12], [550, 127], [522, 128], [577, 81], [614, 104], [430, 150], [-196, 209], [-119, 208], [0, 220], [-539, -23], [-571, -93], [-544, 0], [-77, 220], [39, 440], [125, 128], [397, 138], [468, 139], [337, 174], [337, 174], [251, 231], [380, 104], [376, 81], [190, 47], [430, 23], [408, 81], [343, 116], [337, 139], [305, 139], [386, 185], [245, 197], [261, 173], [82, 232], [-294, 139], [98, 243], [185, 185], [288, 116], [305, 139], [283, 185], [217, 232], [136, 277], [202, 163], [331, -35], [136, -197], [332, -23], [11, 220], [142, 231], [299, -58], [71, -220], [331, -34], [360, 104], [348, 69], [315, -34], [120, -243], [305, 196], [283, 105], [315, 81], [310, 81], [283, 139], [310, 92], [240, 128], [168, 208], [207, -151], [288, 81], [202, -277], [157, -209], [316, 116], [125, 232], [283, 162], [365, -35], [108, -220], [229, 220], [299, 69], [326, 23], [294, -11], [310, -70], [300, -34], [130, -197], [180, -174], [304, 104], [327, 24], [315, 0], [310, 11], [278, 81], [294, 70], [245, 162], [261, 104], [283, 58], [212, 162], [152, 324], [158, 197], [288, -93], [109, -208], [239, -139], [289, 46], [196, -208], [206, -151], [283, 139], [98, 255], [250, 104], [289, 197], [272, 81], [326, 116], [218, 127], [228, 139], [218, 127], [261, -69], [250, 208], [180, 162], [261, -11], [229, 139], [54, 208], [234, 162], [228, 116], [278, 93], [256, 46], [244, -35], [262, -58], [223, -162], [27, -254], [245, -197], [168, -162], [332, -70], [185, -162], [229, -162], [266, -35], [223, 116], [240, 243], [261, -127], [272, -70], [261, -69], [272, -46], [277, 0], [229, -614], [-11, -150], [-33, -267], [-266, -150], [-218, -220], [38, -232], [310, 12], [-38, -232], [-141, -220], [-131, -243], [212, -185], [321, -58], [321, 104], [153, 232], [92, 220], [153, 185], [174, 174], [70, 208], [147, 289], [174, 58], [316, 24], [277, 69], [283, 93], [136, 231], [82, 220], [190, 220], [272, 151], [234, 115], [153, 197], [157, 104], [202, 93], [277, -58], [250, 58], [272, 69], [305, -34], [201, 162], [142, 393], [103, -162], [131, -278], [234, -115], [266, -47], [267, 70], [283, -46], [261, -12], [174, 58], [234, -35], [212, -127], [250, 81], [300, 0], [255, 81], [289, -81], [185, 197], [141, 196], [191, 163], [348, 439], [179, -81], [212, -162], [185, -208], [354, -359], [272, -12], [256, 0], [299, 70], [299, 81], [229, 162], [190, 174], [310, 23], [207, 127], [218, -116], [141, -185], [196, -185], [305, 23], [190, -150], [332, -151], [348, -58], [288, 47], [218, 185], [185, 185], [250, 46], [251, -81], [288, -58], [261, 93], [250, 0], [245, -58], [256, -58], [250, 104], [299, 93], [283, 23], [316, 0], [255, 58], [251, 46], [76, 290], [11, 243], [174, -162], [49, -266], [92, -244], [115, -196], [234, -105], [315, 35], [365, 12], [250, 35], [364, 0], [262, 11], [364, -23], [310, -46], [196, -186], [-54, -220], [179, -173], [299, -139], [310, -151], [360, -104], [375, -92], [283, -93], [315, -12], [180, 197], [245, -162], [212, -185], [245, -139], [337, -58], [321, -69], [136, -232], [316, -139], [212, -208], [310, -93], [321, 12], [299, -35], [332, 12], [332, -47], [310, -81], [288, -139], [289, -116], [195, -173], [-32, -232], [-147, -208], [-125, -266], [-98, -209], [-131, -243], [-364, -93], [-163, -208], [-360, -127], [-125, -232], [-190, -220], [-201, -185], [-115, -243], [-70, -220], [-28, -266], [6, -220], [158, -232], [60, -220], [130, -208], [517, -81], [109, -255], [-501, -93], [-424, -127], [-528, -23], [-234, -336], [-49, -278], [-119, -220], [-147, -220], [370, -196], [141, -244], [239, -219], [338, -197], [386, -186], [419, -185], [636, -185], [142, -289], [800, -128], [53, -45], [208, -175], [767, 151], [636, -186], [-99520, -142]], [[31180, 18764], [361, -355], [389, -147], [-125, -296], [-264, -29], [-141, 208], [-92, -239], [-238, -183], [-301, 67], [-202, 177], [-291, 86], [-350, 330], [-283, 317], [-383, 662], [229, -124], [390, -395], [369, -212], [143, 271], [90, 405], [256, 244], [198, -70], [106, -274], [139, -443]], [[33736, 20389], [222, -266], [-83, -207], [-375, -177], [-125, 207], [-236, -266], [-139, 266], [333, 354], [236, -148], [167, 237]], [[69522, 21210], [-427, -38], [-7, 314], [41, 244], [19, 121], [179, -186], [263, -74], [9, -112], [-77, -269]], [[90387, 26479], [269, -204], [151, 81], [217, 113], [166, -39], [20, -702], [-95, -203], [-29, -476], [-97, 162], [-193, -412], [-57, 32], [-171, 19], [-171, 505], [-38, 390], [-160, 515], [7, 271], [181, -52]], [[98060, 26404], [63, -244], [198, 239], [80, -249], [0, -249], [-103, -274], [-182, -435], [-142, -238], [103, -284], [-214, -7], [-238, -223], [-75, -387], [-157, -597], [-219, -264], [-138, -169], [-256, 13], [-180, 194], [-302, 42], [-46, 217], [149, 438], [349, 583], [179, 111], [200, 225], [238, 310], [167, 306], [123, 441], [106, 149], [41, 330], [195, 273], [61, -251]], [[98502, 29218], [202, -622], [5, 403], [126, -161], [41, -447], [224, -192], [188, -48], [158, 226], [141, -69], [-67, -524], [-85, -345], [-212, 12], [-74, -179], [26, -254], [-41, -110], [-105, -319], [-138, -404], [-214, -236], [-48, 155], [-116, 85], [160, 486], [-91, 326], [-299, 236], [8, 214], [201, 206], [47, 455], [-13, 382], [-113, 396], [8, 104], [-133, 244], [-218, 523], [-117, 418], [104, 46], [151, -328], [216, -153], [78, -526]], [[96421, 37487], [-105, -142], [-153, 160], [-199, 266], [-179, 313], [-184, 416], [-38, 201], [119, -9], [156, -201], [122, -200], [89, -166], [228, -366], [144, -272]], [[99547, 40335], [96, -171], [-46, -308], [-172, -81], [-153, 73], [-27, 260], [107, 203], [126, -74], [69, 98]], [[0, 40798], [99822, -145], [-177, -124], [-36, 220], [139, 121], [88, 33], [-99836, 184]], [[0, 41087], [0, -289]], [[0, 41087], [57, 27], [-34, -284], [-23, -32]], [[96623, 40851], [-92, -78], [-93, 259], [10, 158], [175, -339]], [[96418, 41756], [45, -476], [-75, 74], [-58, -32], [-39, 163], [-6, 453], [133, -182]], [[63904, 42571], [45, -711], [72, -276], [-28, -284], [-49, -174], [-94, 347], [-53, -175], [53, -438], [-24, -250], [-77, -137], [-18, -500], [-109, -689], [-137, -814], [-172, -1120], [-106, -821], [-125, -685], [-226, -140], [-243, -250], [-160, 151], [-220, 211], [-77, 312], [-18, 524], [-98, 471], [-26, 425], [50, 426], [128, 102], [1, 197], [133, 447], [25, 377], [-65, 280], [-52, 372], [-23, 544], [97, 331], [38, 375], [138, 22], [155, 121], [103, 107], [122, 7], [158, 337], [229, 364], [83, 297], [-38, 253], [118, -71], [153, 410], [6, 356], [92, 264], [96, -254], [74, -251], [69, -390]], [[89877, 42448], [100, -464], [179, 223], [92, -250], [133, -231], [-29, -262], [60, -506], [42, -295], [70, -72], [75, -505], [-27, -307], [90, -400], [301, -309], [197, -281], [186, -257], [-37, -143], [159, -371], [108, -639], [111, 130], [113, -256], [68, 91], [48, -626], [197, -363], [129, -226], [217, -478], [78, -475], [7, -337], [-19, -365], [132, -502], [-16, -523], [-48, -274], [-75, -527], [6, -339], [-55, -423], [-123, -538], [-205, -290], [-102, -458], [-93, -292], [-82, -510], [-107, -294], [-70, -442], [-36, -407], [14, -187], [-159, -205], [-311, -22], [-257, -242], [-127, -229], [-168, -254], [-230, 262], [-170, 104], [43, 308], [-152, -112], [-243, -428], [-240, 160], [-158, 94], [-159, 42], [-269, 171], [-179, 364], [-52, 449], [-64, 298], [-137, 240], [-267, 71], [91, 287], [-67, 438], [-136, -408], [-247, -109], [146, 327], [42, 341], [107, 289], [-22, 438], [-226, -504], [-174, -202], [-106, -470], [-217, 243], [9, 313], [-174, 429], [-147, 221], [52, 137], [-356, 358], [-195, 17], [-267, 287], [-498, -56], [-359, -211], [-317, -197], [-265, 39], [-294, -303], [-241, -137], [-53, -309], [-103, -240], [-236, -15], [-174, -52], [-246, 107], [-199, -64], [-191, -27], [-165, -315], [-81, 26], [-140, -167], [-133, -187], [-203, 23], [-186, 0], [-295, 377], [-149, 113], [6, 338], [138, 81], [47, 134], [-10, 212], [34, 411], [-31, 350], [-147, 598], [-45, 337], [12, 336], [-111, 385], [-7, 174], [-123, 235], [-35, 463], [-158, 467], [-39, 252], [122, -255], [-93, 548], [137, -171], [83, -229], [-5, 303], [-138, 465], [-26, 186], [-65, 177], [31, 341], [56, 146], [38, 295], [-29, 346], [114, 425], [21, -450], [118, 406], [225, 198], [136, 252], [212, 217], [126, 46], [77, -73], [219, 220], [168, 66], [42, 129], [74, 54], [153, -14], [292, 173], [151, 262], [71, 316], [163, 300], [13, 236], [7, 321], [194, 502], [117, -510], [119, 118], [-99, 279], [87, 287], [122, -128], [34, 449], [152, 291], [67, 233], [140, 101], [4, 165], [122, -69], [5, 148], [122, 85], [134, 80], [205, -271], [155, -350], [173, -4], [177, -56], [-59, 325], [133, 473], [126, 155], [-44, 147], [121, 338], [168, 208], [142, -70], [234, 111], [-5, 302], [-204, 195], [148, 86], [184, -147], [148, -242], [234, -151], [79, 60], [172, -182], [162, 169], [105, -51], [65, 113], [127, -292], [-74, -316], [-105, -239], [-96, -20], [32, -236], [-81, -295], [-99, -291], [20, -166], [221, -327], [214, -189], [143, -204], [201, -350], [78, 1], [145, -151], [43, -183], [265, -200], [183, 202], [55, 317], [56, 262], [34, 324], [85, 470], [-39, 286], [20, 171], [-32, 339], [37, 445], [53, 120], [-43, 197], [67, 313], [52, 325], [7, 168], [104, 222], [78, -289], [19, -371], [70, -71], [11, -249], [101, -300], [21, -335], [-10, -214]], [[95032, 44386], [78, -203], [-194, 4], [-106, 363], [166, -142], [56, -22]], [[83531, 44530], [-117, -11], [-368, 414], [259, 116], [146, -180], [97, -180], [-17, -159]], [[94680, 44747], [-108, -14], [-170, 60], [-58, 91], [17, 235], [183, -93], [91, -124], [45, -155]], [[94910, 44908], [-42, -109], [-206, 512], [-57, 353], [94, 0], [100, -473], [111, -283]], [[84565, 44589], [-238, -130], [-33, 71], [25, 201], [119, 360], [275, 235], [32, 139], [239, 133], [194, 20], [87, 74], [105, -74], [-102, -160], [-289, -258], [-233, -170], [-181, -441]], [[82749, 45797], [100, -158], [172, 48], [69, -251], [-321, -119], [-193, -79], [-149, 5], [95, 340], [153, 5], [74, 209]], [[84139, 45797], [-41, -328], [-417, -168], [-370, 73], [0, 216], [220, 123], [174, -177], [185, 45], [249, 216]], [[94409, 45654], [12, -119], [-218, 251], [-152, 212], [-104, 197], [41, 60], [128, -142], [228, -272], [65, -187]], [[93760, 46238], [-56, -33], [-121, 134], [-114, 243], [14, 99], [166, -250], [111, -193]], [[80172, 46575], [533, -59], [61, 244], [515, -284], [101, -383], [417, -108], [341, -351], [-317, -225], [-306, 238], [-251, -16], [-288, 44], [-260, 106], [-322, 225], [-204, 59], [-116, -74], [-506, 243], [-48, 254], [-255, 44], [191, 564], [337, -35], [224, -231], [115, -45], [38, -210]], [[87423, 46908], [-143, -402], [-27, 445], [49, 212], [58, 200], [63, -173], [0, -282]], [[93299, 46550], [-78, -59], [-120, 227], [-122, 375], [-59, 450], [38, 57], [30, -175], [84, -134], [135, -375], [131, -200], [-39, -166]], [[92217, 47343], [-146, -48], [-44, -166], [-152, -144], [-142, -138], [-148, 1], [-228, 171], [-158, 165], [23, 183], [249, -86], [152, 46], [42, 283], [40, 15], [27, -314], [158, 45], [78, 202], [155, 211], [-30, 348], [166, 11], [56, -97], [-5, -327], [-93, -361]], [[85346, 48536], [-104, -196], [-192, 108], [-54, 254], [281, 29], [69, -195]], [[86241, 48752], [101, -452], [-234, 244], [-232, 49], [-157, -39], [-192, 21], [65, 325], [344, 24], [305, -172]], [[92538, 47921], [-87, -157], [-52, 348], [-65, 229], [-126, 193], [-158, 252], [-200, 174], [77, 143], [150, -166], [94, -130], [117, -142], [111, -248], [106, -189], [33, -307]], [[87261, 49899], [78, -955], [287, -354], [232, 627], [319, 356], [247, 1], [238, -206], [206, -212], [298, -113], [482, -407], [513, -338], [192, -302], [154, -297], [43, -349], [462, -365], [68, -313], [-256, -64], [62, -393], [248, -388], [180, -627], [159, 20], [-11, -262], [215, -100], [-84, -111], [295, -249], [-30, -171], [-184, -41], [-69, 153], [-238, 66], [-281, 89], [-216, 377], [-158, 325], [-144, 517], [-362, 259], [-235, -169], [-170, -195], [35, -436], [-218, -203], [-155, 99], [-288, 25], [-247, 485], [-282, 118], [-69, -168], [-352, -18], [118, 481], [175, 164], [-72, 642], [-134, 496], [-538, 500], [-229, 50], [-417, 546], [-82, -287], [-107, -52], [-63, 216], [-1, 257], [-212, 290], [299, 213], [198, -11], [-23, 156], [-407, 1], [-110, 352], [-248, 109], [-117, 293], [374, 143], [142, 192], [446, -242], [44, -220]], [[84788, 51419], [-223, -587], [-209, -113], [-267, 115], [-463, -29], [-243, -85], [-39, -447], [248, -526], [150, 268], [518, 201], [-22, -272], [-121, 86], [-121, -347], [-245, -229], [263, -757], [-50, -203], [249, -682], [-2, -388], [-148, -173], [-109, 207], [134, 484], [-273, -229], [-69, 164], [36, 228], [-200, 346], [21, 576], [-186, -179], [24, -689], [11, -846], [-176, -85], [-119, 173], [79, 544], [-43, 570], [-117, 4], [-86, 405], [115, 387], [40, 469], [139, 891], [58, 243], [237, 439], [217, -174], [350, -82], [319, 25], [275, 429], [48, -132]], [[85746, 51249], [-15, -517], [-143, 58], [-42, -359], [114, -312], [-78, -71], [-112, 374], [-82, 755], [56, 472], [92, 215], [20, -322], [164, -52], [26, -241]], [[79393, 47122], [-308, -12], [-234, 494], [-356, 482], [-119, 358], [-210, 481], [-138, 443], [-212, 827], [-244, 493], [-81, 508], [-103, 461], [-250, 372], [-145, 506], [-209, 330], [-290, 652], [-24, 300], [178, -24], [430, -114], [246, -577], [215, -401], [153, -246], [263, -635], [283, -9], [233, -405], [161, -495], [211, -270], [-111, -482], [159, -205], [100, -15], [47, -412], [97, -330], [204, -52], [135, -374], [-70, -735], [-11, -914]], [[82742, 51659], [312, -546], [-329, -70], [-93, -403], [12, -535], [-267, -404], [-7, -589], [-107, -903], [-41, 210], [-316, -266], [-110, 361], [-198, 34], [-139, 189], [-330, -212], [-101, 285], [-182, -32], [-229, 68], [-43, 793], [-138, 164], [-134, 505], [-38, 517], [32, 548], [165, 392], [204, -202], [214, 110], [56, 500], [119, 112], [333, 128], [199, 467], [137, 374], [110, 221], [236, 323], [214, 411], [140, 462], [112, 2], [143, -299], [13, -257], [183, -165], [231, -177], [-20, -232], [-186, -29], [50, -289], [-205, -201], [-158, -533], [204, -560], [-48, -272]], [[85104, 55551], [28, -392], [16, -332], [-94, -540], [-102, 602], [-130, -300], [89, -435], [-79, -277], [-327, 343], [-78, 428], [84, 280], [-176, 280], [-87, -245], [-131, 23], [-205, -330], [-46, 173], [109, 498], [175, 166], [151, 223], [98, -268], [212, 162], [45, 264], [196, 15], [-16, 457], [225, -280], [23, -297], [20, -218]], [[72560, 54241], [-242, -135], [-132, 470], [-49, 849], [126, 959], [192, -328], [129, -416], [134, -616], [-42, -615], [-116, -168]], [[33073, 56553], [-232, -65], [-50, 53], [81, 163], [-6, 233], [160, 77], [58, -21], [-11, -440]], [[84439, 56653], [-100, -195], [-87, -373], [-87, -175], [-171, 409], [57, 158], [70, 165], [30, 367], [153, 35], [-44, -398], [205, 570], [-26, -563]], [[82917, 56084], [-369, -561], [136, 414], [200, 364], [167, 409], [146, 587], [49, -482], [-183, -325], [-146, -406]], [[83856, 57606], [166, -183], [177, 1], [-5, -247], [-129, -251], [-176, -178], [-10, 275], [20, 301], [-43, 282]], [[84861, 57766], [78, -660], [-214, 157], [5, -199], [68, -364], [-132, -133], [-11, 416], [-84, 31], [-43, 357], [163, -47], [-4, 224], [-169, 451], [266, -13], [77, -220]], [[83757, 58301], [-74, -510], [-119, 295], [-142, 450], [238, -22], [97, -213]], [[83700, 61512], [171, -168], [85, 153], [26, -150], [-46, -245], [95, -423], [-73, -491], [-164, -196], [-43, -476], [62, -471], [147, -65], [123, 70], [347, -328], [-27, -321], [91, -142], [-29, -272], [-216, 290], [-103, 310], [-71, -217], [-177, 354], [-253, -87], [-138, 130], [14, 244], [87, 151], [-83, 136], [-36, -213], [-137, 340], [-41, 257], [-11, 566], [112, -195], [29, 925], [90, 535], [169, -1]], [[31780, 61349], [-71, -149], [-209, 4], [-163, -21], [-16, 253], [40, 86], [227, -3], [142, -52], [50, -118]], [[28638, 61137], [-84, -99], [-156, 95], [-159, 215], [34, 135], [116, 41], [64, -20], [187, -53], [147, -142], [46, -161], [-195, -11]], [[29839, 62320], [241, -93], [34, 101], [217, -3], [165, -152], [73, 15], [50, -209], [152, 11], [-9, -176], [124, -21], [136, -217], [-103, -240], [-132, 128], [-127, -25], [-92, 28], [-50, -107], [-106, -37], [-43, 144], [-92, -85], [-111, -405], [-71, 94], [-14, 170], [-185, 100], [-131, -41], [-169, 43], [-130, -110], [-149, 184], [24, 190], [256, -82], [210, -47], [100, 131], [-127, 256], [2, 226], [-175, 92], [62, 163], [170, -26]], [[80649, 61615], [-240, -284], [-228, 183], [-8, 509], [137, 267], [304, 166], [159, -14], [62, -226], [-122, -260], [-64, -341]], [[6794, 61855], [-41, -99], [-69, 84], [8, 165], [-46, 216], [14, 65], [48, 97], [-19, 116], [16, 55], [21, -11], [107, -100], [49, -51], [45, -79], [71, -207], [-7, -33], [-108, -126], [-89, -92]], [[6645, 62777], [-94, -43], [-47, 125], [-32, 48], [-3, 37], [27, 50], [99, -56], [73, -90], [-23, -71]], [[6456, 63091], [-9, -63], [-149, 17], [21, 72], [137, -26]], [[6207, 63177], [-15, -34], [-19, 8], [-97, 21], [-35, 133], [-11, 24], [74, 82], [23, -38], [80, -196]], [[5737, 63567], [-33, -58], [-93, 107], [14, 43], [43, 58], [64, -12], [5, -138]], [[27867, 64030], [110, -216], [260, 66], [98, -138], [235, -366], [173, -267], [92, 8], [165, -120], [-20, -167], [205, -24], [210, -242], [-33, -138], [-185, -75], [-187, -29], [-191, 46], [-398, -57], [186, 329], [-113, 154], [-179, 39], [-96, 171], [-66, 336], [-157, -23], [-259, 159], [-83, 124], [-362, 91], [-97, 115], [104, 148], [-273, 30], [-199, -307], [-115, -8], [-40, -144], [-138, -65], [-118, 56], [146, 183], [60, 213], [126, 131], [142, 116], [210, 56], [67, 65], [240, -42], [219, -7], [261, -201]], [[28462, 64617], [-68, -29], [-70, 340], [-104, 171], [60, 375], [84, -23], [97, -491], [1, -343]], [[83659, 64045], [-119, -485], [-146, 499], [-32, 438], [163, 581], [223, 447], [127, -176], [-49, -357], [-167, -947]], [[28383, 66284], [-303, -95], [-19, 219], [130, 47], [184, -18], [8, -153]], [[28611, 66290], [-48, -420], [-51, 75], [4, 309], [-124, 234], [-1, 67], [220, -265]], [[87399, 70756], [35, -203], [-156, -357], [-114, 189], [-143, -137], [-73, -346], [-181, 168], [2, 281], [154, 352], [158, -68], [114, 248], [204, -127]], [[59604, 71655], [-188, -251], [21, -111], [8, -48], [-285, -240], [-136, 77], [-64, 237], [132, 22], [19, 3], [40, 143], [200, -8], [253, 176]], [[56583, 71675], [152, -199], [216, 34], [207, -42], [-7, -103], [151, 71], [-35, -175], [-400, -50], [3, 98], [-339, 115], [52, 251]], [[54311, 73167], [-100, -465], [41, -183], [-58, -303], [-213, 222], [-141, 64], [-387, 300], [38, 304], [325, -54], [284, 64], [211, 51]], [[52558, 74927], [166, -419], [-39, -782], [-126, 38], [-113, -197], [-105, 156], [-11, 713], [-64, 338], [153, -30], [139, 183]], [[89159, 72524], [-104, -472], [48, -296], [-145, -416], [-355, -278], [-488, -36], [-396, -675], [-186, 227], [-12, 442], [-483, -130], [-329, -279], [-325, -11], [282, -435], [-186, -1004], [-179, -248], [-135, 229], [69, 533], [-176, 172], [-113, 405], [263, 182], [145, 371], [280, 306], [203, 403], [553, 177], [297, -121], [291, 1050], [185, -282], [408, 591], [158, 229], [174, 723], [-47, 664], [117, 374], [295, 108], [152, -819], [-9, -479], [-256, -595], [4, -610]], [[52655, 75484], [-92, -456], [-126, 120], [-64, 398], [56, 219], [179, 226], [47, -507]], [[89974, 76679], [195, -126], [197, 250], [62, -663], [-412, -162], [-244, -587], [-436, 404], [-152, -646], [-308, -9], [-39, 587], [138, 455], [296, 33], [81, 817], [83, 460], [326, -615], [213, -198]], [[32315, 78082], [202, -79], [257, 16], [-137, -242], [-102, -38], [-353, 250], [-69, 198], [105, 183], [97, -288]], [[32831, 79592], [-135, -11], [-360, 186], [-258, 279], [96, 49], [365, -148], [284, -247], [8, -108]], [[15692, 79240], [-140, -82], [-456, 269], [-84, 209], [-248, 207], [-50, 168], [-286, 107], [-107, 321], [24, 137], [291, -129], [171, -89], [261, -63], [94, -204], [138, -280], [277, -244], [115, -327]], [[34407, 80527], [-184, -517], [181, 199], [187, -126], [-98, -206], [247, -162], [128, 144], [277, -182], [-86, -433], [194, 101], [36, -313], [86, -367], [-117, -520], [-125, -22], [-183, 111], [60, 484], [-77, 75], [-322, -513], [-166, 21], [196, 277], [-267, 144], [-298, -35], [-539, 18], [-43, 175], [173, 208], [-121, 160], [234, 356], [287, 941], [172, 336], [241, 204], [129, -26], [-54, -160], [-148, -372]], [[13136, 82508], [267, 47], [-84, -671], [242, -475], [-111, 1], [-167, 270], [-103, 272], [-140, 184], [-51, 260], [16, 188], [131, -76]], [[89901, 80562], [280, -1046], [-411, 195], [-171, -854], [271, -605], [-8, -413], [-211, 356], [-182, -457], [-51, 496], [31, 575], [-32, 638], [64, 446], [13, 790], [-163, 581], [24, 808], [257, 271], [-110, 274], [123, 83], [73, -391], [96, -569], [-7, -581], [114, -597]], [[48114, 81456], [-493, -349], [-393, 89], [225, 617], [-145, 601], [378, 463], [210, 276], [233, 24], [298, -365], [-149, -406], [46, -422], [-210, -528]], [[53524, 83435], [-166, -478], [-291, 333], [-39, 246], [408, 195], [88, -296]], [[7498, 84325], [-277, -225], [-142, 152], [-43, 277], [252, 210], [148, 90], [185, -40], [117, -183], [-240, -281]], [[49165, 85222], [-297, -639], [283, 81], [304, -3], [-72, -481], [-250, -530], [287, -38], [270, -759], [190, -95], [171, -673], [79, -233], [337, -113], [-34, -378], [-142, -173], [111, -305], [-250, -310], [-371, 6], [-473, -163], [-130, 116], [-183, -276], [-257, 67], [-195, -226], [-148, 118], [407, 621], [249, 127], [-436, 99], [-79, 235], [291, 183], [-152, 319], [52, 387], [414, -54], [40, 343], [-190, 372], [-337, 104], [-66, 160], [101, 264], [-92, 163], [-149, -279], [-17, 569], [-140, 301], [101, 611], [216, 480], [222, -47], [335, 49]], [[4006, 85976], [-171, -92], [-182, 110], [-168, 161], [274, 101], [220, -54], [27, -226]], [[27981, 87304], [-108, -310], [-123, 50], [-73, 176], [13, 41], [107, 177], [114, -13], [70, -121]], [[27250, 87631], [-325, -326], [-196, 13], [-61, 160], [207, 273], [381, -6], [-6, -114]], [[2297, 88264], [171, -113], [173, 61], [225, -156], [276, -79], [-23, -64], [-211, -125], [-211, 128], [-106, 107], [-245, -34], [-66, 52], [17, 223]], [[26344, 89371], [51, -259], [143, 91], [161, -155], [304, -203], [318, -184], [25, -281], [204, 46], [199, -196], [-247, -186], [-432, 142], [-156, 266], [-275, -314], [-396, -306], [-95, 346], [-377, -57], [242, 292], [35, 465], [95, 542], [201, -49]], [[45969, 89843], [-64, -382], [314, -403], [-361, -451], [-801, -405], [-240, -107], [-365, 87], [-775, 187], [273, 261], [-605, 289], [492, 114], [-12, 174], [-583, 137], [188, 385], [421, 87], [433, -400], [422, 321], [349, -167], [453, 315], [461, -42]], [[28926, 90253], [-312, -30], [-69, 289], [118, 331], [255, 82], [217, -163], [3, -253], [-32, -82], [-180, -174]], [[0, 91325], [681, -451], [728, -588], [-24, -367], [187, -147], [-64, 429], [754, -88], [544, -553], [-276, -257], [-455, -61], [-7, -578], [-111, -122], [-260, 17], [-212, 206], [-369, 172], [-62, 257], [-283, 96], [-315, -76], [-151, 207], [60, 219], [-333, -140], [126, -278], [-158, -251]], [[0, 88971], [0, 2354]], [[23431, 91410], [-173, -207], [-374, 179], [-226, -65], [-380, 266], [245, 183], [194, 256], [295, -168], [166, -106], [84, -112], [169, -226]], [[0, 92833], [99999, -404], [-305, -30], [-49, 187], [-99645, 247]], [[0, 92833], [36, 24], [235, -1], [402, -169], [-24, -81], [-286, -141], [-363, -36], [0, 404]], [[24848, 91640], [-1, -604], [371, 463], [332, -380], [-83, -438], [269, -399], [290, 427], [202, 510], [16, 648], [394, -45], [411, -87], [373, -293], [17, -293], [-207, -315], [196, -316], [-36, -288], [-544, -413], [-386, -91], [-287, 178], [-83, -297], [-268, -498], [-81, -258], [-322, -400], [-397, -39], [-220, -250], [-18, -384], [-323, -74], [-340, -479], [-301, -665], [-108, -466], [-15, -686], [408, -99], [125, -553], [130, -448], [388, 117], [517, -256], [277, -225], [199, -279], [348, -162], [294, -249], [459, -34], [302, -58], [-45, -511], [86, -594], [201, -661], [414, -561], [214, 192], [150, 607], [-145, 934], [-196, 311], [445, 276], [314, 415], [154, 411], [-22, 395], [-189, 502], [-338, 445], [328, 619], [-121, 535], [-93, 922], [194, 137], [476, -161], [286, -57], [230, 155], [258, -200], [342, -343], [85, -229], [495, -45], [-8, -496], [92, -747], [254, -92], [201, -348], [402, 328], [266, 652], [184, 274], [216, -527], [362, -754], [307, -709], [-112, -371], [370, -333], [250, -338], [442, -152], [179, -189], [110, -500], [216, -78], [112, -223], [20, -664], [-202, -222], [-199, -207], [-458, -210], [-349, -486], [-470, -96], [-594, 125], [-417, 4], [-287, -41], [-233, -424], [-354, -262], [-401, -782], [-320, -545], [236, 97], [446, 776], [583, 493], [416, 59], [245, -290], [-262, -397], [88, -637], [91, -446], [361, -295], [459, 86], [278, 664], [19, -429], [180, -214], [-344, -387], [-615, -351], [-276, -239], [-310, -426], [-211, 44], [-11, 500], [483, 488], [-445, -19], [-309, -72], [48, -194], [-296, -286], [-286, -204], [-293, -175], [-159, -386], [-35, -98], [-3, -313], [92, -313], [115, -15], [-29, 216], [83, -131], [-22, -169], [-188, -96], [-133, 12], [-205, -104], [-121, -29], [-162, -29], [-231, -171], [408, 111], [82, -112], [-389, -177], [-177, -1], [8, 72], [-84, -164], [82, -27], [-60, -424], [-203, -455], [-20, 152], [-61, 31], [-91, 147], [57, -318], [66, -106], [8, -222], [-89, -230], [-157, -472], [-25, 24], [86, 402], [-142, 226], [-33, 490], [-53, -255], [59, -375], [-175, 88], [183, -186], [12, -562], [79, -41], [29, -204], [39, -591], [-176, -439], [-288, -175], [-182, -346], [-139, -38], [-141, -217], [-39, -199], [-305, -383], [-157, -281], [-131, -351], [-43, -419], [50, -411], [92, -505], [124, -418], [1, -256], [132, -685], [-9, -398], [-12, -230], [-69, -361], [-83, -74], [-137, 71], [-44, 259], [-106, 136], [-147, 508], [-129, 452], [-42, 231], [57, 393], [-77, 325], [-217, 494], [-108, 91], [-281, -269], [-49, 30], [-135, 276], [-174, 146], [-314, -75], [-247, 66], [-212, -41], [-118, -83], [54, -166], [-5, -240], [59, -117], [-53, -77], [-103, 87], [-104, -112], [-202, 18], [-207, 313], [-242, -74], [-202, 137], [-173, -42], [-234, -138], [-253, -438], [-276, -255], [-152, -282], [-63, -266], [-3, -407], [14, -284], [52, -201], [1, -1], [-1, -1], [-107, -516], [-49, -426], [-20, -791], [-27, -289], [48, -322], [86, -288], [56, -458], [184, -440], [65, -337], [109, -291], [295, -157], [114, -247], [244, 165], [212, 60], [208, 106], [175, 101], [176, 241], [67, 345], [22, 496], [48, 173], [188, 155], [294, 137], [246, -21], [169, 50], [66, -125], [-9, -285], [-149, -351], [-66, -360], [51, -103], [-42, -255], [-69, -461], [-71, 152], [-58, -10], [1, -87], [53, -3], [-5, -160], [-45, -256], [24, -91], [-29, -212], [18, -56], [-32, -299], [-55, -156], [-50, -19], [-55, -205], [90, -107], [24, 88], [82, -75], [29, -23], [61, 104], [79, 8], [26, -48], [43, 29], [129, -53], [128, 16], [90, 65], [32, 66], [89, -31], [66, -40], [73, 14], [55, 51], [127, -82], [44, -13], [85, -110], [80, -132], [101, -91], [73, -162], [-24, -57], [-14, -132], [29, -216], [-64, -202], [-30, -237], [-9, -261], [15, -152], [7, -266], [-43, -58], [-26, -253], [19, -156], [-56, -151], [12, -159], [43, -97], [70, -321], [108, -238], [130, -252], [100, -212], [-6, -125], [111, -27], [26, 48], [77, -145], [136, 42], [119, 150], [168, 119], [95, 176], [153, -34], [-10, -58], [155, -21], [124, -102], [90, -177], [105, -164], [143, -18], [209, 412], [114, 63], [3, 195], [51, 500], [159, 274], [175, 11], [22, 123], [218, -49], [218, 298], [109, 132], [134, 285], [98, -36], [73, -156], [-54, -199], [-8, -139], [-163, -69], [91, -268], [-3, -309], [-123, -343], [105, -469], [120, 38], [62, 427], [-86, 208], [-14, 447], [346, 241], [-38, 278], [97, 186], [100, -415], [195, -9], [180, -330], [11, -195], [249, -6], [297, 61], [159, -264], [213, -73], [155, 184], [4, 149], [344, 35], [333, 9], [-236, -175], [95, -279], [222, -44], [210, -291], [45, -473], [144, 13], [109, -139], [183, -217], [171, -385], [8, -304], [105, -14], [149, -289], [109, -205], [333, -119], [30, 107], [225, 43], [298, -159], [95, -65], [204, -140], [294, -499], [46, -242], [95, 28], [69, -327], [155, -1033], [149, -97], [7, -408], [-208, -487], [86, -178], [491, -92], [10, -593], [211, 388], [349, -212], [462, -361], [135, -346], [-45, -327], [323, 182], [540, -313], [415, 23], [411, -489], [355, -662], [214, -170], [237, -24], [101, -186], [94, -752], [46, -358], [-110, -977], [-142, -385], [-391, -822], [-177, -668], [-206, -513], [-69, -11], [-78, -435], [20, -1107], [-77, -910], [-30, -390], [-88, -233], [-49, -790], [-282, -771], [-47, -610], [-225, -256], [-65, -355], [-302, 2], [-437, -227], [-195, -263], [-311, -173], [-327, -470], [-235, -586], [-41, -441], [46, -326], [-51, -597], [-63, -289], [-195, -325], [-308, -1040], [-244, -468], [-189, -277], [-127, -562], [-183, -337], [-121, -372], [-313, -328], [-205, 118], [-151, -63], [-256, 253], [-189, -19], [-169, 327], [-19, -308], [353, -506], [-38, -408], [173, -257], [-14, -289], [-267, -757], [-412, -317], [-557, -123], [-305, 59], [59, -352], [-57, -442], [51, -298], [-167, -208], [-284, -82], [-267, 216], [-108, -155], [39, -587], [188, -178], [152, 186], [82, -307], [-255, -183], [-223, -367], [-41, -595], [-66, -316], [-262, -2], [-218, -302], [-80, -443], [274, -433], [265, -119], [-96, -531], [-328, -333], [-180, -692], [-254, -234], [-113, -276], [89, -614], [185, -342], [-117, 30], [-247, 4], [-134, -145], [-250, -213], [-45, -552], [-118, -14], [-313, 192], [-318, 412], [-346, 338], [-87, 374], [79, 346], [-140, 393], [-36, 1007], [119, 568], [293, 457], [-422, 172], [265, 522], [94, 982], [309, -208], [145, 1224], [-186, 157], [-87, -738], [-175, 83], [87, 845], [95, 1095], [127, 404], [-79, 576], [-23, 666], [117, 19], [170, 954], [192, 945], [118, 881], [-64, 885], [83, 487], [-34, 730], [163, 721], [50, 1143], [89, 1227], [87, 1321], [-20, 967], [-58, 832], [-279, 340], [-24, 242], [-551, 593], [-498, 646], [-214, 365], [-115, 488], [46, 170], [-236, 775], [-274, 1090], [-262, 1177], [-114, 269], [-87, 435], [-216, 386], [-198, 239], [90, 264], [-134, 563], [86, 414], [221, 373], [148, 442], [-60, 258], [-106, -275], [-166, 259], [56, 167], [-47, 536], [97, 89], [52, 368], [105, 381], [-20, 241], [153, 126], [190, 236], [-37, 183], [103, 44], [-12, 296], [65, 214], [138, 40], [117, 371], [106, 310], [-102, 141], [52, 343], [-62, 540], [59, 155], [-44, 500], [-112, 315], [-93, 170], [-59, 319], [68, 158], [-70, 40], [-52, 195], [-138, 165], [-122, -38], [-56, -205], [-112, -149], [-61, -20], [-27, -123], [132, -321], [-75, -76], [-40, -87], [-130, -30], [-48, 353], [-36, -101], [-92, 35], [-56, 238], [-114, 39], [-72, 69], [-119, -1], [-8, -128], [-32, 89], [-151, 131], [-56, 124], [32, 103], [-11, 130], [-77, 142], [-109, 116], [-95, 76], [-19, 173], [-73, 105], [18, -172], [-55, -141], [-64, 164], [-89, 58], [-38, 120], [2, 179], [36, 187], [-78, 83], [64, 114], [-96, 186], [-130, 238], [-61, 200], [-117, 185], [-140, 267], [31, 92], [46, -89], [21, 41], [-48, 185], [-84, 52], [-31, -140], [-161, 9], [-100, 57], [-115, 117], [-154, 37], [-79, 127], [-142, 103], [-174, 11], [-127, 117], [-149, 244], [-314, 636], [-144, 192], [-226, 154], [-156, -43], [-223, -223], [-140, -58], [-196, 156], [-208, 112], [-260, 271], [-208, 83], [-314, 275], [-233, 282], [-70, 158], [-155, 35], [-284, 187], [-116, 270], [-299, 335], [-139, 373], [-66, 288], [93, 57], [-29, 169], [64, 153], [1, 204], [-93, 266], [-25, 235], [-94, 298], [-244, 587], [-280, 462], [-135, 368], [-238, 241], [-51, 145], [42, 365], [-142, 137], [-164, 288], [-69, 412], [-149, 48], [-162, 311], [-130, 288], [-12, 184], [-149, 446], [-99, 452], [5, 227], [-201, 235], [-93, -26], [-159, 163], [-44, -240], [46, -284], [27, -444], [95, -243], [206, -407], [46, -139], [42, -42], [37, -203], [49, 8], [56, -381], [85, -150], [59, -210], [174, -300], [92, -550], [83, -259], [77, -277], [15, -311], [134, -20], [112, -268], [100, -264], [-6, -106], [-117, -217], [-49, 3], [-74, 359], [-182, 337], [-200, 286], [-142, 150], [9, 432], [-42, 320], [-132, 183], [-191, 264], [-37, -76], [-70, 154], [-171, 143], [-164, 343], [20, 44], [115, -33], [103, 221], [10, 266], [-214, 422], [-163, 163], [-102, 369], [-103, 388], [-129, 472], [-113, 531], [-46, 302], [-180, 340], [-130, 71], [-30, 169], [-156, 30], [-100, 159], [-258, 59], [-70, 95], [-34, 324], [-270, 594], [-231, 821], [10, 137], [-123, 195], [-215, 495], [-38, 482], [-148, 323], [61, 489], [-10, 507], [-89, 453], [109, 557], [67, 1072], [-50, 792], [-88, 506], [-80, 274], [33, 115], [402, -200], [148, -558], [68, 156], [-44, 485], [-94, 484], [-38, 1], [-537, 581], [-199, 255], [-503, 245], [-155, 523], [40, 362], [-356, 252], [-48, 476], [-336, 429], [-6, 304], [-153, 223], [-245, 188], [-78, 515], [-358, 478], [-150, 558], [-267, 38], [-441, 15], [-326, 170], [-574, 613], [-266, 112], [-486, 211], [-385, -50], [-546, 271], [-330, 252], [-309, -125], [58, -411], [-154, -38], [-321, -123], [-245, -199], [-307, -126], [-40, 348], [125, 580], [295, 182], [-76, 148], [-354, -329], [-190, -394], [-400, -420], [203, -287], [-262, -424], [-299, -247], [-278, -181], [-69, -261], [-434, -305], [-87, -278], [-325, -252], [-191, 45], [-259, -165], [-282, -201], [-231, -197], [-477, -169], [-43, 99], [304, 276], [271, 182], [296, 324], [345, 66], [137, 243], [385, 353], [62, 119], [205, 208], [48, 448], [141, 349], [-320, -179], [-90, 102], [-150, -215], [-181, 300], [-75, -212], [-104, 294], [-278, -236], [-170, 0], [-24, 352], [50, 217], [-179, 210], [-361, -113], [-235, 277], [-190, 142], [-1, 334], [-214, 252], [108, 340], [226, 330], [99, 303], [225, 43], [191, -94], [224, 285], [201, -51], [212, 183], [-52, 270], [-155, 106], [205, 228], [-170, -7], [-295, -128], [-85, -131], [-219, 131], [-392, -67], [-407, 142], [-117, 238], [-351, 343], [390, 247], [620, 289], [228, 0], [-38, -295], [586, 22], [-225, 366], [-342, 226], [-197, 295], [-267, 252], [-381, 187], [155, 309], [493, 19], [350, 270], [66, 287], [284, 281], [271, 68], [526, 262], [256, -40], [427, 315], [421, -124], [201, -266], [123, 114], [469, -35], [-16, -136], [425, -101], [283, 59], [585, -186], [534, -56], [214, -77], [370, 96], [421, -177], [302, -83], [518, -142], [438, -284], [289, -55], [244, 247], [336, 184], [413, -72], [416, 259], [455, 148], [191, -245], [207, 138], [62, 278], [192, -63], [470, -530], [369, 401], [38, -448], [341, 96], [105, 173], [337, -34], [424, -248], [650, -217], [383, -100], [272, 38], [375, -300], [-391, -293], [502, -127], [750, 70], [236, 103], [296, -354], [302, 299], [-283, 251], [179, 202], [338, 27], [223, 59], [224, -141], [279, -321], [310, 47], [491, -266], [431, 94], [405, -14], [-32, 367], [247, 103], [431, -200], [-2, -559], [177, 471], [223, -16], [126, 594], [-298, 364], [-324, 239], [22, 653], [329, 429], [366, -95], [281, -261], [378, -666], [-247, -290], [517, -120]], [[18287, 93781], [-139, -277], [618, 179], [386, -298], [314, 302], [254, -194], [227, -580], [140, 244], [-197, 606], [244, 86], [276, -94], [311, -239], [175, -575], [86, -417], [466, -293], [502, -279], [-31, -260], [-456, -48], [178, -227], [-94, -217], [-503, 93], [-478, 160], [-322, -36], [-522, -201], [-824, -103], [-374, -41], [-151, 279], [-379, 161], [-246, -66], [-343, 468], [185, 62], [429, 101], [392, -26], [362, 103], [-537, 138], [-594, -47], [-394, 12], [-146, 217], [644, 237], [-428, -9], [-485, 156], [233, 443], [193, 235], [744, 359], [284, -114]], [[20972, 93958], [-244, -390], [-434, 413], [95, 83], [372, 24], [211, -130]], [[28794, 93770], [25, -163], [-296, 17], [-299, 13], [-304, -80], [-80, 36], [-306, 313], [12, 213], [133, 39], [636, -63], [479, -325]], [[25955, 93803], [219, -369], [256, 477], [704, 242], [477, -611], [-42, -387], [550, 172], [263, 235], [616, -299], [383, -282], [36, -258], [515, 134], [290, -376], [670, -234], [242, -238], [263, -553], [-510, -275], [654, -386], [441, -130], [400, -543], [437, -39], [-87, -414], [-487, -687], [-342, 253], [-437, 568], [-359, -74], [-35, -338], [292, -344], [377, -272], [114, -157], [181, -584], [-96, -425], [-350, 160], [-697, 473], [393, -509], [289, -357], [45, -206], [-753, 236], [-596, 343], [-337, 287], [97, 167], [-414, 304], [-405, 286], [5, -171], [-803, -94], [-235, 203], [183, 435], [522, 10], [571, 76], [-92, 211], [96, 294], [360, 576], [-77, 261], [-107, 203], [-425, 286], [-563, 201], [178, 150], [-294, 367], [-245, 34], [-219, 201], [-149, -175], [-503, -76], [-1011, 132], [-588, 174], [-450, 89], [-231, 207], [290, 270], [-394, 2], [-88, 599], [213, 528], [286, 241], [717, 158], [-204, -382]], [[22123, 94208], [331, -124], [496, 75], [72, -172], [-259, -283], [420, -254], [-50, -532], [-455, -229], [-268, 50], [-192, 225], [-690, 456], [5, 189], [567, -73], [-306, 386], [329, 286]], [[89889, 93835], [-421, -4], [-569, 66], [-49, 31], [263, 234], [348, 54], [394, -226], [34, -155]], [[24112, 93575], [-298, -442], [-317, 22], [-173, 519], [4, 294], [145, 251], [276, 161], [579, -20], [530, -144], [-415, -526], [-331, -115]], [[16539, 92764], [-731, -294], [-147, 259], [-641, 312], [93, 193], [218, 489], [241, 388], [-272, 362], [939, 93], [397, -123], [709, -33], [270, -171], [298, -249], [-349, -149], [-681, -415], [-344, -414], [0, -248]], [[91869, 94941], [-321, -234], [-444, 53], [-516, 233], [66, 192], [518, -89], [697, -155]], [[23996, 94879], [-151, -229], [-403, 44], [-337, 155], [148, 266], [399, 159], [243, -208], [101, -187]], [[90301, 95224], [-219, -439], [-1023, 16], [-461, -139], [-550, 384], [149, 406], [366, 111], [734, -26], [1004, -313]], [[22639, 95907], [212, -273], [9, -303], [-127, -440], [-458, -60], [-298, 94], [5, 345], [-455, -46], [-18, 457], [299, -18], [419, 201], [390, -34], [22, 77]], [[19941, 95601], [109, -210], [247, 99], [291, -26], [49, -289], [-169, -281], [-940, -91], [-701, -256], [-423, -14], [-35, 193], [577, 261], [-1255, -70], [-389, 106], [379, 577], [262, 165], [782, -199], [493, -350], [485, -45], [-397, 565], [255, 215], [286, -68], [94, -282]], [[65981, 92363], [-164, -52], [-907, 77], [-74, 262], [-503, 158], [-40, 320], [284, 126], [-10, 323], [551, 503], [-255, 73], [665, 518], [-75, 268], [621, 312], [917, 380], [925, 110], [475, 220], [541, 76], [193, -233], [-187, -184], [-984, -293], [-848, -282], [-863, -562], [-414, -577], [-435, -568], [56, -491], [531, -484]], [[23699, 96131], [308, -190], [547, 1], [240, -194], [-64, -222], [319, -134], [177, -140], [374, -26], [406, -50], [441, 128], [566, 51], [451, -42], [298, -223], [62, -244], [-174, -157], [-414, -127], [-355, 72], [-797, -91], [-570, -11], [-449, 73], [-738, 190], [-96, 325], [-34, 293], [-279, 258], [-574, 72], [-322, 183], [104, 242], [573, -37]], [[17722, 96454], [-38, -454], [-214, -205], [-259, -29], [-517, -252], [-444, -91], [-377, 128], [472, 442], [570, 383], [426, -9], [381, 87]], [[63641, 74970], [141, -419], [130, -28], [85, -159], [-228, -47], [-49, -459], [-47, -207], [-102, -138], [7, -293], [88, -436], [263, -123], [193, -296], [395, -102], [434, 156], [27, 139], [-52, 417], [40, 618], [-216, 200], [71, 405], [-184, 34], [61, 498], [262, -145], [244, 189], [-202, 355], [-80, 338], [-224, -151], [-28, -433], [-87, 383], [-15, 144], [68, 246], [-53, 206], [-322, 202], [-125, 530], [-154, 150], [-9, 192], [270, -56], [11, 432], [236, 96], [243, -88], [50, 576], [-50, 365], [-278, -28], [-236, 144], [-321, -260], [-259, -124], [-127, -350], [-269, -97], [-276, -610], [252, -561], [-27, -398], [303, -696], [146, -311]], [[0, 88971], [99997, -3], [-357, -260], [-360, 44], [250, -315], [166, -487], [128, -159], [32, -244], [-71, -157], [-518, 129], [-777, -445], [-247, -69], [-425, -415], [-403, -362], [-102, -269], [-397, 409], [-724, -464], [-126, 220], [-268, -254], [-371, 81], [-90, -388], [-333, -572], [10, -239], [316, -132], [-37, -860], [-258, -22], [-119, -494], [116, -255], [-486, -301], [-96, -675], [-415, -144], [-83, -600], [-400, -551], [-103, 407], [-119, 862], [-155, 1313], [134, 819], [234, 353], [15, 276], [431, 132], [496, 744], [479, 608], [499, 471], [223, 833], [-337, -50], [-167, -487], [-705, -648], [-227, 726], [-717, -201], [-696, -990], [230, -362], [-620, -154], [-430, -61], [20, 427], [-431, 90], [-344, -291], [-850, 102], [-913, -175], [-900, -1153], [-1065, -1394], [438, -74], [136, -370], [270, -132], [178, 296], [305, -39], [401, -650], [9, -502], [-217, -591], [-23, -705], [-126, -945], [-418, -855], [-94, -409], [-377, -688], [-374, -682], [-179, -349], [-370, -346], [-175, -8], [-175, 287], [-373, -432], [-43, -197], [-106, 36], [-120, -201], [-83, -201], [10, -424], [-143, -130], [-50, -105], [-104, -174], [-185, -97], [-121, -159], [-9, -256], [-32, -65], [111, -96], [157, -259], [240, -697], [68, -383], [3, -681], [-105, -325], [-252, -113], [-222, -245], [-250, -51], [-31, 322], [52, 443], [-123, 615], [206, 99], [-190, 506], [-135, 113], [-34, -112], [-81, -49], [-10, 112], [-72, 54], [-75, 94], [77, 260], [65, 69], [-25, 108], [71, 319], [-18, 97], [-163, 64], [-131, 158], [-388, -171], [-204, -277], [-300, -161], [148, 274], [-58, 230], [220, 397], [-147, 310], [-242, -209], [-314, -411], [-171, -381], [-272, -29], [-142, -275], [147, -400], [227, -97], [9, -265], [220, -172], [311, 421], [247, -230], [179, -15], [46, -310], [-394, -165], [-130, -319], [-270, -296], [-142, -414], [299, -324], [109, -582], [169, -541], [189, -454], [-5, -439], [-174, -161], [66, -315], [164, -184], [-43, -481], [-71, -468], [-155, -53], [-203, -640], [-225, -775], [-258, -705], [-382, -545], [-386, -498], [-313, -68], [-170, -262], [-96, 192], [-157, -294], [-388, -296], [-294, -90], [-95, -624], [-154, -35], [-73, 429], [66, 228], [-373, 190], [-131, -97], [-371, -505], [-231, -558], [-61, -410], [212, -623], [260, -772], [252, -365], [169, -475], [127, -1093], [-37, -1039], [-232, -389], [-318, -381], [-227, -492], [-346, -550], [-101, 378], [78, 401], [-206, 335], [-233, 87], [-112, 307], [-141, 611], [-249, 271], [-238, -11], [41, 464], [-245, -3], [-22, -650], [-150, -863], [-90, -522], [19, -428], [181, -18], [113, -539], [50, -512], [155, -338], [168, -69], [144, -306], [64, -56], [164, -356], [116, -396], [16, -398], [-29, -269], [27, -203], [20, -349], [98, -163], [109, -523], [-5, -199], [-197, -40], [-263, 438], [-329, 469], [-32, 301], [-161, 395], [-38, 489], [-100, 322], [30, 431], [-61, 250], [-110, 227], [-47, 292], [-148, 334], [-135, 280], [-45, -347], [-53, 328], [30, 369], [82, 566], [-27, 439], [86, 452], [-94, 350], [23, 644], [-113, 306], [-90, 707], [-50, 746], [-121, 490], [-183, -297], [-315, -421], [-156, 53], [-172, 138], [96, 732], [-58, 554], [-218, 681], [34, 213], [-163, 76], [-197, 481], [-79, 309], [-16, 301], [-53, 284], [-116, 344], [-256, 23], [25, -243], [-87, -329], [-118, 120], [-41, -108], [-78, 65], [-108, 53], [-39, -216], [-189, 7], [-343, -122], [16, -445], [-148, -349], [-400, -398], [-311, -695], [-209, -373], [-276, -386], [-1, -272], [-138, -146], [-250, -212], [-130, -31], [-84, -450], [58, -769], [15, -490], [-118, -561], [-1, -1004], [-144, -29], [-126, -450], [84, -195], [-253, -167], [-93, -402], [-112, -170], [-263, 552], [-128, 827], [-107, 596], [-97, 279], [-148, 568], [-69, 739], [-48, 369], [-253, 811], [-115, 1145], [-83, 756], [1, 716], [-54, 553], [-404, -353], [-196, 70], [-362, 716], [133, 214], [-82, 232], [-326, 501], [-203, 150], [-83, 425], [-215, 449], [-512, -111], [-451, -11], [-391, -83], [-523, 179], [-302, 136], [-314, 76], [-118, 725], [-133, 105], [-214, -106], [-280, -286], [-339, 196], [-281, 454], [-267, 168], [-186, 561], [-205, 788], [-149, -96], [-177, 196], [-103, -231], [-165, 29], [58, -261], [-25, -135], [89, -445], [109, -510], [137, -135], [47, -207], [190, -248], [16, -244], [-27, -197], [35, -199], [80, -165], [37, -194], [41, -145], [-18, 430], [75, 310], [76, 64], [84, -186], [5, -345], [-61, -348], [53, -226], [49, 29], [11, -162], [217, 93], [230, -15], [168, -18], [190, 400], [207, 379], [176, 364], [80, 201], [35, -51], [-26, -244], [-37, -108], [38, -466], [125, -404], [155, -214], [204, -78], [164, -107], [125, -339], [75, -196], [100, -75], [-1, -132], [-101, -352], [-44, -166], [-117, -189], [-104, -404], [-126, 31], [-58, -141], [-44, -300], [34, -395], [-26, -72], [-128, 2], [-174, -221], [-27, -288], [-63, -125], [-173, 5], [-109, -149], [1, -239], [-134, -164], [-153, 56], [-186, -199], [-128, -33], [-201, -159], [-54, -263], [-6, -201], [-277, -249], [-444, -276], [-249, -417], [-122, -32], [-83, 34], [-163, -245], [-177, -113], [-233, -31], [-70, -34], [-61, -156], [-73, -43], [-42, -150], [-138, 13], [-89, -80], [-192, 30], [-72, 345], [8, 323], [-46, 174], [-54, 437], [-80, 243], [56, 29], [-29, 270], [34, 114], [-12, 257], [-36, 253], [-84, 177], [-22, 236], [-143, 212], [-148, 495], [-79, 482], [-192, 406], [-124, 97], [-184, 563], [-32, 411], [12, 350], [-159, 655], [-130, 231], [-150, 122], [-92, 339], [15, 133], [-77, 307], [-81, 131], [-108, 440], [-170, 476], [-141, 406], [-139, -3], [44, 325], [12, 206], [34, 236], [-9, 86], [-78, -238], [-60, -446], [-75, -308], [-65, -103], [-93, 191], [-125, 263], [-198, 847], [-29, -53], [115, -624], [171, -594], [210, -920], [102, -321], [90, -334], [249, -654], [-55, -103], [9, -384], [323, -530], [49, -121], [90, -580], [-61, -107], [40, -608], [102, -706], [106, -145], [152, -219], [161, -683], [77, -543], [152, -288], [379, -558], [154, -336], [151, -341], [87, -203], [136, -178], [66, -183], [-9, -245], [-158, -142], [119, -161], [91, -109], [54, -244], [125, -248], [138, -2], [262, 151], [302, 70], [245, 184], [138, 39], [99, 108], [158, 20], [89, 12], [128, 88], [147, 59], [132, 202], [105, 2], [6, -163], [-25, -344], [1, -310], [-59, -214], [-78, -639], [-134, -659], [-172, -755], [-238, -866], [-237, -661], [-327, -806], [-278, -479], [-415, -586], [-259, -450], [-304, -715], [-64, -312], [-63, -140], [-195, -236], [-68, -246], [-104, -44], [-40, -416], [-89, -238], [-54, -393], [-112, -195], [-128, -728], [16, -335], [178, -216], [8, -153], [-76, -357], [16, -180], [-18, -282], [97, -370], [115, -583], [101, -129], [45, -265], [-11, -588], [34, -519], [11, -923], [49, -290], [-83, -422], [-108, -410], [-177, -366], [-254, -225], [-313, -287], [-313, -634], [-107, -108], [-194, -420], [-115, -136], [-23, -421], [132, -448], [54, -346], [4, -177], [49, 29], [-8, -579], [-45, -274], [65, -102], [-41, -246], [-116, -210], [-229, -199], [-334, -320], [-122, -219], [24, -248], [71, -40], [-24, -311], [-70, -430], [-32, -491], [-72, -267], [-190, -298], [-54, -86], [-118, -300], [-77, -303], [-158, -424], [-314, -609], [-196, -355], [-209, -269], [-291, -229], [-141, -31], [-36, -164], [-169, 88], [-138, -113], [-301, 114], [-168, -72], [-115, 31], [-286, -233], [-238, -94], [-171, -223], [-127, -14], [-117, 210], [-94, 11], [-120, 264], [-13, -82], [-37, 159], [2, 346], [-90, 396], [89, 108], [-7, 453], [-182, 553], [-139, 501], [-1, 1], [-199, 768], [-207, 446], [-108, 432], [-62, 575], [-68, 428], [-93, 910], [-7, 707], [-35, 322], [-108, 243], [-144, 489], [-146, 708], [-60, 371], [-226, 577], [-17, 453], [-26, 372], [38, 519], [96, 541], [15, 254], [90, 532], [66, 243], [159, 386], [90, 263], [29, 438], [-15, 335], [-83, 211], [-74, 358], [-68, 355], [15, 122], [85, 235], [-84, 570], [-57, 396], [-139, 374], [26, 115], [-39, 183], [-74, 444], [-228, 626], [-285, 596], [-184, 488], [-169, 610], [9, 196], [61, 189], [67, 430], [56, 438], [-52, 90], [96, 663], [40, 467], [-108, 390], [-127, 100], [-56, 265], [-71, 85], [3, 163], [-289, -213], [-105, 32], [-107, -133], [-222, 13], [-149, 370], [-91, 427], [-197, 390], [-209, -8], [-245, 1], [-229, -69], [-224, -126], [-436, -346], [-154, -203], [-250, -171], [-248, 168], [-126, -7], [-194, 116], [-178, -7], [-329, -103], [-193, -170], [-275, -217], [-54, 15], [-73, -5], [-286, 282], [-252, 450], [-237, 323], [-187, 381], [-75, 44], [-200, 238], [-144, 316], [-49, 216], [-34, 437], [-122, 349], [-108, 232], [-71, 76], [-69, 118], [-32, 261], [-41, 130], [-80, 97], [-149, 247], [-117, 39], [-63, 166], [1, 90], [-84, 125], [-18, 127], [-46, 453], [36, 262], [-115, 460], [-138, 210], [122, 112], [134, 415], [66, 304], [-24, 318], [78, 291], [34, 557], [-30, 583], [-34, 294], [28, 295], [-72, 281], [-146, 255], [12, 249], [13, 274], [106, 161], [91, 308], [-18, 200], [96, 417], [155, 376], [93, 95], [74, 344], [6, 315], [100, 365], [185, 216], [177, 603], [144, 235], [259, 66], [219, 403], [139, 158], [232, 493], [-70, 735], [106, 508], [37, 312], [179, 399], [278, 270], [206, 244], [186, 612], [87, 362], [205, -2], [167, -251], [264, 41], [288, -131], [121, -6], [267, 323], [300, 102], [175, 244], [268, 180], [471, 105], [459, 48], [140, -87], [262, 232], [297, 5], [113, -137], [190, 35], [302, 239], [195, -71], [-9, -299], [236, 217], [20, -113], [-139, -289], [-2, -274], [96, -147], [-36, -511], [-183, -297], [53, -322], [143, -10], [70, -281], [106, -92], [326, -204], [117, 51], [232, -98], [368, -264], [130, -526], [250, -114], [391, -248], [296, -293], [136, 153], [133, 272], [-65, 452], [87, 288], [200, 277], [192, 80], [375, -121], [95, -264], [104, -2], [88, -101], [276, -69], [68, -196], [369, 10], [268, -156], [275, -175], [129, -92], [214, 188], [114, 169], [245, 49], [198, -75], [75, -293], [65, 193], [222, -140], [217, -33], [137, 149], [80, 194], [-19, 34], [74, 276], [56, 446], [40, 149], [8, 6], [99, 482], [138, 416], [5, 21], [-26, 452], [68, 243], [-102, 268], [105, 222], [-169, -51], [-233, 136], [-191, -340], [-421, -66], [-225, 317], [-300, 20], [-64, -245], [-192, -71], [-268, 315], [-303, -10], [-165, 587], [-203, 328], [135, 459], [-176, 283], [308, 565], [428, 23], [117, 449], [529, -78], [334, 383], [324, 167], [459, 13], [485, -416], [399, -229], [323, 91], [239, -53], [328, 309], [42, 252], [-70, 403], [-160, 218], [-154, 68], [-102, 181], [-354, 499], [-317, 223], [-240, 347], [202, 95], [231, 494], [-156, 234], [410, 241], [-8, 129], [-249, -95], [-222, -48], [-185, -191], [-260, -31], [-239, -220], [16, -368], [136, -142], [284, 35], [-55, -210], [-304, -103], [-377, -342], [-154, 121], [61, 277], [-304, 173], [50, 113], [265, 197], [-80, 135], [-432, 149], [-19, 221], [-257, -73], [-103, -325], [-215, -437], [6, -152], [-135, -128], [-84, 56], [-78, -713], [-144, -245], [-101, -422], [89, -337], [33, -228], [243, -190], [-51, -145], [-330, -33], [-118, -182], [-232, -319], [-87, 275], [3, 122], [-169, 17], [-145, 56], [-336, -154], [192, -332], [-141, -96], [-154, 0], [-147, 304], [-52, -130], [62, -353], [139, -277], [-105, -130], [155, -272], [137, -171], [4, -334], [-257, 157], [82, -302], [-176, -62], [105, -521], [-184, -7], [-228, 257], [-104, 472], [-49, 393], [-108, 272], [-143, 337], [-18, 168], [-48, 41], [-5, 130], [-154, 199], [-24, 281], [23, 403], [38, 184], [-46, 93], [-59, 46], [-78, 192], [-120, 118], [-261, 218], [-161, 213], [-254, 176], [-233, 435], [56, 44], [-127, 248], [-5, 200], [-179, 93], [-85, -255], [-82, 198], [6, 205], [10, 9], [62, 54], [-221, 86], [-226, -210], [15, -293], [-34, -168], [91, -301], [261, -298], [140, -488], [309, -476], [217, 3], [68, -130], [-78, -118], [249, -213], [204, -179], [238, -308], [29, -111], [-52, -211], [-154, 276], [-242, 97], [-116, -382], [200, -219], [-33, -309], [-116, -35], [-148, -506], [-116, -46], [1, 181], [57, 317], [60, 126], [-108, 342], [-85, 298], [-115, 74], [-82, 255], [-179, 107], [-120, 238], [-206, 38], [-217, 267], [-254, 384], [-189, 341], [-86, 584], [-138, 68], [-226, 195], [-128, -80], [-161, -274], [-115, -43], [-252, -334], [-548, 160], [-404, -192], [-32, -355], [15, -344], [-263, -393], [-356, -125], [-25, -199], [-171, -327], [-107, -481], [108, -338], [-160, -263], [-60, -384], [-210, -118], [-197, -455], [-352, -8], [-265, 11], [-174, -209], [-106, -223], [-136, 49], [-103, 199], [-79, 340], [-259, 92], [-112, -153], [-146, 83], [-143, -65], [42, 462], [-26, 363], [-124, 55], [-67, 224], [22, 386], [111, 215], [20, 239], [58, 355], [-6, 250], [-56, 212], [-12, 200], [14, 420], [-114, 257], [393, 426], [340, -107], [373, 4], [296, -101], [230, 31], [449, -19], [144, 354], [53, 1177], [-287, 620], [-205, 299], [-424, 228], [-28, 430], [360, 129], [466, -152], [-88, 669], [263, -254], [646, 461], [84, 484], [243, 119], [222, 117], [143, 162], [244, 870], [380, 247], [231, -17], [54, 125], [232, 32], [52, -130], [188, 291], [-63, 222], [-13, 335], [-113, 328], [-8, 604], [46, 159], [80, 178], [244, 36], [98, 163], [223, 167], [-9, -304], [-82, -192], [33, -166], [151, -89], [-68, -223], [-83, 64], [-200, -425], [76, -288], [4, -228], [281, -138], [-3, -210], [283, 111], [156, 162], [313, -233], [132, -189], [189, 174], [434, 273], [350, 200], [277, -100], [21, -144], [268, -7], [63, 260], [383, 191], [-59, 497], [10, 445], [136, 371], [262, 202], [221, -442], [223, 12], [53, 453], [32, 349], [-102, -75], [-176, 210], [-24, 340], [351, 164], [350, 86], [301, -97], [287, 17], [316, 327], [-291, 280], [-504, -47], [-489, -216], [-452, -125], [-161, 322], [-269, 195], [62, 581], [-135, 534], [133, 344], [252, 371], [635, 640], [185, 124], [-28, 250], [-387, 279], [-478, -167], [-269, -413], [43, -361], [-441, -475], [-537, -509], [-202, -832], [198, -416], [265, -328], [-255, -666], [-289, -138], [-106, -992], [-157, -554], [-337, 57], [-158, -468], [-321, -27], [-89, 558], [-232, 671], [-211, 835], [-187, 363], [-548, -684], [-370, -138], [-385, 301], [-99, 635], [-88, 1364], [256, 380], [733, 496], [549, 609], [508, 824], [668, 1141], [465, 444], [763, 741], [610, 259], [457, -31], [423, 489], [506, -26], [499, 118], [869, -433], [-358, -158], [305, -371], [286, 206], [456, -358], [761, -140], [1050, -668], [213, -281], [18, -393], [-308, -311], [-454, -157], [-1240, 449], [-204, -75], [453, -433], [36, -878], [358, -180], [217, -153], [36, 286], [-174, 263], [183, 215], [672, -368], [234, 144], [-187, 433], [647, 578], [256, -34], [260, -206], [161, 406], [-231, 352], [136, 353], [-204, 367], [777, -190], [158, -331], [-351, -73], [2, -328], [218, -203], [429, 128], [68, 377], [581, 282], [969, 507], [209, -29], [-273, -359], [344, -61], [199, 202], [521, 16], [412, 245], [317, -356], [315, 391], [-291, 343], [145, 195], [820, -179], [385, -185], [1006, -675], [186, 309], [-282, 313], [-8, 125], [-335, 58], [92, 280], [-149, 461], [-8, 189], [512, 535], [182, 537], [207, 116], [735, -156], [58, -328], [-263, -479], [173, -189], [89, -413], [-63, -809], [307, -362], [-120, -395], [-544, -839], [318, -87], [110, 213], [306, 151], [74, 293], [240, 281], [-162, 336], [130, 390], [-304, 49], [-67, 328], [222, 594], [-361, 481], [497, 398], [-64, 421], [139, 13], [145, -328], [-109, -570], [297, -108], [-127, 426], [465, 233], [577, 31], [513, -337], [-247, 492], [-28, 630], [484, 119], [668, -26], [602, 77], [-226, 309], [321, 388], [319, 16], [540, 293], [734, 79], [93, 162], [729, 55], [227, -133], [624, 314], [510, -10], [77, 255], [265, 252], [656, 242], [476, -191], [-378, -146], [629, -90], [75, -292], [254, 143], [812, -7], [626, -289], [223, -221], [-69, -307], [-307, -175], [-730, -328], [-209, -175], [345, -83], [410, -149], [250, 112], [142, -379], [122, 153], [444, 93], [892, -97], [67, -276], [1162, -88], [15, 451], [590, -103], [443, 3], [449, -312], [128, -378], [-165, -247], [349, -465], [437, -240], [268, 620], [446, -266], [473, 159], [538, -182], [204, 166], [455, -83], [-201, 549], [367, 256], [2509, -384], [236, -351], [727, -451], [1122, 112], [553, -98], [231, -244], [-33, -432], [342, -168], [372, 121], [492, 15], [525, -116], [526, 66], [484, -526], [344, 189], [-224, 378], [123, 263], [886, -166], [578, 36], [799, -282], [-99610, -258]], [[23933, 96380], [-126, -17], [-521, 38], [-74, 165], [559, -9], [195, -109], [-33, -68]], [[19392, 96485], [-518, -170], [-411, 191], [224, 188], [406, 60], [392, -92], [-93, -177]], [[56867, 96577], [-620, -241], [-490, 137], [191, 152], [-167, 189], [575, 119], [110, -222], [401, -134]], [[19538, 97019], [-339, -115], [-461, 1], [5, 84], [285, 177], [149, -27], [361, -120]], [[23380, 96697], [-411, -122], [-226, 138], [-119, 221], [-22, 245], [360, -24], [162, -39], [332, -205], [-76, -214]], [[22205, 96856], [108, -247], [-453, 66], [-457, 192], [-619, 21], [268, 176], [-335, 142], [-21, 227], [546, -81], [751, -215], [212, -281]], [[79187, 96845], [-1566, -228], [507, 776], [229, 66], [208, -38], [704, -336], [-82, -240]], [[55069, 97669], [915, -440], [-699, -233], [-155, -435], [-243, -111], [-132, -490], [-335, -23], [-598, 361], [252, 210], [-416, 170], [-541, 499], [-216, 463], [757, 212], [152, -207], [396, 8], [105, 202], [408, 20], [350, -206]], [[57068, 98086], [545, -207], [-412, -318], [-806, -70], [-819, 98], [-50, 163], [-398, 11], [-304, 271], [858, 165], [403, -142], [281, 177], [702, -148]], [[64204, 98169], [-373, -78], [-250, -45], [-39, -97], [-324, -98], [-301, 140], [158, 185], [-618, 18], [542, 107], [422, 8], [57, -160], [159, 142], [262, 97], [412, -129], [-107, -90]], [[77760, 97184], [-606, -73], [-773, 170], [-462, 226], [-213, 423], [-379, 117], [722, 404], [600, 133], [540, -297], [640, -572], [-69, -531]], [[25828, 97644], [334, -190], [-381, -176], [-513, -445], [-492, -42], [-575, 76], [-299, 240], [4, 215], [220, 157], [-508, -4], [-306, 196], [-176, 268], [193, 262], [192, 180], [285, 42], [-122, 135], [646, 30], [355, -315], [468, -127], [455, -112], [220, -390]], [[30972, 99681], [742, -47], [597, -75], [508, -161], [-12, -157], [-678, -257], [-672, -119], [-251, -133], [605, 3], [-656, -358], [-452, -167], [-476, -483], [-573, -98], [-177, -120], [-841, -64], [383, -74], [-192, -105], [230, -292], [-264, -202], [-429, -167], [-132, -232], [-388, -176], [39, -134], [475, 23], [6, -144], [-742, -355], [-726, 163], [-816, -91], [-414, 71], [-525, 31], [-35, 284], [514, 133], [-137, 427], [170, 41], [742, -255], [-379, 379], [-450, 113], [225, 229], [492, 141], [79, 206], [-392, 231], [-118, 304], [759, -26], [220, -64], [433, 216], [-625, 68], [-972, -38], [-491, 201], [-232, 239], [-324, 173], [-61, 202], [413, 112], [324, 19], [545, 96], [409, 220], [344, -30], [300, -166], [211, 319], [367, 95], [498, 65], [849, 24], [148, -63], [802, 100], [601, -38], [602, -37]], [[42472, 99925], [1737, -469], [-513, -227], [-1062, -26], [-1496, -58], [140, -105], [984, 65], [836, -204], [540, 181], [231, -212], [-305, -344], [707, 220], [1348, 229], [833, -114], [156, -253], [-1132, -420], [-157, -136], [-888, -102], [643, -28], [-324, -431], [-224, -383], [9, -658], [333, -386], [-434, -24], [-457, -187], [513, -313], [65, -502], [-297, -55], [360, -508], [-617, -42], [322, -241], [-91, -208], [-391, -91], [-388, -2], [348, -400], [4, -263], [-549, 244], [-143, -158], [375, -148], [364, -361], [105, -476], [-495, -114], [-214, 228], [-344, 340], [95, -401], [-322, -311], [732, -25], [383, -32], [-745, -515], [-755, -466], [-813, -204], [-306, -2], [-288, -228], [-386, -624], [-597, -414], [-192, -24], [-370, -145], [-399, -138], [-238, -365], [-4, -415], [-141, -388], [-453, -472], [112, -462], [-125, -488], [-142, -577], [-391, -36], [-410, 482], [-556, 3], [-269, 324], [-186, 577], [-481, 735], [-141, 385], [-38, 530], [-384, 546], [100, 435], [-186, 208], [275, 691], [418, 220], [110, 247], [58, 461], [-318, -209], [-151, -88], [-249, -84], [-341, 193], [-19, 401], [109, 314], [258, 9], [567, -157], [-478, 375], [-249, 202], [-276, -83], [-232, 147], [310, 550], [-169, 220], [-220, 409], [-335, 626], [-353, 230], [3, 247], [-745, 346], [-590, 43], [-743, -24], [-677, -44], [-323, 188], [-482, 372], [729, 186], [559, 31], [-1188, 154], [-627, 241], [39, 229], [1051, 285], [1018, 284], [107, 214], [-750, 213], [243, 235], [961, 413], [404, 63], [-115, 265], [658, 156], [854, 93], [853, 5], [303, -184], [737, 325], [663, -221], [390, -46], [577, -192], [-660, 318], [38, 253], [932, 353], [975, -27], [354, 218], [982, 57], [2219, -74]]], bbox: [-180, -85.60903777459777, 180, 83.64513000000002], transform: { scale: [0.0036000360003600037, 0.0016925586033320111], translate: [-180, -85.60903777459777] } };
var land = feature_default(land_110m_default, land_110m_default.objects.land).features[0].geometry.coordinates;
var export_calculateBAV = import_bav.calculateBAV;
var export_calculateDigBala = import_shadbala.calculateDigBala;
var export_calculateShadbala = import_shadbala.calculateShadbala;
var export_calculateVarga = import_varga.calculateVarga;

