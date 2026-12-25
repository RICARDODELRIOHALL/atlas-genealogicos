import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import atlas from "./data/atlas.json";
import type { Dataset } from "./lib/genealogy/types";
import { derive } from "./lib/genealogy/derive";
import { principalGroupIds } from "./lib/genealogy/direct-ancestors";
import { computeLayout } from "./lib/genealogy/layout";
import { motherChildren } from "./lib/genealogy/mother-children";
import { DirectAncestors } from "./components/atlas/DirectAncestors";

it("displays four existing Amaya Romero siblings from eldest to youngest in both views", () => {
  const ds = atlas as unknown as Dataset;
  const d = derive(ds);
  const expected = ["P9", "P10", "P1", "P8"];
  expect(principalGroupIds(d, ds.meta.root)).toEqual(expected);
  for (const max of [5, Infinity]) {
    const layout = computeLayout(d, ds.meta.root, max);
    expect(layout.apps.filter(a => a.depth === 0 && a.group === "main").sort((a,b)=>a.y-b.y).map(a=>a.personId)).toEqual(expected);
  }
  expect(motherChildren(d,"P3").map(c=>c.personId)).toEqual(expected);
  const host = document.createElement("div"), root = createRoot(host), opened: string[] = [];
  try {
    act(()=>root.render(<DirectAncestors d={d} root={ds.meta.root} openPerson={id=>opened.push(id)}/>));
    const buttons = Array.from(host.querySelectorAll('section[aria-label="Grupo principal"] button'));
    expect(buttons).toHaveLength(4);
    expect(buttons.map(b=>b.textContent?.toLowerCase())).toEqual(expected.map((id,i)=>expect.stringContaining(d.byId.get(id)!.name.toLowerCase())));
    act(()=> (buttons[0] as HTMLButtonElement).click());
    expect(opened).toEqual(["P9"]);
  } finally {act(()=>root.unmount());}
});
