import { expect, it } from "vitest";
import { derive } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";
import { seedDataset } from "@/lib/genealogy/store";
import { historicalPortrait } from "@/lib/historical-portrait";


it("illustrates each exact historical identity already drawn by the full tree", async () => {
  const ds = await seedDataset();
  const ids = ["LHWP-6YX", "9SS7-5BT", "LYWX-CBR", "9CQX-DXX", "9HD3-MC1", "L41W-5SK", "L8WY-WSB"];
  const people = ds.persons.filter(p => historicalPortrait(p.fsId));
  expect([...new Set(people.map(p => p.fsId))].sort()).toEqual([...ids, ...["KJHD-1J6","MBTF-BQ4","9K92-98N","KD32-DX8","KCVC-K45","9KFK-FJX","KL83-G8D","93DV-3CR"]].sort());
  const d = derive(ds);
  const layout = computeLayout(d, ds.meta.root);
  for (const fsId of ids) {
    const portrait = historicalPortrait(fsId)!;
    expect(portrait.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    const cards = people.filter(p => p.fsId === fsId).flatMap(p => layout.byPerson.get(p.id) ?? []);
    expect(cards.length, fsId).toBeGreaterThan(0);
    expect(cards.some(card => card.height >= 94), fsId).toBe(true);
  }
  expect(historicalPortrait("constructor")).toBeUndefined();
  expect(historicalPortrait("L7TR-TVZ")).toBeUndefined();
});
