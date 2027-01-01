import type { Dataset, Person, ParentLink, UnionRecord, SourceInfo } from "./types";
import rawDelta from "@/data/fs-update-20270101.json";

type Delta = {
  id: string; newPersons: Person[]; changedPersons: { before: Person; after: Person }[];
  removedPersons: Person[]; addedLinks: ParentLink[]; removedLinks: ParentLink[];
  addedUnions: UnionRecord[]; removedUnions: UnionRecord[]; sources: SourceInfo[]; note: string;
};
const delta = rawDelta as unknown as Delta;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const sameLink = (a: ParentLink, b: ParentLink) => a.child === b.child && a.parent === b.parent && a.role === b.role;
const sameUnion = (a: UnionRecord, b: UnionRecord) => a.a === b.a && a.b === b.b && a["id"] === b["id"];
const stableRoot = (d: Dataset) => d.meta.root === "I1" && d.persons.some(p => p.id === "I1" && p.name === "Marcel Rüegg Melgar")
  && d.persons.some(p => p.id === "I5" && p.fsId === "PVHN-XTQ")
  && d.persons.some(p => p.id === "I44" && p.fsId === "KN35-KHC");

/** Apply only the FamilySearch differences to prior copies, retaining local changes. */
export function applyAscendance20270101(local: Dataset): Dataset {
  if (local.meta.appliedUpdates?.includes(delta.id) || !stableRoot(local)) return local;
  const next = structuredClone(local);
  const map = new Map(next.persons.map(p => [p.id, p]));
  const fsIds = new Set(next.persons.filter(p => p.fsId).map(p => p.fsId));
  for (const p of delta.newPersons) {
    if (!map.has(p.id) && !fsIds.has(p.fsId)) {
      const added = structuredClone(p);
      next.persons.push(added); map.set(added.id, added); fsIds.add(added.fsId);
    }
  }
  for (const {before,after} of delta.changedPersons) {
    const p = map.get(before.id);
    if (!p || p.fsId !== before.fsId) continue;
    for (const key of ["name","birth","death","baptism","burial","birthPlace","deathPlace","marriage","marriagePlace","verification"] as const) {
      if (!same(before[key], after[key]) && same(p[key], before[key])) {
        Object.assign(p, {[key]: after[key]});
      }
    }
    for (const key of ["altNames","notes","sources"] as const) {
      p[key] = [...new Set([...p[key], ...after[key].filter(v => !before[key].includes(v))])];
    }
  }
  const profileUnchanged = (id: string) => {
    const removed = delta.removedPersons.find(p => p.id === id);
    return !removed || same(map.get(id), removed);
  };
  next.links = next.links.filter(l => !delta.removedLinks.some(old => sameLink(l, old) && same(l.sources,old.sources)
    && profileUnchanged(l.child) && profileUnchanged(l.parent)));
  for (const l of delta.addedLinks) {
    if (!map.has(l.child) || !map.has(l.parent) || next.links.some(q => sameLink(l,q))) continue;
    // A local alternate parent already entered by a visitor takes precedence.
    if (next.links.some(q => q.child === l.child && q.role === l.role && q.parent !== l.parent)) continue;
    next.links.push(structuredClone(l));
  }
  next.unions = (next.unions ?? []).filter(u => !delta.removedUnions.some(old => sameUnion(u,old) && same(u,old)
    && profileUnchanged(u.a) && profileUnchanged(u.b)));
  for (const u of delta.addedUnions) {
    if (map.has(u.a) && map.has(u.b) && !next.unions.some(q => sameUnion(q,u))) next.unions.push(structuredClone(u));
  }
  next.persons = next.persons.filter(p => !delta.removedPersons.some(old => same(old,p)) ||
    next.links.some(l=>l.child===p.id||l.parent===p.id) || next.unions!.some(u=>u.a===p.id||u.b===p.id));
  for(const s of delta.sources) if (!next.meta.sources.some(q=>q.id===s.id)) next.meta.sources.push(structuredClone(s));
  next.meta.appliedUpdates = [...(next.meta.appliedUpdates ?? []), delta.id];
  if (next.meta.note === "Ascendencia directa y los hijos registrados de madres hasta tatarabuelos. Se omiten datos personales adicionales de personas vivas.") next.meta.note = delta.note;
  return next;
}