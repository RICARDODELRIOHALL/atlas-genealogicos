import type { Dataset } from "./types";

const PATCH = "del-rio-castillo-petronila-publicado";
const PETRONILA = "GSH6-ZJP";
const PARENTS = [
  [PETRONILA, "G36M-H7S", "padre"],
  [PETRONILA, "PSRP-825", "madre"],
  ["PSRP-825", "M1XL-54F", "padre"],
  ["PSRP-825", "PF7Y-BMT", "madre"],
] as const;

const findPetronila = (ds: Dataset) => ds.persons.find(p => p.fsId === PETRONILA
  || (!p.fsId && p.id === "P1175" && p.name === "Petronila de Moctezuma"));

export const needsPetronilaAncestors = (ds: Dataset) =>
  ds.meta.note?.startsWith("Versión pública.") && !ds.meta.appliedUpdates?.includes(PATCH) && !!findPetronila(ds);

export function addPetronilaAncestors(ds: Dataset, published: Dataset): Dataset {
  const petronila = findPetronila(ds);
  const source = published.meta.sources.find(s => s.id === PATCH);
  if (!petronila || !source || !needsPetronilaAncestors(ds)) return ds;
  const persons = [...ds.persons];
  const links = [...ds.links];
  const byFs = new Map(persons.filter(p => p.fsId).map(p => [p.fsId, p]));
  byFs.set(PETRONILA, petronila);
  for (const [childFs, parentFs, role] of PARENTS) {
    const child = byFs.get(childFs);
    const publicParent = published.persons.find(p => p.fsId === parentFs);
    if (!child || !publicParent) return ds;
    const parent = byFs.get(parentFs) ?? publicParent;
    // A browser copy may contain manual research. Do not replace it or add a conflicting parent.
    if (links.some(l => l.child === child.id && l.role === role && l.parent !== parent.id)) return ds;
    if (!byFs.has(parentFs)) {
      if (persons.some(p => p.id === parent.id)) return ds;
      persons.push(parent);
      byFs.set(parentFs, parent);
    }
    if (!links.some(l => l.child === child.id && l.parent === parent.id)) {
      links.push({ child: child.id, parent: parent.id, role, sources: [PATCH] });
    }
  }
  const sources = ds.meta.sources.some(s => s.id === PATCH) ? ds.meta.sources : [...ds.meta.sources, source];
  return { ...ds, persons, links, meta: { ...ds.meta, sources, appliedUpdates: [...(ds.meta.appliedUpdates ?? []), PATCH] } };
}
