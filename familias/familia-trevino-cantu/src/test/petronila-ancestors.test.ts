import { describe, expect, it } from "vitest";
import { seedDataset } from "@/lib/genealogy/store";
import { addPetronilaAncestors } from "@/lib/genealogy/petronila-ancestors";
import { derive } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";

const pet = "GSH6-ZJP";
const ids = ["G36M-H7S","PSRP-825","M1XL-54F","PF7Y-BMT"];
const stamp = "del-rio-castillo-petronila-publicado";

describe("Imported Petronila branch", () => {
  it("preserves the original principal and exposes only the four copied parent links", async () => {
    const ds = await seedDataset();
    const byFS = new Map(ds.persons.map(p => [p.fsId,p]));
    const byId = new Map(ds.persons.map(p => [p.id,p]));
    const parents = (id: string) => ds.links.filter(l => l.child === byFS.get(id)?.id)
      .map(l => [byId.get(l.parent)?.fsId,l.role]);
    expect(ds.meta.root).toBe("P1");
    expect(byFS.get(pet)?.birth).toBe("7 SEP 1553");
    expect(parents(pet)).toEqual([["G36M-H7S","padre"],["PSRP-825","madre"]]);
    expect(parents("PSRP-825")).toEqual([["M1XL-54F","padre"],["PF7Y-BMT","madre"]]);
    const layout = computeLayout(derive(ds),ds.meta.root);
    for (const id of ids) expect(layout.byPerson.has(byFS.get(id)!.id)).toBeTruthy();
  });

  it("adds the family to an old browser copy without duplicates or overriding manual relationships", async () => {
    const published = await seedDataset();
    const old = structuredClone(published);
    old.meta.appliedUpdates = [];
    old.meta.sources = [];
    old.persons = old.persons.filter(p => !ids.includes(p.fsId));
    old.links = old.links.filter(l => !l.sources.includes(stamp));
    const found = old.persons.find(p => p.fsId === pet)!;
    found.fsId = "";
    const result = addPetronilaAncestors(old,published);
    expect(result.persons).toHaveLength(old.persons.length+4);
    expect(result.links).toHaveLength(old.links.length+4);
    expect(result.persons.find(p=>p.id===found.id)).toBe(found);
    expect(addPetronilaAncestors(result,published)).toBe(result);
    old.links.push({child:found.id,parent:"P2",role:"madre",sources:[]});
    expect(addPetronilaAncestors(old,published)).toBe(old);
  });
});
