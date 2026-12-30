// Kalenderberechnung, übertragen aus Mondblatt/Kern. Ein Tag ist überall seine julianische Tageszahl (JDN),
// damit keine Zeitumstellung und keine Zeitzone ihn verschieben kann.
import { MONDJAHRE } from "./mondjahre.js";
import { VORHABEN, TAGESARTEN, TIERE, TIERE_GENITIV, TIERE_ARTIKEL, GEISTER, ABSCHNITTE, MONDHAEUSER, MONATE, WOCHENTAGE } from "./begriffe.js";

const div = (a, b) => Math.floor(a / b), mod = (a, b) => ((a % b) + b) % b;

// MARK: Tage

export function jdn(jahr, monat, tag) {
  const a = div(14 - monat, 12), j = jahr + 4800 - a, m = monat + 12 * a - 3;
  return tag + div(153 * m + 2, 5) + 365 * j + div(j, 4) - div(j, 100) + div(j, 400) - 32045;
}

export function datum(n) {
  const a = n + 32044, b = div(4 * a + 3, 146097), c = a - div(146097 * b, 4);
  const d = div(4 * c + 3, 1461), e = c - div(1461 * d, 4), m = div(5 * e + 2, 153);
  const jahr = 100 * b + d - 4800 + div(m, 10), monat = m + 3 - 12 * div(m, 10), tag = e - div(153 * m + 2, 5) + 1;
  const wochentag = n % 7; // 0 = Montag
  return { jdn: n, jahr, monat, tag, wochentag, monatsname: MONATE[monat - 1], wochentagname: WOCHENTAGE[wochentag] };
}

export const heute = () => { const d = new Date(); return jdn(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
export const iso = n => { const d = datum(n); return `${String(d.jahr).padStart(4, "0")}-${String(d.monat).padStart(2, "0")}-${String(d.tag).padStart(2, "0")}`; };
export const lang = n => { const d = datum(n); return `${d.wochentagname}, ${d.tag}. ${d.monatsname} ${d.jahr}`; };
export const kurz = n => { const d = datum(n); return `${d.tag}. ${d.monatsname}`; };

/** Liest JJJJ-MM-TT und lehnt unmögliche Daten wie den 31. Februar ab. */
export function ausIso(s) {
  const t = String(s).split("-").map(Number);
  if (t.length !== 3 || t.some(x => !Number.isInteger(x)) || t[0] < 1950 || t[0] > 2099 || t[1] < 1 || t[1] > 12 || t[2] < 1 || t[2] > 31) return null;
  const n = jdn(...t), d = datum(n);
  return d.tag === t[2] && d.monat === t[1] ? n : null;
}
export const ERSTER_TAG = jdn(1950, 1, 1), LETZTER_TAG = jdn(2099, 12, 31);

// MARK: Himmel, maßgeblich ist die Zeit in China (UTC+8)

function sonnenlaenge(jd) {
  const t = (jd + 70 / 86400 - 2451545) / 36525, r = Math.PI / 180;
  const m = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * r;
  const mitte = (1.914602 - 0.004817 * t) * Math.sin(m) + (0.019993 - 0.000101 * t) * Math.sin(2 * m) + 0.000289 * Math.sin(3 * m);
  return mod(280.46646 + 36000.76983 * t + 0.0003032 * t * t + mitte - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * t) * r), 360);
}
const laengeAmTagesende = n => sonnenlaenge(n + 0.5 - 8 / 24);

/** Der Solarabschnitt, der an diesem Tag beginnt, sonst null. */
function solarabschnitt(n) {
  const ende = Math.floor(laengeAmTagesende(n) / 15);
  return ende === Math.floor(laengeAmTagesende(n - 1) / 15) ? null : ende;
}

function monddatum(n) {
  let i = datum(n).jahr - 1949;
  if (n < MONDJAHRE[i][0]) i--;
  const [beginn, schalt, laengen] = MONDJAHRE[i];
  let rest = n - beginn, k = 0;
  while (rest >= 29 + +laengen[k]) rest -= 29 + +laengen[k++];
  // Der Schaltmonat folgt auf den gleichnamigen Monat und verschiebt alle späteren.
  return { jahr: i + 1949, monat: schalt && k >= schalt ? k : k + 1, tag: rest + 1, schaltmonat: !!schalt && k === schalt };
}

// MARK: Almanach

export const STAEMME = [..."甲乙丙丁戊己庚辛壬癸"], ZWEIGE = [..."子丑寅卯辰巳午未申酉戌亥"], ELEMENTE = ["Holz", "Feuer", "Erde", "Metall", "Wasser"];
const MONDMONATE = [..."正二三四五六七八九十冬腊"], ZIFFERN = [..."一二三四五六七八九十"], GUTE = [0, 1, 4, 5, 7, 10];
const FESTE = { "1-1": ["Frühlingsfest", "春节"], "1-15": ["Laternenfest", "元宵"], "2-2": ["Der Drache hebt den Kopf", "龙抬头"], "5-5": ["Drachenbootfest", "端午"],
  "7-7": ["Fest der Liebenden", "七夕"], "7-15": ["Geisterfest", "中元"], "8-15": ["Mondfest", "中秋"], "9-9": ["Doppelneun-Fest", "重阳"], "12-8": ["Laba-Fest", "腊八"] };

/** Zahl von 1 bis 99 in chinesischen Zeichen. */
export const zahl = n => n <= 10 ? ZIFFERN[n - 1] : (n < 20 ? "" : ZIFFERN[div(n, 10) - 1]) + "十" + (n % 10 ? ZIFFERN[n % 10 - 1] : "");
export const jahrDes = i => `Jahr ${TIERE_ARTIKEL[i]} ${TIERE_GENITIV[i]}`;

function mondtagZeichen(t) {
  if (t <= 10) return "初" + ZIFFERN[t - 1];
  if (t === 20) return "二十";
  if (t === 30) return "三十";
  return t < 20 ? "十" + ZIFFERN[t - 11] : "廿" + ZIFFERN[t - 21];
}

function fest(m, n) {
  if (m.monat === 12 && m.tag >= 29) {
    const morgen = monddatum(n + 1);
    if (morgen.monat === 1 && morgen.tag === 1) return { name: "Neujahrsabend", zeichen: "除夕" };
  }
  const f = !m.schaltmonat && FESTE[`${m.monat}-${m.tag}`];
  return f ? { name: f[0], zeichen: f[1] } : null;
}

const speicher = new Map();
/** Alles, was der Kalender über einen Tag weiß. Rein berechnet, ohne Netz und ohne KI. */
export function almanach(n) {
  let a = speicher.get(n);
  if (!a) { if (speicher.size > 4000) speicher.clear(); speicher.set(n, a = berechne(n)); }
  return a;
}

function berechne(n) {
  const d = datum(n), laenge = laengeAmTagesende(n), mond = monddatum(n), abschnitt = solarabschnitt(n);
  const zyklus = (n + 49) % 60, stamm = zyklus % 10, zweig = zyklus % 12;
  // Der Tigermonat beginnt mit dem Frühlingsanfang bei 315°, ebenso das Sonnenjahr.
  const monatszweig = (Math.floor(((laenge + 45) % 360) / 30) + 2) % 12;
  const sonnenjahr = d.monat <= 2 && laenge < 315 && laenge > 180 ? d.jahr - 1 : d.jahr;
  const geist = mod(zweig - (monatszweig % 6 * 2 + 8), 12), gelberPfad = GUTE.includes(geist);

  let hindernis = null;
  const morgen = solarabschnitt(n + 1);
  if (morgen !== null && morgen % 3 === 0) hindernis = morgen % 6 === 0 ? "Vortag einer Sonnenwende oder Tagundnachtgleiche" : "Letzter Tag der alten Jahreszeit";
  else if ((zweig + 6) % 12 === mod(sonnenjahr - 4, 12)) hindernis = "Der Tag steht gegen das Jahrestier (岁破)";

  const jahresstamm = mod(mond.jahr - 4, 10), jahrestier = mod(mond.jahr - 4, 12);
  // Der Stamm des Tigermonats folgt aus dem Sonnenjahr.
  const stammjahr = mod((d.monat <= 2 && monatszweig <= 1 ? d.jahr - 1 : d.jahr) - 4, 10);
  const monatsstamm = (stammjahr % 5 * 2 + 2 + (monatszweig + 10) % 12) % 10;
  const saeulen = [[jahresstamm, jahrestier], [monatsstamm, monatszweig], [stamm, zweig]];
  const zeichen = ([s, z]) => STAEMME[s] + ZWEIGE[z], deutsch = ([s, z]) => `${ELEMENTE[div(s, 2)]}-${TIERE[z]}`;
  const haus = MONDHAEUSER[(n + 11) % 28];

  return {
    ...d, mond, abschnitt, geist, gelberPfad, hindernis, zweig, fest: fest(mond, n),
    art: TAGESARTEN[(zweig - monatszweig + 12) % 12],
    konflikt: (zweig + 6) % 12, geistname: GEISTER[geist],
    saeule: zeichen(saeulen[2]), saeuleDeutsch: deutsch(saeulen[2]),
    saeulenZeichen: `${zeichen(saeulen[0])}年${zeichen(saeulen[1])}月${zeichen(saeulen[2])}日`,
    saeulenDeutsch: saeulen.map(deutsch).join(" · "),
    jahresname: `Jahr ${TIERE_ARTIKEL[jahrestier]} ${ELEMENTE[div(jahresstamm, 2)]}-${TIERE_GENITIV[jahrestier]}`,
    mondmonatZeichen: (mond.schaltmonat ? "闰" : "") + MONDMONATE[mond.monat - 1] + "月", mondtagZeichen: mondtagZeichen(mond.tag),
    mondtext: `${mond.tag}. Tag im ${mond.monat}. ${mond.schaltmonat ? "Schaltmonat" : "Mondmonat"}`,
    mondhaus: { zeichen: haus[0], name: haus[1] },
    freude: [["东北", "Nordost"], ["西北", "Nordwest"], ["西南", "Südwest"], ["正南", "Süd"], ["东南", "Südost"]][stamm % 5],
    reichtum: [["东北", "Nordost"], ["正西", "West"], ["正北", "Nord"], ["正东", "Ost"], ["正南", "Süd"]][div(stamm, 2)],
    // Zwölf Doppelstunden ab 子 (23 bis 1 Uhr), true heißt günstig.
    stunden: ZWEIGE.map((_, i) => GUTE.includes(mod(i - (zweig % 6 * 2 + 8), 12))),
  };
}

/** Der heutige oder nächste Solarabschnitt. */
export function naechsterAbschnitt(n) {
  for (let i = 0; ; i++) { const s = solarabschnitt(n + i); if (s !== null) return { jdn: n + i, name: ABSCHNITTE[s][0], zeichen: ABSCHNITTE[s][1] }; }
}

// MARK: Bewertung

/** tier: Tierkreiszeichen der fragenden Person (0 = Ratte) oder null. */
export function bewerte(n, v, tier = null) {
  const a = almanach(n), gut = a.art.gut.includes(v), schlecht = a.art.schlecht.includes(v), gegenMich = tier === a.konflikt;
  const gruende = [`Tagesart „${a.art.name}“ (${a.art.zeichen}) ${gut ? "begünstigt es" : schlecht ? "rät davon ab" : "sagt dazu nichts"}`];
  if (gegenMich) gruende.push(`Der Tag steht gegen dein Tierkreiszeichen ${TIERE[a.konflikt]}`);
  if (a.hindernis) gruende.push(a.hindernis);
  gruende.push(`${a.gelberPfad ? "Guter" : "Schwieriger"} Tagesgeist: ${a.geistname}`);
  const urteil = schlecht || gegenMich ? "Ungünstig" : a.hindernis ? (gut ? "Mit Vorbehalt" : "Ungünstig") : gut ? "Günstig" : "Neutral";
  const punkte = (gut ? 4 : 0) - (schlecht ? 4 : 0) - (gegenMich ? 4 : 0) - (a.hindernis ? 3 : 0) + (a.gelberPfad ? 1 : -1);
  return { jdn: n, urteil, punkte, gruende };
}

/** Die besten Tage im Zeitraum, nach Eignung und dann nach Datum. */
export function besteTage(v, von, bis, { nurWochenende = false, tier = null, anzahl = 3 } = {}) {
  const r = [];
  for (let n = von; n <= bis; n++) {
    if (nurWochenende && n % 7 < 5) continue;
    const b = bewerte(n, v, tier);
    if (b.urteil === "Günstig" || b.urteil === "Mit Vorbehalt") r.push(b);
  }
  return r.sort((x, y) => y.punkte - x.punkte || x.jdn - y.jdn).slice(0, anzahl);
}
export { VORHABEN, TIERE };
