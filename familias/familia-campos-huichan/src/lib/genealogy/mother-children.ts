import extraChildren from "@/data/maternal-children.json";
import type { Derived } from "./types";

export type ChildEntry = { key: string; name: string; personId?: string };
const recorded = extraChildren as Record<string, ChildEntry[]>;

// The collateral names are display-only, not new nodes or inferred relationships.
export function motherChildren(d: Derived, id: string): ChildEntry[] {
  const p = d.byId.get(id);
  if (!p) return [];
  const direct = (d.children.get(id) ?? []).filter(child =>
    (d.parents.get(child) ?? []).some(l => l.parent === id && l.role === "madre")
  ).flatMap(child => {
    const record = d.byId.get(child);
    return record ? [{ key: child, name: record.name, personId: child }] : [];
  });
  const extra = p.fsId ? recorded[p.fsId] ?? [] : [];
  return [...direct, ...extra];
}
