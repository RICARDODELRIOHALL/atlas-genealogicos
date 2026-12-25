import { expect, it } from "vitest";
import atlas from "./data/atlas.json";
import type { Dataset, Person, ParentLink } from "./lib/genealogy/types";
import { derive } from "./lib/genealogy/derive";
import { upgradePublishedSeed } from "./lib/genealogy/published-seed";
it("updates both untouched legacy publications and preserves local edits", () => {
 const seed = structuredClone(atlas) as Dataset;
 const a = seed.persons.find(p=>p.id==="I7")!.originals[0]!.record;
 const previousPersons = seed.persons.map(p=>p.id==="I7" ? a["person"] as Person : p.id==="F20261225-M" ? (a["parents"] as Person[])[0]! : p.id==="F20261225-P" ? (a["parents"] as Person[])[1]! : p);
 const previousLinks = seed.links.map(l=>l.child==="I7" ? (a["links"] as ParentLink[]).find(x=>x.role===l.role)! : l);
 const previous = {...seed, persons:previousPersons,links:previousLinks,issues:[]};
 const first = {...previous,meta:{...seed.meta,rootColumnIds:["I1","I4","I5"]},persons:previousPersons.slice(0,30),links:previousLinks.slice(0,31)};
 for(const old of [first,previous]) {
   const migrated = upgradePublishedSeed(old,seed);
   expect(migrated.persons).toHaveLength(38);
   expect(migrated.meta.rootColumnIds).toHaveLength(11);
   expect(derive(migrated).parents.get("I7")?.map(x=>x.parent)).toEqual(["F20261225-P","F20261225-M"]);
   const edited = structuredClone(old); edited.persons[0]!.notes.push("Local edit");
   expect(upgradePublishedSeed(edited,seed)).toBe(edited);
 }
 expect(upgradePublishedSeed(seed,seed)).toBe(seed);
 const d=derive(seed);
 expect(d.generation.get("F20261225-P")).toEqual([4]);
 expect(d.generation.get("F20261225-M")).toEqual([4]);
 expect(d.byId.get("F20261225-P")?.name).toBe("José Huichán");
 expect(d.byId.get("F20261225-M")?.name).toBe("María Mendoza de Huichán");
});
