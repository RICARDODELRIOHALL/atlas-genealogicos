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
  "I1": { url: import.meta.env.BASE_URL + "portraits/I1.jpg?v=20261229b", alt:"Fotografía familiar de Ian Thomas Spencer Boyd", caption:"Fotografía familiar aportada por Ricardo Del Río Hall el 29 de diciembre de 2026.", sourceLabel:"Archivo familiar" },
  "I2": { url: import.meta.env.BASE_URL + "portraits/I2.jpg?v=20261229", alt:"Fotografía familiar de Graeme Thomas Spencer Boyd", caption:"Fotografía familiar aportada por Ricardo Del Río Hall el 29 de diciembre de 2026.", sourceLabel:"Archivo familiar" },
  "I3": { url: import.meta.env.BASE_URL + "portraits/I3.jpg?v=20261229", alt:"Fotografía familiar de Lucia Paula Birtig", caption:"Fotografía familiar aportada por Ricardo Del Río Hall el 29 de diciembre de 2026.", sourceLabel:"Archivo familiar" },
  "PV7B-8L9": { url: import.meta.env.BASE_URL + "portraits/PV7B-8L9.jpg?v=20261229", alt:"Fotografía familiar de Ralph Spencer Boyd", caption:"Fotografía familiar aportada por Ricardo Del Río Hall el 29 de diciembre de 2026.", sourceLabel:"Archivo familiar", source:"https://www.familysearch.org/es/tree/person/PV7B-8L9" },
  "PV7Y-XZH": { url: import.meta.env.BASE_URL + "portraits/PV7Y-XZH.jpg?v=20261229", alt:"Fotografía familiar de Anne Carroll Menzies", caption:"Fotografía familiar aportada por Ricardo Del Río Hall el 29 de diciembre de 2026.", sourceLabel:"Archivo familiar", source:"https://www.familysearch.org/es/tree/person/PV7Y-XZH" },
  "PV7Y-8NL": { url: import.meta.env.BASE_URL + "portraits/PV7Y-8NL.jpg?v=20261229", alt:"Fotografía familiar de Lidia Birtig", caption:"Fotografía familiar aportada por Ricardo Del Río Hall el 29 de diciembre de 2026.", sourceLabel:"Archivo familiar", source:"https://www.familysearch.org/es/tree/person/PV7Y-8NL" },
  "PV7B-Q9X": { url: import.meta.env.BASE_URL + "portraits/PV7B-Q9X.jpg?v=20261229", alt:"Fotografía familiar de Valentino Birtig", caption:"Fotografía familiar aportada por Ricardo Del Río Hall el 29 de diciembre de 2026.", sourceLabel:"Archivo familiar", source:"https://www.familysearch.org/es/tree/person/PV7B-Q9X" },
  "SB-NATALIE": { url: import.meta.env.BASE_URL + "portraits/SB-NATALIE.jpg?v=20261229", alt:"Fotografía familiar de Natalie Valentina Boyd", caption:"Fotografía familiar aportada por Ricardo Del Río Hall el 29 de diciembre de 2026.", sourceLabel:"Archivo familiar" },
  "SB-ALEXANDRA": { url: import.meta.env.BASE_URL + "portraits/SB-ALEXANDRA.jpg?v=20261229", alt:"Fotografía familiar de Alexandra Helena Boyd", caption:"Fotografía familiar aportada por Ricardo Del Río Hall el 29 de diciembre de 2026.", sourceLabel:"Archivo familiar" },
  "SB-HAYLEY": { url: import.meta.env.BASE_URL + "portraits/SB-HAYLEY.jpg?v=20261229", alt:"Fotografía familiar de Hayley Elizabeth Boyd", caption:"Fotografía familiar aportada por Ricardo Del Río Hall el 29 de diciembre de 2026.", sourceLabel:"Archivo familiar" },
};

export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined {
  return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined;
}
