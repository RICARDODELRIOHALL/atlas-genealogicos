import type { Derived, Person } from "./types";

export type ReferenceImage = { url: string; alt: string; caption?: string };
export type ReferenceAncestor = { person: Person; generations: number[]; image: ReferenceImage };

// The tree already computes generation numbers along each recorded parent route, with G1 = principal.
export function referenceAncestors(d: Pick<Derived, "byId" | "parents" | "generation">, root: string, designated: readonly string[] | undefined, resolve: (p: Person) => ReferenceImage | undefined): ReferenceAncestor[] {
  const generation = new Map<string, Set<number>>();
  const principals = new Set([root, ...(designated ?? []).filter(id => d.byId.has(id))]);
  for (const [id, values] of d.generation) generation.set(id, new Set(values));
  const parentKeys = (id: string) => (d.parents.get(id) ?? []).map(l => l.parent).sort().join("|");
  const rootParents = parentKeys(root);
  // Shared siblings have identical ancestry. Only traverse additional, distinct principal routes.
  for (const id of principals) {
    if (id === root || parentKeys(id) === rootParents) continue;
    const stack: [string, number, Set<string>][] = [[id, 1, new Set([id])]];
    while (stack.length) {
      const [current, g, route] = stack.pop()!;
      const values = generation.get(current) ?? new Set<number>();
      values.add(g); generation.set(current, values);
      for (const l of d.parents.get(current) ?? []) {
        if (!d.byId.has(l.parent) || route.has(l.parent)) continue;
        stack.push([l.parent, g + 1, new Set([...route, l.parent])]);
      }
    }
  }
  const unique = new Map<string, ReferenceAncestor>();
  for (const [id, depths] of generation) {
    if (principals.has(id)) continue;
    const generations = [...depths].filter(g => g >= 6).sort((a,b) => a-b);
    const person = d.byId.get(id);
    if (!generations.length || !person) continue;
    const image = resolve(person);
    if (!image?.url) continue;
    const key = person.fsId?.trim().toUpperCase() || person.id;
    const previous = unique.get(key);
    if (previous) {
      previous.generations = [...new Set([...previous.generations, ...generations])].sort((a,b) => a-b);
      continue;
    }
    unique.set(key, { person, generations, image });
  }
  return [...unique.values()].sort((a,b) => (a.generations[0] ?? 0)-(b.generations[0] ?? 0) || a.person.name.localeCompare(b.person.name,"es"));
}
