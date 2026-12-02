import React from "react";
import BeitragSeite from "@/components/oeffentlich/wissen/BeitragSeite";
import beitrag from "@/inhalte/wissen/googleAdsKosten";

// /wissen/google-ads-kosten: eigene Seite je Beitrag, damit Base44 Titel und Beschreibung je Beitrag setzen kann.
export default function WissenGoogleAdsKosten() {
  return <BeitragSeite beitrag={beitrag} />;
}
