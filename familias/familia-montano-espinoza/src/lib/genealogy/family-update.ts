import type { Dataset } from "./types";

const SOURCE = "aporte-familiar-2027-01-01-espinosa";
const CORRECTIONS: Record<string, [string, string]> = {
  "I1": [
    "Luis Montaño Espinoza",
    "Luis Montaño Espinosa"
  ],
  "I4": [
    "Laura Espinoza Gonzales",
    "Laura Espinosa Gonzales"
  ],
  "I9": [
    "Manuel Espinoza Aguirre",
    "Manuel Espinosa Aguirre"
  ]
};

/** Apply only the family-authorized spelling changes to matching cached records. */
function applySpellingUpdate(local: Dataset, published: Dataset): Dataset {
  const root = local.persons.find(p => p.id === "I1");
  const seedRoot = published.persons.find(p => p.id === "I1");
  if (!root || !seedRoot || !CORRECTIONS["I1"]!.includes(root.name) || seedRoot.name !== CORRECTIONS["I1"]![1]) return local;
  const changes = new Map<string, string>();
  for (const p of local.persons) {
    const correction = CORRECTIONS[p.id];
    const seed = published.persons.find(q => q.id === p.id);
    if (correction && p.name === correction[0] && seed?.name === correction[1] && p.fsId === seed.fsId) changes.set(p.id, correction[1]);
  }
  if (!changes.size) return local;
  const next = structuredClone(local);
  const source = published.meta.sources.find(s => s.id === SOURCE);
  for (const p of next.persons) {
    if (!changes.has(p.id)) continue;
    p.name = changes.get(p.id)!;
    if (source && !p.sources.includes(SOURCE)) p.sources.push(SOURCE);
  }
  if (source && !next.meta.sources.some(s => s.id === SOURCE)) next.meta.sources.push(structuredClone(source));
  return next;
}


/** Merge the reviewed 2027-01-01 source additions only; preserve local edits. */
export function applyFamilyUpdate(local: Dataset, published: Dataset): Dataset {
  const corrected = applySpellingUpdate(local, published);
  const root = corrected.persons.find(p => p.id === "I1");
  if (!root || !CORRECTIONS["I1"]!.includes(root.name)) return corrected;
  const affected = new Set(["I8", "I9", "I10", "I11", "I20", "I59", "I67", "I68"]);
  const sourceIds = new Set(published.meta.sources.filter(s => s.id.startsWith("fs-doc-")).map(s => s.id));
  const next = structuredClone(corrected);
  let changed = false;
  for (const p of next.persons) {
    if (!affected.has(p.id)) continue;
    const seed = published.persons.find(q => q.id === p.id && q.fsId === p.fsId);
    if (!seed) continue;
    for (const id of seed.sources.filter(s => sourceIds.has(s))) {
      if (!p.sources.includes(id)) { p.sources.push(id); changed = true; }
      if (!next.meta.sources.some(s => s.id === id)) {
        const source = published.meta.sources.find(s => s.id === id);
        if (source) { next.meta.sources.push(structuredClone(source)); changed = true; }
      }
    }
    for (const note of seed.notes) if (!p.notes.includes(note)) { p.notes.push(note); changed = true; }
    if (p.id === "I59" && p.birth === "1868" && seed.birth === "ca. 1870-03-30") {
      p.birth = seed.birth; changed = true;
    }
  }
  return changed ? next : corrected;
}