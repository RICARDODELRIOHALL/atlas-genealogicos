import { expect, it } from "vitest";
import { derive } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";
import { applyFamilyUpdate } from "@/lib/genealogy/family-update";
import type { Dataset, Person, ParentLink, UnionRecord } from "@/lib/genealogy/types";
import seed from "@/data/atlas.json";
import delta from "@/data/fs-update-20270101.json";

const published = seed as unknown as Dataset;
const oldCopy = () => {
  const ds = structuredClone(published);
  ds.meta.appliedUpdates = (ds.meta.appliedUpdates ?? []).filter(s => s !== delta.id);
  const added = new Set(delta.newPersons.map(p => p.id));
  ds.persons = ds.persons.filter(p => !added.has(p.id));
  for (const pair of delta.changedPersons) {
    const i = ds.persons.findIndex(p => p.id === pair.before.id);
    if (i >= 0) ds.persons[i] = structuredClone(pair.before) as Person;
  }
  ds.persons.push(...structuredClone(delta.removedPersons) as Person[]);
  ds.links = ds.links.filter(l => !delta.addedLinks.some(q => q.child === l.child && q.parent === l.parent));
  ds.links.push(...structuredClone(delta.removedLinks) as ParentLink[]);
  ds.unions = (ds.unions ?? []).filter(u => !delta.addedUnions.some(q => q.id === u["id"]));
  ds.unions.push(...structuredClone(delta.removedUnions) as UnionRecord[]);
  ds.meta.sources = ds.meta.sources.filter(s => !delta.sources.some(q => q.id === s.id));
  return ds;
};
it("reaches generation 17 with distinct public FamilySearch IDs and valid edges", () => {
  const d = derive(published);
  expect(published.persons.length).toBe(197);
  expect(Math.max(...[...d.generation.values()].flat())).toBe(17);
  const ids = published.persons.filter(p=>p.fsId).map(p=>p.fsId);
  expect(new Set(ids).size).toBe(ids.length);
  expect(published.links.every(l=>d.byId.has(l.child)&&d.byId.has(l.parent))).toBe(true);
  expect(d.issues.some(i=>i.kind==="ciclo")).toBe(false);
  expect(computeLayout(d,published.meta.root).columns.length).toBe(17);
  expect(d.byId.get("FS-GC3Q-NP1")?.birth).toBe("1480");
});
it("updates a prior copy without destroying local notes or repeating additions", () => {
  const old = oldCopy();
  expect(old.persons.length).toBe(98);
  old.persons.find(p=>p.id==="I1")!.notes.push("nota familiar local");
  const result = applyFamilyUpdate(old,published);
  expect(result.persons.length).toBe(published.persons.length);
  expect(new Set(result.links.map(l=>l.child+"|"+l.parent))).toEqual(new Set(published.links.map(l=>l.child+"|"+l.parent)));
  expect(result.persons.find(p=>p.id==="I1")!.notes).toContain("nota familiar local");
  expect(result.persons.find(p=>p.id==="I9")!.name).toBe("Antonio Mendoza Mejía");
  expect(result.persons.find(p=>p.id==="I11")!.name).toBe("Félix González");
  expect(applyFamilyUpdate(result,published)).toBe(result);
});