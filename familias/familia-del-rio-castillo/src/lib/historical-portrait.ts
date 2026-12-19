import img0 from "@/assets/enrique-ii-de-castilla.jpg";
import img1 from "@/assets/alfonso-xi-de-castilla.jpg";
import img2 from "@/assets/leonor-de-guzman.jpg";

interface HistoricalPortrait {
  url: string;
  alt: string;
  caption: string;
  source: string;
  sourceLabel: string;
  license?: string;
}

const portraits: Readonly<Record<string, HistoricalPortrait>> = {
  "G4K3-5F8": {
    url: img0,
    alt: "Enrique II de Castilla representado como donante",
    caption: "Detalle de La Virgen de Tobed, atribuida a Jaume Serra, siglo XIV. La tabla se conserva en el Museo Nacional del Prado.",
    source: "https://commons.wikimedia.org/wiki/File:Enrique_II_de_Castilla.jpg",
    sourceLabel: "Museo Nacional del Prado / Wikimedia Commons · Dominio público",
  },
  "M6FB-J43": {
    url: img1,
    alt: "Miniatura de Alfonso XI de Castilla y León",
    caption: "Representación posterior del rey en la genealogía de los reyes de España de Alonso de Cartagena, conservada en la Biblioteca Nacional de España.",
    source: "https://commons.wikimedia.org/wiki/File:Alfonso_XI.jpg",
    sourceLabel: "Biblioteca Nacional de España / Wikimedia Commons · CC BY-SA 4.0",
    license: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  "GG1T-CBH": {
    url: img2,
    alt: "Miniatura de Leonor de Guzmán",
    caption: "Representación posterior de Leonor de Guzmán en la genealogía de los reyes de España de Alonso de Cartagena, conservada en la Biblioteca Nacional de España.",
    source: "https://commons.wikimedia.org/wiki/File:Leonor_of_Guzman.jpg",
    sourceLabel: "Biblioteca Nacional de España / Wikimedia Commons · CC BY-SA 4.0",
    license: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
};

export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined {
  return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined;
}
