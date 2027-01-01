export interface HistoricalPortrait {
  url: string;
  alt: string;
  caption?: string;
  source?: string;
  sourceLabel?: string;
  license?: string;
}

// La matriz no contiene personas ni fotos. Cada app puede registrar aquí
// sus propios archivos locales, con autorización y fuentes, por ID de FamilySearch.
const portraits: Readonly<Record<string, HistoricalPortrait>> = {
  "I1": { url: import.meta.env.BASE_URL + "portraits/I1.jpg?v=20270101", alt: "Fotografía familiar de Luis Montaño Espinoza", caption: "Fotografía familiar aportada con autorización para su publicación.", sourceLabel: "Archivo familiar" },
};

export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined {
  return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined;
}
