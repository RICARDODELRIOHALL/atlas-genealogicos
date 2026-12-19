import louisIX from "@/assets/louis-ix-biblia-moralizada.jpg";

const portrait = {
  url: louisIX,
  alt: "Miniatura medieval atribuida a Luis IX de Francia",
  caption: "Detalle de la Biblia moralizada de Toledo (ca. 1227–1234). La Morgan Library identifica al rey como posiblemente Luis IX.",
  source: "https://commons.wikimedia.org/wiki/File:Saintlouis.jpg",
  sourceLabel: "Wikimedia Commons · Dominio público",
};

export function historicalPortrait(fsId?: string) {
  return fsId === "LHWP-6YX" ? portrait : undefined;
}