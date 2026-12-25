import type { Dataset, ParentLink, Person } from "./types";

// Upgrade only untouched published seeds. An imported/customized tree is never replaced.
export function upgradePublishedSeed(local: Dataset, seed: Dataset): Dataset {
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const revised = seed.persons.find(p => p.id === "I7");
  const archived = revised?.originals.find(o => o.record["tipo"] === "Filiación anterior conservada para cotejo")?.record;
  if (!archived) return local;
  const before = archived["person"] as Person;
  const oldParents = archived["parents"] as Person[];
  const oldLinks = archived["links"] as ParentLink[];
  const replaced = new Map([["F20261225-M", "I8"], ["F20261225-P", "I11"]]);
  const oldPersons = seed.persons.map(p => p.id === "I7" ? before : oldParents.find(x => x.id === replaced.get(p.id)) ?? p);
  const priorLinks = seed.links.map(l => l.child === "I7" ? oldLinks.find(x => x.parent === replaced.get(l.parent)) ?? l : l);
  const oldIssues = seed.issues.filter(x => x.kind !== "filiación por corroborar");
  const oldGroup = ["I1", "I4", "I5"];
  const first = same(local.meta.rootColumnIds, oldGroup) && same(local.persons, oldPersons.slice(0,30)) && same(local.links,priorLinks.slice(0,31));
  const previous = same(local.meta.rootColumnIds, seed.meta.rootColumnIds) && same(local.persons,oldPersons) && same(local.links,priorLinks);
  if (local.meta.root !== "I1" || !(first || previous) ||
      !same(local.unions ?? [], seed.unions ?? []) ||
      !same(local.pendingRefs, seed.pendingRefs) ||
      !same(local.issues, oldIssues)) return local;
  return { ...local, ...seed, meta: { ...local.meta, ...seed.meta } };
}
