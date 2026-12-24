export interface HistoricalPortrait {
  url: string;
  alt: string;
  caption?: string;
  source?: string;
  sourceLabel?: string;
  license?: string;
}
const portraits: Readonly<Record<string, HistoricalPortrait>> = {
  "K8S1-4NM": {
    url: `${import.meta.env.BASE_URL}portraits/K8S1-4NM.jpg`,
    alt: "Clara Nicolasa Arrazola Flores",
    caption: "Retrato de grupo asociado a su ficha de FamilySearch; no se ha identificado la posición individual.",
    source: "https://www.familysearch.org/es/tree/person/K8S1-4NM",
    sourceLabel: "FamilySearch · K8S1-4NM",
  },
  "L7GH-DXH": {
    url: `${import.meta.env.BASE_URL}portraits/L7GH-DXH.jpg`,
    alt: "María Jacinta de la Luz Flores Balderrama",
    caption: "Retrato de grupo asociado a su ficha de FamilySearch; no se ha identificado la posición individual.",
    source: "https://www.familysearch.org/es/tree/person/L7GH-DXH",
    sourceLabel: "FamilySearch · L7GH-DXH",
  },
};
export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined {
  return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined;
}
