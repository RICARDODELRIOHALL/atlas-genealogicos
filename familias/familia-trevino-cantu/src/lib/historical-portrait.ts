import f0 from "@/assets/retrato-l68t-pwh.jpg";
interface HistoricalPortrait { url: string; alt: string; caption: string; source: string; sourceLabel: string; }
const portraits: Readonly<Record<string, HistoricalPortrait>> = {
  "L68T-PWH": { url: f0, alt: "Retrato de Porfirio Treviño Arreola", caption: "Foto-escultura de 1889: Porfirio Treviño Arreola aparece en dos poses. Fotografía de Nicolás Mauro Rendón.", source: "https://www.gob.mx/agn/articulos/la-foto-escultura-o-grupos-de-rendon-una-tecnica-de-dos-posturas", sourceLabel: "Archivo General de la Nación · Nicolás Mauro Rendón" },
};
export function historicalPortrait(fsId?: string): HistoricalPortrait | undefined { return fsId && Object.hasOwn(portraits, fsId) ? portraits[fsId] : undefined; }
