import extraChildren from "@/data/maternal-children.json";
import { principalGroupIds } from "./direct-ancestors";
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
  const principal = childIds.map(child => principalGroupIds(d, child)).find(group => group.length > 1);
  if (principal) {
    const ranks = new Map(principal.map((child, index) => [child, index]));
    childIds.sort((a, b) => (ranks.get(a) ?? 9999) - (ranks.get(b) ?? 9999));
  }
  const seen = new Set<string>();
  const direct: ChildEntry[] = childIds.flatMap(child => {
    const p = d.byId.get(child);
    if (!p) return [];
    const k = p.fsId || child;
    if (seen.has(k)) return [];
    seen.add(k);
    return [{ key: child, name: p.name, personId: child }];
  });
  const p = d.byId.get(id)!;
  const extras = (extraChildren as Record<string, ChildEntry[]>)[p.fsId] ?? [];
  const normalize = (name: string) => name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  const names = new Set(direct.map(c=>normalize(c.name)));
  return [...direct, ...extras.filter(c => {
    const n = normalize(c.name); if (names.has(n)) return false; names.add(n); return true;
  })];
}
