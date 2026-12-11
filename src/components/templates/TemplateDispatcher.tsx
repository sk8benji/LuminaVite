"use client";

import React from "react";
import InvitationMobileView, { InvitationData } from "../invitation/InvitationMobileView";
import ElegantRoseTemplate from "./ElegantRoseTemplate";
import FairytaleWeddingTemplate from "./FairytaleWeddingTemplate";
import BlueButterflyTemplate from "./BlueButterflyTemplate";
import BlushPrincessTemplate from "./BlushPrincessTemplate";
import BlushEnvelopeTemplate from "./BlushEnvelopeTemplate";
import BeautyQuinceTemplate from "./BeautyQuinceTemplate";
import QuinceEraPinkTemplate from "./QuinceEraPinkTemplate";
import Miss15Template from "./Miss15Template";
import BabyBlueTemplate from "./BabyBlueTemplate";
import CoralineThemedTemplate from "./CoralineThemedTemplate";
import QuinceRosadoTemplate from "./QuinceRosadoTemplate";
import QuinceRosadoSaveTheDate from "../save-the-date/QuinceRosadoSaveTheDate";
import CoquettePinkSaveTheDate from "../save-the-date/CoquettePinkSaveTheDate";
import SaveOurDateSaveTheDate from "../save-the-date/SaveOurDateSaveTheDate";
import Gatsby20sTemplate from "./Gatsby20sTemplate";
import GypsyBurgundyTemplate from "./GypsyBurgundyTemplate";

export default function TemplateDispatcher({
  data,
  skipIntro = false,
  // preview=true: el form RSVP del STD se muestra sin enviar nada (vista
  // previa del editor). Solo lo pasan las previews del admin; las páginas
  // públicas no.
  preview = false,
}: {
  data: InvitationData;
  skipIntro?: boolean;
  preview?: boolean;
}) {
  const estilo = data.estiloPlantilla as string | undefined;

  if (estilo === "SAVE_OUR_DATE" || data.slug?.includes("save-our-date")) {
    return <SaveOurDateSaveTheDate data={data as any} skipIntro={skipIntro} preview={preview} />;
  }

  if (
    estilo === "SAVE_THE_DATE_COQUETTE_PINK" ||
    estilo === "COQUETTE_PINK" ||
    data.slug?.includes("coquette-pink")
  ) {
    return <CoquettePinkSaveTheDate data={data as any} skipIntro={skipIntro} preview={preview} />;
  }

  if (estilo === "SAVE_THE_DATE_QUINCE_ROSADO" || data.slug?.includes("save-the-date")) {
    return <QuinceRosadoSaveTheDate data={data as any} skipIntro={skipIntro} preview={preview} />;
  }

  switch (data.estiloPlantilla) {
    case "QUINCE_ROSADO":
      return <QuinceRosadoTemplate data={data} skipIntro={skipIntro} />;
    case "GATSBY_20S":
    case "GYBSY_20S":
      return <Gatsby20sTemplate data={data} skipIntro={skipIntro} />;
    case "GYPSY_BURGUNDY":
      return <GypsyBurgundyTemplate data={data} skipIntro={skipIntro} />;
    case "ELEGANT_ROSE":
      return <ElegantRoseTemplate data={data} skipIntro={skipIntro} />;
    case "FAIRYTALE_CHATEAU":
      return <FairytaleWeddingTemplate data={data} skipIntro={skipIntro} />;
    case "BLUE_BUTTERFLY":
      return <BlueButterflyTemplate data={data} skipIntro={skipIntro} />;
    case "BABY_BLUE":
      return <BabyBlueTemplate data={data} skipIntro={skipIntro} />;
    case "MISS_15":
      return <Miss15Template data={data} skipIntro={skipIntro} />;
    case "QUINCE_ERA_PINK":
      return <QuinceEraPinkTemplate data={data} skipIntro={skipIntro} />;
    case "BLUSH_ENVELOPE":
      return <BlushEnvelopeTemplate data={data} skipIntro={skipIntro} />;
    case "BLUSH_PRINCESS":
      return <BlushPrincessTemplate data={data} skipIntro={skipIntro} />;
    case "BEAUTY_QUINCE":
      return <BeautyQuinceTemplate data={data} skipIntro={skipIntro} />;
    case "CORALINE_MYSTICAL":
      return <CoralineThemedTemplate data={data} skipIntro={skipIntro} />;
    case "PRINCESA_ROSA":
    case "CLASICA_IMPERIAL":
    case "ESMERALDA_ROYAL":
    case "JARDIN_BOTANICA":
    case "MINIMALISTA_EDITORIAL":
    default:
      return <InvitationMobileView data={data} skipIntro={skipIntro} />;
  }
}
