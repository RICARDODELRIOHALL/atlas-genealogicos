import { expect, it } from "vitest";
import atlas from "@/data/atlas.json";
import { derive } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";
import type { Dataset } from "@/lib/genealogy/types";
import { historicalPortrait } from "@/lib/historical-portrait";

it("adds the four illustrations to the existing royal cards by FamilySearch ID", () => {
  const ds = atlas as unknown as Dataset;
  const layout = computeLayout(derive(ds), ds.meta.root);
  const matches = [["L8T2-WP2","P2437"],["LQR2-NXQ","P2438"],["L1MT-98D","P2435"],["9WM2-1CW","P2436"]];
  const urls = new Set<string>();
  for (const [fsId, id] of matches) {
    expect(ds.persons.filter(p => p.fsId === fsId).map(p => p.id)).toEqual([id]);
    expect(layout.byPerson.get(id!)?.some(card => card.height >= 102)).toBe(true);
    const portrait = historicalPortrait(fsId)!;
    expect(portrait.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    urls.add(portrait.url);
  }
  expect(urls.size).toBe(4);
  expect(historicalPortrait("constructor")).toBeUndefined();
});