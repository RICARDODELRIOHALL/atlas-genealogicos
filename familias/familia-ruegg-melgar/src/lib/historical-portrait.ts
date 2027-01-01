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
  "I1": { url: import.meta.env.BASE_URL + "portraits/I1.jpg?v=20261231", alt: "Fotografía familiar de Marcel Rüegg Melgar", caption: "Fotografía familiar aportada por Ricardo Del Río Hall el 31 de diciembre de 2026.", sourceLabel: "Archivo familiar" },
  "I2": { url: import.meta.env.BASE_URL + "portraits/I2.jpg?v=20261231", alt: "Fotografía familiar de Bruno Rüegg Gheraldi", caption: "Fotografía familiar aportada por Ricardo Del Río Hall el 31 de diciembre de 2026.", sourceLabel: "Archivo familiar" },
  "I3": { url: import.meta.env.BASE_URL + "portraits/I3.jpg?v=20261231", alt: "Fotografía familiar de Nadine Melgar", caption: "Fotografía familiar aportada por Ricardo Del Río Hall el 31 de diciembre de 2026.", sourceLabel: "Archivo familiar" },
  "RM-BRUNO-HIJO": { url: import.meta.env.BASE_URL + "portraits/RM-BRUNO-HIJO.jpg?v=20261231b", alt: "Fotografía familiar de Bruno Rüegg Melgar", caption: "Fotografía familiar aportada por Ricardo Del Río Hall el 31 de diciembre de 2026.", sourceLabel: "Archivo familiar" },
  "I7": { url: import.meta.env.BASE_URL + "portraits/I7.jpg?v=20261231b", alt: "Fotografía familiar de Nadine Rüegg Melgar", caption: "Fotografía familiar aportada por Ricardo Del Río Hall el 31 de diciembre de 2026.", sourceLabel: "Archivo familiar" },
};

export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined {
  return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined;
}
