// Bereiche, Kalender, Orakel und Einstellungen.
import { VORHABEN, TIERE, almanach, bewerte, datum, heute, jahrDes, jdn, lang } from "./kern.js";
import { ABSCHNITTE } from "./begriffe.js";
import { mondbild } from "./blatt.js";
import { starteHeute } from "./heute.js";
import { GEHOERT_DAZU, Orakelfehler, beantworte, rangliste, ueberschrift } from "./orakel.js";

const $ = id => document.getElementById(id);
const sicher = t => String(t).replace(/[&<>"']/g, z => `&#${z.charCodeAt(0)};`);
const dunkel = matchMedia("(prefers-color-scheme: dark)"), ruhig = matchMedia("(prefers-reduced-motion: reduce)");
const tier = () => { const t = parseInt(localStorage.getItem("tierkreis"), 10); return t >= 0 && t < 12 ? t : null; };

// MARK: Tagesübersicht

function uebersicht(n, vorhaben) {
  const a = almanach(n), b = vorhaben && bewerte(n, vorhaben, tier());
  const liste = (z, titel, l, rot) => `<div><h3 class="${rot ? "rot" : ""}"><span lang="zh" aria-hidden="true">${z}</span>${titel}</h3><ul>${l.map(v => `<li>${VORHABEN[v].name}</li>`).join("")}</ul></div>`;
  const zeile = (titel, wert, sinn, hervor) => `<div><dt>${titel}</dt><dd><b>${wert}</b><span>${sinn}</span>${hervor ? `<strong>${hervor}</strong>` : ""}</dd></div>`;
  return `<div class="tag"><header><div><h2>${a.wochentagname}, ${a.tag}. ${a.monatsname}</h2>
    ${a.fest ? `<p class="festname rot">${a.fest.name}</p>` : ""}${a.abschnitt !== null ? `<p>Beginn: ${ABSCHNITTE[a.abschnitt].join(" ")}</p>` : ""}
    <p class="leise">${a.jahr}, ${a.mondtext}<br>${a.jahresname}</p></div>${mondbild(a.mond.tag, dunkel.matches)}</header>
    ${b ? `<div><b class="${b.urteil === "Günstig" ? "rot" : ""}">${VORHABEN[vorhaben].name}: ${b.urteil.toLowerCase()}</b><p class="leise">${b.gruende.join(". ")}.</p></div>` : ""}
    <div class="rat">${liste("宜", "Günstig", a.art.gut, true)}${liste("忌", "Ungünstig", a.art.schlecht)}</div>
    <dl>${zeile("Tagesart", `${a.art.name} ${a.art.zeichen}`, a.art.sinn)}
    ${zeile("Tagesgeist", a.geistname, a.gelberPfad ? "Gelber Pfad, unterstützt den Tag" : "Schwarzer Pfad, bremst den Tag")}
    ${zeile("Tierzeichen", `${TIERE[a.zweig]} ${a.saeule}`, `Ungünstig für Menschen aus dem ${jahrDes(a.konflikt)}`, tier() === a.konflikt && "Das ist dein Zeichen")}
    ${a.hindernis ? zeile("Vorsicht", "Große Vorhaben meiden", a.hindernis) : ""}</dl></div>`;
}

// MARK: Blätter von unten

function schliesse(d) {
  if (!d.open || d.classList.contains("geht")) return;
  d.classList.add("geht");
  setTimeout(() => { d.classList.remove("geht"); d.close(); }, ruhig.matches ? 0 : 210);
}
for (const d of document.querySelectorAll("dialog")) {
  d.querySelector(".zu").addEventListener("click", () => schliesse(d));
  d.addEventListener("click", ev => { if (ev.target === d) schliesse(d); });
  d.addEventListener("cancel", ev => { ev.preventDefault(); schliesse(d); });
  // Nach unten ziehen schließt, wenn der Inhalt ganz oben steht.
  const inhalt = d.querySelector(".inhalt");
  let y = null;
  d.addEventListener("touchstart", ev => { y = inhalt.scrollTop <= 0 && !ev.target.closest("input, select") ? ev.touches[0].clientY : null; }, { passive: true });
  d.addEventListener("touchmove", ev => { if (y !== null) d.style.transform = `translateY(${Math.max(0, inhalt.scrollTop > 0 ? 0 : ev.touches[0].clientY - y)}px)`; }, { passive: true });
  d.addEventListener("touchend", ev => {
    if (y === null) return;
    const weg = ev.changedTouches[0].clientY - y; y = null;
    if (weg > 90 && inhalt.scrollTop <= 0) schliesse(d);
    else { d.style.transition = "transform .2s"; setTimeout(() => { d.style.transition = ""; }, 220); }
    d.style.transform = "";
  });
}
function zeigeDetails(n, vorhaben) {
  const i = $("details").querySelector(".inhalt");
  i.innerHTML = uebersicht(n, vorhaben);
  $("details").showModal(); i.scrollTop = 0;
}

// MARK: Bereiche

const BEREICHE = ["heute", "kalender", "orakel"];
function wechsle(ziel) {
  for (const b of BEREICHE) $(b).hidden = b !== ziel;
  document.querySelectorAll("nav button").forEach(k => k.dataset.ziel === ziel ? k.setAttribute("aria-current", "page") : k.removeAttribute("aria-current"));
  document.querySelector("nav").style.setProperty("--platz", BEREICHE.indexOf(ziel));
  if (ziel === "kalender") zeichneMonat();
  history.replaceState(null, "", ziel === "heute" ? location.pathname : `#${ziel}`);
}
document.querySelectorAll("nav button").forEach(k => k.addEventListener("click", () => wechsle(k.dataset.ziel)));

// MARK: Kalender

const HOEHE = 52, ERSTER = 1950 * 12, LETZTER = 2099 * 12 + 11;
const monatVon = n => { const d = datum(n); return d.jahr * 12 + d.monat - 1; }, erster = m => jdn(Math.floor(m / 12), m % 12 + 1, 1);
let auswahl = heute(), monat = monatVon(auswahl), filter = null, gleitet = false;
const wochen = m => Math.ceil((erster(m) % 7 + erster(m + 1) - erster(m)) / 7);

function rasterHtml(m) {
  if (m < ERSTER || m > LETZTER) return '<div class="monat"></div>';
  const start = erster(m), leer = start % 7, jetzt = heute();
  let s = "";
  for (let n = start; n < erster(m + 1); n++) {
    const a = almanach(n), u = filter && bewerte(n, filter, tier()).urteil, gut = u === "Günstig";
    // Fest vor Solarabschnitt vor Monatsname vor Mondtag
    const unten = a.fest?.zeichen ?? (a.abschnitt !== null ? ABSCHNITTE[a.abschnitt][1] : a.mond.tag === 1 ? a.mondmonatZeichen : a.mondtagZeichen);
    const k = [n === jetzt && "heute", u && !gut ? "leise" : [gut && "gut", a.fest && !filter && "fest", (a.fest || a.abschnitt !== null || a.mond.tag === 1) && "besonders"].filter(Boolean).join(" ")].filter(Boolean).join(" ");
    const ansage = [lang(n), n === jetzt && "heute", a.fest?.name, a.mondtext, u && `${VORHABEN[filter].name}: ${u}`].filter(Boolean).join(", ");
    s += `<button type="button" data-tag="${n}" class="${k}" aria-pressed="${n === auswahl}" aria-label="${ansage}"${n === start ? ` style="grid-column:${leer + 1}"` : ""}><b>${a.tag}</b><small lang="zh">${unten}</small></button>`;
  }
  const i = auswahl - start + leer, hier = monatVon(auswahl) === m;
  return `<div class="monat">${hier ? `<span class="marke" style="transform:${markenort(i)}"></span>` : ""}${s}</div>`;
}
const markenort = i => `translate(${i % 7 * 100}%, ${Math.floor(i / 7) * HOEHE}px)`;

function zeichneMonat() {
  const st = $("streifen");
  st.style.transition = "none"; st.style.transform = "";
  st.innerHTML = [monat - 1, monat, monat + 1].map(rasterHtml).join("");
  // Nachbarmonate sind nur beim Wischen sichtbar.
  st.children[0].inert = st.children[2].inert = true;
  beschrifte();
  $("uebersicht").innerHTML = uebersicht(auswahl, filter);
}
function beschrifte() {
  const d = datum(erster(monat));
  $("monat").textContent = d.monatsname; $("jahr").textContent = d.jahr;
  $("raster").style.height = `${wochen(monat) * HOEHE}px`;
  $("zuHeute").hidden = monat === monatVon(heute()) && auswahl === heute();
  $("zurueck").disabled = monat <= ERSTER; $("vor").disabled = monat >= LETZTER;
  $("filtertext").textContent = filter ? `Günstig: ${VORHABEN[filter].name}` : "Günstige Tage zeigen für …";
  document.querySelector(".filter").classList.toggle("an", !!filter);
}
function blaettere(schritt) {
  if (gleitet || monat + schritt < ERSTER || monat + schritt > LETZTER) return;
  gleitet = true; monat += schritt; beschrifte();
  const st = $("streifen"), dauer = ruhig.matches ? 0 : 320;
  st.style.transition = `transform ${dauer}ms cubic-bezier(.3,.7,.2,1)`;
  st.style.transform = `translateX(${-schritt * 100 / 3}%)`;
  setTimeout(() => { gleitet = false; zeichneMonat(); }, dauer + 10);
}
$("zurueck").addEventListener("click", () => blaettere(-1));
$("vor").addEventListener("click", () => blaettere(1));
$("zuHeute").addEventListener("click", () => {
  const ziel = monatVon(heute()), schritt = Math.sign(ziel - monat);
  auswahl = heute();
  if (!schritt) return zeichneMonat();
  // Der Zielmonat gleitet herein, auch wenn viele Monate dazwischenliegen.
  monat = ziel - schritt; zeichneMonat(); $("streifen").offsetWidth; blaettere(schritt);
});
$("streifen").addEventListener("click", ev => {
  const k = ev.target.closest("[data-tag]");
  if (!k || gleitet) return;
  auswahl = +k.dataset.tag;
  const m = $("streifen").children[1], start = erster(monat);
  m.querySelectorAll("[aria-pressed=true]").forEach(x => x.setAttribute("aria-pressed", "false"));
  k.setAttribute("aria-pressed", "true");
  let marke = m.querySelector(".marke");
  if (!marke) { marke = document.createElement("span"); marke.className = "marke"; m.prepend(marke); }
  marke.style.transform = markenort(auswahl - start + start % 7);
  $("uebersicht").innerHTML = uebersicht(auswahl, filter);
  beschrifte();
});
{
  let start = null;
  const r = $("raster");
  r.addEventListener("touchstart", ev => { start = gleitet || ev.touches.length > 1 ? null : { x: ev.touches[0].clientX, t: ev.timeStamp }; }, { passive: true });
  r.addEventListener("touchmove", ev => {
    if (!start) return;
    $("streifen").style.transition = "none";
    $("streifen").style.transform = `translateX(${ev.touches[0].clientX - start.x}px)`;
  }, { passive: true });
  const ende = ev => {
    if (!start) return;
    const weg = ev.changedTouches[0].clientX - start.x, schnell = Math.abs(weg) / Math.max(1, ev.timeStamp - start.t) > 0.35;
    start = null;
    if (Math.abs(weg) < 4) { $("streifen").style.transform = ""; return; }
    const schritt = -Math.sign(weg);
    if (ev.type === "touchend" && (Math.abs(weg) > r.clientWidth * 0.35 || (schnell && Math.abs(weg) > 24)) && monat + schritt >= ERSTER && monat + schritt <= LETZTER) blaettere(schritt);
    else { $("streifen").style.transition = "transform .25s"; $("streifen").style.transform = ""; }
  };
  r.addEventListener("touchend", ende); r.addEventListener("touchcancel", ende);
}
$("filter").innerHTML = '<option value="">Alle Tage</option>' + Object.entries(VORHABEN).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("");
$("filter").addEventListener("change", ev => { filter = ev.target.value || null; zeichneMonat(); });

// MARK: Orakel

const BEISPIELE = ["Wann ist ein guter Tag für meinen Umzug?", "Ist nächster Samstag günstig zum Heiraten?", "An welchem Wochenende soll ich renovieren?", "Passt morgen, um einen Vertrag zu unterschreiben?"];
let eintraege = [], abbruch = null, nummer = 0;
const beschaeftigt = () => ["liest", "formuliert"].includes(eintraege.at(-1)?.zustand);

const blaetter = (tage, v) => `<div class="blaetter">${tage.map(b => { const d = datum(b.jdn);
  return `<button type="button" data-details="${b.jdn}" data-vorhaben="${v}" aria-label="${lang(b.jdn)}, ${b.urteil}. Einzelheiten zeigen"><span class="leise">${d.monatsname}</span><b class="${b.urteil === "Günstig" ? "rot" : ""}">${d.tag}</b><span>${d.wochentagname}</span></button>`; }).join("")}</div>`;

function eintragHtml(e) {
  const b = e.befund;
  let s = `<p class="leise">${sicher(e.frage)}</p>`;
  if (b) {
    const gut = b.gefragt ? b.gefragt.urteil === "Günstig" : b.vorschlaege.length > 0;
    s += `<div><h3 class="${gut ? "rot" : ""}">${ueberschrift(b)}</h3><p>${sicher(b.bezeichnung)}</p></div>`;
    const tage = b.gefragt ? [b.gefragt] : b.vorschlaege;
    if (tage.length) s += blaetter(tage, b.vorhaben);
  }
  if (e.zustand === "liest") s += '<p class="warten">Das Orakel liest deine Frage</p>';
  if (e.zustand === "formuliert") s += '<p class="warten">Das Orakel deutet den Tag</p>';
  if (e.zustand === "fertig") {
    s += `<p class="antwort">${sicher(e.text)}</p>`;
    if (b.gefragt && b.vorschlaege.length) s += `<p class="leise">Besser in der Nähe</p>${blaetter(b.vorschlaege, b.vorhaben)}`;
    s += `<p class="quelle">${e.quelle ? `Frage gedeutet von ${e.quelle}, Tage berechnet` : "Ohne KI gelesen, Tage berechnet"}</p>`;
    if (!e.quelle) s += '<button class="knopf" type="button" data-tu="zuordnen">Anders zuordnen</button>';
  }
  if (e.zustand === "auswahl") {
    s += `<h3>Was trifft es am ehesten?</h3><div class="beispiele wahl">${(e.alle ? e.wahl : e.wahl.slice(0, 4)).map(v => `<button type="button" data-waehle="${v}">${VORHABEN[v].name}<span class="leise">${GEHOERT_DAZU[v]}</span></button>`).join("")}</div>`;
    if (!e.alle) s += '<button class="knopf" type="button" data-tu="alle">Alle Vorhaben</button>';
  }
  if (e.zustand === "fehler") s += `<p>${sicher(e.fehler.message)}</p><div class="knoepfe">${e.fehler.einstellungen ? '<button class="knopf" type="button" data-tu="einstellungen">Einstellungen</button>' : ""}<button class="knopf" type="button" data-tu="nochmal">Noch einmal</button></div>`;
  return s;
}
function zeichneGespraech(neu) {
  const g = $("gespraech");
  $("neu").hidden = !eintraege.length;
  if (!eintraege.length) {
    g.innerHTML = `<h2>Was hast du vor?</h2><div class="beispiele">${BEISPIELE.map(b => `<button type="button" data-frage="${b}">${b}</button>`).join("")}</div>`;
  } else {
    if (g.querySelector(":scope > .beispiele")) g.innerHTML = "";
    // Nur Geändertes neu zeichnen, damit nichts springt.
    for (const e of eintraege) {
      let k = g.querySelector(`[data-nr="${e.nr}"]`);
      if (!k) { k = document.createElement("div"); k.className = "eintrag"; k.dataset.nr = e.nr; g.append(k); }
      const html = eintragHtml(e);
      if (e.html !== html) k.innerHTML = e.html = html;
    }
    g.querySelectorAll(".eintrag").forEach(k => {
      if (!eintraege.some(e => String(e.nr) === k.dataset.nr)) return k.remove();
      // Die neueste Frage bekommt genug Platz, um ganz nach oben zu rutschen.
      k.style.minHeight = eintraege.length > 1 && k === g.lastElementChild ? `${$("orakel").clientHeight - 190}px` : "";
    });
    if (neu && eintraege.length > 1) g.lastElementChild.scrollIntoView({ behavior: ruhig.matches ? "auto" : "smooth", block: "start" });
  }
  pruefeEingabe();
}
async function frage(text) {
  text = text.trim();
  if (!text || beschaeftigt()) return;
  const vorher = eintraege.findLast(e => e.befund), e = { nr: ++nummer, frage: text };
  eintraege.push(e);
  antworte(e, { zuvor: vorher?.frage, zuvorVorhaben: vorher?.befund.vorhaben }, true);
}
async function antworte(e, bezug, neu) {
  e.zustand = "liest"; abbruch = new AbortController();
  const { signal } = abbruch;
  zeichneGespraech(neu);
  try {
    await beantworte(e.frage, { ...bezug, tier: tier(), schluessel: localStorage.getItem("claudeSchluessel"), signal, melde: x => { if (!signal.aborted) { Object.assign(e, x); zeichneGespraech(); } } });
  } catch (f) {
    if (signal.aborted) return;
    if (!(f instanceof Orakelfehler)) console.error(f);
    Object.assign(e, { zustand: "fehler", fehler: f instanceof Orakelfehler ? f : new Orakelfehler("Das Orakel ist ins Stocken geraten. Versuch es noch einmal.") });
    zeichneGespraech();
  }
}
const feld = $("frage"), senden = $("eingabe").querySelector("button");
function pruefeEingabe() { senden.disabled = beschaeftigt() || !feld.value.trim(); }
function wachse() { feld.style.height = "auto"; feld.style.height = `${Math.min(feld.scrollHeight, 122)}px`; pruefeEingabe(); }
function sende() { if (senden.disabled) return; const t = feld.value; feld.value = ""; wachse(); feld.blur(); frage(t); }
feld.addEventListener("input", wachse);
feld.addEventListener("keydown", ev => { if (ev.key === "Enter" && !ev.shiftKey && !ev.isComposing) { ev.preventDefault(); sende(); } });
$("eingabe").addEventListener("submit", ev => { ev.preventDefault(); sende(); });
$("gespraech").addEventListener("click", ev => {
  const k = ev.target.closest("button");
  if (!k) return;
  const e = eintraege.find(x => String(x.nr) === k.closest(".eintrag")?.dataset.nr);
  if (k.dataset.frage) frage(k.dataset.frage);
  else if (k.dataset.waehle) { if (!beschaeftigt()) antworte(e, { gewaehlt: k.dataset.waehle }); }
  else if (k.dataset.tu === "alle") { e.alle = true; zeichneGespraech(); }
  else if (k.dataset.tu === "zuordnen") { Object.assign(e, { zustand: "auswahl", wahl: rangliste(e.frage, e.befund.vorhaben), alle: false, befund: null }); zeichneGespraech(); }
  else if (k.dataset.details) zeigeDetails(+k.dataset.details, k.dataset.vorhaben);
  else if (k.dataset.tu === "einstellungen") zeigeEinstellungen();
  else if (k.dataset.tu === "nochmal" && !beschaeftigt()) {
    eintraege = eintraege.filter(x => x !== e); frage(e.frage);
  }
});
$("neu").addEventListener("click", () => { abbruch?.abort(); eintraege = []; zeichneGespraech(); $("orakel").scrollTop = 0; });

// iOS schiebt beim Tippen die ganze Seite hoch. Darum richten sich Gespräch und Eingabe dann nach dem sichtbaren Ausschnitt.
const sicht = window.visualViewport;
function tastatur() {
  // innerHeight schrumpft auf iOS mit der Tastatur, die Dokumenthöhe nicht.
  const hoehe = document.documentElement.clientHeight, stil = document.body.style;
  const tippt = !!sicht && document.activeElement === feld && hoehe - sicht.height > 80;
  document.body.classList.toggle("tippt", tippt);
  stil.setProperty("--oben", `${tippt ? sicht.offsetTop : 0}px`);
  stil.setProperty("--tastatur", `${tippt ? Math.max(0, hoehe - sicht.height - sicht.offsetTop) : 0}px`);
}
sicht?.addEventListener("resize", tastatur); sicht?.addEventListener("scroll", tastatur);
feld.addEventListener("blur", () => { tastatur(); setTimeout(() => scrollTo(0, 0), 50); });

// MARK: Einstellungen

$("tier").innerHTML = '<option value="">Nicht berücksichtigen</option>' + TIERE.map((t, i) => `<option value="${i}">${t} (${[1972, 1984, 1996, 2008].map(j => j + i).join(", ")})</option>`).join("");
$("tier").addEventListener("change", ev => { ev.target.value ? localStorage.setItem("tierkreis", ev.target.value) : localStorage.removeItem("tierkreis"); if (!$("kalender").hidden) zeichneMonat(); });
function zeigeSchluessel() {
  const da = !!localStorage.getItem("claudeSchluessel"), k = $("schluessel");
  k.value = ""; k.disabled = da; k.placeholder = da ? "Hinterlegt" : "sk-ant-…";
  $("schluesselform").querySelector("button").textContent = da ? "Entfernen" : "Sichern";
  $("schluesselstand").textContent = da ? "Es antwortet Claude." : "Es antwortet die App ohne KI.";
}
function zeigeEinstellungen() { $("tier").value = tier() ?? ""; zeigeSchluessel(); $("einstellungen").showModal(); }
$("zuEinstellungen").addEventListener("click", zeigeEinstellungen);
$("schluesselform").addEventListener("submit", ev => {
  ev.preventDefault();
  const wert = $("schluessel").value.trim();
  if (localStorage.getItem("claudeSchluessel")) localStorage.removeItem("claudeSchluessel");
  else if (/^sk-ant-\S+$/.test(wert)) localStorage.setItem("claudeSchluessel", wert);
  else { $("schluesselstand").textContent = "Das sieht nicht nach einem Claude-Schlüssel aus. Er beginnt mit sk-ant-."; return; }
  zeigeSchluessel();
});

// MARK: Start

const tagesblatt = starteHeute($("heute"), n => zeigeDetails(n));
zeichneGespraech();
wechsle(BEREICHE.includes(location.hash.slice(1)) ? location.hash.slice(1) : "heute");
addEventListener("hashchange", () => { const z = location.hash.slice(1); if (BEREICHE.includes(z)) wechsle(z); });
dunkel.addEventListener("change", () => { if (!$("kalender").hidden) zeichneMonat(); });
const pruefeTag = () => { if (tagesblatt.aktualisiere()) { auswahl = heute(); monat = monatVon(auswahl); if (!$("kalender").hidden) zeichneMonat(); } };
document.addEventListener("visibilitychange", () => { if (!document.hidden) pruefeTag(); });
setInterval(pruefeTag, 30000);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(e => console.warn("Offline-Betrieb nicht verfügbar", e));
