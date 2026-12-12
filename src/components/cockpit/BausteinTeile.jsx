import React from "react";
import { ArrowRight, Check } from "lucide-react";

// Bauteile der Kundenbereiche. Farben und Schrift wie im Kunden-Cockpit.
// Sichtbare Texte ohne Gedankenstriche, typografische Anführungszeichen,
// Mittelpunkte, Auslassungspunkte und Pfeilzeichen (Gilroy hat sie nicht).

export const F = {
  akzent: "#ff3764",
  akzentTief: "#e02551",
  etikett: "#d4164a",
  etikettDunkel: "#ff7a98",
  text: "#2d2d2d",
  daempft: "#5a5a5a",
  grauMid: "#767676",
  linie: "#e8e6e4",
  grau: "#f6f5f4",
  hauch: "#fff0f3",
  hauchRand: "#f3c6d1",
  rosa: "#ffc2d0",
  gut: "#45d085",
  gutText: "#1d6b43",
  gutHauch: "#e6f8ee",
  dunkel: "#2d2d2d",
};
export const H2 = "font-black uppercase leading-[1.1] text-[30px] sm:text-[40px]";
export const tx = (sie, du, s) => (sie ? s : du);
export const fmt = (n) => (n == null ? "" : new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(n));
export const datumLang = (k) => (k ? `${k.slice(8, 10)}.${k.slice(5, 7)}.${k.slice(0, 4)}` : "");

// Rechtehinweis: eine Stelle für alle Seiten der Kundenbereiche.
// Wer als Inhaber genannt wird, ist hier zu ändern.
export const RECHTE_INHABER = "Rittler & Co aus Graz";
export function rechteText(firma) {
  const fuer = firma ? `Nur für ${firma}. ` : "";
  return `Vertraulich. ${fuer}Kennzahlen, Zählregeln, Aufbau, Auswertung und Darstellung dieser Seite sind geistiges Eigentum von andi fragt., einer Methode von ${RECHTE_INHABER}. Keine Weitergabe, Vervielfältigung oder Nachbildung ohne schriftliche Zustimmung.`;
}

const INSTRUMENT = {
  aussenblick: {
    etikett: (sie) => tx(sie, "Dein Auftritt von außen", "Ihr Auftritt von außen"),
    gesamt: "Gesamtwert",
    start: (firma) => `Wo ${firma || "das Unternehmen"} heute steht`,
  },
  team: {
    etikett: (sie) => tx(sie, "Dein Team", "Ihr Team"),
    gesamt: "Kopfzahl",
    start: (firma) => `Wie das Team ${firma || "das Unternehmen"} heute erlebt`,
  },
  spiegel: {
    etikett: () => "Innen und außen",
    gesamt: "Gesamtwert",
    start: () => "Wie nah innen und außen beieinander liegen",
  },
};
const instrument = (m) => INSTRUMENT[m?.instrument] || INSTRUMENT.aussenblick;
// Ampel der Skalenkreise wie im freigegebenen Prototyp: bis zur halben Zielmarke rot,
// darüber orange, ab der Zielmarke grün (bei Zielmarke 8: bis 4 rot, 5 bis 7 orange, ab 8 grün).
// Ohne Zielmarke gelten 40 und 80 Prozent der Skala. Gerechnet wird mit dem gerundeten Wert.
const AMPEL = {
  rot: { f: "#e0352b", s: "#fbe1df" },
  orange: { f: "#f0a202", s: "#fdf0d2" },
  gruen: { f: "#1e9e5a", s: "#dff3e8" },
};
const farbeFuer = (wert, zielmarke, max = 10) => {
  if (wert == null) return { f: F.grauMid, s: F.linie };
  const v = Math.round(wert);
  const gruenAb = zielmarke != null ? zielmarke : max * 0.8;
  const rotBis = zielmarke != null ? zielmarke / 2 : max * 0.4;
  return v >= gruenAb ? AMPEL.gruen : v <= rotBis ? AMPEL.rot : AMPEL.orange;
};
const schluessel = (w) => w.schluessel || w.name;

export function Etikett({ children, className = "" }) {
  return <p className={`text-[13px] font-medium uppercase tracking-[0.2em] ${className}`} style={{ color: F.etikett }}>{children}</p>;
}

// Nur in der Vorschau für Rittler & Co zu sehen: Entwürfe und Beispielwerte
export function Markierung({ m }) {
  if (!m || (!m.beispiel && !m.entwurf)) return null;
  return (
    <p className="mb-6 px-4 py-2.5 rounded-md text-sm font-semibold" style={{ background: "#ffd8a8" }}>
      {m.beispiel
        ? "Beispielwerte. Nur zur Darstellung, nichts davon ist gemessen. Der Kunde sieht diesen Block nie."
        : "Entwurf. Für den Kunden noch nicht sichtbar."}
    </p>
  );
}

export function Ring({ wert, max = 10, anteil, groesse = 96, staerke = 9, farbe = F.text, titel }) {
  const r = (groesse - staerke) / 2;
  const u = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, anteil != null ? anteil / 100 : (wert || 0) / max));
  const c = groesse / 2;
  const ton = typeof farbe === "string" ? farbe : farbe.f;
  const spur = typeof farbe === "string" ? F.linie : farbe.s;
  return (
    <svg width={groesse} height={groesse} viewBox={`0 0 ${groesse} ${groesse}`} role="img" aria-label={`${titel ? `${titel}: ` : ""}${fmt(wert)} von ${fmt(max)}`} className="shrink-0">
      <circle cx={c} cy={c} r={r} fill="#ffffff" stroke={spur} strokeWidth={staerke} />
      {p > 0 && (
        <circle cx={c} cy={c} r={r} fill="none" stroke={ton} strokeWidth={staerke} strokeLinecap="round"
          strokeDasharray={`${u * p} ${u}`} transform={`rotate(-90 ${c} ${c})`} />
      )}
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fontSize={groesse * 0.3} fontWeight="900" fill={F.text} style={{ fontFamily: "inherit" }}>
        {wert == null ? "?" : fmt(wert)}
      </text>
    </svg>
  );
}

function Abschnitt({ children }) {
  return <section className="max-w-[1160px] mx-auto px-6 pt-14">{children}</section>;
}

function Chip({ children, ton = "neutral" }) {
  const farben = {
    neutral: { background: F.grau, color: F.text },
    gut: { background: F.gutHauch, color: F.gutText },
    akzent: { background: F.hauch, color: F.etikett },
    dunkel: { background: F.dunkel, color: "#fff" },
  }[ton];
  return <span className="inline-flex items-center min-h-[28px] px-3 rounded-full text-[13px] font-semibold" style={farben}>{children}</span>;
}

function Balken({ von, bis, max, farbeBis }) {
  const p = (x) => `${Math.max(0, Math.min(100, ((x || 0) / max) * 100))}%`;
  return (
    <div className="relative h-3 rounded-full overflow-hidden" style={{ background: F.linie }} aria-hidden="true">
      <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: p(Math.max(von || 0, bis || 0)), background: farbeBis }} />
      <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: p(Math.min(von || 0, bis || 0)), background: F.text }} />
    </div>
  );
}

function ZweiRinge({ links, rechts, max, zielmarke, titelLinks, titelRechts }) {
  return (
    <div className="mt-9 rounded-[20px] px-6 sm:px-9 py-8 flex flex-wrap items-center gap-x-8 gap-y-6" style={{ background: F.grau }}>
      {links != null && (
        <>
          <div className="flex items-center gap-4">
            <Ring wert={links} max={max} groesse={104} farbe={farbeFuer(links, zielmarke, max)} titel={titelLinks} />
            <p className="text-[15px] font-semibold">{titelLinks}</p>
          </div>
          <ArrowRight size={26} aria-hidden="true" style={{ color: F.grauMid }} />
        </>
      )}
      <div className="flex items-center gap-4">
        <Ring wert={rechts} max={max} groesse={104} farbe={farbeFuer(rechts, zielmarke, max)} titel={titelRechts} />
        <p className="text-[15px] font-semibold">{titelRechts}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ausgangsbasis
// ---------------------------------------------------------------------------
export function Ausgangsbasis({ m, firma, sie }) {
  const I = instrument(m);
  const werte = m.werte || [];
  const darunter = m.zielmarke != null ? werte.filter((w) => w.wert != null && w.wert < m.zielmarke).length : null;
  const hebel = werte.filter((w) => w.hebel > 0).sort((a, b) => a.hebel - b.hebel);
  return (
    <Abschnitt>
      <Markierung m={m} />
      <Etikett>{I.etikett(sie)}</Etikett>
      <h2 className={`mt-3 ${H2}`}>{I.start(firma)}</h2>
      <p className="mt-4 max-w-[760px] text-lg leading-relaxed" style={{ color: F.daempft }}>
        {m.stichtag ? `Stichtag ${datumLang(m.stichtag)}. ` : ""}{m.einleitung}
      </p>

      {m.gesamt != null && (
        <div className="mt-9 rounded-[20px] px-6 sm:px-9 py-8 flex flex-wrap items-center gap-x-9 gap-y-6" style={{ background: F.grau }}>
          <Ring wert={m.gesamt} max={m.skalaMax} anteil={m.gesamtAnteil} groesse={132} staerke={12} farbe={farbeFuer(m.gesamt, m.zielmarke, m.skalaMax)} titel={I.gesamt} />
          <div className="flex-[1_1_320px] min-w-0">
            <p className="text-[24px] leading-tight font-black">{I.gesamt}: {fmt(m.gesamt)} von {fmt(m.skalaMax)}</p>
            {m.zielmarke != null && (
              <p className="mt-2 text-base leading-relaxed" style={{ color: F.daempft }}>
                Zielmarke: {fmt(m.zielmarke)}. {darunter} von {werte.length} Kennzahlen liegen darunter.
              </p>
            )}
            {hebel.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold">{tx(sie, "Deine größten Hebel:", "Ihre größten Hebel:")}</span>
                {hebel.map((w) => <Chip key={schluessel(w)} ton="dunkel">{w.hebel}. {w.name}</Chip>)}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-7 grid gap-5 md:grid-cols-2">
        {werte.map((w) => (
          <article key={schluessel(w)} className="rounded-[16px] p-6" style={{ border: `1px solid ${F.linie}` }}>
            <div className="flex items-start gap-5">
              <Ring wert={w.wert} max={m.skalaMax} anteil={w.anteil} groesse={84} farbe={farbeFuer(w.wert, m.zielmarke, m.skalaMax)} titel={w.name} />
              <div className="min-w-0">
                {w.frage && <p className="text-[12px] font-medium uppercase tracking-[0.18em]" style={{ color: F.etikett }}>{w.frage}</p>}
                <h3 className="mt-1 text-[20px] leading-tight font-extrabold">{w.name}</h3>
                {w.beschreibung && <p className="mt-1 text-[15px] leading-snug" style={{ color: F.daempft }}>{w.beschreibung}</p>}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {w.hebel > 0 && <Chip ton="dunkel">Hebel {w.hebel}</Chip>}
              {m.instrument === "aussenblick" && (
                <Chip>{w.einfluss === "mit_anderen" ? "Hängt auch von anderen ab" : tx(sie, "In deiner Hand", "In Ihrer Hand")}</Chip>
              )}
            </div>
            {(w.beleg || w.kostet) && (
              <dl className="mt-4 space-y-3 text-[15px] leading-relaxed">
                {w.beleg && (
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.14em]" style={{ color: F.grauMid }}>Was wir sehen</dt>
                    <dd>{w.beleg}</dd>
                  </div>
                )}
                {w.kostet && (
                  <div>
                    <dt className="text-[12px] font-semibold uppercase tracking-[0.14em]" style={{ color: F.grauMid }}>Was es kostet</dt>
                    <dd>{w.kostet}</dd>
                  </div>
                )}
              </dl>
            )}
          </article>
        ))}
      </div>

      {(m.eigeneZahlen || []).length > 0 && (
        <div className="mt-7 rounded-[16px] p-6" style={{ background: F.hauch, border: `1px solid ${F.hauchRand}` }}>
          <h3 className="text-[18px] font-extrabold">{tx(sie, "Deine Zahlen, nicht unsere", "Ihre Zahlen, nicht unsere")}</h3>
          <p className="mt-1 text-[15px]" style={{ color: F.daempft }}>
            {tx(sie, "Was es in Euro heißt, rechnen wir nur mit deinen Zahlen.", "Was es in Euro heißt, rechnen wir nur mit Ihren Zahlen.")}
          </p>
          <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2 text-[15px]">
            {m.eigeneZahlen.map((e) => (
              <li key={e.name} className="flex justify-between gap-4 py-1.5" style={{ borderBottom: `1px solid ${F.hauchRand}` }}>
                <span>{e.name}</span>
                <span className="font-semibold" style={{ color: e.wert ? F.text : F.grauMid }}>{e.wert || "noch offen"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {m.quellen && <p className="mt-6 max-w-[860px] text-[13px] leading-relaxed" style={{ color: F.grauMid }}>Quellen: {m.quellen}</p>}
    </Abschnitt>
  );
}

// ---------------------------------------------------------------------------
// Zielbild und Maßnahmen
// ---------------------------------------------------------------------------
export function Zielbild({ m, start, sie }) {
  const I = instrument(m);
  const heute = new Map((start?.werte || []).map((w) => [schluessel(w), w.wert]));
  return (
    <Abschnitt>
      <Markierung m={m} />
      <Etikett>{I.etikett(sie)}</Etikett>
      <h2 className={`mt-3 ${H2}`}>Wohin es gehen kann</h2>
      <p className="mt-4 max-w-[760px] text-lg leading-relaxed" style={{ color: F.daempft }}>
        Das Zielbild ist ein gerechneter Zielwert und keine Prognose. Wir versprechen keinen Wert. Wir messen nach.
        {m.einleitung ? ` ${m.einleitung}` : ""}
      </p>
      {m.gesamt != null && (
        <ZweiRinge links={start?.gesamt ?? null} rechts={m.gesamt} max={m.skalaMax} zielmarke={m.zielmarke} titelLinks="Heute" titelRechts="Zielbild" />
      )}
      <div className="mt-7">
        {(m.werte || []).map((w) => {
          const h = heute.get(schluessel(w));
          return (
            <div key={schluessel(w)} className="py-4 flex flex-wrap items-center gap-x-8 gap-y-2" style={{ borderBottom: `1px solid ${F.linie}` }}>
              <div className="flex-[1_1_260px] min-w-0">
                <p className="text-[17px] font-extrabold leading-tight">{w.name}</p>
                {w.beschreibung && <p className="text-[14px]" style={{ color: F.daempft }}>{w.beschreibung}</p>}
              </div>
              <p className="w-[200px] text-[15px]">
                {h != null && <>Heute <strong>{fmt(h)}</strong>, </>}Zielbild <strong>{fmt(w.wert)}</strong>
              </p>
              <div className="flex-[1_1_220px] min-w-[160px]"><Balken von={h ?? 0} bis={w.wert} max={m.skalaMax} farbeBis={F.rosa} /></div>
            </div>
          );
        })}
      </div>
    </Abschnitt>
  );
}

const STAND = {
  offen: { text: "Offen", ton: "neutral" },
  in_arbeit: { text: "In Arbeit", ton: "akzent" },
  umgesetzt: { text: "Umgesetzt", ton: "gut" },
};

export function Massnahmen({ liste, sie, allein }) {
  const fertig = liste.filter((x) => x.stand === "umgesetzt").length;
  return (
    <Abschnitt>
      {allein && <Etikett>Zielbild</Etikett>}
      <h2 className={allein ? `mt-3 ${H2}` : "text-[26px] font-black uppercase leading-tight"}>Maßnahmen</h2>
      <p className="mt-3 max-w-[760px] text-lg leading-relaxed" style={{ color: F.daempft }}>
        {tx(sie, "Was wir mit dir umsetzen und wie weit es ist.", "Was wir mit Ihnen umsetzen und wie weit es ist.")} {fertig} von {liste.length} umgesetzt.
      </p>
      <ol className="mt-6">
        {liste.map((x, i) => {
          const s = STAND[x.stand] || STAND.offen;
          return (
            <li key={`${x.titel}-${i}`} className="py-4 flex flex-wrap items-center gap-x-6 gap-y-2" style={{ borderBottom: `1px solid ${F.linie}` }}>
              <span className="w-9 text-[22px] font-black" style={{ color: F.akzent }}>{String(i + 1).padStart(2, "0")}</span>
              <div className="flex-[1_1_320px] min-w-0">
                <p className="text-[17px] font-extrabold leading-tight">{x.titel}</p>
                {x.betrifft && <p className="text-[14px]" style={{ color: F.daempft }}>Betrifft: {x.betrifft}</p>}
                {(x.beispiel || x.entwurf) && (
                  <p className="mt-1 text-[13px] font-semibold" style={{ color: "#8a5200" }}>
                    {x.beispiel ? "Beispiel, der Kunde sieht diese Zeile nie." : "Für den Kunden noch nicht sichtbar."}
                  </p>
                )}
              </div>
              <Chip ton={s.ton}>
                {x.stand === "umgesetzt" && <Check size={14} strokeWidth={2.6} aria-hidden="true" className="mr-1.5" />}
                {s.text}{x.stand === "umgesetzt" && x.umgesetztAm ? ` am ${datumLang(x.umgesetztAm)}` : ""}
              </Chip>
            </li>
          );
        })}
      </ol>
    </Abschnitt>
  );
}

// ---------------------------------------------------------------------------
// Nachmessung
// ---------------------------------------------------------------------------
export function Nachmessung({ nach, fruehere, start, sie }) {
  const I = instrument(nach);
  const vorher = new Map((start?.werte || []).map((w) => [schluessel(w), w.wert]));
  const zeilen = (nach.werte || []).map((w) => {
    const v = vorher.get(schluessel(w));
    return { w, v, diff: v != null && w.wert != null ? Math.round((w.wert - v) * 10) / 10 : null };
  });
  const mitVergleich = zeilen.filter((z) => z.diff != null);
  const besser = mitVergleich.filter((z) => z.diff > 0).length;
  const gleichGeblieben = mitVergleich.filter((z) => z.diff === 0).length;
  const zurueck = mitVergleich.filter((z) => z.diff < 0).length;
  const aufMarke = nach.zielmarke != null ? zeilen.filter((z) => (z.w.wert ?? 0) >= nach.zielmarke).length : null;
  return (
    <Abschnitt>
      <Markierung m={nach} />
      <Etikett>{I.etikett(sie)}</Etikett>
      <h2 className={`mt-3 ${H2}`}>Was sich verändert hat</h2>
      <p className="mt-4 max-w-[760px] text-lg leading-relaxed" style={{ color: F.daempft }}>
        Nachmessung vom {datumLang(nach.stichtag)}
        {start ? `, verglichen mit der Ausgangsbasis vom ${datumLang(start.stichtag)}. Gezählt nach denselben Regeln.` : "."}
        {nach.einleitung ? ` ${nach.einleitung}` : ""}
      </p>
      {nach.gesamt != null && (
        <ZweiRinge links={start?.gesamt ?? null} rechts={nach.gesamt} max={nach.skalaMax} zielmarke={nach.zielmarke} titelLinks="Ausgangsbasis" titelRechts="Nachmessung" />
      )}
      {mitVergleich.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          <Chip ton="gut">{besser} verbessert</Chip>
          <Chip>{gleichGeblieben} unverändert</Chip>
          {zurueck > 0 && <Chip ton="akzent">{zurueck} zurückgegangen</Chip>}
          {aufMarke != null && <Chip ton="dunkel">{aufMarke} von {zeilen.length} auf der Zielmarke</Chip>}
        </div>
      )}
      <div className="mt-7">
        {zeilen.map(({ w, v, diff }) => (
          <div key={schluessel(w)} className="py-4 flex flex-wrap items-center gap-x-8 gap-y-2" style={{ borderBottom: `1px solid ${F.linie}` }}>
            <div className="flex-[1_1_240px] min-w-0">
              <p className="text-[17px] font-extrabold leading-tight">{w.name}</p>
              {w.beschreibung && <p className="text-[14px]" style={{ color: F.daempft }}>{w.beschreibung}</p>}
            </div>
            <p className="w-[190px] text-[15px]">
              {v != null && <>Vorher <strong>{fmt(v)}</strong>, </>}jetzt <strong>{fmt(w.wert)}</strong>
            </p>
            <div className="w-[70px]">
              {diff != null && (
                <Chip ton={diff > 0 ? "gut" : diff < 0 ? "akzent" : "neutral"}>{diff > 0 ? `+${fmt(diff)}` : fmt(diff)}</Chip>
              )}
            </div>
            <div className="flex-[1_1_200px] min-w-[150px]">
              <Balken von={v ?? w.wert} bis={w.wert} max={nach.skalaMax} farbeBis={diff != null && diff < 0 ? F.rosa : F.gut} />
            </div>
          </div>
        ))}
      </div>
      {(fruehere || []).length > 0 && (
        <p className="mt-6 text-[14px]" style={{ color: F.daempft }}>
          Frühere Nachmessungen: {fruehere.map((f) => `${datumLang(f.stichtag)} mit ${fmt(f.gesamt)}`).join(", ")}.
        </p>
      )}
      {nach.quellen && <p className="mt-4 max-w-[860px] text-[13px] leading-relaxed" style={{ color: F.grauMid }}>Quellen: {nach.quellen}</p>}
    </Abschnitt>
  );
}

// ---------------------------------------------------------------------------
// Ergebnis: die freigegebene Fassung aus den Interviews
// ---------------------------------------------------------------------------
const TONLAGE = {
  kritisch: { text: "Kritisch", ton: "akzent" },
  wunsch: { text: "Wunsch", ton: "neutral" },
  konstruktiv: { text: "Konstruktiv", ton: "neutral" },
  positiv: { text: "Positiv", ton: "gut" },
  gemischt: { text: "Gemischt", ton: "neutral" },
};

export function Ergebnis({ e, sie }) {
  return (
    <Abschnitt>
      <Markierung m={e} />
      <Etikett>{tx(sie, "Dein Ergebnis", "Ihr Ergebnis")}</Etikett>
      <h2 className={`mt-3 ${H2}`}>Was die Interviews zeigen</h2>
      {e.kernaussagen.length > 0 && (
        <ol className="mt-8 grid gap-4">
          {e.kernaussagen.map((k, i) => (
            <li key={i} className="rounded-[16px] p-6 flex gap-5" style={{ border: `1px solid ${F.linie}` }}>
              <span className="text-[26px] leading-none font-black" style={{ color: F.akzent }}>{String(i + 1).padStart(2, "0")}</span>
              <p className="text-[18px] leading-relaxed">{k}</p>
            </li>
          ))}
        </ol>
      )}
      {e.themen.length > 0 && (
        <div className="mt-10">
          <h3 className="text-[22px] font-black uppercase leading-tight">Themen aus den offenen Antworten</h3>
          <ul className="mt-4">
            {e.themen.map((t, i) => {
              const ton = TONLAGE[t.tonlage] || TONLAGE.gemischt;
              return (
                <li key={`${t.titel}-${i}`} className="py-3 flex flex-wrap items-center justify-between gap-3" style={{ borderBottom: `1px solid ${F.linie}` }}>
                  <span className="text-[17px] font-semibold">{t.titel}</span>
                  <Chip ton={ton.ton}>{ton.text}</Chip>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {e.hinweis && <p className="mt-6 max-w-[860px] text-[14px] leading-relaxed" style={{ color: F.daempft }}>{e.hinweis}</p>}
      <p className="mt-6 max-w-[860px] text-[13px] leading-relaxed" style={{ color: F.grauMid }}>
        Diese Seite zeigt zusammengefasste Aussagen. Antworten einzelner Personen sind für niemanden einsehbar, auch nicht für die Geschäftsführung.
      </p>
    </Abschnitt>
  );
}

// ---------------------------------------------------------------------------
// Interview in Sie-Form: kurzer Stand je Gruppe. Das ausführliche Cockpit gibt
// es bisher nur in Du-Form, es wird für Du-Projekte unverändert eingebettet.
// ---------------------------------------------------------------------------
const ZG = { geschaeftsfuehrung: "Führung", mitarbeiter: "Team", kunden: "Kunden", partner: "Partner" };

export function InterviewKurz({ d }) {
  const gruppen = d?.gruppen || [];
  const k = d?.kennzahlen || {};
  return (
    <Abschnitt>
      <Etikett>Ihre Interviews</Etikett>
      <h2 className={`mt-3 ${H2}`}>{d?.phase === "abgeschlossen" ? "Ihre Interviews sind abgeschlossen" : "So laufen Ihre Interviews"}</h2>
      {gruppen.length === 0 ? (
        <p className="mt-4 text-lg" style={{ color: F.daempft }}>Die Interviews haben noch nicht begonnen.</p>
      ) : (
        <>
          <p className="mt-4 text-lg" style={{ color: F.daempft }}>
            {fmt(k.fertig || 0)} Interviews fertig beantwortet{k.begonnen ? `, ${fmt(k.begonnen)} begonnen` : ""}.
          </p>
          <div className="mt-7">
            {gruppen.map((g, i) => (
              <div key={`${g.name}-${i}`} className="py-4 flex flex-wrap items-center gap-x-8 gap-y-2" style={{ borderBottom: `1px solid ${F.linie}` }}>
                <div className="flex-[1_1_260px] min-w-0">
                  <p className="text-[12px] font-medium uppercase tracking-[0.18em]" style={{ color: F.etikett }}>{ZG[g.zielgruppe] || "Team"}</p>
                  <p className="text-[17px] font-extrabold leading-tight">{g.name}</p>
                </div>
                <p className="w-[220px] text-[15px]">
                  <strong>{fmt(g.fertig)}</strong> fertig{g.eingeladen ? ` von ${fmt(g.eingeladen)} eingeladenen` : ""}
                </p>
                <Chip ton={g.status === "geschlossen" ? "gut" : "neutral"}>
                  {g.status === "geschlossen" ? "Abgeschlossen" : g.endetAm ? `Läuft bis ${datumLang(g.endetAm)}` : "Läuft"}
                </Chip>
                <Chip ton={g.schwelle ? "gut" : "neutral"}>{g.schwelle ? "Mindestzahl erreicht" : `Mindestzahl ${fmt(g.mindest)} noch offen`}</Chip>
              </div>
            ))}
          </div>
        </>
      )}
      <p className="mt-6 max-w-[860px] text-[13px] leading-relaxed" style={{ color: F.grauMid }}>
        Dieser Bereich zeigt ausschließlich Teilnahmezahlen. Antworten einzelner Personen sind für niemanden einsehbar, auch nicht für die Geschäftsführung.
      </p>
    </Abschnitt>
  );
}
