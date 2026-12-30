import type { Dataset } from "./types";

const UPDATE = "spencer-boyd-familia-2026-12-29";
const IDS = new Set(["SB-NATALIE","SB-ALEXANDRA","SB-HAYLEY","SB-EDWARD","SB-RYAN"]);
const SOURCE = "datos-familiares-2026-12-29";

/** Append the family-authorized update to an older local copy; never replace local records. */
export function applyFamilyUpdate(local: Dataset, published: Dataset): Dataset {
  if (local.meta.appliedUpdates?.includes(UPDATE)) return local;
  const anchors = ["I1","I2","I3"];
  if (!anchors.every(id => {
    const existing = local.persons.find(p => p.id === id);
    const seed = published.persons.find(p => p.id === id);
    return existing && seed && existing.name === seed.name;
  })) return local;
  const additions = published.persons.filter(p => IDS.has(p.id));
  if (additions.length !== IDS.size) return local;
  if (additions.some(p => local.persons.some(q => (q.id === p.id && q.name !== p.name) || (q.id !== p.id && q.name === p.name)))) return local;
  const next = structuredClone(local);
  for (const p of additions) if (!next.persons.some(q => q.id === p.id)) next.persons.push(structuredClone(p));
  for (const link of published.links.filter(l => IDS.has(l.child))) {
    if (!next.links.some(l => l.child === link.child && l.parent === link.parent && l.role === link.role)) next.links.push(structuredClone(link));
  }
  next.unions ??= [];
  for (const union of (published.unions ?? []).filter(u => IDS.has(u.a) && IDS.has(u.b))) {
    if (!next.unions.some(u => (u.a === union.a && u.b === union.b)||(u.a === union.b && u.b === union.a))) next.unions.push(structuredClone(union));
  }
  const source = published.meta.sources.find(s => s.id === SOURCE);
  if (source && !next.meta.sources.some(s => s.id === SOURCE)) next.meta.sources.push(structuredClone(source));
  if (next.meta.root === "I1") next.meta.rootColumnIds = [...new Set([...(next.meta.rootColumnIds ?? next.meta.siblings ?? ["I1"]), ...(published.meta.rootColumnIds ?? [])])];
  next.meta.appliedUpdates = [...(next.meta.appliedUpdates ?? []), UPDATE];
  return next;
}
