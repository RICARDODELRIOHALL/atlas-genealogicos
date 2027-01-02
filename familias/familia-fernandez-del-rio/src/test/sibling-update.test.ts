import { describe, expect, it } from "vitest";
import raw from "@/data/atlas.json";
import type { Dataset } from "@/lib/genealogy/types";
import { applySiblingUpdate, SIBLING_UPDATE } from "@/lib/genealogy/sibling-update";
import { derive } from "@/lib/genealogy/derive";
import { principalSiblingIds } from "@/lib/genealogy/direct-ancestors";
const group = ["RM1", "RM-JC", "RM-MARIANA"];
const seed = raw as unknown as Dataset;
function previous() {
  const local = structuredClone(seed);
  local.persons = local.persons.filter(p => !group.slice(1).includes(p.id));
  local.links = local.links.filter(l => !group.slice(1).includes(l.child));
  delete local.meta.rootColumnIds;
  local.meta.appliedUpdates = [];
  return local;
}
describe("confirmed family protagonists", () => {
  it("shows all three in the confirmed order with the same recorded parents", () => {
    expect(seed.meta.rootColumnIds).toEqual(group);
    expect(principalSiblingIds(derive(seed), "RM1", group)).toEqual(group.slice(1));
    expect(seed.persons.filter(p => group.slice(1).includes(p.id)).every(p=>!p.fsId&&!p.birth&&!p.birthPlace&&!p.death)).toBe(true);
  });
  it("migrates existing cached trees without altering other people", () => {
    const local = previous();
    local.persons[0]!.notes.push("local edit");
    const out = applySiblingUpdate(local,seed);
    expect(out.persons.length).toBe(local.persons.length + 2);
    expect(out.links.length).toBe(local.links.length + 4);
    expect(out.persons[0]!.notes).toContain("local edit");
    expect(out.meta.rootColumnIds).toEqual(group);
    expect(out.meta.appliedUpdates).toContain(SIBLING_UPDATE);
    expect(applySiblingUpdate(out,seed)).toBe(out);
  });
  it("does not change a locally different parent linkage", () => {
    const local=previous(); local.links=local.links.filter(l=>!(l.child==="RM1"&&l.parent==="RM3"));
    expect(applySiblingUpdate(local,seed)).toBe(local);
  });
});

