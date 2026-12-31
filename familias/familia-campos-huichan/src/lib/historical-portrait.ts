import type { Person } from "./genealogy/types";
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


// Retratos familiares identificados expresamente por Ricardo el 24/12/2026.
// El identificador local y el nombre deben coincidir: una importación ajena
// que reutilice un ID no debe recibir la foto de esta familia.
const familyPortraits: Readonly<Record<string, { name: string; file: string; alt: string; version?: string }>> = {
  I1: { name: "Alejandro Campos Huichán", file: "alejandro", alt: "Alejandro Campos Huichán" },
  I2: { name: "Andres Campos Arrazola", file: "andres", version: "20261230", alt: "Andrés Campos Arrazola" },
  I3: { name: "Maria Amalia Lorenza Huichan", file: "amalia", alt: "Amalia Huichán" },
  I4: { name: "Hector Campos Huichan", file: "hector", alt: "Héctor Campos Huichán" },
  I5: { name: "Mario Campos Huichan", file: "mario", alt: "Mario Campos Huichán" },
  I6: { name: "Antonio Wong", file: "antonio-wong", alt: "Antonio Wong" },
  I7: { name: "Maria Altagracia Eulogia Huichan", file: "altagracia", alt: "María Altagracia Eulogia Huichán" },
  H01: { name: "Ismael Campos Huichán", file: "ismael", alt: "Ismael Campos Huichán" },
  H02: { name: "Benjamín Campos Huichán", file: "benjamin", alt: "Benjamín Campos Huichán" },
  H03: { name: "María de la Luz Campos Huichán", file: "maria-de-la-luz", alt: "María de la Luz Campos Huichán" },
  H04: { name: "Gregorio Campos Huichán", file: "gregorio", alt: "Gregorio Campos Huichán" },
  H05: { name: "Víctor Campos Huichán", file: "victor", alt: "Víctor Campos Huichán" },
  H06: { name: "Remedios Campos Huichán", file: "remedios", alt: "Remedios Campos Huichán" },
  H07: { name: "Marcela Campos Huichán", file: "marcela", alt: "Marcela Campos Huichán" },
  H08: { name: "María de los Ángeles Campos Huichán", file: "maria-de-los-angeles", alt: "María de los Ángeles Campos Huichán" },
};
const normalizeName = (name: string) => name.normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();

export function personPortrait(p?: Pick<Person, "id" | "name" | "fsId">): HistoricalPortrait | undefined {
  if (!p) return undefined;
  const entry = Object.hasOwn(familyPortraits, p.id) ? familyPortraits[p.id] : undefined;
  if (entry && normalizeName(entry.name) === normalizeName(p.name)) {
    return {
      url: `${import.meta.env.BASE_URL}portraits/familia-${entry.file}.jpg${entry.version ? `?v=${entry.version}` : ""}`,
      alt: entry.alt,
      caption: "Retrato aportado por la familia.",
    };
  }
  return historicalPortrait(p.fsId);
}
