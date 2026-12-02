import React from "react";
import BeitragSeite from "@/components/oeffentlich/wissen/BeitragSeite";
import beitrag from "@/inhalte/wissen/rabattaktion";

// /wissen/rabattaktion-lohnt-sich: eigene Seite je Beitrag, damit Base44 Titel und Beschreibung je Beitrag setzen kann.
export default function WissenRabattaktion() {
  return <BeitragSeite beitrag={beitrag} />;
}
