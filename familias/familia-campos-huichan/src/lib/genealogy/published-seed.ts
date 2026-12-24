import type { Dataset } from "./types";

// Upgrade only a browser which still holds the unedited first published seed.
// An imported/customized local tree is never replaced or cleared.
export function upgradePublishedSeed(local: Dataset, seed: Dataset): Dataset {
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const oldIds = ["I1", "I4", "I5"];
  if (local.meta.root !== "I1" || !same(local.meta.rootColumnIds, oldIds) ||
      local.persons.length !== 30 || local.links.length !== 31 ||
      !same(local.persons, seed.persons.slice(0, 30)) ||
      !same(local.links, seed.links.slice(0, 31)) ||
      !same(local.unions ?? [], seed.unions ?? []) ||
      !same(local.pendingRefs, seed.pendingRefs) ||
      !same(local.issues, seed.issues)) return local;
  return { ...local, ...seed, meta: { ...local.meta, ...seed.meta } };
}
