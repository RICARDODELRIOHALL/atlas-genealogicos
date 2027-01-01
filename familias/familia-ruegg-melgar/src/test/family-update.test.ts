import { expect,it } from "vitest";
import { applyFamilyUpdate } from "@/lib/genealogy/family-update";
import { derive } from "@/lib/genealogy/derive";
import { principalSiblingIds } from "@/lib/genealogy/direct-ancestors";
import type { Dataset } from "@/lib/genealogy/types";
import seed from "@/data/atlas.json";

it("merges the new brother into an older copy and preserves local changes", () => {
 const published = seed as unknown as Dataset;
 const prev = structuredClone(published);
 prev.meta.appliedUpdates = [];
 delete prev.meta.rootColumnIds;
 prev.persons = prev.persons.filter(p => !p.id.startsWith("RM-"));
 prev.links = prev.links.filter(l => !l.child.startsWith("RM-"));
 prev.unions = (prev.unions ?? []).filter(u => !String(u["id"]).startsWith("RM-"));
 prev.persons.find(p => p.id === "I1")!.notes = ["local note"];
 const after = applyFamilyUpdate(prev,published);
 expect(after.persons.length).toBe(published.persons.length);
 expect(after.persons.find(p=>p.id === "I1")!.notes).toEqual(["local note"]);
 const d = derive(after);
 expect(principalSiblingIds(d,"I1",after.meta.rootColumnIds)).toEqual(["RM-BRUNO-HIJO","I7"]);
 expect(after.persons.some(p=>p.id === "RM-LUIS-MONTANO")).toBe(false);
 expect(applyFamilyUpdate(after,published)).toBe(after);
});

it("updates the spelling in cached family copies without changing records or links", () => {
 const published = seed as unknown as Dataset;
 const prev = structuredClone(published);
 for (const p of prev.persons) p.name = p.name.replaceAll("Rüegg", "Ruegg");
 prev.persons.find(p => p.id === "I7")!.name = "Nadine Ruegg";
 prev.persons.find(p => p.id === "I17")!.name = "Hans Jakob Rueegg";
 prev.persons.find(p => p.id === "I1")!.notes = ["local note"];
 const after = applyFamilyUpdate(prev, published);
 expect(after.persons.map(p=>p.name)).toEqual(published.persons.map(p=>p.name));
 expect(after.persons.find(p=>p.id === "I7")!.name).toBe("Nadine Rüegg Melgar");
 expect(after.persons.find(p=>p.id === "I1")!.notes).toEqual(["local note"]);
 expect(after.links).toEqual(prev.links);
 expect(after.unions).toEqual(prev.unions);
 expect(applyFamilyUpdate(after,published)).toBe(after);
});
it("adds verified index references only to matching existing profiles, without modifying the graph", () => {
 const published = seed as unknown as Dataset;
 const previous = structuredClone(published);
 previous.meta.sources = previous.meta.sources.filter(s => !s.id.startsWith("fs-doc-"));
 for (const p of previous.persons) p.sources = p.sources.filter(s => !s.startsWith("fs-doc-"));
 previous.persons.find(p => p.fsId === "KCSQ-5Y7")!.notes.push("conservar nota local");
 const after = applyFamilyUpdate(previous,published);
 expect(after.meta.sources.filter(s => s.id.startsWith("fs-doc-"))).toHaveLength(92);
 expect(after.persons.filter(p => p.sources.some(s => s.startsWith("fs-doc-")))).toHaveLength(18);
 expect(after.persons.find(p => p.fsId === "KCSQ-5Y7")!.notes).toContain("conservar nota local");
 expect(after.links).toEqual(previous.links);
 expect(after.unions).toEqual(previous.unions);
 expect(after.persons.length).toEqual(previous.persons.length);
 expect(applyFamilyUpdate(after,published)).toBe(after);
 const changed = structuredClone(previous);
 changed.persons.find(p => p.fsId === "KCSQ-5Y7")!.fsId = "UNKNOWN";
 expect(applyFamilyUpdate(changed,published).persons.find(p=>p.fsId==="UNKNOWN")!.sources.some(s=>s.startsWith("fs-doc-"))).toBe(false);
});


it("corrige los nombres familiares en copias anteriores y conserva cambios personales", () => {
 const published = seed as unknown as Dataset;
 const previous = structuredClone(published);
 const oldNames = { I2: "Bruno Ruegg Gheraldi", I3: "Nadine Melgar", I4: "Ida Emma Gheraldi" };
 for (const [id, name] of Object.entries(oldNames)) {
   const p = previous.persons.find(p => p.id === id)!;
   p.name = name;
   p.sources = p.sources.filter(s => s !== "aporte-familiar-2027-01-01-nombres");
 }
 previous.meta.sources = previous.meta.sources.filter(s => s.id !== "aporte-familiar-2027-01-01-nombres");
 previous.persons.find(p => p.id === "I3")!.notes.push("nota local");
 const after = applyFamilyUpdate(previous, published);
 expect(after.persons.find(p => p.id === "I2")!.name).toBe("Bruno Rüegg Gherardi");
 expect(after.persons.find(p => p.id === "I3")!.name).toBe("Adriana Melgar");
 expect(after.persons.find(p => p.id === "I4")!.name).toBe("Ida Emma Gherardi");
 expect(after.persons.find(p => p.id === "I7")!.name).toBe("Nadine Rüegg Melgar");
 expect(after.persons.find(p => p.id === "I3")!.notes).toContain("nota local");
 expect(after.persons.find(p => p.id === "I3")!.sources).toContain("aporte-familiar-2027-01-01-nombres");
 expect(after.meta.sources.some(s => s.id === "aporte-familiar-2027-01-01-nombres")).toBe(true);
 expect(after.links).toEqual(previous.links);
 expect(after.unions).toEqual(previous.unions);
 expect(applyFamilyUpdate(after, published)).toBe(after);
 const custom = structuredClone(previous);
 custom.persons.find(p => p.id === "I3")!.name = "Nombre editado localmente";
 expect(applyFamilyUpdate(custom, published).persons.find(p => p.id === "I3")!.name).toBe("Nombre editado localmente");
});
