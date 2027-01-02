import type { Dataset } from "./types";
export const SIBLING_UPDATE = "aporte-familiar-2027-01-01-hermanos";
const ROOT = "RM1";
const group = [ROOT,"RM-JC","RM-MARIANA"];
const parentSet = (ds: Dataset, child: string) => ds.links.filter(l => l.child === child).map(l => `${l.role}:${l.parent}`).sort().join(",");
export function applySiblingUpdate(local: Dataset, seed: Dataset): Dataset {
  if (local.meta.root !== ROOT || local.meta.appliedUpdates?.includes(SIBLING_UPDATE)) return local;
  if (local.persons.find(p => p.id === ROOT)?.name !== seed.persons.find(p => p.id === ROOT)?.name || parentSet(local,ROOT) !== "madre:RM3,padre:RM2") return local;
  const children = seed.persons.filter(p => group.slice(1).includes(p.id));
  if (children.length !== 2) return local;
  const out = structuredClone(local);
  const ids: string[] = [ROOT];
  for (const child of children) {
    const existing = local.persons.find(p => p.id === child.id || (p.name === child.name && parentSet(local,p.id) === parentSet(local,ROOT)));
    if (existing && (existing.name !== child.name || parentSet(local,existing.id) !== parentSet(local,ROOT))) return local;
    const actual = existing?.id ?? child.id;
    ids.push(actual);
    if (!existing) { out.persons.push(child); out.links.push(...seed.links.filter(l => l.child === child.id)); }
  }
  out.meta.rootColumnIds = ids;
  const source = seed.meta.sources.find(s => s.id === SIBLING_UPDATE);
  if (source && !out.meta.sources.some(s => s.id === SIBLING_UPDATE)) out.meta.sources.push(source);
  for (const u of out.unions ?? []) if ([u.a,u.b].sort().join(",") === "RM2,RM3") {
    const children = Array.isArray(u['children']) ? u['children'].filter((x): x is string => typeof x === "string") : [];
    u['children'] = [...new Set([...ids,...children])];
  }
  out.meta.appliedUpdates = [...(out.meta.appliedUpdates ?? []),SIBLING_UPDATE];
  return out;
}

