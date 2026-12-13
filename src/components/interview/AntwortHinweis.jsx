import React from "react";
import { CircleDot, ListChecks, PencilLine, SlidersHorizontal, ArrowLeftRight, Rows3, Gauge } from "lucide-react";

// Piktogramm je Fragetyp — zeigt auf einen Blick, welche Art Antwort gefragt ist.
// Hängt am Typ, nicht am Text: neue Hinweistexte brauchen keine Pflege hier.
const PIKTOGRAMM = {
  single_choice: CircleDot,
  ja_nein: CircleDot,
  multi_choice: ListChecks,
  werte_auswahl: ListChecks,
  limbic: ListChecks,
  werte_sortierer: ListChecks,
  freitext: PencilLine,
  skala: Gauge,
  schieberegler: SlidersHorizontal,
  gegensatzpaar: ArrowLeftRight,
  matrix: Rows3,
};

// Zeile unter der Frage: Piktogramm + Hilfetext („Bitte eine Antwort wählen.")
export default function AntwortHinweis({ typ, text }) {
  if (!text || !String(text).trim()) return null;
  const Zeichen = PIKTOGRAMM[typ] || CircleDot;
  return (
    <p className="interview-antworthinweis">
      <Zeichen size={19} strokeWidth={2} aria-hidden="true" />
      <span>{text}</span>
    </p>
  );
}
