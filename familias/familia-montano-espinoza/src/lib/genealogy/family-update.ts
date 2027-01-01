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
export function applyFamilyUpdate(local: Dataset, published: Dataset): Dataset {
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
