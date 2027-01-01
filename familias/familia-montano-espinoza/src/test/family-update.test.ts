import { expect, it } from "vitest";
import { applyFamilyUpdate } from "@/lib/genealogy/family-update";
import type { Dataset } from "@/lib/genealogy/types";
import seed from "@/data/atlas.json";

it("corrige Espinosa en las tres fichas sin reemplazar los datos locales", () => {
  const published = seed as unknown as Dataset;
  const old = structuredClone(published);
  const names = {"I1":"Luis Montaño Espinoza","I4":"Laura Espinoza Gonzales","I9":"Manuel Espinoza Aguirre"};
  for (const [id, name] of Object.entries(names)) {
    const p = old.persons.find(p => p.id === id)!;
    p.name = name;
    p.sources = p.sources.filter(s => s !== "aporte-familiar-2027-01-01-espinosa");
  }
  old.meta.sources = old.meta.sources.filter(s => s.id !== "aporte-familiar-2027-01-01-espinosa");
  old.persons.find(p => p.id === "I4")!.notes.push("nota local");
  const after = applyFamilyUpdate(old, published);
  expect(after.persons.map(p => p.name)).toEqual(published.persons.map(p => p.name));
  expect(after.persons.find(p => p.id === "I4")!.notes).toContain("nota local");
  expect(after.persons.find(p => p.id === "I4")!.sources).toContain("aporte-familiar-2027-01-01-espinosa");
  expect(after.meta.sources.some(s => s.id === "aporte-familiar-2027-01-01-espinosa")).toBe(true);
  expect(after.links).toEqual(old.links);
  expect(after.unions).toEqual(old.unions);
  expect(after.persons.length).toEqual(old.persons.length);
  expect(applyFamilyUpdate(after, published)).toBe(after);
  const custom = structuredClone(old);
  custom.persons.find(p => p.id === "I4")!.name = "Nombre editado localmente";
  expect(applyFamilyUpdate(custom,published).persons.find(p => p.id === "I4")!.name).toBe("Nombre editado localmente");
});


it("incorpora referencias y una fecha indexada corregida sin alterar filiaciones ni datos locales", () => {
  const published = seed as unknown as Dataset;
  const old = structuredClone(published);
  old.meta.sources = old.meta.sources.filter(s => !s.id.startsWith("fs-doc-"));
  for (const p of old.persons) { p.sources = p.sources.filter(s => !s.startsWith("fs-doc-")); p.notes = []; }
  old.persons.find(p => p.id === "I59")!.birth = "1868";
  old.persons.find(p => p.id === "I59")!.notes.push("nota personal");
  const after = applyFamilyUpdate(old, published);
  expect(after.persons.find(p => p.id === "I59")!.birth).toBe("ca. 1870-03-30");
  expect(after.persons.find(p => p.id === "I59")!.notes).toContain("nota personal");
  expect(after.meta.sources.filter(s => s.id.startsWith("fs-doc-"))).toHaveLength(10);
  expect(after.links).toEqual(old.links);
  expect(after.unions).toEqual(old.unions);
  expect(after.persons.length).toBe(old.persons.length);
  expect(applyFamilyUpdate(after,published)).toBe(after);
  old.persons.find(p => p.id === "I59")!.birth = "1869";
  expect(applyFamilyUpdate(old,published).persons.find(p => p.id === "I59")!.birth).toBe("1869");
});