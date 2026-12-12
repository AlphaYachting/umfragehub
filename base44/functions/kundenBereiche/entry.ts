import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Kundenbereiche: Ergänzung zum Kunden-Cockpit (Funktion kundenCockpit bleibt
// unverändert). Liefert die freigeschalteten Bausteine eines Projekts:
// Ausgangsbasis, Ergebnis, Zielbild mit Maßnahmen, Nachmessung.
//
// Zugang wie im Kunden-Cockpit: Link-Code plus Passwort (Entität Kundenzugang),
// dieselbe Sperre nach Fehlversuchen. Läuft als Service-Rolle.
//
// Regeln, bewusst hier und nicht in der Oberfläche:
// - Der Kunde bekommt nur, was freigegeben UND sichtbar geschaltet ist.
// - Beispielwerte (beispiel = true) verlassen den Server nie für den Kunden.
// - Die eingefrorene Methode (Zählregeln, Wörterlisten, KI-Fragen, Mitbewerber)
//   und interne Notizen verlassen den Server nie, auch nicht in der Vorschau.
// - Maßnahmen: nur Titel, betroffene Kennzahl und Stand. Kein Lösungsweg.
// - Ergebnis: nur Kernaussagen und Themen der freigegebenen Fassung, keine Zahlen
//   je Gruppe, keine Antworten.
// - Entwürfe und Beispiele sieht nur ein angemeldeter Admin, und nur mit alles = true.
//
// Bereitstellung: seit 12.12.2026 auf main bereitgestellt, damit die Zweig-Vorschau sie
// erreicht. Die veröffentlichte Seite ruft sie erst nach dem Zusammenführen auf.

const MAX_FEHLVERSUCHE = 5;
const SPERRE_MINUTEN = 15;
const SEITE = 200;
const INSTRUMENTE = ['aussenblick', 'team', 'spiegel'];
const ARTEN = ['start', 'ziel', 'nachher'];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const db = base44.asServiceRole.entities;
    const body = await req.json();
    // Als Erstes die Rolle: Vorschau und Entwürfe nur für angemeldete Admins
    let admin = false;
    if (body.adminVorschau) {
      const user = await base44.auth.me().catch(() => null);
      admin = !!(user && user.role === 'admin');
    }
    body.adminVorschau = admin;
    body.alles = admin && body.alles === true;

    if (body.aktion === 'einstieg') return Response.json(await einstieg(db, body));
    if (body.aktion === 'laden') return Response.json(await laden(db, body));
    return Response.json({ error: 'unbekannt' });
  } catch (error) {
    console.error('kundenBereiche:', error?.message || error);
    return Response.json({ error: 'serverfehler' });
  }
}

// ---------------------------------------------------------------------------
// Zugang prüfen (gleiche Regeln wie in kundenCockpit)
// ---------------------------------------------------------------------------
async function zugangZuCode(db, code) {
  const c = String(code || '').trim();
  if (!/^[A-Za-z0-9]{10,64}$/.test(c)) return null;
  const liste = await db.Kundenzugang.filter({ code: c });
  return (liste && liste[0]) || null;
}

async function pruefen(db, { code, passwort, adminVorschau }) {
  const z = await zugangZuCode(db, code);
  if (!z) return { fehler: 'zugang' };
  if (adminVorschau) return { zugang: z };
  if (z.aktiv === false) return { fehler: 'zugang' };
  if (!String(passwort || '').trim()) return { fehler: 'anmelden' };

  const jetzt = Date.now();
  const gesperrt = alsDatum(z.gesperrtBis);
  if (gesperrt && gesperrt.getTime() > jetzt) {
    return { fehler: 'gesperrt', minuten: Math.ceil((gesperrt.getTime() - jetzt) / 60000) };
  }
  if (!z.passwort || !gleich(String(passwort || '').trim(), String(z.passwort).trim())) {
    const n = (z.fehlversuche || 0) + 1;
    if (n >= MAX_FEHLVERSUCHE) {
      await db.Kundenzugang.update(z.id, {
        fehlversuche: 0,
        gesperrtBis: new Date(jetzt + SPERRE_MINUTEN * 60000).toISOString(),
      });
      return { fehler: 'gesperrt', minuten: SPERRE_MINUTEN };
    }
    await db.Kundenzugang.update(z.id, { fehlversuche: n });
    return { fehler: 'passwort' };
  }
  return { zugang: z };
}

// Vergleich ohne frühen Abbruch
function gleich(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ---------------------------------------------------------------------------
// Einstieg: vor der Anmeldung. Sagt nur, ob es Kundenbereiche gibt und in
// welcher Ansprache die Anmeldeseite stehen soll. Kein Passwort nötig, deshalb
// kein Name, kein Inhalt, keine Zahl. Unbekannter Code: dieselbe Antwort wie
// „keine Bereiche“.
// ---------------------------------------------------------------------------
async function einstieg(db, body) {
  const leer = { bereiche: false, ansprache: 'du' };
  const z = await zugangZuCode(db, body.code);
  if (!z || z.aktiv === false) return leer;
  const stand = await standLaden(db, z.projektId, false);
  if (!stand.aktiv) return leer;
  return { bereiche: true, ansprache: stand.ansprache };
}

// ---------------------------------------------------------------------------
// Laden
// ---------------------------------------------------------------------------
async function laden(db, body) {
  const p = await pruefen(db, body);
  if (p.fehler) return { error: p.fehler, minuten: p.minuten };
  const stand = await standLaden(db, p.zugang.projektId, body.alles);
  return {
    stand: new Date().toISOString(),
    vorschau: !!body.adminVorschau,
    alles: !!body.alles,
    aktiv: stand.aktiv,
    firma: stand.firma,
    ansprache: stand.ansprache,
    hatInterview: stand.hatInterview,
    bereiche: stand.bereiche,
    messungen: stand.messungen,
    massnahmen: stand.massnahmen,
    ergebnis: stand.ergebnis,
  };
}

async function standLaden(db, projektId, alles) {
  const [projekt, messungenRoh, massnahmenRoh, auswertungen, wellen] = await Promise.all([
    db.Projekt.get(projektId).catch(() => null),
    alle(db.Messung, { projektId }),
    alle(db.Massnahme, { projektId }),
    db.Auswertung.filter({ projektId }).catch(() => []),
    alle(db.Welle, { projektId }),
  ]);
  const hatInterview = wellen.some((w) => w.status === 'live' || w.status === 'geschlossen');

  // Messungen
  const messungSichtbar = (m) => m.status === 'freigegeben' && m.kundenSichtbar === true && m.beispiel !== true;
  const gueltig = messungenRoh.filter((m) => ARTEN.includes(m.art));
  const messungen = gueltig
    .filter((m) => alles || messungSichtbar(m))
    .map((m) => messungAus(m, !messungSichtbar(m)))
    .sort((a, b) =>
      INSTRUMENTE.indexOf(a.instrument) - INSTRUMENTE.indexOf(b.instrument) ||
      ARTEN.indexOf(a.art) - ARTEN.indexOf(b.art) ||
      String(a.stichtag).localeCompare(String(b.stichtag)));

  // Maßnahmen
  const massnahmeSichtbar = (x) => x.kundenSichtbar === true && x.beispiel !== true;
  const massnahmen = massnahmenRoh
    .filter((x) => String(x.titel || '').trim())
    .filter((x) => alles || massnahmeSichtbar(x))
    .sort((a, b) => (Number(a.reihenfolge) || 0) - (Number(b.reihenfolge) || 0) ||
      String(a.created_date).localeCompare(String(b.created_date)))
    .map((x) => ({
      titel: String(x.titel || '').trim(),
      betrifft: String(x.betrifft || '').trim(),
      stand: ['offen', 'in_arbeit', 'umgesetzt'].includes(x.stand) ? x.stand : 'offen',
      umgesetztAm: x.umgesetztAm ? String(x.umgesetztAm).slice(0, 10) : '',
      beispiel: x.beispiel === true,
      entwurf: !massnahmeSichtbar(x),
    }));

  // Ergebnis: die freigegebene Fassung der Auswertung
  const a = (auswertungen || [])[0] || null;
  const ergebnisSichtbar = !!(a && a.status === 'freigegeben' && a.kundenSichtbar === true);
  const ergebnisInhalt = !!(a && ((a.kernaussagen || []).length || (a.themen || []).length));
  let ergebnis = null;
  if (a && ergebnisInhalt && (ergebnisSichtbar || alles)) {
    ergebnis = {
      kernaussagen: (a.kernaussagen || []).map((k) => String(k || '').trim()).filter(Boolean),
      themen: (a.themen || [])
        .map((t) => ({ titel: String(t?.titel || '').trim(), tonlage: t?.tonlage || 'gemischt' }))
        .filter((t) => t.titel),
      hinweis: String(a.hinweis || '').trim(),
      seit: a.kundenSichtbarAm || a.freigegebenAm || '',
      entwurf: !ergebnisSichtbar,
    };
  }

  // Zustand je Bereich: offen, gesperrt (vorgesehen, noch nicht freigeschaltet) oder nicht vorhanden
  const zustand = (offen, vorgesehen) => (offen ? 'offen' : vorgesehen ? 'gesperrt' : null);
  const hat = (art) => messungen.some((m) => m.art === art);
  const gibt = (art) => gueltig.some((m) => m.art === art);
  const bereiche = {
    ausgangsbasis: zustand(hat('start'), gibt('start')),
    interview: hatInterview ? 'offen' : null,
    ergebnis: zustand(!!ergebnis, hatInterview),
    zielbild: zustand(hat('ziel') || massnahmen.length > 0, gibt('ziel') || massnahmenRoh.length > 0),
    nachmessung: zustand(hat('nachher'), gibt('nachher')),
  };
  const neu = ['ausgangsbasis', 'ergebnis', 'zielbild', 'nachmessung'];
  const etwasOffen = neu.some((k) => bereiche[k] === 'offen');
  const etwasVorgesehen = ['ausgangsbasis', 'zielbild', 'nachmessung'].some((k) => bereiche[k] === 'gesperrt');
  // Ohne Interview gibt es im bisherigen Cockpit nichts zu sehen: dann gelten die Bereiche auch gesperrt
  const aktiv = etwasOffen || (!hatInterview && etwasVorgesehen);

  return {
    aktiv,
    firma: projekt?.kundenname || '',
    ansprache: projekt?.ansprache === 'sie' ? 'sie' : 'du',
    hatInterview,
    bereiche,
    messungen,
    massnahmen,
    ergebnis,
  };
}

// Nur diese Felder gehen hinaus. methode und notizIntern nie.
function messungAus(m, entwurf) {
  const zahl = (x) => (typeof x === 'number' && isFinite(x) ? x : null);
  const skalaMax = zahl(m.skalaMax) || 10;
  return {
    instrument: INSTRUMENTE.includes(m.instrument) ? m.instrument : 'aussenblick',
    art: m.art,
    stichtag: m.stichtag ? String(m.stichtag).slice(0, 10) : '',
    skalaMax,
    zielmarke: zahl(m.zielmarke),
    gesamt: zahl(m.gesamt),
    gesamtAnteil: zahl(m.gesamtAnteil),
    einleitung: String(m.einleitung || '').trim(),
    werte: (m.werte || []).filter((w) => w && String(w.name || '').trim()).map((w) => ({
      schluessel: String(w.schluessel || w.name || '').trim(),
      name: String(w.name || '').trim(),
      beschreibung: String(w.beschreibung || '').trim(),
      frage: String(w.frage || '').trim(),
      wert: zahl(w.wert),
      anteil: zahl(w.anteil),
      beleg: String(w.beleg || '').trim(),
      kostet: String(w.kostet || '').trim(),
      hebel: zahl(w.hebel) || 0,
      einfluss: w.einfluss === 'mit_anderen' ? 'mit_anderen' : 'eigen',
    })),
    eigeneZahlen: (m.eigeneZahlen || []).filter((e) => e && String(e.name || '').trim()).map((e) => ({
      name: String(e.name || '').trim(),
      wert: String(e.wert || '').trim(),
    })),
    quellen: String(m.quellen || '').trim(),
    beispiel: m.beispiel === true,
    entwurf: !!entwurf,
  };
}

// ---------------------------------------------------------------------------
// Helfer
// ---------------------------------------------------------------------------
async function alle(entitaet, query, sort = 'created_date') {
  const out = [];
  for (let seite = 0; seite < 50; seite++) {
    const teil = await entitaet.filter(query, sort, SEITE, out.length);
    if (!teil || teil.length === 0) break;
    out.push(...teil);
    if (teil.length < SEITE) break;
  }
  return out;
}

function alsDatum(iso) {
  if (!iso) return null;
  let s = String(iso);
  if (/T\d/.test(s) && !/(Z|[+-]\d{2}:?\d{2})$/.test(s)) s += 'Z';
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}
