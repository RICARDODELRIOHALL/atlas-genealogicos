import familyParent from "@/assets/retrato-kjhd-1j6.jpg";
import f0 from "@/assets/retrato-mbtf-bq4.jpg";
import f1 from "@/assets/retrato-9k92-98n.jpg";
import f2 from "@/assets/retrato-kd32-dx8.jpg";
import f3 from "@/assets/retrato-kcvc-k45.jpg";
import f4 from "@/assets/retrato-9kfk-fjx.jpg";
import f5 from "@/assets/retrato-kl83-g8d.jpg";
import f6 from "@/assets/retrato-93dv-3cr.jpg";
import img0 from "@/assets/louis-ix-biblia-moralizada.jpg";
import img1 from "@/assets/enrique-iii.jpg";
import img2 from "@/assets/eduardo-i.png";
import img3 from "@/assets/leonor-de-castilla.jpg";
import img4 from "@/assets/leonor-de-provenza.jpg";
import img5 from "@/assets/blanca-de-artois.jpg";
import img6 from "@/assets/margarita-de-provenza.jpg";

interface HistoricalPortrait {
  url: string;
  alt: string;
  caption: string;
  source: string;
  sourceLabel: string;
}

const portraits: Readonly<Record<string, HistoricalPortrait>> = {
  "KJHD-1J6": { url: familyParent, alt: "Retrato de Jaime Rafael Hall Huidobro", caption: "Fotografía del archivo familiar aportada por Ricardo del Río.", source: "https://www.familysearch.org/es/tree/person/KJHD-1J6", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "MBTF-BQ4": { url: f0, alt: "Retrato de Carlos Hall de la Isla", caption: "Retrato familiar identificado en el árbol Del Río Hall.", source: "https://www.familysearch.org/es/tree/person/MBTF-BQ4", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "9K92-98N": { url: f1, alt: "Retrato de Raquel Huidobro Cano", caption: "Retrato familiar identificado en el árbol Del Río Hall.", source: "https://www.familysearch.org/es/tree/person/9K92-98N", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "KD32-DX8": { url: f2, alt: "Retrato de Luz Edelmira Cano Romero", caption: "Retrato familiar identificado en el árbol Del Río Hall.", source: "https://www.familysearch.org/es/tree/person/KD32-DX8", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "KCVC-K45": { url: f3, alt: "Retrato de Miguel Ángel Huidobro Azúa", caption: "Retrato familiar identificado en el árbol Del Río Hall.", source: "https://www.familysearch.org/es/tree/person/KCVC-K45", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "9KFK-FJX": { url: f4, alt: "Retrato de Emilia María de la Paz de la Isla Kennedy", caption: "Retrato familiar identificado en el árbol Del Río Hall.", source: "https://www.familysearch.org/es/tree/person/9KFK-FJX", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "KL83-G8D": { url: f5, alt: "Retrato de Charles James Hall Sculthorpe", caption: "Retrato familiar identificado en el árbol Del Río Hall.", source: "https://www.familysearch.org/es/tree/person/KL83-G8D", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "93DV-3CR": { url: f6, alt: "Retrato de Miguel Huidobro González", caption: "Retrato del archivo familiar identificado por nombre en el árbol ilustrado Del Río Hall de 2020.", source: "https://www.familysearch.org/es/tree/person/93DV-3CR", sourceLabel: "Archivo familiar Del Río Hall · ficha en FamilySearch" },
  "LHWP-6YX": {
    url: img0,
    alt: "Miniatura medieval atribuida a Luis IX de Francia",
    caption: "Detalle de la Biblia moralizada de Toledo (ca. 1227–1234). La Morgan Library identifica al rey como posiblemente Luis IX.",
    source: "https://commons.wikimedia.org/wiki/File:Saintlouis.jpg",
    sourceLabel: "Wikimedia Commons · Dominio público",
  },
  "9SS7-5BT": {
    url: img1,
    alt: "Miniatura medieval de Enrique III de Inglaterra",
    caption: "Enrique III con la abadía de Westminster. Matthew Paris, Historia Anglorum, siglo XIII; British Library, Royal MS 14 C VII, f. 9r.",
    source: "https://commons.wikimedia.org/wiki/File:BL_MS_Royal_14_C_VII_f.9_(Henry_III).jpg",
    sourceLabel: "British Library / Wikimedia Commons · Dominio público",
  },
  "LYWX-CBR": {
    url: img2,
    alt: "Miniatura medieval de Eduardo I de Inglaterra",
    caption: "Representación del siglo XIV; Biblioteca Bodleiana, manuscrito Rawlinson C. 292, f. 9r.",
    source: "https://commons.wikimedia.org/wiki/File:Edward_1.png",
    sourceLabel: "Biblioteca Bodleiana / Wikimedia Commons · Dominio público",
  },
  "9CQX-DXX": {
    url: img3,
    alt: "Réplica de la efigie funeraria de Leonor de Castilla",
    caption: "Réplica en yeso de su efigie funeraria conservada en el Victoria and Albert Museum. El bronce original de William Torel está en Westminster.",
    source: "https://commons.wikimedia.org/wiki/File:Replica_of_effigy_of_Eleanor_of_Castile,_V%26A_London_03.jpg",
    sourceLabel: "Foto: 14GTR / Wikimedia Commons · CC0",
  },
  "9HD3-MC1": {
    url: img4,
    alt: "Miniatura medieval de Leonor de Provenza",
    caption: "Detalle atribuido a Matthew Paris, siglo XIII; British Library, Royal MS 14 C VII, f. 134v.",
    source: "https://commons.wikimedia.org/wiki/File:Eleonor_Provence.jpg",
    sourceLabel: "British Library / Wikimedia Commons · Dominio público",
  },
  "L41W-5SK": {
    url: img5,
    alt: "Dibujo de un sello de Blanca de Artois",
    caption: "Dibujo de un sello de la reina de Navarra publicado por Paul Laplagne Barris a fines del siglo XIX. No es un retrato.",
    source: "https://commons.wikimedia.org/wiki/File:Blanche_of_Artois.jpg",
    sourceLabel: "Bibliothèque nationale de France / Wikimedia Commons · Dominio público",
  },
  "L8WY-WSB": {
    url: img6,
    alt: "Grabado de Margarita de Provenza, Luis IX y Blanca de Castilla",
    caption: "Grabado de Eugène Devéria, 1839. Escena con Margarita de Provenza, Luis IX y Blanca de Castilla; no es una imagen contemporánea.",
    source: "https://commons.wikimedia.org/wiki/File:Gravure_Louis_IX_Marguerite_Blanche_par_Deveria.jpg",
    sourceLabel: "Bibliothèque nationale de France / Wikimedia Commons · Dominio público",
  },
};

export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined {
  return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined;
}
