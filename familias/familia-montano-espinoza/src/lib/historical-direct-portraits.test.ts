import { describe, expect, it } from "vitest";
import atlas from "../data/atlas.json";
import { derive } from "./genealogy/derive";
import { ancestorReferences } from "./genealogy/ancestor-references";
import { historicalPortrait } from "./historical-portrait";
import type { Dataset } from "./genealogy/types";
describe("Retratos históricos de ascendencia directa", () => {
  it("registra cinco identidades históricas en la línea parental y preserva la foto principal", () => {
    const ds = atlas as Dataset;
    const entries = ancestorReferences(derive(ds), [ds.meta.root]);
    const expected = ["LK1Q-DW7","LK61-SRT","LZLP-7J3","GQWX-JDR","GM6P-DKG"];
    expect(entries.map(e => e.person.fsId).sort()).toEqual(expected.sort());
    for (const entry of entries) {
      expect(entry.generations.every(g => g >= 16)).toBe(true);
      expect(entry.portrait.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(entry.portrait.license).toBe("Dominio público");
    }
    expect(historicalPortrait("I1")?.url).toContain("portraits/I1.jpg");
    expect(historicalPortrait("María I de Portugal")).toBeUndefined();
  });
});