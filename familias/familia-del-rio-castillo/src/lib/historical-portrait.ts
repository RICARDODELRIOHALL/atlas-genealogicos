import familyParent from "@/assets/retrato-gqkg-x6r.jpg";
import f0 from "@/assets/retrato-l2sf-1ck.jpg";
import f1 from "@/assets/retrato-l2sn-mvd.jpg";
import f2 from "@/assets/retrato-kd32-dx8.jpg";
import f3 from "@/assets/retrato-kcvc-k45.jpg";
import f4 from "@/assets/retrato-93dv-3cr.jpg";
import f5 from "@/assets/retrato-99r3-1tl.jpg";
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
  "L2SN-XY4": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L2SN-XY4", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "L2SN-5TR": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L2SN-5TR", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "M925-92T": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/M925-92T", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "LTVM-H9H": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/LTVM-H9H", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "L2SJ-9JV": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L2SJ-9JV", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "GGRZ-82K": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/GGRZ-82K", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "LCM7-8MJ": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/LCM7-8MJ", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "LCMH-365": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/LCMH-365", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "L2SJ-QSH": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar la línea ancestral Del Río de San Miguel de Aras hasta José del Río Caburrado. Símbolo familiar; no es retrato ni prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L2SJ-QSH", sourceLabel: "Archivo familiar - ficha en FamilySearch" },
  "GQ89-7KB": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L2SN-7XW": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "L5YB-NWK": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "SIB-RAFAEL-DEL-RIO-CASTILLO": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "SIB-GERARDO-DEL-RIO-CASTILLO": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "SIB-ENRIQUE-DEL-RIO-CASTILLO": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "SIB-ALEJANDRO-DEL-RIO-CASTILLO": { url: import.meta.env.BASE_URL + "portraits/escudo-del-rio.webp", alt: "Escudo de la rama Del Río de San Miguel de Aras", caption: "Escudo aportado por Ricardo Del Río Hall para identificar a José del Río Caburrado y sus descendientes de apellido Del Río. Símbolo familiar; no constituye prueba de atribución heráldica o parentesco.", source: "https://www.familysearch.org/es/tree/person/L5YB-NWK", sourceLabel: "Archivo familiar - rama de José del Río Caburrado" },
  "GQKG-X6R": { url: familyParent, alt: "Retrato de Rafael René del Río Huidobro", caption: "Fotografía del archivo familiar aportada por Ricardo del Río.", source: "https://www.familysearch.org/es/tree/person/GQKG-X6R", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "L2SF-1CK": { url: f0, alt: "Retrato de Salvador Fortino del Río Darqui", caption: "Retrato familiar identificado en el árbol Del Río Hall.", source: "https://www.familysearch.org/es/tree/person/L2SF-1CK", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "L2SN-MVD": { url: f1, alt: "Retrato de Eulalia Huidobro Cano", caption: "Retrato familiar identificado en el árbol Del Río Hall.", source: "https://www.familysearch.org/es/tree/person/L2SN-MVD", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "KD32-DX8": { url: f2, alt: "Retrato de Luz Edelmira Cano Romero", caption: "Retrato familiar identificado en el árbol Del Río Hall.", source: "https://www.familysearch.org/es/tree/person/KD32-DX8", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "KCVC-K45": { url: f3, alt: "Retrato de Miguel Ángel Huidobro Azúa", caption: "Retrato familiar identificado en el árbol Del Río Hall.", source: "https://www.familysearch.org/es/tree/person/KCVC-K45", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "93DV-3CR": { url: f4, alt: "Retrato de Miguel Huidobro González", caption: "Retrato del archivo familiar identificado por nombre en el árbol ilustrado Del Río Hall de 2020.", source: "https://www.familysearch.org/es/tree/person/93DV-3CR", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "99R3-1TL": { url: f5, alt: "Retrato de Salvador Darqui Leguía", caption: "Retrato del archivo familiar identificado por nombre en el árbol ilustrado Del Río Hall de 2020.", source: "https://www.familysearch.org/es/tree/person/99R3-1TL", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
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
