import { expect, it } from "vitest";
import { applyFamilyUpdate } from "@/lib/genealogy/family-update";
import { seedDataset } from "@/lib/genealogy/store";
import { derive } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";
import { historicalPortrait } from "@/lib/historical-portrait";
import { principalSiblingIds } from "@/lib/genealogy/direct-ancestors";

it("adds authorized family members once and preserves the older local copy", async () => {
  const seed = await seedDataset();
  const old = structuredClone(seed);
  old.persons = old.persons.filter(p => !p.id.startsWith("SB-"));
  old.links = old.links.filter(p => !p.child.startsWith("SB-"));
  old.unions = (old.unions ?? []).filter(p => !p.a.startsWith("SB-"));
  delete old.meta.rootColumnIds;
  old.persons[0]!.notes.push("local note");
  const updated = applyFamilyUpdate(old, seed);
  expect(old.persons).toHaveLength(134);
  expect(updated.persons).toHaveLength(139);
  expect(updated.persons[0]!.notes).toContain("local note");
  expect(applyFamilyUpdate(updated, seed)).toBe(updated);
  const d = derive(updated);
  expect(principalSiblingIds(d, "I1", updated.meta.rootColumnIds)).toEqual(["SB-NATALIE","SB-ALEXANDRA","SB-HAYLEY"]);
  expect(d.unionOf.get("SB-ALEXANDRA")?.some(u => [u.a,u.b].includes("SB-EDWARD"))).toBe(true);
  expect(d.unionOf.get("SB-HAYLEY")?.some(u => [u.a,u.b].includes("SB-RYAN"))).toBe(true);
  const layout = computeLayout(d,"I1",Infinity,updated.meta.rootColumnIds);
  for (const id of ["I1","SB-NATALIE","SB-ALEXANDRA","SB-HAYLEY"]) expect(layout.byPerson.has(id)).toBe(true);
  for (const key of ["I1","I2","I3","PV7B-8L9","PV7B-Q9X","PV7Y-8NL","PV7Y-XZH","SB-NATALIE","SB-ALEXANDRA","SB-HAYLEY"]) expect(historicalPortrait(key)?.url).toContain("portraits/");
});
