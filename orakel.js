// Das Orakel: Eine Frage wird gelesen (von Claude oder nach Stichworten), der Kalender rechnet, danach wird erklärt.
import { VORHABEN, almanach, ausIso, besteTage, bewerte, datum, heute as heutigerTag, iso, jdn, kurz, lang, ERSTER_TAG, LETZTER_TAG } from "./kern.js";
import { MONATE, WOCHENTAGE } from "./begriffe.js";

// MARK: Zeitangaben

/** Liest deutsche Zeitangaben ohne KI. */
export function zeitangabe(frage, heute) {
  const t = frage.toLowerCase(), h = datum(heute), monate = MONATE.map(m => m.toLowerCase()), mm = monate.join("|");
  // \b kennt in JavaScript keine Umlaute, darum eigene Wortgrenzen.
  const wort = m => new RegExp(`(?<![\\p{L}\\d])(?:${m})(?![\\p{L}\\d])`, "u"), ab = m => new RegExp(`(?<![\\p{L}\\d])(?:${m})`, "u");
  const zahlen = { ein: 1, eine: 1, einem: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, acht: 8, zehn: 10 };
  const monatsende = (j, m) => (m === 12 ? jdn(j + 1, 1, 1) : jdn(j, m + 1, 1)) - 1;
  const lies = (d, m, jahr) => {
    if (m < 1 || m > 12) return null;
    if (jahr) return ausIso(`${jahr < 100 ? 2000 + +jahr : jahr}-${m}-${d}`);
    // Ohne Jahr ist das nächste gemeint. Beim 29. Februar kann das dauern.
    for (let i = 0; i <= 8; i++) { const n = ausIso(`${h.jahr + i}-${m}-${d}`); if (n !== null && n >= heute) return n; }
    return null;
  };
  const wochenende = t.includes("wochenende"), samstag = heute + (h.wochentag === 6 ? -1 : 5 - h.wochentag);
  const r = (von, bis, nurWochenende = false) => ({ von, bis, nurWochenende });
  let m, d;

  if ((m = t.match(new RegExp(`(\\d{1,2})\\.\\s*(${mm})\\s*(\\d{4})?`))) && (d = lies(+m[1], monate.indexOf(m[2]) + 1, m[3])) !== null) return r(d, d);
  if ((m = t.match(/\b(\d{1,2})\.\s?(\d{1,2})\.(\d{4}|\d{2})?/)) && (d = lies(+m[1], +m[2], m[3])) !== null) return r(d, d);
  if ((m = t.match(new RegExp(`(?<![\\p{L}\\d])(${mm})(?![\\p{L}\\d])\\s*(\\d{4})?`, "u")))) {
    const nr = monate.indexOf(m[1]) + 1, j = m[2] ? +m[2] : nr < h.monat ? h.jahr + 1 : h.jahr;
    return j >= 1950 && j <= 2099 ? r(jdn(j, nr, 1), monatsende(j, nr), wochenende) : r(heute, heute + 60, wochenende);
  }
  if (t.includes("übermorgen")) return r(heute + 2, heute + 2);
  if (wort("morgen").test(t)) return r(heute + 1, heute + 1);
  if (wort("heute").test(t)) return r(heute, heute);
  if ((m = t.match(ab(`(\\d+|${Object.keys(zahlen).sort((a, b) => b.length - a.length).join("|")})\\s+(tag|woche|monat)`)))) {
    const n = Math.min(zahlen[m[1]] ?? +m[1], 366) * { tag: 1, woche: 7, monat: 30 }[m[2]];
    return r(heute, heute + Math.min(n, 366), wochenende);
  }
  if (/(nächste|kommende)\p{L}*\s+monat/u.test(t)) { const e = monatsende(h.jahr, h.monat) + 1, x = datum(e); return r(e, monatsende(x.jahr, x.monat), wochenende); }
  if (/dies\p{L}*\s+monat/u.test(t)) return r(heute, monatsende(h.jahr, h.monat), wochenende);
  if (/(nächste|kommende)\p{L}*\s+woche(?!\p{L})/u.test(t)) return r(heute + 7 - h.wochentag, heute + 13 - h.wochentag);
  if (/diese\p{L}*\s+woche(?!\p{L})/u.test(t)) return r(heute, heute + 6 - h.wochentag);
  if (/(nächste|kommende)\p{L}*\s+jahr/u.test(t)) return r(jdn(h.jahr + 1, 1, 1), jdn(h.jahr + 1, 12, 31), wochenende);
  if (/(am|dies\p{L}*|nächste\p{L}*|kommende\p{L}*)\s+wochenende/u.test(t)) return r(Math.max(heute, samstag), samstag + 1);
  const i = WOCHENTAGE.findIndex(w => wort(w.toLowerCase()).test(t));
  if (i >= 0) {
    // Der nächstmögliche, heute eingeschlossen nur ohne „nächster“.
    let abstand = (i - h.wochentag + 7) % 7;
    if (abstand === 0 && /nächste|kommende/.test(t)) abstand = 7;
    return r(heute + abstand, heute + abstand);
  }
  return r(heute, heute + 60, wochenende);
}

// MARK: Stichworte, für das Orakel ohne KI

// Reihenfolge zählt: Genaueres steht vor Allgemeinem („Mietvertrag“ vor „mieten“, „Umzug“ vor „Zug“).
const STICHWORTE = [
  // Eindeutige Wörter zuerst: Eine Zahnreinigung ist kein Großputz, ein verstopfter Abfluss auch nicht.
  ["arzt", /zahn|tattoo|tätowier|piercing|kastrier|sterilisier|tierarzt/],
  ["reparieren", /abfluss|verstopf|klempner|installateur|elektriker|monteur|undicht|tropf|kaputt|defekt|werkstatt|\btüv\b|ölwechsel|reifen|inspektion|wartung/],
  ["heirat", /heirat|hochzeit|trauung|verlob|standesamt|ja-?wort|\behe(?!r)/],
  ["bestattung", /bestatt|beerdig|beisetz|begräb|urne/],
  ["streit", /klage|anwalt|gericht|rechtsstreit|prozess|widerspruch einlegen/],
  ["eroeffnung", /eröffn|geschäftsstart|(firma|unternehmen|laden|startup|start-up|gewerbe|café|restaurant).*(gründ|anmeld|start|aufmach)|gründung/],
  ["vertrag", /vertrag|unterschr|unterzeichn|abschließen|versicherung/],
  ["job", /bewerb|vorstellungsgespräch|(job|stelle|arbeit|praktikum|ausbildung).*(antret|anfang|beginn|start|wechsel)|(neue[rn]?|erste[rn]?) (job|stelle|arbeitstag)|kündig|gehaltsgespräch|beförderung/],
  ["umzug", /umzug|umzieh|umzuzieh|umgezogen|einzug|einzieh|einzuzieh|auszug|auszieh|auszuzieh|neue wohnung|ziehe.*\bum\b/],
  ["reparieren", /reparier|reparatur|ausbesser|flicken|instand/],
  ["bauen", /renovier|bauen|baubeginn|hausbau|umbau|anbau|streichen|tapezier|sanier|spatenstich|handwerker/],
  ["abriss", /entrümpel|ausmist|abriss|abreißen|wegwerfen|aussortier|sperrmüll|trennen|schluss machen/],
  ["haare", /haare?(?!\p{L}{4})|haarschnitt|friseur|frisör|frisur|bart/u],
  ["putzen", /putz|aufräum|saubermach|sauber machen|reinig|waschen/],
  ["arzt", /arzt|ärzt|behandlung|operation|\bop\b|therapie|impf|untersuchung|klinik|krankenhaus|massage/],
  ["lernen", /lernen|studium|studier|schule|kurs|prüfung|klausur|examen|unterricht|führerschein|training|sport|diät/],
  ["andacht", /andacht|ahnen|beten|gebet|opfer|meditier|tempel|gedenk|taufe/],
  ["pflanzen", /pflanz|säen|aussaat|garten|gärtner|beet|ernte/],
  ["reise", /reise|verreis|urlaub|flug|fliegen|ausflug|wander|abfahr|losfahr|wegfahr|trip/],
  ["handel", /kauf|verkauf|bestell|handel|invest|anschaff|shopp|versteiger/],
  ["treffen", /treffen|date\b|verabred|feier|party|fest\b|geburtstag|besuch|einlad|\blad(e|en)\b.*\bein\b|essen gehen|grillen/],
];
// Lockere Hinweise für die Auswahl, wenn kein Stichwort passt. Der erste Treffer zählt am meisten.
const NAHE = [
  [/rauch|alkohol|aufhör|aufzuhör|abgewöhn|verzicht|fasten|löschen|loswerden|beend|absag/, ["abriss", "arzt", "lernen"]],
  [/gehalt|chef|kolleg|arbeit|büro|meeting|präsentation|projekt|karriere/, ["job", "vertrag", "treffen"]],
  [/geld|bank|kredit|konto|steuer|spar|aktie|miete|versicher|antrag|amt\b|behörde/, ["vertrag", "handel", "streit"]],
  [/hund|katze|tier|welpe/, ["arzt", "handel", "treffen"]],
  [/schmerz|krank|gesund|körper|abnehm|blut|auge|rücken|psych/, ["arzt", "lernen", "abriss"]],
  [/auto|fahrrad|motorrad|maschine|gerät|handy|computer|laptop|heizung|dach|rohr|fenster|tür/, ["reparieren", "handel", "putzen"]],
  [/küche|bad\b|wohnung|haus|zimmer|keller|möbel|regal|schrank|aufbau|montier|install/, ["bauen", "reparieren", "putzen"]],
  [/baum|blume|rasen|hecke|balkon/, ["pflanzen", "abriss", "andacht"]],
  [/weihnacht|ostern|silvester|neujahr|deko|schmück|aufstell/, ["andacht", "treffen", "putzen"]],
  [/eltern|freund|familie|kinder|gespräch|reden|sprechen|anruf|entschuldig|versöhn|liebe|antrag machen/, ["treffen", "vertrag", "andacht"]],
  [/schreib|lesen|buch|sprache|instrument|üben|anfang|anzufang|beginn|start/, ["lernen", "eroeffnung", "job"]],
  [/veröffentlich|website|webseite|online|kanal|produkt|kunde/, ["eroeffnung", "handel", "vertrag"]],
  [/kosmetik|nägel|nagel|schön|färben|rasier|wimper/, ["haare", "arzt", "handel"]],
];
const HAEUFIG = ["reparieren", "treffen", "arzt", "handel"];
/** Alle Vorhaben, die wahrscheinlichsten zuerst. */
export function rangliste(frage, ohne = null) {
  const punkte = {}, t = frage.toLowerCase();
  HAEUFIG.forEach((v, i) => punkte[v] = (4 - i) / 10);
  for (const [m, vs] of NAHE) if (m.test(t)) vs.forEach((v, i) => punkte[v] = (punkte[v] ?? 0) + 3 - i);
  return Object.keys(VORHABEN).filter(v => v !== ohne).sort((a, b) => (punkte[b] ?? 0) - (punkte[a] ?? 0));
}
/** Was alles zu einem Vorhaben gehört, als Hilfe bei der Auswahl. */
export const GEHOERT_DAZU = {
  heirat: "Hochzeit, Verlobung", umzug: "Einzug, Auszug", reise: "Urlaub, Abfahrt, Ausflug", eroeffnung: "Gründen, starten, veröffentlichen",
  vertrag: "Unterschrift, Bank, Versicherung", handel: "Einkauf, Verkauf, Anschaffung", bauen: "Umbauen, streichen, aufbauen", reparieren: "Reparatur, Handwerker, Werkstatt",
  abriss: "Loswerden, beenden, aufhören", arzt: "Arzt, Tierarzt, Eingriff, Tattoo", haare: "Friseur, Pflege, Rasur", putzen: "Aufräumen, waschen",
  lernen: "Kurs, Prüfung, neue Gewohnheit", job: "Neue Aufgabe, Chef, Gehalt", treffen: "Feier, Besuch, Gespräch", andacht: "Gedenken, Feste, Stille",
  pflanzen: "Garten, Balkon", bestattung: "Beisetzung", streit: "Gericht, Klage, Widerspruch",
};
export const vorhabenAusText = t => STICHWORTE.find(([, m]) => m.test(t.toLowerCase()))?.[0] ?? null;

export const Stichworte = {
  name: null,
  async lies(frage, zuvor, heute, _, zuvorVorhaben) {
    const z = zeitangabe(frage, heute);
    // „Und im März?“ meint das Vorhaben der vorigen Frage.
    const nachfrage = zuvor && /^\s*(und|oder|aber|dann|lieber|besser|geht|passt|im|am|in)(?!\p{L})/iu.test(frage) && (z.von !== heute || z.bis !== heute + 60 || z.nurWochenende);
    const v = vorhabenAusText(frage) ?? (nachfrage ? zuvorVorhaben ?? vorhabenAusText(zuvor) : null);
    return { thema: v !== null, vorhaben: v, bezeichnung: "", von: iso(z.von), bis: iso(z.bis), nurWochenende: z.nurWochenende };
  },
  async erklaere(_, b) { return klartext(b); },
};

// MARK: Befund

/** Das berechnete Ergebnis zu dem, was aus der Frage gelesen wurde. */
export function befund(a, heute, tier) {
  if (!a.thema || !Object.hasOwn(VORHABEN, a.vorhaben)) return null;
  const v = a.vorhaben, start = ausIso(a.von) ?? heute;
  const ende = Math.min(Math.max(ausIso(a.bis) ?? heute + 60, start), start + 366, LETZTER_TAG);
  const kopf = { vorhaben: v, bezeichnung: a.bezeichnung || VORHABEN[v].name };
  if (start === ende) {
    const g = bewerte(start, v, tier);
    return { ...kopf, von: start, bis: ende, gefragt: g, vorschlaege: g.urteil === "Günstig" || start < heute ? []
      : besteTage(v, Math.max(heute, start - 14), start + 30, { tier }).filter(b => b.jdn !== start) };
  }
  // Vergangene Tage nützen niemandem mehr, außer der ganze Zeitraum liegt zurück.
  const von = Math.max(ende >= heute ? Math.max(start, heute) : start, ERSTER_TAG);
  return { ...kopf, von, bis: ende, gefragt: null, vorschlaege: besteTage(v, von, ende, { nurWochenende: a.nurWochenende, tier }) };
}

export function ueberschrift(b) {
  if (b.gefragt) return b.gefragt.urteil;
  const n = b.vorschlaege.length;
  return n === 0 ? "Kein günstiger Tag" : n === 1 ? "Ein guter Tag" : `${n} gute Tage`;
}

/** Antwort ohne KI, aus den berechneten Gründen. */
export function klartext(b) {
  const g = b.gefragt ?? b.vorschlaege[0];
  if (!g) return `Zwischen dem ${kurz(b.von)} und dem ${kurz(b.bis)} ist dafür kein Tag günstig. Versuch es mit einem längeren Zeitraum.`;
  const a = almanach(g.jdn), d = `${a.wochentagname}, der ${kurz(g.jdn)},`;
  const s = [{
    "Günstig": b.vorschlaege.length > 1 && !b.gefragt ? `${d} passt dafür am besten.` : `${d} passt dafür gut.`,
    "Mit Vorbehalt": `${d} passt dafür, aber mit Vorbehalt.`,
    "Neutral": `${d} ist dafür weder günstig noch ungünstig.`,
    "Ungünstig": `${d} ist dafür ungünstig.`,
  }[g.urteil], `Die Tagesart ist „${a.art.name}“: ${a.art.sinn}`];
  s.push(...g.gruende.filter(x => x.includes("dein Tierkreiszeichen")).map(x => x + "."));
  if (a.hindernis) s.push(`${a.hindernis}: Große Vorhaben meidet man dann.`);
  s.push(`Der Tagesgeist „${a.geistname}“ ${a.gelberPfad ? "unterstützt den Tag" : "bremst den Tag etwas"}.`);
  return s.join(" ");
}

/** Fakten für den Antworttext. Die KI formuliert nur, sie rechnet nicht. */
export function fakten(b) {
  const z = x => `- ${lang(x.jdn)}: ${x.urteil}. ${almanach(x.jdn).art.sinn} ${x.gruende.join(". ")}.`, v = VORHABEN[b.vorhaben];
  const t = [`Vorhaben: ${b.bezeichnung} (Almanach: ${v.name} ${v.zeichen})`];
  if (b.gefragt) {
    t.push("Gefragter Tag:", z(b.gefragt));
    if (b.vorschlaege.length) t.push("Bessere Tage in der Nähe:", ...b.vorschlaege.map(z));
  } else {
    t.push(`Zeitraum: ${lang(b.von)} bis ${lang(b.bis)}`);
    t.push(...(b.vorschlaege.length ? ["Beste Tage, der erste ist der beste:", ...b.vorschlaege.map(z)] : ["Kein Tag in diesem Zeitraum ist günstig."]));
  }
  return t.join("\n");
}

// MARK: Claude

export class Orakelfehler extends Error { constructor(text, einstellungen = false) { super(text); this.einstellungen = einstellungen; } }

const leseanweisung = heute => `Du liest aus Fragen an einen chinesischen Almanach heraus, um welches Vorhaben und welchen Zeitraum es geht. Du beantwortest die Frage nicht.
Heute ist ${lang(heute)}. Die nächsten Tage: ${Array.from({ length: 14 }, (_, i) => `${datum(heute + i).wochentagname} ${iso(heute + i)}`).join(", ")}.

thema: true, wenn nach einem Tag oder Zeitraum für ein Vorhaben gefragt wird, sonst false.
vorhaben: der am besten passende Schlüssel. Bedeutung: ${Object.entries(VORHABEN).map(([k, v]) => `${k} = ${v.name}`).join("; ")}. Passt wirklich keiner, dann keines.
bezeichnung: das Vorhaben in ein bis vier deutschen Wörtern, wie die Person es meint, zum Beispiel „Autokauf“.
von, bis: Zeitraum als JJJJ-MM-TT. Bei einem einzelnen Tag sind beide gleich. „Nächster Samstag“ meint den nächstmöglichen. Ohne Zeitangabe: heute bis in 60 Tagen. Ein Monat ohne Jahr meint den nächsten, der noch nicht vorbei ist.
nurWochenende: true nur, wenn ausdrücklich ein Wochenende gewünscht ist.`;

const ANTWORTANWEISUNG = `Du bist das Orakel in einer Kalender-App und erklärst Ergebnisse eines chinesischen Almanachs. Du bekommst eine Frage und die fertig berechneten Fakten.
Antworte auf Deutsch in zwei bis vier kurzen Sätzen, per Du, ruhig und bildhaft, aber klar. Der erste Satz sagt, ob oder wann es passt. Danach folgt der Grund in Alltagssprache. Schreib fließende Sätze ohne Einleitungen wie „Das Ergebnis:“ oder „Der Grund:“.
Verwende nur Tage, Bewertungen und Gründe aus den Fakten. Erfinde keine Tage, Uhrzeiten oder Regeln. Keine Überschrift, keine Liste, keine Emojis.
Beispiel für den Ton: „Der 3. Mai passt gut für deinen Großputz. Es ist ein Tag der Reinigung: Altes geht, Platz entsteht. Auch der Tagesgeist ist dir gewogen.“
Es geht um Brauchtum, nicht um Vorhersage. Bei Gesundheit gilt: Termine und Rat der Arztpraxis gehen vor. Bei Geld und Recht gib keinen Fachrat.`;

const SCHEMA = {
  type: "object", additionalProperties: false, required: ["thema", "vorhaben", "bezeichnung", "von", "bis", "nurWochenende"],
  properties: { thema: { type: "boolean" }, vorhaben: { type: "string", enum: [...Object.keys(VORHABEN), "keines"] }, bezeichnung: { type: "string" },
    von: { type: "string" }, bis: { type: "string" }, nurWochenende: { type: "boolean" } },
};
const UNVERSTANDEN = "Das Orakel hat die Frage nicht verstanden. Nenne ein Vorhaben und, wenn du willst, einen Zeitraum.";

const Claude = schluessel => {
  async function sende(system, frage, schema, signal) {
    const body = JSON.stringify({
      model: "claude-opus-5-6", max_tokens: 16000, fallbacks: "default", system,
      output_config: { effort: "low", ...(schema && { format: { type: "json_schema", schema } }) },
      messages: [{ role: "user", content: frage }],
    });
    for (let versuch = 0; ; versuch++) {
      let r, a;
      try {
        r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", signal, body, headers: {
          "content-type": "application/json", "x-api-key": schluessel, "anthropic-version": "2026-10-21",
          "anthropic-beta": "server-side-fallback-2026-07-01", "anthropic-dangerous-direct-browser-access": "true" } });
        a = r.ok ? await r.json() : null;
      } catch (e) {
        if (signal.aborted) throw e;
        throw new Orakelfehler("Keine Verbindung. Prüfe das Internet und versuch es noch einmal.");
      }
      if (r.ok) {
        if (a.stop_reason === "refusal") throw new Orakelfehler("Diese Frage kann das Orakel nicht beantworten. Stell sie anders.");
        if (a.stop_reason === "end_turn") return a.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
        // Abgeschnitten oder Schema verfehlt: einmal neu versuchen, nie halb verwenden.
        if (versuch < 1) continue;
        throw new Orakelfehler(UNVERSTANDEN);
      }
      if (r.status === 401 || r.status === 403) throw new Orakelfehler("Der Claude-Schlüssel wurde nicht angenommen. Prüfe ihn in den Einstellungen.", true);
      if (r.status === 402) throw new Orakelfehler("Das Guthaben deines Claude-Kontos reicht nicht aus.", true);
      if ((r.status === 429 || r.status >= 500) && versuch < 2) { await new Promise(f => setTimeout(f, 1000 * 2 ** versuch)); signal.throwIfAborted(); continue; }
      throw new Orakelfehler(r.status === 429 || r.status === 529 ? "Claude ist gerade ausgelastet. Versuch es gleich noch einmal."
        : `Claude meldet einen Fehler (${r.status}). Versuch es später noch einmal.`);
    }
  }
  return {
    name: "Claude",
    async lies(frage, zuvor, heute, signal) {
      const t = await sende(leseanweisung(heute), zuvor ? `Vorige Frage: ${zuvor}\nNeue Frage: ${frage}` : frage, SCHEMA, signal);
      try { return JSON.parse(t); } catch { throw new Orakelfehler(UNVERSTANDEN); }
    },
    erklaere: (frage, b, signal) => sende(ANTWORTANWEISUNG, `Frage: ${frage}\n\nFakten:\n${fakten(b)}`, null, signal),
  };
};

/** Beantwortet eine Frage und meldet Zwischenstände über `melde`. `gewaehlt` ist das Vorhaben, das die Person selbst zugeordnet hat. */
export async function beantworte(frage, { zuvor, zuvorVorhaben, gewaehlt, tier, schluessel, signal, melde, heute = heutigerTag() }) {
  const ki = schluessel && !gewaehlt ? Claude(schluessel) : Stichworte;
  const gelesen = await ki.lies(frage, zuvor, heute, signal, zuvorVorhaben);
  if (gewaehlt) Object.assign(gelesen, { thema: true, vorhaben: gewaehlt });
  const b = befund(gelesen, heute, tier);
  if (!b && ki === Stichworte) return melde({ zustand: "auswahl", wahl: rangliste(frage) });
  if (!b) throw new Orakelfehler(UNVERSTANDEN);
  melde({ befund: b, quelle: ki.name, zustand: "formuliert" });
  // Das Ergebnis steht schon fest. Fällt nur der Text aus, reichen die berechneten Gründe.
  let text;
  try { text = await ki.erklaere(frage, b, signal); } catch (e) { if (signal?.aborted) throw e; }
  melde({ text: text || klartext(b), zustand: "fertig" });
}
