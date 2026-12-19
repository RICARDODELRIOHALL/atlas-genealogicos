import { expect, it } from "vitest";
import atlas from "@/data/atlas.json";
import { derive } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";
import type { Dataset } from "@/lib/genealogy/types";
import { historicalPortrait } from "@/lib/historical-portrait";

it("adds the historical image to Esquerro's existing Enrique II card", () => {
  const ds = atlas as unknown as Dataset;
  const layout = computeLayout(derive(ds), ds.meta.root);
  expect(ds.persons.filter(p => p.fsId === "G4K3-5F8").map(p => p.id)).toEqual(["FSG4K35F8"]);
  expect(layout.byPerson.get("FSG4K35F8")?.some(card => card.height >= 102)).toBe(true);
  expect(historicalPortrait("G4K3-5F8")?.source).toBe("https://commons.wikimedia.org/wiki/File:Enrique_II_de_Castilla.jpg");
  expect(historicalPortrait("M6FB-J43")).toBeUndefined();
});