import { describe, expect, it } from "vitest";
import atlas from "./data/atlas.json";
import { derive } from "./lib/genealogy/derive";
import { computeLayout } from "./lib/genealogy/layout";
import { principalGroupIds } from "./lib/genealogy/direct-ancestors";
import { applyHerreraGroupUpdate, applyHerreraBirthUpdate } from "./lib/genealogy/herrera-update";
import type { Dataset } from "./lib/genealogy/types";
const seed = atlas as unknown as Dataset;
const order = ["RH-SERGIO", "RH1", "RH-JORGE", "RH-ANTONIO"];
const added = order.filter(id => id !== "RH1");
describe("Hermanos Del Río Herrera", () => {
 it("preserves reference, places all four in the explicit age order, and shares the parent junction", () => {
   const d = derive(seed);
   expect(seed.meta.root).toBe("RH1");
   expect(principalGroupIds(d, "RH1", seed.meta.rootColumnIds)).toEqual(order);
   for (const id of order) expect(d.parents.get(id)?.map(l=>l.parent).sort()).toEqual(["I18","RH2"]);
   const layout = computeLayout(d,"RH1",5,seed.meta.rootColumnIds);
   const cards=layout.apps.filter(a=>a.depth===0).sort((a,b)=>a.y-b.y);
   expect(cards.map(a=>a.personId)).toEqual(order);
   expect(new Set(cards.map(a=>a.width+":"+a.height)).size).toBe(1);
   expect(layout.byPerson.get("I18")).toHaveLength(1);
   expect(layout.byPerson.get("RH2")).toHaveLength(1);
 });
 it("migrates the prior version without overwriting an unrelated local edit", () => {
   const old=structuredClone(seed);
   old.persons=old.persons.filter(p=>!added.includes(p.id));
   old.links=old.links.filter(l=>!added.includes(l.child));
   delete old.meta.rootColumnIds;
   old.meta.appliedUpdates=(old.meta.appliedUpdates??[]).filter(x=>!x.includes("cuatro protagonistas"));
   old.persons.find(p=>p.id==="RH2")!.notes.push("Nota local de prueba");
   const updated=applyHerreraGroupUpdate(old,seed);
   expect(updated.persons.length).toBe(seed.persons.length);
   expect(updated.links.length).toBe(seed.links.length);
   expect(updated.meta.rootColumnIds).toEqual(order);
   expect(updated.persons.find(p=>p.id==="RH2")?.notes).toContain("Nota local de prueba");
   expect(applyHerreraGroupUpdate(updated,seed)).toBe(updated);
   expect(old.persons.length).toBe(seed.persons.length-3);
 });
});

it("updates only Salvador's previously recorded date and preserves his original record", () => {
  const old = structuredClone(seed);
  old.persons.find(p=>p.id==="RH1")!.birth="1 JAN 1956";
  old.meta.appliedUpdates=(old.meta.appliedUpdates??[]).filter(x=>!x.includes("nacimiento de Salvador corregido"));
  const result=applyHerreraBirthUpdate(old,seed);
  expect(result.persons.find(p=>p.id==="RH1")?.birth).toBe("18 JUN 1956");
  expect(result.persons.find(p=>p.id==="RH1")?.originals).toEqual(old.persons.find(p=>p.id==="RH1")?.originals);
  expect(applyHerreraBirthUpdate(result,seed)).toBe(result);
});