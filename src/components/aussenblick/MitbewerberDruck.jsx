import React from "react";
import { AlertTriangle, Swords } from "lucide-react";
import { cn } from "@/lib/utils";
import StatusEtikett from "@/components/shared/StatusEtikett";
import { Box, BoxKopf } from "@/components/shared/Box";
import { TON_TEXT } from "@/lib/designTon";
import { DRUCK_MAX } from "@/lib/zielKennzahlen";

// Mitbewerberdruck auf der Kennzahlen-Seite, nur in der Ansicht „Für dich“.
// Nennt die Mitbewerber und wie stark sie gerade werben. Zählt nicht zum Gesamtwert.

function Staerke({ n }) {
  if (n == null) return <StatusEtikett ton="neutral">offen</StatusEtikett>;
  return (
    <span className="inline-flex items-center gap-2" role="img" aria-label={`Stärke ${n} von ${DRUCK_MAX}`}>
      <span className="inline-flex gap-1" aria-hidden="true">
        {Array.from({ length: DRUCK_MAX }, (_, i) => (
          <span key={i} className={cn("w-4 h-2 rounded-[2px]", i < n ? "bg-foreground" : "bg-muted")} />
        ))}
      </span>
      <span className="text-meta text-muted-foreground whitespace-nowrap" aria-hidden="true">{n} von {DRUCK_MAX}</span>
    </span>
  );
}

function Unternehmen({ u, selbst }) {
  return (
    <li className={cn("px-4 py-3 grid sm:grid-cols-[170px_130px_1fr] gap-x-4 gap-y-1 items-start", selbst && "bg-muted/40")}>
      <span className="text-value text-foreground">{u.name}{selbst && <span className="block text-meta font-normal text-muted-foreground">zum Vergleich</span>}</span>
      <span className="sm:pt-0.5"><Staerke n={u.staerke} /></span>
      <span className="text-body text-foreground">{u.text}</span>
    </li>
  );
}

export default function MitbewerberDruck({ d }) {
  return (
    <Box>
      <BoxKopf titel="Mitbewerberdruck" symbol={Swords} hinweis="nicht im Gesamtwert, nur intern" />
      <div className="px-4 py-3 space-y-1 border-b">
        <p className="text-body font-semibold text-foreground">{d.satz}</p>
        {d.rahmen && <p className="text-meta text-muted-foreground">Gezählt: {d.rahmen}</p>}
      </div>
      <ul className="divide-y">
        {d.mitbewerber.map((u) => <Unternehmen key={u.name} u={u} />)}
        {d.selbst && <Unternehmen u={d.selbst} selbst />}
      </ul>
      {(d.lesart || d.vorsicht) && (
        <div className="px-4 py-3 border-t space-y-3">
          {d.lesart && <p className="text-body text-foreground"><span className="font-semibold">Was das heißt: </span>{d.lesart}</p>}
          {d.vorsicht && (
            <div className="rounded-lg bg-status-attention-surface px-3 py-2.5 flex items-start gap-2">
              <AlertTriangle className={cn("w-4 h-4 mt-[3px] shrink-0", TON_TEXT.attention)} />
              <p className="text-body text-foreground"><span className="font-semibold">Vorsicht: </span>{d.vorsicht}</p>
            </div>
          )}
        </div>
      )}
    </Box>
  );
}
