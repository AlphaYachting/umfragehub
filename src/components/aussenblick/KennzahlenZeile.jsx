import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Gauge } from "lucide-react";
import { ladeKennzahlen, kennzahlenPfad, mitbewerberDruck, zahlText } from "@/lib/zielKennzahlen";

// Zeile auf der Zielkarte: Gesamtwert und Weg zur Unterseite. Lädt selbst und bleibt
// unsichtbar, solange es für das Ziel keine Kennzahlen gibt.
export default function KennzahlenZeile({ zielId }) {
  const [m, setM] = useState(null);
  useEffect(() => {
    let da = true;
    setM(null);
    ladeKennzahlen(zielId).then((x) => { if (da) setM(x); }).catch(() => null);
    return () => { da = false; };
  }, [zielId]);
  if (!m) return null;
  const hebel = (m.werte || []).filter((w) => w.hebel > 0).sort((a, b) => a.hebel - b.hebel).map((w) => w.name);
  const werben = (mitbewerberDruck(m.methode?.hinweise)?.mitbewerber || []).filter((x) => x.staerke > 0).map((x) => x.name);
  return (
    <Link to={kennzahlenPfad(zielId)} className="bg-card border rounded-lg px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-1 hover:bg-muted/40">
      <Gauge className="w-4 h-4 text-muted-foreground shrink-0" />
      <span className="text-value text-foreground">Acht Kennzahlen: {zahlText(m.gesamt)} von {zahlText(m.skalaMax || 10)}</span>
      {hebel.length > 0 && <span className="text-meta text-muted-foreground">größte Lücken: {hebel.join(", ")}</span>}
      {werben.length > 0 && <span className="text-meta text-muted-foreground">Mitbewerber, die werben: {werben.join(", ")}</span>}
      <span className="ml-auto inline-flex items-center gap-1.5 text-meta font-semibold text-foreground">Ansehen <ArrowRight className="w-3.5 h-3.5" /></span>
    </Link>
  );
}
