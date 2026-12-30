// Die Startseite: der Kalenderblock und das Abreißen des alten Blatts.
import { heute, lang } from "./kern.js";
import { BREITE, STUMMEL, ZAHN, blatt, kopfband, stummel, vorlesetext } from "./blatt.js";

const RAND = 40, UNTEN = 170, dunkelwahl = matchMedia("(prefers-color-scheme: dark)"), ruhig = matchMedia("(prefers-reduced-motion: reduce)");
const lese = () => { const n = parseInt(localStorage.getItem("letztesBlatt"), 10); return Number.isInteger(n) && n > 0 ? n : null; };

export function starteHeute(wurzel, oeffne) {
  const block = wurzel.querySelector(".block"), band = block.querySelector(".band"), stapel = block.querySelector(".stapel");
  const jetzt = block.querySelector(".jetzt"), rest = block.querySelector(".stummel"), alt = block.querySelector(".alt");
  const leinwand = alt.querySelector("canvas"), ersatz = alt.querySelector(".ersatz");
  let tag = heute();
  // Beim allerersten Start hängt noch das Blatt von gestern.
  let letztes = lese() ?? tag - 1;
  let mass = null, bild = null, lauf = 0, riss = 0, vonRechts = true, griff = null, faellt = false, zahn = 0, offen = false;

  function zeichne() {
    const w = wurzel.clientWidth, h = wurzel.clientHeight;
    if (!w || !h) return;
    // Sehr flache Fenster bekommen ein schmaleres Blatt, sehr hohe kein endlos langes.
    let e = Math.min(w - 24, 520) / BREITE;
    const platz = x => h - 34 - 52 * x;
    if (platz(e) / e < 470) e = (h - 34) / (470 + 52);
    const H = Math.min(platz(e) / e, 660), dunkel = dunkelwahl.matches;
    mass = { e, b: BREITE * e, h: H * e, H, dunkel };
    block.style.cssText = `width:${mass.b}px;height:${mass.h + (52 + STUMMEL - ZAHN) * e}px;--e:${e}px;--h:${mass.h}px`;
    band.innerHTML = kopfband(dunkel);
    rest.innerHTML = stummel(dunkel);
    jetzt.innerHTML = blatt(tag, H, dunkel);
    jetzt.setAttribute("aria-label", vorlesetext(tag) + ". Einzelheiten zeigen");
    zeigeAltes();
  }

  function zeigeAltes() {
    offen = letztes < tag;
    alt.hidden = !offen;
    jetzt.inert = offen;
    bild = null; riss = 0; griff = null; faellt = false; zahn = 0;
    alt.getAnimations().forEach(a => a.cancel());
    if (!offen) { ersatz.innerHTML = ""; leinwand.width = leinwand.height = 0; return; }
    alt.setAttribute("aria-label", `Altes Blatt vom ${lang(letztes)} abreißen`);
    const quelle = blatt(letztes, mass.H, mass.dunkel, true), nr = ++lauf;
    // Bis das Bild fertig ist, liegt das gezeichnete Blatt darüber.
    ersatz.innerHTML = quelle; ersatz.hidden = false; leinwand.hidden = true;
    const dichte = Math.min(devicePixelRatio || 1, 3), img = new Image();
    img.onload = () => {
      if (nr !== lauf || !offen) return;
      const c = document.createElement("canvas");
      c.width = Math.round(mass.b * dichte); c.height = Math.round(mass.h * dichte);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      leinwand.width = c.width + 2 * RAND * dichte; leinwand.height = c.height + UNTEN * dichte;
      leinwand.style.cssText = `left:${-RAND}px;width:${leinwand.width / dichte}px;height:${leinwand.height / dichte}px`;
      bild = { c, dichte };
      male(); leinwand.hidden = false; ersatz.hidden = true;
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(quelle.replace(/width="340" height="[\d.]+"/, `width="${Math.round(mass.b * dichte)}" height="${Math.round(mass.h * dichte)}"`));
  }

  /** Verformt das Blatt in schmalen Streifen: Was schon gerissen ist, hängt durch, der Rest sitzt noch fest. */
  function male() {
    if (!bild) return;
    const { c, dichte: d } = bild, ctx = leinwand.getContext("2d"), b = mass.b, h = mass.h, scharnier = riss * b, breit = 2;
    const kante = x => vonRechts ? b - x : x;
    const tiefe = x => { const f = Math.max(0, scharnier - kante(x)); return 0.21 * f * f / (f + 40); };
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, b + 2 * RAND, h + UNTEN);
    ctx.translate(RAND, 0);
    if (riss > 0) {
      // Weicher Schatten aus übereinandergelegten Umrissen. Ein echter Weichzeichner wäre auf Telefonen zu langsam.
      const form = new Path2D();
      form.moveTo(0, tiefe(0) + 4);
      for (let x = 0; x <= b; x += 8) form.lineTo(x, tiefe(x) + 4);
      form.lineTo(b, tiefe(b) + h);
      for (let x = b; x >= 0; x -= 8) form.lineTo(x, tiefe(x) + h);
      form.closePath();
      ctx.save(); ctx.translate(0, 2 + 7 * riss); ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(0,0,0,.028)"; ctx.fillStyle = "rgba(0,0,0,.12)";
      ctx.fill(form);
      for (let i = 1; i <= 7; i++) { ctx.lineWidth = i * (1.2 + 4.2 * riss); ctx.stroke(form); }
      ctx.restore();
    }
    for (let x = 0; x < b; x += breit) {
      const w = Math.min(breit, b - x), t = tiefe(x + w / 2), sx = Math.round(x * d), sw = Math.min(Math.round((x + w) * d), c.width) - sx;
      if (sw <= 0) continue;
      ctx.drawImage(c, sx, 0, sw, c.height, sx / d, t, sw / d, h);
      if (riss > 0) {
        // Schatten in der Falte, wo das Papier gerade abknickt
        const falte = Math.exp(-(((kante(x) - scharnier) / 42) ** 2)) * 0.13 * Math.min(1, riss * 5);
        if (falte > 0.004) { ctx.fillStyle = `rgba(0,0,0,${falte.toFixed(3)})`; ctx.fillRect(sx / d, t + 5, sw / d, h - 5); }
      }
    }
  }

  const tippe = ms => { try { navigator.vibrate?.(ms); } catch { /* nicht überall erlaubt */ } };
  let bildlauf = 0;
  const male1 = () => { cancelAnimationFrame(bildlauf); bildlauf = requestAnimationFrame(male); };

  function bewege(ziel, dauer, fertig) {
    const start = riss, t0 = performance.now(), nr = lauf;
    (function schritt(t) {
      if (nr !== lauf || griff) return;
      const p = Math.min(1, Math.max(0, (t - t0) / dauer));
      riss = start + (ziel - start) * (1 - (1 - p) ** 3);
      male();
      if (p < 1) requestAnimationFrame(schritt); else fertig?.();
    })(t0);
  }

  function reisseAb(quer = 0) {
    if (faellt || !offen) return;
    faellt = true; griff = null; tippe([18, 30, 40]);
    const seite = vonRechts ? 1 : -1, x = Math.max(-260, Math.min(260, quer * 180)) + seite * 30;
    bewege(1, ruhig.matches ? 1 : 120);
    alt.style.transformOrigin = vonRechts ? "0 0" : "100% 0";
    const nr = lauf;
    const a = alt.animate(ruhig.matches ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ transform: "none" }, { transform: `translate(${x}px, ${mass.h * 1.5}px) rotate(${seite * 24}deg)` }],
      { duration: ruhig.matches ? 250 : 600, easing: ruhig.matches ? "ease-out" : "cubic-bezier(.45,0,.9,.7)", fill: "forwards" });
    a.finished.then(() => {
      if (nr !== lauf) return;
      letztes = tag; localStorage.setItem("letztesBlatt", tag);
      const fokus = document.activeElement === alt;
      lauf++; zeigeAltes();
      if (fokus) jetzt.focus();
    }, () => {});
  }

  alt.addEventListener("pointerdown", ev => {
    if (faellt || !bild || griff || ev.button) return;
    alt.setPointerCapture(ev.pointerId);
    griff = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, spur: [[ev.timeStamp, ev.clientX, ev.clientY]], start: riss };
    if (riss < 0.02) vonRechts = ev.clientX - alt.getBoundingClientRect().left > mass.b / 2;
  });
  alt.addEventListener("pointermove", ev => {
    if (!griff || ev.pointerId !== griff.id) return;
    griff.spur.push([ev.timeStamp, ev.clientX, ev.clientY]);
    if (griff.spur.length > 6) griff.spur.shift();
    // Am Anfang hält das Papier, dann gibt die Perforation nach.
    const weg = Math.max(0, ev.clientY - griff.y) + Math.abs(ev.clientX - griff.x) * 0.35;
    riss = Math.max(griff.start * (weg > 0 ? 1 : 0), Math.min(1, weg / 290) ** 1.15);
    const neu = Math.floor(riss * 30);
    if (neu > zahn) tippe(6);
    zahn = neu; male1();
    if (riss >= 1) reisseAb(tempo(griff.spur).x);
  });
  const tempo = s => { const [a, b] = [s[0], s.at(-1)], t = Math.max(1, b[0] - a[0]); return { x: (b[1] - a[1]) / t, y: (b[2] - a[2]) / t }; };
  const lasseLos = ev => {
    if (!griff || ev.pointerId !== griff.id) return;
    const v = tempo(griff.spur); griff = null; zahn = 0;
    if (ev.type === "pointerup" && (riss > 0.55 || (riss > 0.12 && v.y > 0.9))) reisseAb(v.x);
    else if (riss > 0) bewege(0, ruhig.matches ? 1 : 300);
  };
  alt.addEventListener("pointerup", lasseLos);
  alt.addEventListener("pointercancel", lasseLos);
  // Nur Tastatur und Bedienungshilfen: Ein Klick mit dem Finger hat immer detail >= 1.
  alt.addEventListener("click", ev => { if (ev.detail === 0) reisseAb(); });
  jetzt.addEventListener("click", () => oeffne(tag));

  let warte = 0;
  new ResizeObserver(() => { clearTimeout(warte); warte = setTimeout(() => { if (!griff && !faellt) { lauf++; zeichne(); } }, mass ? 60 : 0); }).observe(wurzel);
  dunkelwahl.addEventListener("change", () => { lauf++; zeichne(); });

  return {
    /** Prüft, ob ein neuer Tag begonnen hat. */
    aktualisiere() { if (heute() === tag) return false; tag = heute(); lauf++; zeichne(); return true; },
  };
}
