import img0 from "@/assets/alfonso-vi.jpg";
import img1 from "@/assets/constanza-de-borgona.jpg";
import img2 from "@/assets/fernando-i.jpg";
import img3 from "@/assets/sancha-de-leon.jpg";

interface HistoricalPortrait {
  url: string;
  alt: string;
  caption: string;
  source: string;
  sourceLabel: string;
}

const portraits: Readonly<Record<string, HistoricalPortrait>> = {
  "L8T2-WP2": {
    url: img0,
    alt: "Miniatura medieval de Alfonso VI de León y Castilla",
    caption: "Representación de Alfonso VI en el Tumbo A de la catedral de Santiago de Compostela.",
    source: "https://commons.wikimedia.org/wiki/File:AlfonsoVI_of_Castile.jpg",
    sourceLabel: "Archivo de la Catedral de Santiago de Compostela / Wikimedia Commons · Dominio público",
  },
  "LQR2-NXQ": {
    url: img1,
    alt: "Miniatura de Constanza de Borgoña",
    caption: "Representación posterior de Constanza de Borgoña en la Genealogía de los reyes de España. No es un retrato contemporáneo.",
    source: "https://commons.wikimedia.org/wiki/File:Constan%C3%A7a_de_Borgonha.jpg",
    sourceLabel: "Genealogía de los reyes de España / Wikimedia Commons · Dominio público",
  },
  "L1MT-98D": {
    url: img2,
    alt: "Miniatura medieval de Fernando I de León y Castilla",
    caption: "Representación de Fernando I en el Tumbo A de la catedral de Santiago de Compostela.",
    source: "https://commons.wikimedia.org/wiki/File:Fernando_I,_rei_consorte_da_Galiza.jpg",
    sourceLabel: "Archivo de la Catedral de Santiago de Compostela / Wikimedia Commons · Dominio público",
  },
  "9WM2-1CW": {
    url: img3,
    alt: "Sancha de León y Fernando I en el Diurnal",
    caption: "La reina Sancha y el rey Fernando I en la escena de entrega del Diurnal de 1055, Biblioteca de la Universidade de Santiago de Compostela, ms. 609.",
    source: "https://commons.wikimedia.org/wiki/File:Ferda1Leon_Sancha.jpg",
    sourceLabel: "Biblioteca de la Universidade de Santiago de Compostela / Wikimedia Commons · Dominio público",
  },
};

export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined {
  return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined;
}