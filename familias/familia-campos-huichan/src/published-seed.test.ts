import { expect, it } from "vitest";
import atlas from "./data/atlas.json";
import type { Dataset } from "./lib/genealogy/types";
import { upgradePublishedSeed } from "./lib/genealogy/published-seed";
it("updates first publication on old devices, preserves edited datasets", () => {
 const seed = structuredClone(atlas) as Dataset;
 const old = { ...seed, meta: { ...seed.meta, rootColumnIds: ["I1","I4","I5"] }, persons: seed.persons.slice(0,30), links:seed.links.slice(0,31) };
 expect(upgradePublishedSeed(old,seed).persons).toHaveLength(38);
 expect(upgradePublishedSeed(old,seed).meta.rootColumnIds).toHaveLength(11);
 expect(upgradePublishedSeed(seed,seed)).toBe(seed);
 const edited = structuredClone(old); edited.persons[0]!.notes.push("Local edit");
 expect(upgradePublishedSeed(edited,seed)).toBe(edited);
});
