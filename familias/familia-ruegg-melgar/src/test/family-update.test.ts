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
 expect(after.persons.length).toBe(98);
 expect(after.persons.find(p=>p.id === "I1")!.notes).toEqual(["local note"]);
 const d = derive(after);
 expect(principalSiblingIds(d,"I1",after.meta.rootColumnIds)).toEqual(["RM-BRUNO-HIJO","I7"]);
 expect(after.persons.some(p=>p.id === "RM-LUIS-MONTANO")).toBe(false);
 expect(applyFamilyUpdate(after,published)).toBe(after);
});
