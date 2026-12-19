import { expect, it } from "vitest";
import { derive } from "./lib/genealogy/derive";
import { computeLayout, personCardSize } from "./lib/genealogy/layout";
import { life } from "./lib/genealogy/exporters";
import { seedDataset } from "./lib/genealogy/store";
import { historicalPortrait } from "./lib/historical-portrait";

it("depicts only Luis IX in the full tree, with room for the illustration", async () => {
  const ds = await seedDataset();
  const king = ds.persons.find(person => person.fsId === "LHWP-6YX")!;
  expect(king.name).toBe("Louis IX, roi de France");
  expect(ds.persons.filter(person => historicalPortrait(person.fsId)).map(person => person.id)).toEqual([king.id]);
  const d = derive(ds);
  expect(computeLayout(d, ds.meta.root, 4).byPerson.has(king.id)).toBe(false);
  const result = computeLayout(d, ds.meta.root);
  const cards = result.byPerson.get(king.id)!;
  const normal = personCardSize(king.name, life(king));
  expect(cards.length).toBeGreaterThan(0);
  for (const card of cards) {
    expect(card.width).toBeGreaterThan(normal.width);
    expect(card.height).toBeGreaterThanOrEqual(94);
  }
  expect(historicalPortrait(king.fsId)?.source).toContain("commons.wikimedia.org");
});