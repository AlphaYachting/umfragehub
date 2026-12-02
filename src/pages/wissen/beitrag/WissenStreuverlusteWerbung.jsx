import React from "react";
import BeitragSeite from "@/components/oeffentlich/wissen/BeitragSeite";
import beitrag from "@/inhalte/wissen/streuverlusteWerbung";

// /wissen/streuverluste-werbung: eigene Seite je Beitrag, damit Base44 Titel und Beschreibung je Beitrag setzen kann.
export default function WissenStreuverlusteWerbung() {
  return <BeitragSeite beitrag={beitrag} />;
}
