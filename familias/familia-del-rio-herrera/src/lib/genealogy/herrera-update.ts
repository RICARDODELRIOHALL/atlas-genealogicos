import type { Dataset } from "./types";
const marker = "Del Río Herrera: cuatro protagonistas en orden confirmado 2026-12-26";
const group = ["RH-SERGIO", "RH1", "RH-JORGE", "RH-ANTONIO"];
const ids = group.filter(id => id !== "RH1");
export function applyHerreraGroupUpdate(local: Dataset, seed: Dataset): Dataset {
  if (local.meta.appliedUpdates?.includes(marker) || local.meta.root !== "RH1") return local;
  const persons = new Map(local.persons.map(p => [p.id, p]));
  if (persons.get("RH1")?.fsId !== "PVQG-G11" || persons.get("I18")?.fsId !== "L2SN-MP1" || persons.get("RH2")?.fsId !== "GDSH-HTT") return local;
  const parents = local.links.filter(l => l.child === "RH1").map(l => l.parent).sort();
  if (parents.join(",") !== "I18,RH2") return local;
  const additions = seed.persons.filter(p => ids.includes(p.id));
  if (additions.length !== 3 || additions.some(p => persons.has(p.id) && persons.get(p.id)?.name !== p.name)) return local;
  const out = structuredClone(local);
  for (const p of additions) if (!persons.has(p.id)) out.persons.push(p);
  for (const l of seed.links.filter(l => ids.includes(l.child))) {
    if (!out.links.some(x => x.child === l.child && x.parent === l.parent && x.role === l.role)) out.links.push(l);
  }
  for (const u of out.unions ?? []) if ([u.a,u.b].sort().join(",") === "I18,RH2") {
    const children = Array.isArray(u['children']) ? u['children'].filter(x => typeof x === "string") : [];
    u['children'] = [...new Set([...group,...children])];
  }
  const source = seed.meta.sources.find(s => s.id.includes("información familiar, 26 dic 2026"));
  if (source && !out.meta.sources.some(s => s.id === source.id)) out.meta.sources.push(source);
  out.meta.rootColumnIds = group;
  out.meta.appliedUpdates = [...(out.meta.appliedUpdates ?? []),marker];
  return out;
}
