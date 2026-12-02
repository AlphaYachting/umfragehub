import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Eye, Handshake, Ruler, ShieldCheck, Users, Wallet } from "lucide-react";
import {
  BREITE, Etikett, F, H1_STIL, H2_STIL, Hauptknopf, KONTAKT_TEL, LEAD_STIL, Modulseite, TEXT_STIL, mailAn,
} from "@/components/oeffentlich/Oeffentlich";
import Faq from "@/components/oeffentlich/Faq";

// Öffentliche Seite /marketing-pruefen (02.12.2026).
//
// Anlass: In Googles KI-Modus wird andi fragt. bei der Frage "Wer prüft unabhängig, ob unser
// Marketing wirkt?" nicht genannt (analyse/ki-suche-eigenbild-2026-12-02.md). Die Seite beantwortet
// genau diese Frage: Antwort im ersten Absatz, danach Signale, Ablauf, Zusagen, Vergleich, Fragen.
// Entscheidung Alfons (02.12.2026): andi fragt. ist Prüfstein, setzt nicht um und ist dadurch unabhängig.
//
// Regeln: immer Interview, nie Befragung. Keine Gedankenstriche, typografischen Anführungszeichen,
// Mittelpunkte oder Auslassungspunkte (Gilroy hat sie nicht). Keine Kritik an Agenturen.
// Keine erfundenen Zahlen: Preise, Dauer und Aufwand wie auf der Preisseite und in der FAQ.

const SITE = "https://andifragt.at";
const TEL_LINK = `tel:${KONTAKT_TEL.replace(/\s/g, "")}`;

const SEITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE}/marketing-pruefen`,
  url: `${SITE}/marketing-pruefen`,
  name: "Wer prüft, ob dein Marketing wirkt?",
  description:
    "andi fragt. prüft Marketing und Positionierung unabhängig: Interviews mit Kunden, Team und Vertrieb zeigen, wo die Botschaft ankommt und wo Werbegeld versickert. Ohne eigene Umsetzung.",
  inLanguage: "de-AT",
  about: { "@id": `${SITE}/#leistung` },
  publisher: { "@type": "Organization", name: "Rittler & Co GmbH", url: "https://www.werbe-agentur-graz.at" },
};

const GRUENDE = [
  {
    icon: BarChart3,
    titel: "Zahlen zeigen Klicks, nicht Gründe.",
    text: "Dein Werbekonto zeigt, was geklickt wurde. Warum jemand kauft, zögert oder abspringt, steht dort nicht.",
  },
  {
    icon: Handshake,
    titel: "Wer umsetzt, braucht ein gutes Briefing.",
    text: "Deine Agentur und dein Marketing setzen um, was im Briefing steht. Ob das Briefing stimmt, sieht am besten jemand von außen.",
  },
  {
    icon: Eye,
    titel: "Von oben sieht man anders.",
    text: "Die Führung sieht ihr Unternehmen meist anders, als Kunden und Team es erleben. In diesem Abstand liegen die Lücken.",
  },
];

const SIGNALE = [
  "Du gibst Geld für Werbung aus und kannst nicht sagen, welche Botschaft verkauft.",
  "Es kommen Anfragen, aber nicht die richtigen.",
  "Gespräche mit Kunden landen immer öfter beim Preis.",
  "Website und Anzeigen würden mit anderem Logo auch zum Mitbewerb passen.",
  "Führung, Marketing und Vertrieb beschreiben euer Angebot unterschiedlich.",
  "Eine größere Investition steht an: Website, Kampagne, Messe oder Übergabe.",
];

const ABLAUF = [
  {
    nr: "01",
    titel: "Blick von außen",
    text: "Wir sehen uns an, was dein Unternehmen heute öffentlich sagt: Website, Anzeigen, Suche und KI-Suche.",
  },
  {
    nr: "02",
    titel: "Die richtigen Fragen",
    text: "Im Zielgespräch klären wir, welche Annahmen in deinem Unternehmen geprüft werden müssen. Daraus entsteht für jede Gruppe ein eigenes Interview.",
  },
  {
    nr: "03",
    titel: "Interviews",
    text: "Führung, Team, Vertrieb und Kunden antworten vertraulich, 15 bis 30 Minuten je Person, am Handy oder am Computer.",
  },
  {
    nr: "04",
    titel: "Ergebnis",
    text: "Du bekommst die Lücken mit Belegen, Entscheidungen für die Führung und Botschaften fürs Marketing. Alles persönlich präsentiert.",
  },
];

const ZUSAGEN = [
  {
    icon: ShieldCheck,
    titel: "Wir setzen nicht um.",
    text: "Kampagnen, Website und Gestaltung bleiben bei deinem Team oder deiner Agentur. So bleibt die Prüfung unabhängig.",
  },
  {
    icon: Users,
    titel: "Du prüfst mit deiner Agentur gegen.",
    text: "Jede Aussage hat einen Beleg aus den Interviews. Du kannst das Ergebnis mit deiner eigenen Agentur durchgehen.",
  },
  {
    icon: Wallet,
    titel: "Fixpreis vor dem Start.",
    text: "Ab 2.900 Euro netto, je nach Zahl der Personen. Das Erstgespräch ist kostenlos.",
  },
  {
    icon: Ruler,
    titel: "Wir messen nach.",
    text: "Kein Prozentversprechen. Nach sechs Monaten zeigt ein kurzer Puls, ob sich mit deinen Zahlen etwas bewegt hat.",
  },
];

const VERGLEICH = [
  {
    wer: "Deine Agentur oder dein Marketing",
    was: "Setzt um, was im Briefing steht: Kampagnen, Website, Inhalte.",
    wann: "Wenn klar ist, was gesagt werden soll und zu wem.",
  },
  {
    wer: "Marktforschungsinstitut",
    was: "Beantwortet die Fragen, die du stellst, mit Zahlen aus großen Stichproben.",
    wann: "Wenn du die Frage schon genau kennst und Repräsentativität brauchst.",
  },
  {
    wer: "andi fragt.",
    was: "Klärt zuerst die richtigen Fragen, interviewt Kunden, Team und Vertrieb und zeigt, was daraus für Marketing und Führung folgt.",
    wann: "Wenn du wissen willst, ob die Richtung stimmt, bevor du mehr Geld ausgibst.",
    wir: true,
  },
];

export default function MarketingPruefen() {
  return (
    <Modulseite titel="Wer prüft, ob dein Marketing wirkt? | andi fragt." modul="Prüfstein">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SEITE_LD) }} />

      {/* Einstieg: die Antwort steht im ersten Absatz */}
      <section className={`${BREITE} pt-14 pb-16`}>
        <Etikett>Unabhängiger Prüfstein für Marketing und Positionierung</Etikett>
        <h1 className="mt-4 max-w-[960px]" style={H1_STIL}>
          Wer prüft, ob dein Marketing <span style={{ color: F.akzent }}>wirkt?</span>
        </h1>
        <p className="mt-6" style={{ ...LEAD_STIL, maxWidth: 760, color: F.daempft }}>
          <strong className="font-semibold" style={{ color: F.text }}>andi fragt.</strong> prüft es unabhängig. Wir
          fragen die, die es wissen: deine Kunden, dein Team und deinen Vertrieb. Du erfährst, wo deine Botschaft
          ankommt, wo dein Werbegeld versickert und was du ändern solltest. Umsetzen kannst du es mit deinem Team
          oder deiner Agentur, wir setzen nicht um.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Hauptknopf href={mailAn("andi fragt. Marketing prüfen")}>Erstgespräch vereinbaren</Hauptknopf>
          <a
            href="#ablauf"
            className="inline-flex items-center justify-center min-h-[48px] px-6 rounded text-sm font-semibold"
            style={{ border: "1px solid var(--farbe-linie-kraeftig)", color: F.text, textDecoration: "none" }}
          >
            So läuft die Prüfung ab
          </a>
        </div>
        <p className="mt-4 text-[15px]" style={{ color: F.daempft }}>
          30 Minuten, kostenlos, online oder am Telefon:{" "}
          <a href={TEL_LINK} className="font-semibold hover:underline whitespace-nowrap" style={{ color: F.text }}>
            {KONTAKT_TEL}
          </a>
        </p>
      </section>

      {/* Warum man es von innen nicht sieht */}
      <section className="py-20" style={{ background: F.grau }}>
        <div className={BREITE}>
          <Etikett>Warum eine Prüfung von außen</Etikett>
          <h2 className="mt-3 max-w-[820px]" style={H2_STIL}>
            Ob Marketing wirkt, sieht man <span style={{ color: F.akzent }}>von innen schwer.</span>
          </h2>
          <ul className="mt-10 grid gap-5 grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
            {GRUENDE.map(({ icon: Icon, titel, text }) => (
              <li key={titel} className="rounded-[20px] bg-white p-7">
                <Icon size={28} strokeWidth={1.5} style={{ color: F.akzent }} aria-hidden="true" />
                <h3 className="mt-4 text-xl font-bold leading-[1.3]">{titel}</h3>
                <p className="mt-2.5 leading-[1.65]" style={{ color: F.daempft }}>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Signale */}
      <section className={`${BREITE} py-24`}>
        <div className="grid grid-cols-1 min-[960px]:grid-cols-2 gap-12 min-[960px]:gap-20 items-start">
          <div>
            <Etikett>Sechs Signale</Etikett>
            <h2 className="mt-3" style={H2_STIL}>
              Woran du merkst, dass eine Prüfung <span style={{ color: F.akzent }}>fällig ist.</span>
            </h2>
            <p className="mt-5" style={{ ...TEXT_STIL, color: F.daempft }}>
              Trifft eines davon zu, lohnt sich der Blick von außen. Treffen mehrere zu, verliert dein Marketing
              sehr wahrscheinlich Geld an einer Stelle, die du von innen nicht siehst.
            </p>
          </div>
          <ol className="flex flex-col">
            {SIGNALE.map((s, i) => (
              <li
                key={s}
                className="grid grid-cols-[44px_minmax(0,1fr)] gap-x-4 items-baseline py-4"
                style={{ borderTop: `1px solid ${F.linie}` }}
              >
                <span
                  aria-hidden="true"
                  className="text-[26px] font-black leading-none"
                  style={{ color: "transparent", WebkitTextStroke: `1.5px ${F.akzent}` }}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-lg font-semibold leading-[1.45]">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Ablauf */}
      <section id="ablauf" className="py-24 scroll-mt-4" style={{ background: F.grau }}>
        <div className={BREITE}>
          <Etikett>Ablauf</Etikett>
          <h2 className="mt-3" style={H2_STIL}>
            So prüfen wir <span style={{ color: F.akzent }}>dein Marketing.</span>
          </h2>
          <ol className="mt-10 grid gap-10 grid-cols-[repeat(auto-fit,minmax(230px,1fr))]">
            {ABLAUF.map(({ nr, titel, text }) => (
              <li key={nr}>
                <span
                  aria-hidden="true"
                  className="block text-[44px] font-black leading-none"
                  style={{ color: "transparent", WebkitTextStroke: `2px ${F.akzent}` }}
                >
                  {nr}
                </span>
                <h3 className="mt-4 text-lg font-bold">{titel}</h3>
                <p className="mt-2 leading-[1.65]" style={{ color: F.daempft }}>{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-[15px]" style={{ color: F.daempft }}>
            Dauer: vier bis sechs Wochen. Dein eigener Aufwand: rund zwei Stunden.
          </p>
        </div>
      </section>

      {/* Was Prüfstein heißt */}
      <section className="py-24 text-white" style={{ background: F.text }}>
        <div className={BREITE}>
          <Etikett dunkel>Was Prüfstein heißt</Etikett>
          <h2 className="mt-3 max-w-[820px]" style={H2_STIL}>Unabhängig, weil wir an der Umsetzung nichts verdienen.</h2>
          <div className="mt-10 grid gap-8 grid-cols-[repeat(auto-fit,minmax(230px,1fr))]">
            {ZUSAGEN.map(({ icon: Icon, titel, text }) => (
              <div key={titel}>
                <Icon size={28} strokeWidth={1.5} style={{ color: F.akzent }} aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold">{titel}</h3>
                <p className="mt-2 leading-[1.65]" style={{ color: "#d4d4d4" }}>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vergleich */}
      <section className={`${BREITE} py-24`}>
        <Etikett>Einordnung</Etikett>
        <h2 className="mt-3 max-w-[820px]" style={H2_STIL}>
          Agentur, Marktforschung oder <span style={{ color: F.akzent }}>Prüfstein?</span>
        </h2>
        <p className="mt-5 max-w-[720px]" style={{ ...TEXT_STIL, color: F.daempft }}>
          Alle drei haben ihren Platz. Sie beantworten nur verschiedene Fragen.
        </p>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr>
                {["Wer", "Was du bekommst", "Wann es passt"].map((k) => (
                  <th
                    key={k}
                    scope="col"
                    className="py-3 pr-6 text-xs font-medium uppercase tracking-[0.18em]"
                    style={{ color: F.daempft, borderBottom: `2px solid ${F.text}` }}
                  >
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {VERGLEICH.map(({ wer, was, wann, wir }) => (
                <tr key={wer} style={{ background: wir ? F.hauch : "transparent" }}>
                  <th
                    scope="row"
                    className="py-5 pl-4 pr-6 align-top text-lg font-bold"
                    style={{ borderBottom: `1px solid ${F.linie}`, color: wir ? F.link : F.text }}
                  >
                    {wer}
                  </th>
                  <td className="py-5 pr-6 align-top leading-[1.6]" style={{ borderBottom: `1px solid ${F.linie}`, color: F.daempft }}>{was}</td>
                  <td className="py-5 pr-4 align-top leading-[1.6]" style={{ borderBottom: `1px solid ${F.linie}`, color: F.daempft }}>{wann}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-8 text-[15px]">
          <Link to="/preise" className="group inline-flex items-center gap-1.5 min-h-[44px] font-semibold hover:underline" style={{ color: F.text }}>
            Alle Preisstufen ansehen
            <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </p>
      </section>

      {/* Häufige Fragen, mit strukturierten Daten */}
      <div style={{ background: F.grau }}>
        <Faq seite="marketingPruefen" look="grau" />
      </div>
    </Modulseite>
  );
}
