// Außenblick-Modul: die acht Kennzahlen eines Ziels.
//
// Ablage ohne neue Tabelle und ohne neues Feld: eine Messung (Instrument „aussenblick“,
// Art „start“) mit projektId = "ziel:<Ziel-ID>". Eine echte Projekt-ID sieht nie so aus,
// deshalb kann das Kunden-Cockpit diese Messung nie ausliefern. Wird das Ziel Kunde,
// bekommt die Messung die ID seines Projekts.
//
// Zwei Fassungen aus demselben Datensatz:
//   Kunde  = kundenfassung(): dieselben Felder, die auch die Serverfunktion kundenBereiche hinausgibt.
//   Intern = methode und notizIntern dazu: wie gezählt wurde, wo die Divergenz liegt, was wir tun.

import { base44 } from "@/api/base44Client";
import { alle } from "@/lib/verwaltung";

export const messungSchluessel = (zielId) => `ziel:${zielId}`;
export const kennzahlenPfad = (zielId) => `/akquise/${zielId}/kennzahlen`;

export async function ladeKennzahlen(zielId) {
  const liste = await alle(base44.entities.Messung, { projektId: messungSchluessel(zielId) });
  const starts = liste.filter((m) => m.art === "start" && m.instrument === "aussenblick");
  return starts.sort((a, b) => String(b.stichtag || "").localeCompare(String(a.stichtag || "")))[0] || null;
}

// Was jede Kennzahl misst, in einem Satz für Rittler & Co. Gilt für alle Ziele gleich.
export const MISST = {
  sender_clarity: "Erkennt man in der Werbung sofort, wer spricht? Gezählt werden Anzeigen, die nur einen Namen für das Angebot nennen.",
  audience_fit: "Spricht die Werbung die Menschen an, die das Unternehmen haben will? Gezählt wird der erste Satz jeder Anzeige.",
  promise_consistency: "Verspricht die Werbung immer dasselbe? Gezählt werden Anzeigen mit dem häufigsten Hauptversprechen.",
  fact_integrity: "Stimmen die Zahlen, die das Unternehmen über sich nennt, überall überein?",
  click_continuity: "Findet man nach dem Klick, was die Anzeige verspricht? Gezählt wird, ob die Zielseite die angesprochene Gruppe nennt.",
  customer_echo: "Sagt die Werbung das, wofür Kunden das Unternehmen loben?",
  market_differentiation: "Sagt das Unternehmen etwas, das kein Mitbewerber auch sagt? Fünf Hauptaussagen gegen die Mitbewerber.",
  ai_visibility: "Nennt Googles KI-Modus das Unternehmen, wenn ein Wunschkunde fragt, ohne den Namen zu kennen? Fünf feste Fragen.",
};

const ZEILEN = { gezaehlt: "gezaehlt", divergenz: "divergenz", tun: "tun", vorsicht: "vorsicht" };

// methode.hinweise trägt die interne Erklärung je Kennzahl als lesbaren Text:
//   ## market_differentiation
//   Gezaehlt: ...
//   Divergenz: ...
//   Tun: ...
//   Vorsicht: ...
// Text vor der ersten Überschrift gilt für das ganze Blatt.
export function interneErklaerung(text) {
  const je = {};
  const allgemein = [];
  let aktuell = null;
  let feld = null;
  for (const roh of String(text || "").split("\n")) {
    const zeile = roh.trim();
    const kopf = /^##\s+([a-z_]+)$/.exec(zeile);
    if (kopf) { aktuell = kopf[1]; je[aktuell] = {}; feld = null; continue; }
    if (!zeile) continue;
    if (!aktuell) { allgemein.push(zeile); continue; }
    const teil = /^(Gezaehlt|Divergenz|Tun|Vorsicht):\s*(.*)$/.exec(zeile);
    if (teil) { feld = ZEILEN[teil[1].toLowerCase()]; je[aktuell][feld] = teil[2]; }
    else if (feld) je[aktuell][feld] = `${je[aktuell][feld]} ${zeile}`;
  }
  return { je, allgemein: allgemein.join(" ") };
}

// Mitbewerberdruck: die Lage, in der das Unternehmen wirbt. Keine neunte Kennzahl, fließt nie
// in den Gesamtwert ein. Steht ebenfalls in methode.hinweise und verlässt den Server deshalb nie:
//   ## mitbewerberdruck
//   Satz: Mindestens zwei von fünf Mitbewerbern werben gerade um dieselben Kunden.
//   Rahmen: Werkstattgeräte, Deutschland und Österreich, letzte 30 Tage
//   Mitbewerber: Name | Stärke 0 bis 4 oder offen | was gefunden wurde      (eine Zeile je Unternehmen)
//   Selbst: Name | Stärke | was gefunden wurde
//   Lesart: ...
//   Vorsicht: ...
export const DRUCK_MAX = 4;
export function mitbewerberDruck(hinweise) {
  const block = /^##\s+mitbewerberdruck\s*$([\s\S]*?)(?=^##\s|(?![\s\S]))/m.exec(String(hinweise || ""));
  if (!block) return null;
  const d = { satz: "", rahmen: "", mitbewerber: [], selbst: null, lesart: "", vorsicht: "" };
  const unternehmen = (t) => {
    const [name = "", staerke = "", ...rest] = t.split("|").map((x) => x.trim());
    const n = /^[0-4]$/.test(staerke) ? Number(staerke) : null;
    return { name, staerke: n, text: rest.join(" | ") };
  };
  for (const roh of block[1].split("\n")) {
    const teil = /^\s*(Satz|Rahmen|Mitbewerber|Selbst|Lesart|Vorsicht):\s*(.+)$/.exec(roh);
    if (!teil) continue;
    const [, feld, inhalt] = teil;
    if (feld === "Mitbewerber") d.mitbewerber.push(unternehmen(inhalt));
    else if (feld === "Selbst") d.selbst = unternehmen(inhalt);
    else d[feld.toLowerCase()] = inhalt.trim();
  }
  // Stärkste zuerst, nicht Prüfbares ans Ende.
  d.mitbewerber.sort((a, b) => (b.staerke ?? -1) - (a.staerke ?? -1));
  return d.mitbewerber.length ? d : null;
}

const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const text = (x) => String(x || "").trim();

// Genau die Felder, die kundenBereiche dem Kunden gibt (messungAus). methode, notizIntern
// und alles Unbekannte bleiben hier hängen. Wer dort etwas ändert, zieht es hier nach.
export function kundenfassung(m) {
  if (!m) return null;
  return {
    instrument: "aussenblick",
    art: m.art,
    stichtag: m.stichtag ? String(m.stichtag).slice(0, 10) : "",
    skalaMax: zahl(m.skalaMax) || 10,
    zielmarke: zahl(m.zielmarke),
    gesamt: zahl(m.gesamt),
    gesamtAnteil: zahl(m.gesamtAnteil),
    einleitung: text(m.einleitung),
    werte: (m.werte || []).filter((w) => w && text(w.name)).map((w) => ({
      schluessel: text(w.schluessel || w.name),
      name: text(w.name),
      beschreibung: text(w.beschreibung),
      frage: text(w.frage),
      wert: zahl(w.wert),
      anteil: zahl(w.anteil),
      beleg: text(w.beleg),
      kostet: text(w.kostet),
      hebel: zahl(w.hebel) || 0,
      einfluss: w.einfluss === "mit_anderen" ? "mit_anderen" : "eigen",
    })),
    eigeneZahlen: (m.eigeneZahlen || []).filter((e) => e && text(e.name)).map((e) => ({ name: text(e.name), wert: text(e.wert) })),
    quellen: text(m.quellen),
    beispiel: m.beispiel === true,
  };
}

// Ampel wie im Kunden-Cockpit: bis zur halben Zielmarke kritisch, darüber offen, ab der Zielmarke gut.
export function tonFuer(wert, zielmarke, max = 10) {
  if (zahl(wert) == null) return "neutral";
  const v = Math.round(wert);
  const gut = zahl(zielmarke) ?? max * 0.8;
  if (v >= gut) return "done";
  return v <= gut / 2 ? "critical" : "attention";
}

export const zahlText = (n) => (zahl(n) == null ? "?" : new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(n));
