import type { Dataset } from "./types";
import { applyAscendance20270101 } from "./ascendance-update-20270101";

const UPDATE = "ruegg-melgar-hermanos-2026-12-31";
const IDS = new Set(["RM-BRUNO-HIJO"]);
const SOURCE = "aporte-familiar-2026-12-31";
const NAME_SOURCE = "aporte-familiar-2027-01-01-nombres";
const NAME_CORRECTIONS: Record<string, [string, string]> = {
  I2: ["Bruno Rüegg Gheraldi", "Bruno Rüegg Gherardi"],
  I3: ["Nadine Melgar", "Adriana Melgar"],
  I4: ["Ida Emma Gheraldi", "Ida Emma Gherardi"],
};

/** Append the family-authorized update to an older local copy, without replacing local records. */
/** Correct seed-matching family names in existing copies, keeping personal edits and relationships. */
function applyNameCorrection(local: Dataset, published: Dataset): Dataset {
  const canonical = (id: string, name: string) => {
    const corrected = name.replace(/\bRuee?gg\b/gi, "Rüegg");
    const correction = NAME_CORRECTIONS[id];
    if (correction && corrected === correction[0]) return correction[1];
    return id === "I7" && corrected === "Nadine Rüegg" ? "Nadine Rüegg Melgar" : corrected;
  };
  const root = local.persons.find(p => p.id === "I1");
  const seedRoot = published.persons.find(p => p.id === "I1");
  if (!root || !seedRoot || canonical(root.id, root.name) !== seedRoot.name) return local;
  const seedNames = new Map(published.persons.map(p => [p.id, p.name]));
  const changes = new Map<string, string>();
  for (const p of local.persons) {
    const name = canonical(p.id, p.name);
    if (name !== p.name && name === seedNames.get(p.id)) changes.set(p.id, name);
  }
  if (!changes.size) return local;
  const next = structuredClone(local);
  for (const p of next.persons) {
    if (!changes.has(p.id)) continue;
    p.name = changes.get(p.id)!;
    const seed = published.persons.find(q => q.id === p.id);
    const source = published.meta.sources.find(s => s.id === NAME_SOURCE);
    if (source && NAME_CORRECTIONS[p.id] && seed?.sources.includes(NAME_SOURCE)) {
      if (!p.sources.includes(NAME_SOURCE)) p.sources.push(NAME_SOURCE);
      if (!next.meta.sources.some(s => s.id === NAME_SOURCE)) next.meta.sources.push(structuredClone(source));
    }
  }
  return next;
}

function applyDocumentReferences(local: Dataset, published: Dataset): Dataset {
  const seedRoot = published.persons.find(p => p.id === "I1");
  const root = local.persons.find(p => p.id === "I1");
  if (!root || !seedRoot || root.name !== seedRoot.name) return local;
  const references = new Map(published.meta.sources.filter(s => s.id.startsWith("fs-doc-")).map(s => [s.id,s]));
  const seed = new Map(published.persons.filter(p => p.fsId).map(p => [p.fsId,p]));
  const next = structuredClone(local);
  let changed = false;
  for (const p of next.persons) {
    const match = seed.get(p.fsId);
    if (!match || match.name !== p.name) continue;
    for (const id of match.sources.filter(s => references.has(s))) {
      if (!p.sources.includes(id)) { p.sources.push(id); changed = true; }
      if (!next.meta.sources.some(s => s.id === id)) { next.meta.sources.push(structuredClone(references.get(id)!)); changed = true; }
    }
  }
  return changed ? next : local;
}

export function applyFamilyUpdate(local: Dataset, published: Dataset): Dataset {
  local = applyDocumentReferences(applyNameCorrection(local, published), published);
  if (local.meta.appliedUpdates?.includes(UPDATE)) return applyAscendance20270101(local);
  if (!["I1","I2","I3","I7"].every(id => {
    const existing = local.persons.find(p => p.id === id);
    const seed = published.persons.find(p => p.id === id);
    return existing && seed && existing.name === seed.name;
  })) return local;
  const additions = published.persons.filter(p => IDS.has(p.id));
  if (additions.length !== IDS.size) return local;
  if (additions.some(p => local.persons.some(q => (q.id === p.id && q.name !== p.name) || (q.id !== p.id && q.name === p.name)))) return local;
  const next = structuredClone(local);
  for (const p of additions) if (!next.persons.some(q => q.id === p.id)) next.persons.push(structuredClone(p));
  for (const link of published.links.filter(l => l.child === "RM-BRUNO-HIJO")) {
    if (!next.links.some(l => l.child === link.child && l.parent === link.parent && l.role === link.role)) next.links.push(structuredClone(link));
  }
  // If a browser happened to load the brief earlier update, remove only the withdrawn spouse and his added union.
  if (next.meta.appliedUpdates?.includes("ruegg-melgar-familia-2026-12-31")) {
    next.persons = next.persons.filter(p => p.id !== "RM-LUIS-MONTANO");
    next.links = next.links.filter(l => l.child !== "RM-LUIS-MONTANO" && l.parent !== "RM-LUIS-MONTANO");
    next.unions = (next.unions ?? []).filter(u => u.a !== "RM-LUIS-MONTANO" && u.b !== "RM-LUIS-MONTANO");
  }
  const source = published.meta.sources.find(s => s.id === SOURCE);
  if (source && !next.meta.sources.some(s => s.id === SOURCE)) next.meta.sources.push(structuredClone(source));
  if (next.meta.root === "I1") next.meta.rootColumnIds = [...new Set([...(next.meta.rootColumnIds ?? next.meta.siblings ?? ["I1"]), ...(published.meta.rootColumnIds ?? [])])];
  next.meta.appliedUpdates = [...(next.meta.appliedUpdates ?? []), UPDATE];
  return applyAscendance20270101(next);
}
