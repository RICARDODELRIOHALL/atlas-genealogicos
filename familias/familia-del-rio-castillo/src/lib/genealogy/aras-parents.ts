import type { Dataset } from "./types";

const childId = "LCMH-365";
const fatherId = "L2SJ-QSH";
const motherId = "L2SJ-QQ3";
const sourceId = "Del Río Hall: familia F766";
const promotionId = "aras-pareja-pierredonda-v1";

export function needsArasParents(ds: Dataset) {
  return !(ds.meta.appliedUpdates ?? []).includes(promotionId) &&
    ds.persons.some(p => p.fsId === childId || p.id === childId);
}

/** Add only the authorized profiles, links and union to an existing Atlas. */
export function addArasParents(ds: Dataset, seed: Dataset): Dataset {
  if (!needsArasParents(ds)) return ds;
  const resolve = (fsId: string) => ds.persons.filter(p => p.fsId === fsId || p.id === fsId);
  const child = resolve(childId);
  const father = resolve(fatherId);
  const mother = resolve(motherId);
  if (child.length !== 1 || father.length > 1 || mother.length > 1) return ds;
  const f = father[0]?.id ?? fatherId;
  const m = mother[0]?.id ?? motherId;
  const c = child[0]!.id;
  if (new Set([c,f,m]).size !== 3) return ds;
  const oldParents = ds.links.filter(l => l.child === c);
  if (oldParents.some(l => ![f,m].includes(l.parent) ||
      (l.parent === f && l.role === "madre") || (l.parent === m && l.role === "padre"))) return ds;
  const sf = seed.persons.find(p => p.id === fatherId);
  const sm = seed.persons.find(p => p.id === motherId);
  const source = seed.meta.sources.find(s => s.id === sourceId);
  const union = seed.unions?.find(u => u.a === fatherId && u.b === motherId);
  if (!sf || !sm || !source || !union) return ds;
  const persons = [...ds.persons, ...(father.length ? [] : [sf]), ...(mother.length ? [] : [sm])];
  const links = [...ds.links];
  if (!oldParents.some(l => l.parent === f)) links.push({child:c,parent:f,role:"padre",sources:[sourceId]});
  if (!oldParents.some(l => l.parent === m)) links.push({child:c,parent:m,role:"madre",sources:[sourceId]});
  const unions = [...(ds.unions ?? [])];
  if (!unions.some(u => (u.a === f && u.b === m) || (u.a === m && u.b === f))) unions.push({...union,a:f,b:m});
  return {...ds,persons,links,unions,meta:{...ds.meta,
    sources: ds.meta.sources.some(s => s.id === sourceId) ? ds.meta.sources : [...ds.meta.sources,source],
    appliedUpdates:[...(ds.meta.appliedUpdates ?? []),promotionId]}};
}
