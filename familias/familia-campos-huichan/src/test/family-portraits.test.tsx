import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import atlas from "../data/atlas.json";
import type { Dataset } from "@/lib/genealogy/types";
import { derive } from "@/lib/genealogy/derive";
import { computeLayout } from "@/lib/genealogy/layout";
import { personPortrait } from "@/lib/historical-portrait";
import { DirectAncestors } from "@/components/atlas/DirectAncestors";

it("matches the thirteen confirmed family portraits to the existing persons and their own thumbnails", () => {
  const d=derive(atlas as unknown as Dataset);
  const pairs=[["I1","alejandro"],["I3","amalia"],["I4","hector"],["I5","mario"],["I6","antonio-wong"],["H01","ismael"],["H02","benjamin"],["H03","maria-de-la-luz"],["H04","gregorio"],["H05","victor"],["H06","remedios"],["H07","marcela"],["H08","maria-de-los-angeles"]];
  for(const [id, file] of pairs) {
    const p=d.byId.get(id!)!;
    expect(personPortrait(p)?.url).toContain("familia-"+file+".jpg");
    expect(personPortrait({...p, name:"Otro registro", fsId:""})).toBeUndefined();
  }
  expect(personPortrait(d.byId.get("I2"))).toBeUndefined();
  const ds=atlas as unknown as Dataset;
  const layout=computeLayout(d,ds.meta.root,Infinity,ds.meta.rootColumnIds);
  for (const [id] of pairs) expect(layout.byPerson.get(id!)?.[0]?.height).toBeGreaterThanOrEqual(102);
  const host=document.createElement("div"),root=createRoot(host);
  try {
    act(()=>root.render(<DirectAncestors d={d} root={ds.meta.root} designated={ds.meta.rootColumnIds} openPerson={()=>{}}/>));
    const images=Array.from(host.querySelectorAll("img")).map(el=>el.getAttribute("src")||"");
    for(const [,file] of pairs) expect(images.some(src=>src.includes("familia-"+file+".jpg"))).toBe(true);
  } finally {act(()=>root.unmount());}
});
