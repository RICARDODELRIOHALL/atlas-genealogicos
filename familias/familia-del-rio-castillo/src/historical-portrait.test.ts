import { expect, it } from "vitest";
import atlas from "@/data/atlas.json";
import { derive } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";
import type { Dataset } from "@/lib/genealogy/types";
import { historicalPortrait } from "@/lib/historical-portrait";

it("shows three correctly attributed portraits on existing ancestral cards", () => {
  const ds = atlas as unknown as Dataset;
  const layout = computeLayout(derive(ds), ds.meta.root);
  for (const id of ["G4K3-5F8", "M6FB-J43", "GG1T-CBH"]) {
    expect(ds.persons.filter(p => p.fsId === id).map(p => p.id)).toEqual([id]);
    const portrait = historicalPortrait(id)!;
    expect(portrait.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    expect(layout.byPerson.get(id)?.some(card => card.height >= 102)).toBe(true);
  }
  expect(historicalPortrait("LKGX-3FK")).toBeUndefined();
  expect(historicalPortrait("constructor")).toBeUndefined();
});