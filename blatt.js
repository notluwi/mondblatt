// Das Tagesblatt als SVG, damit dasselbe Bild auf der Seite steht und beim Abreißen verformt werden kann.
// Gezeichnet wird in Einheiten: 340 breit, die Höhe folgt dem Bildschirm.
import { VORHABEN, ZWEIGE, almanach, lang, naechsterAbschnitt, zahl, jdn } from "./kern.js";
import { GEISTER_ZEICHEN, TIERE, TIERE_ZEICHEN } from "./begriffe.js";

export const BREITE = 340, ZAHN = 5, STUMMEL = 14;
const DE = "'Helvetica Neue',Helvetica,Arial,sans-serif", CN = "'PingFang SC','Hiragino Sans GB','Microsoft YaHei','Noto Sans CJK SC','Noto Sans SC',sans-serif";
const FARBEN = {
  hell: { papier: "#FFFFFF", unten: "#F6F6F7", linie: "#E2E2E5", druck: "#C4161C", flaeche: "#C4161C", auf: "#FFFFFF", gold: "#F4C430", siegel: "#A80F16", schatten: "#A7A7AC", rand: "#8E8E94", licht: "#F7F7F7" },
  dunkel: { papier: "#1E1E21", unten: "#18181B", linie: "#34343A", druck: "#FF7468", flaeche: "#B3181D", auf: "#FFF3F0", gold: "#D9A62A", siegel: "#7E0B10", schatten: "#67676E", rand: "#77777F", licht: "#F7F7F7" },
};
const r = x => Math.round(x * 100) / 100;

const mess = document.createElement("canvas").getContext("2d");
function textbreite(t, groesse, fett, cn) { mess.font = `${fett} 100px ${cn ? CN : DE}`; return mess.measureText(t).width * groesse / 100; }

/** Eine Textzeile. Passt sie nicht in `max`, wird sie kleiner statt abgeschnitten. */
function text(x, y, t, groesse, { cn = false, fett = cn ? 600 : 500, anker = "middle", weit = 0, max = 0, farbe } = {}) {
  if (max) {
    const b = textbreite(t, groesse, fett, cn) + weit * (t.length - 1);
    if (b > max) { const k = max / b; groesse *= k; weit *= k; }
  }
  // Die Laufweite hinter dem letzten Zeichen zählt mit, darum wird mittiger Text ausgeglichen.
  if (anker === "middle") x += weit / 2;
  return `<text x="${r(x)}" y="${r(y)}" font-size="${r(groesse)}" font-weight="${fett}" text-anchor="${anker}"${cn ? ` font-family="${CN}"` : ""}${weit ? ` letter-spacing="${r(weit)}"` : ""}${farbe ? ` fill="${farbe}"` : ""}>${t}</text>`;
}
const flaeche = (x, y, b, h, f, rx = 0) => `<rect x="${r(x)}" y="${r(y)}" width="${r(b)}" height="${r(h)}" fill="${f}"${rx ? ` rx="${rx}"` : ""}/>`;

function zaehne() {
  const n = 76;
  return Array.from({ length: n + 1 }, (_, i) => {
    const zufall = ((i * 7919 + 13) % 17) / 17;
    return [BREITE * i / n, i % 2 ? ZAHN - zufall * 1.6 : zufall * 1.8];
  });
}
const ZAEHNE = zaehne();
const pfad = p => "M" + p.map(([x, y]) => `${r(x)} ${r(y)}`).join("L");
const papierform = (h, e = 5) => `${pfad(ZAEHNE)}V${r(h - e)}Q${BREITE} ${r(h)} ${BREITE - e} ${r(h)}H${e}Q0 ${r(h)} 0 ${r(h - e)}Z`;

const huelle = (b, h, inhalt, zusatz = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${r(h)}" width="${b}" height="${r(h)}" font-family="${DE}" ${zusatz}>${inhalt}</svg>`;

/** Papierrest unter dem Band. Dieselben Zähne wie am Blatt, darum passt beides aneinander. */
export function stummel(dunkel) {
  const f = FARBEN[dunkel ? "dunkel" : "hell"];
  return huelle(BREITE, STUMMEL, `<path d="M0 0L${pfad(ZAEHNE.map(([x, y]) => [x, y + STUMMEL - ZAHN])).slice(1)}L${BREITE} 0Z" fill="${f.unten}"/>`, 'aria-hidden="true"');
}

/** Das goldene Band, an dem der Block hängt. */
export function kopfband(dunkel) {
  const f = FARBEN[dunkel ? "dunkel" : "hell"], n = 58, b = 348 / n;
  let s = flaeche(0, 0, 348, 52, f.gold);
  for (const y of [0, 45]) {
    s += flaeche(0, y, 348, 7, f.siegel);
    for (let i = 0; i < n; i++) s += flaeche((i + 0.3) * b, y, b * 0.4, 7, f.gold);
  }
  s += flaeche(0, 8.5, 348, 0.8, f.siegel) + flaeche(0, 42.7, 348, 0.8, f.siegel);
  // Alte Lochmünze: rund wie der Himmel, das Loch eckig wie die Erde.
  for (const x of [33, 315]) s += `<circle cx="${x}" cy="26" r="11" fill="${f.siegel}"/><circle cx="${x}" cy="26" r="8.5" fill="none" stroke="${f.gold}"/>` + flaeche(x - 3, 23, 6, 6, f.gold);
  s += `<text x="181.5" y="29" font-size="20" letter-spacing="15" text-anchor="middle" font-weight="600" font-family="'Hiragino Mincho ProN','Songti SC','Noto Serif CJK SC',serif" fill="${f.siegel}">萬事如意</text>`;
  s += text(174, 39.6, "Möge alles nach Wunsch gelingen", 9.2, { farbe: f.siegel });
  return huelle(348, 52, s, 'aria-hidden="true"');
}

/** Der Mond, wie er an diesem Mondtag am Himmel steht (Nordhalbkugel). */
function mondform(cx, cy, R, mondtag, f) {
  const p = (mondtag - 1) / 29.53 * 2 * Math.PI, zu = p <= Math.PI, k = Math.cos(p), punkte = [];
  for (let i = 0; i <= 40; i++) { const w = -Math.PI / 2 + i * Math.PI / 40, s = Math.cos(w) * R; punkte.push([cx + (zu ? s : -s), cy + Math.sin(w) * R]); }
  for (let i = 40; i >= 0; i--) { const w = -Math.PI / 2 + i * Math.PI / 40, s = Math.cos(w) * R * k; punkte.push([cx + (zu ? s : -s), cy + Math.sin(w) * R]); }
  return `<circle cx="${cx}" cy="${r(cy)}" r="${R}" fill="${f.schatten}"/><path d="${pfad(punkte)}Z" fill="${f.licht}"/><circle cx="${cx}" cy="${r(cy)}" r="${R - 0.4}" fill="none" stroke="${f.rand}" stroke-width=".75"/>`;
}
export const mondbild = (mondtag, dunkel) => huelle(34, 34, mondform(17, 17, 17, mondtag, FARBEN[dunkel ? "dunkel" : "hell"]), 'aria-hidden="true"');

/** Das ganze Blatt, einfarbig gedruckt, jede Angabe chinesisch und deutsch. `alt` trägt unten die Aufforderung zum Abreißen. */
export function blatt(n, h, dunkel, alt = false) {
  const f = FARBEN[dunkel ? "dunkel" : "hell"], a = almanach(n), L = 14, R = 326, W = R - L;
  const linie = (x, y, b, h2) => flaeche(x, y, b, h2, f.druck);
  // Alles außer Zahl und Mittelfeld hat feste Höhe. Die Zahl nimmt, was die Breite hergibt, das Mittelfeld den Rest.
  const frei = h - 188.6, zh = Math.min(196, frei - 140), feld = frei - zh;
  let s = `<path d="${papierform(h)}" fill="${f.papier}" stroke="${f.linie}"/>`;

  // Doppelter Rahmen mit Mäanderecken am Kopf
  const x0 = 7.7, y0 = 14.7, x1 = BREITE - x0, y1 = h - 8.7, i = 3, k = 11;
  s += `<rect x="${x0}" y="${y0}" width="${r(x1 - x0)}" height="${r(y1 - y0)}" fill="none" stroke="${f.druck}" stroke-width="1.3"/>`;
  const ecke = (x, v) => pfad([[1.25, 0], [0, 0], [0, 1], [1, 1], [1, 0.36], [0.4, 0.36], [0.4, 0.68]].map(([p, q]) => [x + v * p * k, y0 + i + q * k]));
  s += `<path d="${ecke(x0 + i, 1)}${ecke(x1 - i, -1)}M${x0 + i + 1.25 * k} ${y0 + i}H${x1 - i - 1.25 * k}M${x0 + i} ${y0 + i + k}V${r(y1 - i)}H${x1 - i}V${y0 + i + k}" fill="none" stroke="${f.druck}" stroke-width=".8"/>`;

  // Kopf: Monat, Jahr, Monat. 大 und 小 stehen für lange und kurze Monate.
  let y = 19;
  const tage = (a.monat === 12 ? jdn(a.jahr + 1, 1, 1) : jdn(a.jahr, a.monat + 1, 1)) - jdn(a.jahr, a.monat, 1);
  s += text(82, y + 21.4, a.monatsname.toUpperCase(), 15, { fett: 700, weit: 0.6, max: 104 });
  s += flaeche(139, y + 5, 62, 21.5, f.flaeche, 6) + text(170, y + 21.6, String(a.jahr), 16, { fett: 700, farbe: f.auf });
  s += text(258, y + 21.6, `${zahl(a.monat)}月${tage === 31 ? "大" : "小"}`, 16, { cn: true, weit: 3 });
  s += linie(L + 12, y + 31.2, W - 24, 0.8);
  y += 32;

  // Die Zahl, links die Säulen, rechts der Tagesgeist
  const ziffern = String(a.tag), g = Math.min(220, zh * 1.24), mitte = y + zh / 2;
  s += `<text x="170" y="${r(mitte + g * 0.357)}" font-size="${r(g)}" font-weight="700" text-anchor="middle" fill="${f.druck}">${ziffern}</text>`;
  const spalte = (zeichen, deutsch, xc, xd) => {
    const c = [...zeichen], schritt = Math.min(15, (zh - 12) / c.length), oben = mitte - schritt * c.length / 2;
    c.forEach((z, j) => { s += text(xc, oben + schritt * (j + 0.5) + 4.4, z, Math.min(12, schritt * 0.82), { cn: true, fett: 500 }); });
    s += `<g transform="translate(${xd} ${r(mitte)}) rotate(90)">${text(0, 3, deutsch, 8.8, { max: zh - 14 })}</g>`;
  };
  spalte(a.saeulenZeichen, a.saeulenDeutsch, 22, 35.5);
  spalte(`${a.gelberPfad ? "黄道" : "黑道"}日${GEISTER_ZEICHEN[a.geist]}值神`, `${a.gelberPfad ? "Gelber" : "Schwarzer"} Pfad · ${a.geistname}`, 318, 304.5);
  y += zh;

  // Drei Felder: Mondtag, Fest oder Solarabschnitt, Wochentag
  const b = (W - 6) / 3, ns = naechsterAbschnitt(n);
  const block = (j, zeichen, deutsch, voll, stark) => {
    const x = L + j * (b + 3), c = x + b / 2, farbe = voll ? f.auf : f.druck;
    s += voll ? flaeche(x, y, b, 46, f.flaeche) : `<rect x="${r(x + 0.4)}" y="${r(y + 0.4)}" width="${r(b - 0.8)}" height="45.2" fill="none" stroke="${f.druck}" stroke-width=".8"/>`;
    s += text(c, y + 24.5, zeichen, voll ? 20 : 17, { cn: true, weit: 1.5, max: b - 8, farbe });
    s += text(c, y + 39.5, deutsch, stark ? 11 : 9.6, { fett: stark ? 700 : 500, weit: stark ? 0.8 : 0, max: b - 8, farbe });
  };
  block(0, a.mondmonatZeichen + a.mondtagZeichen, `${a.mond.tag}. Tag, ${a.mond.monat}. ${a.mond.schaltmonat ? "Schaltmonat" : "Mondmonat"}`, true);
  if (a.fest) block(1, a.fest.zeichen, a.fest.name);
  else if (ns.jdn === n) block(1, `今日${ns.zeichen}`, ns.name);
  else { const d = almanach(ns.jdn); block(1, `${zahl(d.tag)}日${ns.zeichen}`, `${ns.name}, ${d.tag}. ${d.monat}.`); }
  block(2, `星期${"一二三四五六日"[a.wochentag]}`, a.wochentagname.toUpperCase(), true, true);
  y += 46;

  // Günstig, Mitte, Ungünstig
  const v = Math.min(1.22, feld / 140), sm = 82, sb = (W - sm) / 2;
  const rat = (x, zeichen, titel, liste) => {
    s += `<circle cx="${r(x + 7 + 11 * v)}" cy="${r(y + 2 + 14.5 * v)}" r="${r(11 * v)}" fill="${f.flaeche}"/>`;
    s += text(x + 7 + 11 * v, y + 2 + 19.8 * v, zeichen, 15 * v, { cn: true, farbe: f.auf });
    s += text(x + 12 + 22 * v, y + 2 + 18.8 * v, titel, 12 * v, { fett: 700, anker: "start", max: sb - 15 - 22 * v });
    liste.slice(0, 4).forEach((w, j) => {
      const o = y + 2 + (29 + 26.5 * j) * v;
      s += text(x + 7, o + 13 * v, VORHABEN[w].zeichen, 13.5 * v, { cn: true, anker: "start", weit: 2 });
      s += text(x + 7, o + 23.6 * v, VORHABEN[w].name, 9.8 * v, { anker: "start", max: sb - 10 });
    });
  };
  rat(L, "宜", "Günstig", a.art.gut);
  rat(R - sb, "忌", "Ungünstig", a.art.schlecht);
  s += linie(L + sb, y, 0.8, feld) + linie(R - sb - 0.8, y, 0.8, feld);
  const luft = (feld - 38 - 32 - 29) / 4;
  s += mondform(170, y + luft + 19, 19, a.mond.tag, f);
  let m = y + luft * 2 + 38;
  s += text(170, m + 18, `${a.art.zeichen}日`, 19, { cn: true, weit: 2 }) + text(170, m + 31, `Tag: ${a.art.name}`, 9.8, { max: sm - 6 });
  m += 32 + luft;
  s += text(170, m + 15, a.saeule, 16, { cn: true, weit: 2 }) + text(170, m + 28, a.saeuleDeutsch, 9.8, { max: sm - 6 });
  y += feld;

  // Günstige Stunden
  s += linie(L, y, W, 0.8); y += 0.8;
  s += text(L + 20, y + 18, "吉时", 12.5, { cn: true }) + text(L + 20, y + 32, "Gut ab", 8.8);
  const st = (W - 40) / 12;
  a.stunden.forEach((gut, j) => { if (gut) s += flaeche(L + 40 + j * st, y, st + (a.stunden[j + 1] ? 0.3 : 0), 40, f.flaeche); });
  a.stunden.forEach((gut, j) => {
    const c = L + 40 + (j + 0.5) * st, farbe = gut ? f.auf : f.druck;
    s += text(c, y + 18, ZWEIGE[j], 12.5, { cn: true, farbe }) + text(c, y + 32, String((j * 2 + 23) % 24), 9.2, { farbe });
  });
  y += 40;
  s += linie(L, y, W, 0.8); y += 0.8;

  if (alt) {
    s += flaeche(L, y, W, 38, f.flaeche);
    s += `<path d="M58 ${r(y + 12)}v13m-5 -5l5 5l5 -5" fill="none" stroke="${f.auf}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += text(74, y + 24.4, "请撕下", 15, { cn: true, weit: 2, anker: "start", farbe: f.auf }) + text(135, y + 23.7, "Blatt nach unten abreißen", 13, { fett: 700, anker: "start", farbe: f.auf });
  } else {
    [[`喜神${a.freude[0]}`, `Freude: ${a.freude[1]}`], [`财神${a.reichtum[0]}`, `Geld: ${a.reichtum[1]}`],
      [`冲${TIERE_ZEICHEN[a.konflikt]}`, `Gegen: ${TIERE[a.konflikt]}`], [`${a.mondhaus.zeichen}宿`, `Mondhaus ${a.mondhaus.name}`]].forEach(([z, d], j) => {
      const c = L + (j + 0.5) * W / 4;
      if (j) s += linie(L + j * W / 4 - 0.4, y, 0.8, 38);
      s += text(c, y + 17, z, 12.5, { cn: true, max: W / 4 - 6 }) + text(c, y + 30, d, 9, { max: W / 4 - 6 });
    });
  }
  return huelle(BREITE, h, `<g fill="${f.druck}">${s}</g>`, 'aria-hidden="true"');
}

export function vorlesetext(n) {
  const a = almanach(n), namen = l => l.slice(0, 4).map(v => VORHABEN[v].name).join(", ");
  const std = a.stunden.flatMap((g, i) => g ? [`${(i * 2 + 23) % 24} Uhr`] : []).join(", ");
  return [lang(n), a.fest?.name, a.mondtext, a.jahresname, `Tagesart ${a.art.name}`, `Günstig: ${namen(a.art.gut)}`, `Ungünstig: ${namen(a.art.schlecht)}`,
    `Gute Stunden ab ${std}`, `Gegen ${TIERE[a.konflikt]}`].filter(Boolean).join(". ");
}
