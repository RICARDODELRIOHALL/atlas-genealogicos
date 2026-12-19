import img0 from "@/assets/enrique-ii-de-castilla.jpg";

interface HistoricalPortrait {
  url: string;
  alt: string;
  caption: string;
  source: string;
  sourceLabel: string;
}

const portraits: Readonly<Record<string, HistoricalPortrait>> = {
  "G4K3-5F8": {
    url: img0,
    alt: "Enrique II de Castilla representado como donante",
    caption: "Detalle de La Virgen de Tobed, atribuida a Jaume Serra, siglo XIV. La tabla se conserva en el Museo Nacional del Prado.",
    source: "https://commons.wikimedia.org/wiki/File:Enrique_II_de_Castilla.jpg",
    sourceLabel: "Museo Nacional del Prado / Wikimedia Commons · Dominio público",
  },

};

export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined {
  return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined;
}
