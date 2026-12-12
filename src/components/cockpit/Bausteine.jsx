import React, { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, Lock, Check } from "lucide-react";
import {
  F, H2, tx, fmt, datumLang, rechteText, Etikett, Markierung,
  Ausgangsbasis, Zielbild, Massnahmen, Nachmessung, Ergebnis, InterviewKurz,
} from "@/components/cockpit/BausteinTeile";

// Kundenbereiche im Kunden-Cockpit (/k/:code): Ausgangsbasis, Interview, Ergebnis,
// Zielbild mit Maßnahmen, Nachmessung. Ein Rahmen für alle drei Messinstrumente
// (Außenblick-Kennzahlen, Team, Spiegel).
//
// Diese Hülle übernimmt die Seite nur, wenn die Funktion „kundenBereiche“ für das
// Projekt etwas meldet (aktiv = true). Sonst bleibt das Cockpit genau wie bisher.
// Alle Inhalte kommen fertig gefiltert vom Server: nur Freigeschaltetes, nie die
// Methode, nie interne Notizen.
//
// Typografie wie im Cockpit: Gilroy hat keine Gedankenstriche, typografischen
// Anführungszeichen oder Mittelpunkte. Sichtbare Texte mit Doppelpunkt, Komma, Punkt.

const REITER = [
  ["ausgangsbasis", "Ausgangsbasis"],
  ["interview", "Interview"],
  ["ergebnis", "Ergebnis"],
  ["zielbild", "Zielbild"],
  ["nachmessung", "Nachmessung"],
];
const INSTRUMENTE = ["aussenblick", "team", "spiegel"];

export default function Bausteine({ d, b, interview, onAbmelden, setAlles, kontakt }) {
  const [params, setParams] = useSearchParams();
  const sie = b.ansprache === "sie";
  const firma = b.firma || d?.projekt?.firma || "";

  const reiter = REITER.filter(([k]) => b.bereiche?.[k]);
  const ersterOffen = reiter.find(([k]) => b.bereiche[k] === "offen");
  const wunsch = params.get("bereich");
  const aktiv = reiter.some(([k]) => k === wunsch) ? wunsch : (ersterOffen || reiter[0] || [null])[0];
  const gesperrt = aktiv && b.bereiche[aktiv] === "gesperrt";

  useEffect(() => {
    const vorher = document.title;
    document.title = sie ? "andi fragt. | Ihr Kundenbereich" : "andi fragt. | Dein Kundenbereich";
    return () => { document.title = vorher; };
  }, [sie]);

  function waehle(k) {
    const n = new URLSearchParams(params);
    n.set("bereich", k);
    setParams(n, { replace: true });
    try { window.scrollTo({ top: 0 }); } catch (e) { /* egal */ }
  }

  const von = (art) => (b.messungen || []).filter((m) => m.art === art);
  const startVon = (instrument) => von("start").filter((m) => m.instrument === instrument).slice(-1)[0] || null;
  const eingebettet = aktiv === "interview" && !sie;

  return (
    <div className="min-h-screen bg-white flex flex-col" style={{ color: F.text, fontFamily: "var(--schrift-marke)" }}>
      {b.vorschau && (
        <div className="px-6 py-2.5 text-sm flex flex-wrap items-center gap-x-4 gap-y-2 justify-center" style={{ background: "#ffd8a8" }}>
          <span className="font-semibold">Vorschau für Rittler &amp; Co. Der Kunde sieht diese Leiste nicht.</span>
          <span className="inline-flex rounded-md overflow-hidden" style={{ border: "1px solid #2d2d2d" }}>
            <button type="button" onClick={() => setAlles(false)} className="px-3 min-h-[32px] font-medium" style={{ background: b.alles ? "transparent" : "#2d2d2d", color: b.alles ? "#2d2d2d" : "#fff" }}>Wie der Kunde</button>
            <button type="button" onClick={() => setAlles(true)} className="px-3 min-h-[32px] font-medium" style={{ background: b.alles ? "#2d2d2d" : "transparent", color: b.alles ? "#fff" : "#2d2d2d" }}>Mit Entwürfen und Beispielen</button>
          </span>
        </div>
      )}

      <header style={{ borderBottom: `1px solid ${F.linie}` }}>
        <div className="max-w-[1160px] mx-auto px-6 py-3.5 flex flex-wrap items-center gap-x-8 gap-y-2">
          <p className="text-[24px] font-black">andi fragt<span style={{ color: F.akzent }}>.</span></p>
          <nav aria-label="Bereiche" className="flex-1 flex flex-wrap gap-1">
            {reiter.map(([k, t]) => {
              const zu = b.bereiche[k] === "gesperrt";
              const an = k === aktiv;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => waehle(k)}
                  aria-current={an ? "page" : undefined}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 text-sm font-medium"
                  style={{ color: zu && !an ? F.grauMid : F.text, borderBottom: `3px solid ${an ? F.akzent : "transparent"}` }}
                >
                  {zu && <Lock size={13} aria-hidden="true" />}
                  {t}
                  {zu && <span className="sr-only">, noch nicht freigeschaltet</span>}
                </button>
              );
            })}
          </nav>
          <div className="flex items-center gap-4">
            {firma && <span className="text-sm font-semibold">{firma}</span>}
            {!b.vorschau && (
              <button type="button" onClick={onAbmelden} className="inline-flex items-center min-h-[40px] px-3.5 rounded-md text-[13px] font-medium" style={{ border: "1px solid #b3b3b3" }}>
                Abmelden
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {gesperrt && <Gesperrt name={(REITER.find(([k]) => k === aktiv) || [])[1]} sie={sie} />}

        {!gesperrt && aktiv === "ausgangsbasis" && von("start").map((m, i) => (
          <Ausgangsbasis key={`${m.instrument}-${i}`} m={m} firma={firma} sie={sie} />
        ))}

        {!gesperrt && aktiv === "interview" && (sie ? <InterviewKurz d={d} /> : interview)}

        {!gesperrt && aktiv === "ergebnis" && b.ergebnis && <Ergebnis e={b.ergebnis} firma={firma} sie={sie} />}

        {!gesperrt && aktiv === "zielbild" && (
          <>
            {von("ziel").map((m, i) => (
              <Zielbild key={`${m.instrument}-${i}`} m={m} start={startVon(m.instrument)} firma={firma} sie={sie} />
            ))}
            {(b.massnahmen || []).length > 0 && <Massnahmen liste={b.massnahmen} sie={sie} allein={von("ziel").length === 0} />}
          </>
        )}

        {!gesperrt && aktiv === "nachmessung" && INSTRUMENTE.map((ins) => {
          const reihe = von("nachher").filter((m) => m.instrument === ins);
          if (!reihe.length) return null;
          return <Nachmessung key={ins} nach={reihe[reihe.length - 1]} fruehere={reihe.slice(0, -1)} start={startVon(ins)} firma={firma} sie={sie} />;
        })}
      </main>

      <footer className="max-w-[1160px] w-full mx-auto px-6 pt-16 pb-12">
        {!eingebettet && (
          <div className="rounded-[20px] text-white px-6 sm:px-9 py-10 flex flex-wrap items-center justify-between gap-7" style={{ background: F.dunkel }}>
            <div className="flex-[1_1_380px] min-w-0">
              <h2 className="text-[26px] sm:text-[30px] leading-tight font-black uppercase">{tx(sie, "Fragen zu deinem Stand?", "Fragen zu Ihrem Stand?")}</h2>
              <p className="mt-3 text-base leading-relaxed" style={{ color: "#e2dfdc" }}>
                {tx(sie, "Schreib uns oder ruf an. Wir gehen die Seite gern mit dir durch.", "Schreiben Sie uns oder rufen Sie an. Wir gehen die Seite gern mit Ihnen durch.")}
              </p>
            </div>
            {kontakt && (
              <div className="flex flex-wrap gap-3">
                <a href={`mailto:${kontakt.mail}`} className="inline-flex items-center min-h-[48px] px-5 rounded-md bg-white text-[15px] font-semibold" style={{ color: F.text }}>{kontakt.mail}</a>
                <a href={`tel:${String(kontakt.tel).replace(/\s/g, "")}`} className="inline-flex items-center min-h-[48px] px-5 rounded-md text-[15px] font-semibold text-white" style={{ border: "1px solid #767676" }}>{kontakt.tel}</a>
              </div>
            )}
          </div>
        )}
        <p className="mt-8 max-w-[860px] text-[13px] leading-relaxed" style={{ color: F.grauMid }}>{rechteText(firma)}</p>
      </footer>
    </div>
  );
}

function Gesperrt({ name, sie }) {
  return (
    <section className="max-w-[1160px] mx-auto px-6 pt-16">
      <div className="rounded-[20px] px-6 sm:px-10 py-14 flex flex-col items-start gap-5" style={{ background: F.grau }}>
        <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white" style={{ border: `1px solid ${F.linie}` }}>
          <Lock size={20} aria-hidden="true" />
        </span>
        <Etikett>{name}</Etikett>
        <h2 className={H2}>Noch nicht freigeschaltet</h2>
        <p className="max-w-[620px] text-lg leading-relaxed" style={{ color: F.daempft }}>
          {tx(sie,
            "Rittler & Co schaltet diesen Bereich frei, sobald er für dich bereit ist. Du musst nichts tun.",
            "Rittler & Co schaltet diesen Bereich frei, sobald er für Sie bereit ist. Sie müssen nichts tun.")}
        </p>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Anmeldung für Zugänge mit Kundenbereichen, in der Ansprache des Projekts
// ---------------------------------------------------------------------------
export function AnmeldungBereiche({ ansprache, passwort, setPasswort, onSubmit, fehler, laedt, kontakt }) {
  const sie = ansprache === "sie";
  const meldung = !fehler ? ""
    : fehler.art === "leer" ? tx(sie, "Bitte gib dein Passwort ein.", "Bitte geben Sie Ihr Passwort ein.")
    : fehler.art === "passwort" ? tx(sie, "Das Passwort stimmt nicht. Bitte prüfe die Schreibweise.", "Das Passwort stimmt nicht. Bitte prüfen Sie die Schreibweise.")
    : fehler.art === "gesperrt" ? tx(sie, `Zu viele Versuche. Bitte versuche es in ${fehler.minuten || 15} Minuten noch einmal.`, `Zu viele Versuche. Bitte versuchen Sie es in ${fehler.minuten || 15} Minuten noch einmal.`)
    : fehler.art === "zugang" ? "Dieser Link ist nicht gültig oder nicht mehr freigeschaltet."
    : fehler.art === "anmelden" ? ""
    : tx(sie, "Die Seite ist gerade nicht erreichbar. Bitte versuche es später noch einmal.", "Die Seite ist gerade nicht erreichbar. Bitte versuchen Sie es später noch einmal.");

  useEffect(() => {
    const vorher = document.title;
    document.title = sie ? "andi fragt. | Ihr Kundenbereich" : "andi fragt. | Dein Kundenbereich";
    return () => { document.title = vorher; };
  }, [sie]);

  return (
    <div className="min-h-screen flex flex-wrap bg-white" style={{ color: F.text, fontFamily: "var(--schrift-marke)" }}>
      <section className="relative overflow-hidden flex-[1_1_520px] min-w-0 text-white px-6 sm:px-14 py-12 flex flex-col justify-between gap-12" style={{ background: F.dunkel }}>
        <div aria-hidden="true" className="absolute rounded-full" style={{ bottom: -120, right: -120, width: 420, height: 420, border: `2px solid ${F.akzent}`, opacity: 0.3 }} />
        <div aria-hidden="true" className="absolute rounded-full" style={{ bottom: -40, right: -40, width: 260, height: 260, border: `2px solid ${F.akzent}`, opacity: 0.5 }} />
        <p className="relative text-[26px] font-black">andi fragt<span style={{ color: F.akzent }}>.</span></p>
        <div className="relative max-w-[520px]">
          <p className="text-[13px] font-medium uppercase tracking-[0.2em]" style={{ color: F.etikettDunkel }}>{tx(sie, "Dein Kundenbereich", "Ihr Kundenbereich")}</p>
          <h1 className="mt-4 text-[38px] sm:text-[52px] leading-[1.05] font-black uppercase">
            {tx(sie, "Sieh, wo dein Unternehmen ", "Sehen Sie, wo Ihr Unternehmen ")}<span style={{ color: F.akzent }}>steht.</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed" style={{ color: "#d9d6d3" }}>
            {tx(sie,
              "Dein Stand heute und was sich verändert. Jederzeit aktuell, am Handy und am Computer.",
              "Ihr Stand heute und was sich verändert. Jederzeit aktuell, am Handy und am Computer.")}
          </p>
        </div>
        <ul className="relative flex flex-wrap gap-3">
          {["Vertraulich", tx(sie, "Nur für dein Unternehmen", "Nur für Ihr Unternehmen")].map((t) => (
            <li key={t} className="flex items-center gap-2.5 min-h-[40px] px-4 rounded-full text-sm" style={{ border: "1px solid #5a5a5a" }}>
              <Check size={16} strokeWidth={2.4} color={F.gut} aria-hidden="true" /> {t}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex-[1_1_420px] min-w-0 flex items-center justify-center px-6 py-14">
        <div className="w-full max-w-[400px]">
          <h2 className="text-[32px] leading-tight font-extrabold">Willkommen</h2>
          <p className="mt-3 text-base leading-relaxed" style={{ color: F.daempft }}>
            {tx(sie, "Gib das Passwort ein, das du von Rittler & Co bekommen hast.", "Geben Sie das Passwort ein, das Sie von Rittler & Co bekommen haben.")}
          </p>
          <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-2.5">
            <label htmlFor="kb-pw" className="text-sm font-semibold">Passwort</label>
            <input
              id="kb-pw"
              type="password"
              autoComplete="current-password"
              value={passwort}
              onChange={(e) => setPasswort(e.target.value)}
              className="h-[52px] px-4 text-[17px] rounded-md bg-white focus:outline-none focus:ring-4 focus:ring-[#ffc2d0]"
              style={{ border: "1px solid #b3b3b3", fontFamily: "inherit" }}
              aria-invalid={!!meldung}
              aria-describedby={meldung ? "kb-fehler" : undefined}
            />
            {meldung && <p id="kb-fehler" role="alert" className="text-sm" style={{ color: "#b00d36" }}>{meldung}</p>}
            <button
              type="submit"
              disabled={laedt}
              className="mt-3.5 inline-flex items-center justify-center gap-2.5 min-h-[52px] rounded-md text-white text-[15px] font-semibold uppercase tracking-[0.04em] disabled:opacity-60"
              style={{ background: F.akzentTief }}
            >
              {laedt ? "Wird geöffnet" : "Kundenbereich öffnen"} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
          {kontakt && (
            <p className="mt-6 text-sm leading-relaxed" style={{ color: F.daempft }}>
              {tx(sie, "Passwort vergessen? Schreib uns an ", "Passwort vergessen? Schreiben Sie uns an ")}
              <a href={`mailto:${kontakt.mail}`} className="font-semibold hover:underline" style={{ color: "#c4103f" }}>{kontakt.mail}</a>.
            </p>
          )}
          <p className="mt-10 text-[12px] leading-relaxed" style={{ color: F.grauMid }}>{rechteText("")}</p>
        </div>
      </section>
    </div>
  );
}

export { Markierung, fmt, datumLang };
