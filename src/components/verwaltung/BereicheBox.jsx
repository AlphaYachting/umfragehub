import React, { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, ExternalLink, Gauge, ListChecks, Calculator } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Box, BoxKopf, BoxInhalt } from "@/components/shared/Box";
import { bestaetigen } from "@/components/shared/Bestaetigen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { alle } from "@/lib/verwaltung";

// Kundenbereiche eines Projekts: Messungen (Ausgangsbasis, Zielbild, Nachmessung)
// und Maßnahmen, mit Freigabe und Freischaltung für den Kunden.
//
// Zwei Schritte wie bei der Auswertung: erst freigeben, dann sichtbar schalten.
// Beispielwerte lassen sich nie sichtbar schalten. Was der Kunde bekommt, filtert
// die Funktion kundenBereiche, nicht diese Seite.

const INSTRUMENT = { aussenblick: "Außenblick-Kennzahlen", team: "Team", spiegel: "Spiegel" };
const ART = { start: "Ausgangsbasis", ziel: "Zielbild", nachher: "Nachmessung" };
const ART_REIHE = ["start", "ziel", "nachher"];
const STAND = { offen: "Offen", in_arbeit: "In Arbeit", umgesetzt: "Umgesetzt" };
const auswahl = "h-9 rounded-md border border-input bg-background px-2 text-sm";
const zahlOderLeer = (v) => (v === "" || v === null || v === undefined || isNaN(Number(v)) ? null : Number(v));
const fmt = (n) => (n == null ? "?" : new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(n));
const datum = (k) => (k ? `${k.slice(8, 10)}.${k.slice(5, 7)}.${k.slice(0, 4)}` : "ohne Stichtag");

// Gesamtwert wie im Kennzahlenblatt: Mittel der gezählten Anteile, durch zehn
function gesamtRechnen(werte) {
  const anteile = (werte || []).map((w) => (w.anteil != null ? w.anteil : w.wert != null ? w.wert * 10 : null)).filter((x) => x != null);
  if (!anteile.length) return { gesamt: null, gesamtAnteil: null };
  const mittel = anteile.reduce((a, x) => a + x, 0) / anteile.length;
  return { gesamtAnteil: Math.round(mittel * 10) / 10, gesamt: Math.round(mittel) / 10 };
}

export default function BereicheBox({ projekt }) {
  const [messungen, setMessungen] = useState([]);
  const [massnahmen, setMassnahmen] = useState([]);
  const [zugang, setZugang] = useState(null);
  const [laedt, setLaedt] = useState(true);
  const [bearbeiten, setBearbeiten] = useState(null);
  const [neu, setNeu] = useState({ instrument: "aussenblick", art: "start" });

  async function laden() {
    try {
      const [m, x, z] = await Promise.all([
        alle(base44.entities.Messung, { projektId: projekt.id }, "created_date"),
        alle(base44.entities.Massnahme, { projektId: projekt.id }, "created_date"),
        base44.entities.Kundenzugang.filter({ projektId: projekt.id }),
      ]);
      setMessungen(m);
      setMassnahmen([...x].sort((a, b) => (a.reihenfolge || 0) - (b.reihenfolge || 0)));
      setZugang(z[0] || null);
    } catch (e) {
      toast.error("Kundenbereiche konnten nicht geladen werden.");
    } finally {
      setLaedt(false);
    }
  }
  useEffect(() => { laden(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [projekt.id]);

  const startVon = (instrument) => messungen.filter((m) => m.art === "start" && m.instrument === instrument).slice(-1)[0] || null;

  async function messungAnlegen() {
    const start = neu.art === "start" ? null : startVon(neu.instrument);
    const basis = {
      projektId: projekt.id, instrument: neu.instrument, art: neu.art, status: "entwurf", kundenSichtbar: false, beispiel: false,
      skalaMax: start?.skalaMax || 10,
      ...(start?.zielmarke != null ? { zielmarke: start.zielmarke } : {}),
      ...(start?.methode ? { methode: start.methode } : {}),
    };
    let werte = [];
    if (start && neu.art === "ziel") {
      // Zielbild: jede Kennzahl mindestens auf der Zielmarke, gerechnet, keine Prognose
      const zm = start.zielmarke;
      werte = (start.werte || []).map((w) => ({
        schluessel: w.schluessel, name: w.name, beschreibung: w.beschreibung, frage: w.frage, hebel: w.hebel, einfluss: w.einfluss,
        wert: zm != null ? Math.max(w.wert ?? 0, zm) : w.wert,
        anteil: zm != null ? Math.max(w.anteil ?? (w.wert ?? 0) * 10, zm * 10) : w.anteil,
      }));
    } else if (start && neu.art === "nachher") {
      // Nachmessung: dieselben Kennzahlen, Werte leer. Gezählt wird nach der eingefrorenen Methode.
      werte = (start.werte || []).map((w) => ({
        schluessel: w.schluessel, name: w.name, beschreibung: w.beschreibung, frage: w.frage, hebel: w.hebel, einfluss: w.einfluss,
      }));
    }
    try {
      const m = await base44.entities.Messung.create({ ...basis, werte, ...(neu.art === "ziel" ? gesamtRechnen(werte) : {}) });
      setMessungen((alt) => [...alt, m]);
      setBearbeiten(m);
    } catch (e) {
      toast.error("Anlegen fehlgeschlagen.");
    }
  }

  async function messungAendern(m, daten, meldung) {
    try {
      await base44.entities.Messung.update(m.id, daten);
      setMessungen((alt) => alt.map((x) => (x.id === m.id ? { ...x, ...daten } : x)));
      if (meldung) toast.success(meldung);
      return true;
    } catch (e) {
      toast.error("Speichern fehlgeschlagen.");
      return false;
    }
  }

  async function freigeben(m) {
    if (m.status === "freigegeben") {
      if (!await bestaetigen("Zurück in den Entwurf? Der Kunde sieht diese Messung dann nicht mehr.")) return;
      await messungAendern(m, { status: "entwurf", kundenSichtbar: false }, "Wieder im Entwurf.");
      return;
    }
    const offen = (m.werte || []).filter((w) => w.wert == null).length;
    if (offen && !await bestaetigen(`${offen} Kennzahlen haben noch keinen Wert. Trotzdem freigeben?`)) return;
    const user = await base44.auth.me().catch(() => null);
    await messungAendern(m, {
      status: "freigegeben", freigegebenAm: new Date().toISOString(), freigegebenVon: user?.full_name || user?.email || "",
    }, "Freigegeben. Für den Kunden noch nicht sichtbar.");
  }

  async function sichtbarSetzen(m, an) {
    if (an && !await bestaetigen(`${ART[m.art]} (${INSTRUMENT[m.instrument]}) jetzt für den Kunden sichtbar schalten?`)) return;
    await messungAendern(m, { kundenSichtbar: an, ...(an ? { kundenSichtbarAm: new Date().toISOString() } : {}) },
      an ? "Für den Kunden sichtbar." : "Für den Kunden nicht mehr sichtbar.");
  }

  async function messungLoeschen(m) {
    if (!await bestaetigen(`${ART[m.art]} vom ${datum(m.stichtag)} endgültig löschen?`)) return;
    try {
      await base44.entities.Messung.delete(m.id);
      setMessungen((alt) => alt.filter((x) => x.id !== m.id));
    } catch (e) {
      toast.error("Löschen fehlgeschlagen.");
    }
  }

  async function massnahmeAnlegen() {
    try {
      const x = await base44.entities.Massnahme.create({
        projektId: projekt.id, titel: "Neue Maßnahme", stand: "offen", kundenSichtbar: false, beispiel: false,
        reihenfolge: massnahmen.reduce((a, m) => Math.max(a, m.reihenfolge || 0), 0) + 1,
      });
      setMassnahmen((alt) => [...alt, x]);
    } catch (e) {
      toast.error("Anlegen fehlgeschlagen.");
    }
  }

  async function massnahmeAendern(x, daten) {
    setMassnahmen((alt) => alt.map((m) => (m.id === x.id ? { ...m, ...daten } : m)));
    try {
      await base44.entities.Massnahme.update(x.id, daten);
    } catch (e) {
      toast.error("Speichern fehlgeschlagen.");
    }
  }

  async function massnahmeLoeschen(x) {
    if (!await bestaetigen(`Maßnahme „${x.titel}“ löschen?`)) return;
    try {
      await base44.entities.Massnahme.delete(x.id);
      setMassnahmen((alt) => alt.filter((m) => m.id !== x.id));
    } catch (e) {
      toast.error("Löschen fehlgeschlagen.");
    }
  }

  if (laedt) return <p className="text-meta text-muted-foreground">Kundenbereiche werden geladen.</p>;

  const vorschau = zugang ? `${window.location.origin}/k/${zugang.code}?vorschau=1` : null;
  const sortiert = [...messungen].sort((a, b) =>
    String(a.instrument).localeCompare(String(b.instrument)) ||
    ART_REIHE.indexOf(a.art) - ART_REIHE.indexOf(b.art) ||
    String(a.stichtag || "").localeCompare(String(b.stichtag || "")));

  return (
    <div className="space-y-5">
      <Box>
        <BoxKopf
          titel="Messungen" symbol={Gauge} zaehler={messungen.length}
          aktion={vorschau && (
            <>
              <Button asChild variant="outline" size="sm"><a href={vorschau} target="_blank" rel="noreferrer"><ExternalLink className="w-4 h-4 mr-1.5" />Wie der Kunde</a></Button>
              <Button asChild variant="outline" size="sm"><a href={`${vorschau}&alles=1`} target="_blank" rel="noreferrer"><ExternalLink className="w-4 h-4 mr-1.5" />Mit Entwürfen</a></Button>
            </>
          )}
        />
        <BoxInhalt>
          <p className="text-meta text-muted-foreground">
            Der Kunde sieht eine Messung erst, wenn sie freigegeben und sichtbar geschaltet ist. Beispielwerte sieht er nie.
            Zählregeln und Notizen bleiben intern. Team-Werte nur aus Gruppen ab sechs Personen eintragen.
            {!zugang && " Für die Vorschau zuerst im Reiter Kundenzugang einen Zugang anlegen."}
          </p>
          {sortiert.length === 0 && <p className="text-sm">Noch keine Messung. Mit einer Ausgangsbasis beginnen.</p>}
          {sortiert.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5 border-b last:border-b-0">
              <div className="flex-[1_1_240px] min-w-0">
                <p className="text-sm font-semibold">{ART[m.art] || m.art}, {INSTRUMENT[m.instrument] || m.instrument}</p>
                <p className="text-meta text-muted-foreground">
                  {datum(m.stichtag)}, Gesamtwert {fmt(m.gesamt)}, {(m.werte || []).length} Kennzahlen
                  {m.beispiel ? ", Beispielwerte" : ""}
                </p>
              </div>
              <span className={`text-[11px] font-semibold px-2 h-5 inline-flex items-center rounded-full ${m.status === "freigegeben" ? "bg-emerald-100 text-emerald-800" : "bg-muted text-muted-foreground"}`}>
                {m.status === "freigegeben" ? "Freigegeben" : "Entwurf"}
              </span>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={!!m.kundenSichtbar}
                  disabled={m.status !== "freigegeben" || !!m.beispiel}
                  onCheckedChange={(an) => sichtbarSetzen(m, an)}
                  aria-label="Für den Kunden sichtbar"
                />
                Sichtbar
              </label>
              <Button variant="outline" size="sm" disabled={!!m.beispiel} onClick={() => freigeben(m)}>
                {m.status === "freigegeben" ? "Zurück in Entwurf" : "Freigeben"}
              </Button>
              <Button variant="ghost" size="icon" aria-label="Bearbeiten" onClick={() => setBearbeiten(m)}><Pencil className="w-4 h-4" /></Button>
              <Button variant="ghost" size="icon" aria-label="Löschen" onClick={() => messungLoeschen(m)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <select className={auswahl} value={neu.art} onChange={(e) => setNeu({ ...neu, art: e.target.value })} aria-label="Art">
              {ART_REIHE.map((k) => <option key={k} value={k}>{ART[k]}</option>)}
            </select>
            <select className={auswahl} value={neu.instrument} onChange={(e) => setNeu({ ...neu, instrument: e.target.value })} aria-label="Instrument">
              {Object.entries(INSTRUMENT).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
            </select>
            <Button size="sm" onClick={messungAnlegen}><Plus className="w-4 h-4 mr-1.5" />Messung anlegen</Button>
            {neu.art !== "start" && (
              <span className="text-meta text-muted-foreground">
                {startVon(neu.instrument) ? "Kennzahlen und Methode kommen aus der Ausgangsbasis." : "Es gibt dazu noch keine Ausgangsbasis, die Messung beginnt leer."}
              </span>
            )}
          </div>
        </BoxInhalt>
      </Box>

      <Box>
        <BoxKopf titel="Maßnahmen" symbol={ListChecks} zaehler={massnahmen.length}
          aktion={<Button size="sm" variant="outline" onClick={massnahmeAnlegen}><Plus className="w-4 h-4 mr-1.5" />Maßnahme</Button>} />
        <BoxInhalt>
          <p className="text-meta text-muted-foreground">
            Der Kunde sieht nur Titel, betroffene Kennzahl und Stand. Wie etwas umgesetzt wird, steht nie hier, sondern im Lastenheft.
          </p>
          {massnahmen.map((x) => (
            <div key={x.id} className="flex flex-wrap items-center gap-2 py-2 border-b last:border-b-0">
              <Input className="flex-[2_1_240px]" defaultValue={x.titel} aria-label="Titel"
                onBlur={(e) => e.target.value.trim() !== (x.titel || "") && massnahmeAendern(x, { titel: e.target.value.trim() })} />
              <Input className="flex-[1_1_160px]" defaultValue={x.betrifft || ""} placeholder="Betrifft" aria-label="Betrifft"
                onBlur={(e) => e.target.value.trim() !== (x.betrifft || "") && massnahmeAendern(x, { betrifft: e.target.value.trim() })} />
              <select className={auswahl} value={x.stand || "offen"} aria-label="Stand"
                onChange={(e) => massnahmeAendern(x, { stand: e.target.value, ...(e.target.value === "umgesetzt" ? { umgesetztAm: new Date().toISOString().slice(0, 10) } : {}) })}>
                {Object.entries(STAND).map(([k, t]) => <option key={k} value={k}>{t}</option>)}
              </select>
              <label className="flex items-center gap-2 text-sm">
                <Switch checked={!!x.kundenSichtbar} disabled={!!x.beispiel} onCheckedChange={(an) => massnahmeAendern(x, { kundenSichtbar: an })} aria-label="Für den Kunden sichtbar" />
                {x.beispiel ? "Beispiel" : "Sichtbar"}
              </label>
              <Button variant="ghost" size="icon" aria-label="Löschen" onClick={() => massnahmeLoeschen(x)}><Trash2 className="w-4 h-4" /></Button>
            </div>
          ))}
        </BoxInhalt>
      </Box>

      {bearbeiten && (
        <MessungDialog
          m={bearbeiten}
          onSchliessen={() => setBearbeiten(null)}
          onSpeichern={async (daten) => {
            if (await messungAendern(bearbeiten, daten, "Gespeichert.")) setBearbeiten(null);
          }}
        />
      )}
    </div>
  );
}

function MessungDialog({ m, onSchliessen, onSpeichern }) {
  const [f, setF] = useState(() => ({
    stichtag: m.stichtag || "", skalaMax: m.skalaMax ?? 10, zielmarke: m.zielmarke ?? "", gesamt: m.gesamt ?? "", gesamtAnteil: m.gesamtAnteil ?? "",
    einleitung: m.einleitung || "", quellen: m.quellen || "", notizIntern: m.notizIntern || "", beispiel: !!m.beispiel,
    werte: (m.werte || []).map((w) => ({ ...w })),
  }));
  const setze = (k, v) => setF((alt) => ({ ...alt, [k]: v }));
  const setzeWert = (i, k, v) => setF((alt) => ({ ...alt, werte: alt.werte.map((w, j) => (j === i ? { ...w, [k]: v } : w)) }));
  const gesperrt = m.status === "freigegeben";

  function rechnen() {
    const g = gesamtRechnen(f.werte.map((w) => ({ wert: zahlOderLeer(w.wert), anteil: zahlOderLeer(w.anteil) })));
    setF((alt) => ({ ...alt, gesamt: g.gesamt ?? "", gesamtAnteil: g.gesamtAnteil ?? "" }));
  }

  function speichern() {
    const werte = f.werte.filter((w) => String(w.name || "").trim()).map((w) => {
      const aus = {
        schluessel: String(w.schluessel || w.name).trim().toLowerCase().replace(/[^a-z0-9]+/g, "_"),
        name: String(w.name).trim(), beschreibung: w.beschreibung || "", frage: w.frage || "",
        beleg: w.beleg || "", kostet: w.kostet || "", hebel: zahlOderLeer(w.hebel) || 0,
        einfluss: w.einfluss === "mit_anderen" ? "mit_anderen" : "eigen",
      };
      const wert = zahlOderLeer(w.wert);
      const anteil = zahlOderLeer(w.anteil);
      if (wert != null) aus.wert = wert;
      if (anteil != null) aus.anteil = anteil;
      return aus;
    });
    const daten = {
      skalaMax: zahlOderLeer(f.skalaMax) || 10, einleitung: f.einleitung, quellen: f.quellen, notizIntern: f.notizIntern,
      beispiel: f.beispiel, werte, ...(f.beispiel ? { kundenSichtbar: false } : {}),
    };
    if (f.stichtag) daten.stichtag = f.stichtag;
    for (const k of ["zielmarke", "gesamt", "gesamtAnteil"]) {
      const v = zahlOderLeer(f[k]);
      if (v != null) daten[k] = v;
    }
    onSpeichern(daten);
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onSchliessen()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{ART[m.art]}, {INSTRUMENT[m.instrument]}</DialogTitle>
        </DialogHeader>
        {gesperrt && <p className="text-sm font-medium text-amber-700">Diese Messung ist freigegeben. Änderungen wirken sofort, wenn sie sichtbar geschaltet ist.</p>}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div><Label htmlFor="mb-stichtag">Stichtag</Label><Input id="mb-stichtag" type="date" value={f.stichtag} onChange={(e) => setze("stichtag", e.target.value)} /></div>
          <div><Label htmlFor="mb-skala">Skala bis</Label><Input id="mb-skala" type="number" value={f.skalaMax} onChange={(e) => setze("skalaMax", e.target.value)} /></div>
          <div><Label htmlFor="mb-ziel">Zielmarke</Label><Input id="mb-ziel" type="number" step="0.1" value={f.zielmarke} onChange={(e) => setze("zielmarke", e.target.value)} /></div>
          <div><Label htmlFor="mb-gesamt">Gesamtwert</Label><Input id="mb-gesamt" type="number" step="0.1" value={f.gesamt} onChange={(e) => setze("gesamt", e.target.value)} /></div>
          <div><Label htmlFor="mb-anteil">Gesamt in Prozent</Label><Input id="mb-anteil" type="number" step="0.1" value={f.gesamtAnteil} onChange={(e) => setze("gesamtAnteil", e.target.value)} /></div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Button type="button" variant="outline" size="sm" onClick={rechnen}><Calculator className="w-4 h-4 mr-1.5" />Gesamtwert aus den Kennzahlen rechnen</Button>
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={f.beispiel} onCheckedChange={(an) => setze("beispiel", an)} aria-label="Beispielwerte" />
            Beispielwerte, nie für den Kunden
          </label>
        </div>
        <div><Label htmlFor="mb-einleitung">Einleitung für den Kunden</Label><Textarea id="mb-einleitung" rows={2} value={f.einleitung} onChange={(e) => setze("einleitung", e.target.value)} /></div>

        <div className="space-y-3">
          <p className="text-sm font-semibold">Kennzahlen</p>
          {f.werte.map((w, i) => (
            <div key={i} className="rounded-md border p-3 space-y-2">
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                <Input className="col-span-2" value={w.name || ""} placeholder="Name" aria-label="Name" onChange={(e) => setzeWert(i, "name", e.target.value)} />
                <Input type="number" step="0.1" value={w.wert ?? ""} placeholder="Wert" aria-label="Wert" onChange={(e) => setzeWert(i, "wert", e.target.value)} />
                <Input type="number" step="0.1" value={w.anteil ?? ""} placeholder="Anteil in %" aria-label="Anteil in Prozent" onChange={(e) => setzeWert(i, "anteil", e.target.value)} />
                <Input type="number" value={w.hebel || ""} placeholder="Hebel 1 bis 3" aria-label="Hebel" onChange={(e) => setzeWert(i, "hebel", e.target.value)} />
                <select className={auswahl} value={w.einfluss || "eigen"} aria-label="Einfluss" onChange={(e) => setzeWert(i, "einfluss", e.target.value)}>
                  <option value="eigen">In der Hand des Kunden</option>
                  <option value="mit_anderen">Hängt auch von anderen ab</option>
                </select>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                <Input value={w.beschreibung || ""} placeholder="Beschreibung" aria-label="Beschreibung" onChange={(e) => setzeWert(i, "beschreibung", e.target.value)} />
                <Input value={w.frage || ""} placeholder="Frage" aria-label="Frage" onChange={(e) => setzeWert(i, "frage", e.target.value)} />
                <Input value={w.beleg || ""} placeholder="Was wir sehen (kein Lösungsweg)" aria-label="Was wir sehen" onChange={(e) => setzeWert(i, "beleg", e.target.value)} />
                <Input value={w.kostet || ""} placeholder="Was es kostet (kein Lösungsweg)" aria-label="Was es kostet" onChange={(e) => setzeWert(i, "kostet", e.target.value)} />
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => setF((alt) => ({ ...alt, werte: alt.werte.filter((_, j) => j !== i) }))}>
                <Trash2 className="w-4 h-4 mr-1.5" />Kennzahl entfernen
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => setF((alt) => ({ ...alt, werte: [...alt.werte, { name: "", einfluss: "eigen" }] }))}>
            <Plus className="w-4 h-4 mr-1.5" />Kennzahl
          </Button>
        </div>

        <div><Label htmlFor="mb-quellen">Quellen, für den Kunden sichtbar</Label><Textarea id="mb-quellen" rows={2} value={f.quellen} onChange={(e) => setze("quellen", e.target.value)} /></div>
        <div><Label htmlFor="mb-notiz">Interne Notiz, nie für den Kunden</Label><Textarea id="mb-notiz" rows={2} value={f.notizIntern} onChange={(e) => setze("notizIntern", e.target.value)} /></div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onSchliessen}>Abbrechen</Button>
          <Button type="button" onClick={speichern}>Speichern</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
