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
  "LK1Q-DW7": { url: import.meta.env.BASE_URL + "portraits/ancestro-joao-ii-portugal.jpg", alt: "Representación histórica de João II de Portugal", caption: "Retrato de la escuela portuguesa, siglo XVIII (representación posterior). La ascendencia se muestra según los vínculos registrados en este árbol; no constituye validación documental independiente.", source: "https://commons.wikimedia.org/wiki/File:Jo%C3%A3o_II.jpg", sourceLabel: "Wikimedia Commons", license: "Dominio público" },
  "LK61-SRT": { url: import.meta.env.BASE_URL + "portraits/ancestro-manuel-i-portugal.jpg", alt: "Representación histórica de Manuel I de Portugal", caption: "Retrato de la escuela portuguesa, siglo XVIII (representación posterior). La ascendencia se muestra según los vínculos registrados en este árbol; no constituye validación documental independiente.", source: "https://commons.wikimedia.org/wiki/File:Retrato_de_dom_Manuel_I.jpg", sourceLabel: "Wikimedia Commons", license: "Dominio público" },
  "LZLP-7J3": { url: import.meta.env.BASE_URL + "portraits/ancestro-maria-aragon.jpg", alt: "Representación histórica de María de Aragón, reina de Portugal", caption: "Detalle de la pintura de Colijn de Coter, hacia 1515. La ascendencia se muestra según los vínculos registrados en este árbol; no constituye validación documental independiente.", source: "https://commons.wikimedia.org/wiki/File:Maria_of_Aragon_and_Castile_by_Colijn_de_Coter.jpg", sourceLabel: "Wikimedia Commons", license: "Dominio público" },
  "GQWX-JDR": { url: import.meta.env.BASE_URL + "portraits/ancestro-luis-duque-beja.jpg", alt: "Representación histórica de Luís de Portugal, duque de Beja", caption: "Detalle del tapiz La conquista de Túnez, de Pieter Coecke van Aelst. La ascendencia se muestra según los vínculos registrados en este árbol; no constituye validación documental independiente.", source: "https://commons.wikimedia.org/wiki/File:Lu%C3%ADs_de_Portugal%2C_Duque_de_Beja.jpg", sourceLabel: "Wikimedia Commons", license: "Dominio público" },
  "GM6P-DKG": { url: import.meta.env.BASE_URL + "portraits/ancestro-jorge-lencastre.jpg", alt: "Representación histórica de Jorge de Lencastre, duque de Coímbra", caption: "Detalle de un retrato al óleo, reproducido por Portuguez. La ascendencia se muestra según los vínculos registrados en este árbol; no constituye validación documental independiente.", source: "https://commons.wikimedia.org/wiki/File:2%C2%BA_Duque_de_Coimbra.jpg", sourceLabel: "Wikimedia Commons", license: "Dominio público" },
  "I1": { url: import.meta.env.BASE_URL + "portraits/I1.jpg?v=20270101", alt: "Fotografía familiar de Luis Montaño Espinoza", caption: "Fotografía familiar aportada con autorización para su publicación.", sourceLabel: "Archivo familiar" },
};

export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined {
  return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined;
}
