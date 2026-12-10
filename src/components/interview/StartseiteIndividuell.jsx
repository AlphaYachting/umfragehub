import React, { useEffect, useRef } from "react";
import { platzhalterErsetzen } from "@/lib/interview";

// Individuelle Startseite je Welle (Feld Welle.startseiteHtml).
//
// Ist das Feld gefüllt, ersetzt dieses Layout die Standard-Startseite — nur für diese eine Welle.
// Ist es leer, wird diese Komponente gar nicht geladen und alles bleibt wie bisher.
//
// Das Layout läuft in einem Shadow DOM: Seine Stile wirken nicht auf die App, und die Stile
// der App wirken nicht auf das Layout. Skripte im Layout werden nicht ausgeführt.
//
// Was das Layout verwenden kann:
//   data-start              Element startet das Interview (wie „Befragung starten“)
//   data-weiter="Text"      Beschriftung desselben Elements, wenn auf diesem Gerät schon begonnen wurde
//   data-datenschutz        Element öffnet die Standardseite „Wie wir mit deinen Daten umgehen“
//   {{logo}}  {{name}}      Logo-Adresse des Projekts, Name der Welle
//   {{firma}}, {{du}} …     dieselben Platzhalter wie in Fragetexten
//   <link rel="stylesheet"> Schriften; werden für die Dauer der Startseite in den Seitenkopf gehängt
const VERBOTENE_ELEMENTE = "script, iframe, object, embed, base, meta, form";

function attributEscapen(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export default function StartseiteIndividuell({ html, projekt, welle, textKontext, kannFortsetzen, onStart, onDatenschutz }) {
  const hostRef = useRef(null);
  // Immer die aktuellen Funktionen aufrufen, ohne das Layout bei jedem Rendern neu aufzubauen
  const startRef = useRef(onStart);
  const datenschutzRef = useRef(onDatenschutz);
  startRef.current = onStart;
  datenschutzRef.current = onDatenschutz;

  const logoUrl = projekt?.logoUrl || "";
  const wellenName = welle?.name || "";
  const firma = textKontext?.firma;
  const ansprache = textKontext?.ansprache;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    const wurzel = host.shadowRoot || host.attachShadow({ mode: "open" });

    let quelle = String(html || "")
      .replace(/\{\{\s*logo\s*\}\}/g, attributEscapen(logoUrl))
      .replace(/\{\{\s*name\s*\}\}/g, attributEscapen(wellenName));
    quelle = platzhalterErsetzen(quelle, { firma, ansprache });

    const vorlage = document.createElement("template");
    vorlage.innerHTML = quelle;
    vorlage.content.querySelectorAll(VERBOTENE_ELEMENTE).forEach((el) => el.remove());
    vorlage.content.querySelectorAll("*").forEach((el) => {
      Array.from(el.attributes).forEach((attr) => {
        const name = attr.name.toLowerCase();
        const wert = String(attr.value || "").trim().toLowerCase();
        if (name.startsWith("on")) el.removeAttribute(attr.name);
        else if ((name === "href" || name === "src") && wert.startsWith("javascript:")) el.removeAttribute(attr.name);
      });
    });

    // Schriften gelten nur, wenn sie im Dokument selbst geladen werden — nicht im Shadow DOM
    const schriften = [];
    vorlage.content.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
      link.remove();
      link.setAttribute("data-startseite-individuell", "1");
      document.head.appendChild(link);
      schriften.push(link);
    });

    wurzel.replaceChildren(vorlage.content);

    if (kannFortsetzen) {
      wurzel.querySelectorAll("[data-start][data-weiter]").forEach((el) => {
        el.textContent = el.getAttribute("data-weiter");
      });
    }

    let gestartet = false;
    function klick(e) {
      const ziel = e.target instanceof Element ? e.target : null;
      if (!ziel) return;
      if (ziel.closest("[data-start]")) {
        e.preventDefault();
        if (gestartet) return; // Doppelklick startet nicht zweimal
        gestartet = true;
        startRef.current && startRef.current();
        return;
      }
      if (ziel.closest("[data-datenschutz]")) {
        e.preventDefault();
        datenschutzRef.current && datenschutzRef.current();
      }
    }
    wurzel.addEventListener("click", klick);

    return () => {
      wurzel.removeEventListener("click", klick);
      schriften.forEach((link) => link.remove());
      wurzel.replaceChildren();
    };
  }, [html, logoUrl, wellenName, firma, ansprache, kannFortsetzen]);

  return <div ref={hostRef} style={{ flex: "1 1 auto", display: "flex", flexDirection: "column" }} />;
}
