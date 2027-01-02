import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import raw from "@/data/atlas.json";
import type { Dataset } from "@/lib/genealogy/types";
import { derive } from "@/lib/genealogy/derive";
import { DirectAncestors } from "@/components/atlas/DirectAncestors";
import { historicalPortrait } from "@/lib/historical-portrait";

it("shows the five authorized family portraits in the initial view by local person ID", () => {
  const ds = raw as unknown as Dataset;
  const html = renderToStaticMarkup(<DirectAncestors d={derive(ds)} root="RM1" designated={ds.meta.rootColumnIds} openPerson={() => {}} />);
  for (const id of ["RM1", "RM2", "RM3", "RM-JC", "RM-MARIANA"]) {
    const portrait = historicalPortrait(id);
    expect(portrait).toBeDefined();
    expect(html).toContain(portrait!.url);
    expect(ds.persons.find(p => p.id === id)?.fsId).toBe("");
  }
});

