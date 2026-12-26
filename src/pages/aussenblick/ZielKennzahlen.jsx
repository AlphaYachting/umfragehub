import React, { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { AlertTriangle, Eye, EyeOff, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { base44 } from "@/api/base44Client";
import Seitenkopf from "@/components/shared/Seitenkopf";
import StatusEtikett from "@/components/shared/StatusEtikett";
import { Box, BoxKopf, BoxInhalt } from "@/components/shared/Box";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Ausgangsbasis, Ring, rechteText } from "@/components/cockpit/BausteinTeile";
import MitbewerberDruck from "@/components/aussenblick/MitbewerberDruck";
import { TON_TEXT, TON_STREIFEN } from "@/lib/designTon";
import { zielAusZwischenspeicher } from "@/lib/aussenblick";
import { datumKurz, alsDatum } from "@/lib/verwaltung";
import { MISST, interneErklaerung, kundenfassung, ladeKennzahlen, mitbewerberDruck, tonFuer, zahlText } from "@/lib/zielKennzahlen";

// Unterseite der Zielkarte: /akquise/:id/kennzahlen
//   „Für dich“          Zählung, Divergenz und was wir tun, je Kennzahl. Nur intern.
//   „So sieht es der Kunde“  derselbe Baustein wie im Kunden-Cockpit, nur mit den Feldern für den Kunden.
// Diese Seite ändert nichts und gibt nichts frei.

const AMPEL = { critical: { f: "#e0352b", s: "#fbe1df" }, attention: { f: "#f0a202", s: "#fdf0d2" }, done: { f: "#1e9e5a", s: "#dff3e8" }, neutral: "#767676" };
const TON_WORT = { critical: "große Lücke", attention: "Lücke", done: "trägt", neutral: "offen" };

function Zeile({ titel, children, className }) {
  if (!children) return null;
  return (
    <div className="grid sm:grid-cols-[170px_1fr] gap-x-4 gap-y-0.5">
      <p className="text-label uppercase text-muted-foreground sm:pt-1">{titel}</p>
      <p className={cn("text-body text-foreground", className)}>{children}</p>
    </div>
  );
}

function KennzahlKarte({ w, e = {}, zielmarke, max }) {
  const ton = tonFuer(w.wert, zielmarke, max);
  return (
    <Box streifen={ton === "critical" || ton === "attention" ? ton : undefined} className="p-4 sm:p-5">
      <div className="flex items-start gap-4">
        <Ring wert={w.wert} max={max} anteil={w.anteil} groesse={64} staerke={7} farbe={AMPEL[ton]} titel={w.name} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-object text-foreground">{w.name}</h2>
            <StatusEtikett ton={ton}>{TON_WORT[ton]}</StatusEtikett>
            {w.hebel > 0 && <StatusEtikett ton="info">Hebel {w.hebel}</StatusEtikett>}
          </div>
          <p className="text-meta text-muted-foreground">{w.beschreibung}{w.frage ? ` · ${w.frage}` : ""}</p>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        <Zeile titel="Was sie misst">{MISST[w.schluessel]}</Zeile>
        <Zeile titel="So gezählt">{e.gezaehlt || w.beleg}</Zeile>
        <Zeile titel="Wo es auseinandergeht" className="font-semibold">{e.divergenz}</Zeile>
        <Zeile titel="Was wir tun">{e.tun}</Zeile>
        {e.vorsicht && (
          <div className="rounded-lg bg-status-attention-surface px-3 py-2.5 flex items-start gap-2">
            <AlertTriangle className={cn("w-4 h-4 mt-[3px] shrink-0", TON_TEXT.attention)} />
            <p className="text-body text-foreground"><span className="font-semibold">Vorsicht: </span>{e.vorsicht}</p>
          </div>
        )}
      </div>
      <div className="mt-4 pt-3 border-t grid sm:grid-cols-[170px_1fr] gap-x-4 gap-y-0.5">
        <p className="text-label uppercase text-muted-foreground inline-flex items-start gap-1.5 sm:pt-1"><Eye className="w-3.5 h-3.5 shrink-0" /> Der Kunde liest</p>
        <p className="text-body text-muted-foreground">{[w.beleg, w.kostet].filter(Boolean).join(" ") || "Nur die Zahl."}</p>
      </div>
    </Box>
  );
}

export default function ZielKennzahlen() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const ansicht = params.get("ansicht") === "kunde" ? "kunde" : "intern";
  const [ziel, setZiel] = useState(() => zielAusZwischenspeicher(id)?.ziel || null);
  const [m, setM] = useState(null);
  const [stand, setStand] = useState("laedt"); // laedt | da | fehler

  useEffect(() => {
    let da = true;
    setStand("laedt");
    Promise.all([base44.entities.Ziel.get(id), ladeKennzahlen(id)])
      .then(([z, x]) => { if (da) { setZiel(z); setM(x); setStand("da"); } })
      .catch(() => { if (da) setStand("fehler"); });
    return () => { da = false; };
  }, [id]);

  const intern = useMemo(() => interneErklaerung(m?.methode?.hinweise), [m]);
  const kunde = useMemo(() => kundenfassung(m), [m]);
  const druck = useMemo(() => mitbewerberDruck(m?.methode?.hinweise), [m]);

  if (stand === "laedt") return <div className="v-seite"><div className="v-lade">Lade …</div></div>;
  if (stand === "fehler" || !ziel) return <div className="v-seite"><div className="v-leer">Die Kennzahlen konnten nicht geladen werden.</div></div>;

  const kopf = (
    <Seitenkopf
      zurueck={{ to: `/akquise/${id}`, label: ziel.unternehmen }}
      bereich={`Kennzahlen · ${ziel.kuerzel || ""}`}
      titel={`Acht Kennzahlen für ${ziel.unternehmen}`}
      versalien={false}
      kontext={m?.stichtag ? `Stichtag ${datumKurz(alsDatum(m.stichtag), true)}` : null}
      aktionen={<StatusEtikett ton="neutral">Für den Kunden zu</StatusEtikett>}
    />
  );
  if (!m) {
    return (
      <div className="v-seite">{kopf}
        <div className="v-leer">Für dieses Ziel gibt es noch keine Kennzahlen. Sie kommen mit dem Tiefenscan.</div>
      </div>
    );
  }

  const max = m.skalaMax || 10;
  const werte = [...(m.werte || [])].sort((a, b) => (a.wert ?? 99) - (b.wert ?? 99));
  const auf = werte.filter((w) => tonFuer(w.wert, m.zielmarke, max) === "done").length;
  const methode = m.methode || {};

  return (
    <div className="v-seite">
      {kopf}
      <Tabs value={ansicht} onValueChange={(v) => setParams(v === "kunde" ? { ansicht: "kunde" } : {}, { replace: true })}>
        <TabsList>
          <TabsTrigger value="intern"><EyeOff className="w-4 h-4 mr-1.5" /> Für dich</TabsTrigger>
          <TabsTrigger value="kunde"><Eye className="w-4 h-4 mr-1.5" /> So sieht es der Kunde</TabsTrigger>
        </TabsList>

        <TabsContent value="intern" className="space-y-5 mt-4">
          <Box className="p-4 sm:p-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Ring wert={m.gesamt} max={max} anteil={m.gesamtAnteil} groesse={92} staerke={9} farbe={AMPEL[tonFuer(m.gesamt, m.zielmarke, max)]} titel="Gesamtwert" />
            <div className="min-w-0 flex-[1_1_320px] space-y-1">
              <p className="text-object text-foreground">Gesamtwert {zahlText(m.gesamt)} von {zahlText(max)}</p>
              <p className="text-body text-muted-foreground">
                {m.zielmarke != null ? `${auf} von ${werte.length} Kennzahlen erreichen die Zielmarke ${zahlText(m.zielmarke)}. ` : ""}Die schwächste steht zuerst.
              </p>
              {intern.allgemein && <p className="text-body text-foreground">{intern.allgemein}</p>}
            </div>
          </Box>

          {m.notizIntern && (
            <div className={cn("bg-card border rounded-lg px-4 py-3 flex items-start gap-2.5", TON_STREIFEN.attention)}>
              <AlertTriangle className={cn("w-4 h-4 mt-[3px] shrink-0", TON_TEXT.attention)} />
              <p className="text-body text-foreground">{m.notizIntern}</p>
            </div>
          )}

          {druck && <MitbewerberDruck d={druck} />}

          {werte.map((w) => <KennzahlKarte key={w.schluessel || w.name} w={w} e={intern.je[w.schluessel]} zielmarke={m.zielmarke} max={max} />)}

          <Box>
            <BoxKopf titel="Womit gezählt wurde" symbol={Lock} hinweis="bleibt für die Nachmessung gleich, nur intern" />
            <BoxInhalt>
              <Zeile titel="Regeln">{methode.zaehlregeln}</Zeile>
              <Zeile titel="Wörter">{methode.woerterlisten}</Zeile>
              <Zeile titel="Mitbewerber">{(methode.mitbewerber || []).join(", ")}</Zeile>
              {(methode.kiFragen || []).length > 0 && (
                <div className="grid sm:grid-cols-[170px_1fr] gap-x-4 gap-y-0.5">
                  <p className="text-label uppercase text-muted-foreground sm:pt-1">Fragen an die KI</p>
                  <ol className="list-decimal pl-5 space-y-1 text-body text-foreground">{methode.kiFragen.map((f) => <li key={f}>{f}</li>)}</ol>
                </div>
              )}
            </BoxInhalt>
          </Box>
        </TabsContent>

        <TabsContent value="kunde" className="mt-4 space-y-3">
          <p className="text-meta text-muted-foreground">Vorschau. Hier steht nur, was der Kunde bekäme: Zahl, Beobachtung, was es kostet. Zählweise und Lösung fehlen mit Absicht. Freigegeben ist nichts.</p>
          <div className="border rounded-lg overflow-hidden bg-white pb-12" style={{ fontFamily: "var(--schrift-marke)", color: "#2d2d2d" }}>
            <Ausgangsbasis m={kunde} firma={ziel.unternehmen} sie={ziel.ansprache !== "du"} />
            <p className="max-w-[1160px] mx-auto px-6 mt-10 text-[13px] leading-relaxed" style={{ color: "#767676" }}>{rechteText(ziel.unternehmen)}</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
