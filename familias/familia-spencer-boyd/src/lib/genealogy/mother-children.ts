import type { Derived } from "./types";

export type ChildEntry = { key: string; name: string; personId?: string };

// Generation 1 is the reference person. Only proven maternal ancestors in
// generations 2 through 5 receive an expandable list. No new graph nodes.
export function motherChildren(d: Derived, id: string): ChildEntry[] {
  const levels = (d.generation.get(id) ?? []).filter(g => g >= 2 && g <= 5);
  if (!levels.length || !d.byId.has(id)) return [];
  const childIds = [...new Set(d.children.get(id) ?? [])].filter(child =>
    (d.parents.get(child) ?? []).some(l => l.parent === id && l.role === "madre")
  );
  const onAncestorPath = childIds.some(child => levels.some(g => d.generation.get(child)?.includes(g - 1)));
  if (!onAncestorPath) return [];
  const seen = new Set<string>();
  return childIds.flatMap(child => {
    const p = d.byId.get(child);
    if (!p) return [];
    const k = p.fsId || child;
    if (seen.has(k)) return [];
    seen.add(k);
    return [{ key: child, name: p.name, personId: child }];
  });
}
