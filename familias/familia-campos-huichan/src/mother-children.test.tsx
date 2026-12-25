import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { derive } from "./lib/genealogy/derive";
import { motherChildren } from "./lib/genealogy/mother-children";
import { ChildrenDropdown } from "./components/atlas/ChildrenDropdown";
import atlas from "./data/atlas.json";
import type { Dataset } from "./lib/genealogy/types";

it("keeps eleven siblings, adds collateral names only inside maternal lists and retains the direct graph", () => {
  const d = derive(atlas as Dataset);
  expect(d.byId.size).toBe(38);
  expect(motherChildren(d, "I3")).toHaveLength(11);
  expect(motherChildren(d, "I17")).toHaveLength(7);
  expect(motherChildren(d, "I37")).toHaveLength(11);
  expect(motherChildren(d, "I2")).toHaveLength(0);
  expect(motherChildren(d, "I17").filter(x => x.personId)).toHaveLength(1);
  expect([...d.byId.keys()].flatMap(id => motherChildren(d,id)).filter(x=>!x.personId)).toHaveLength(56); // El hijo registrado de Agustina Meza no se atribuye a María Mendoza.
  expect(motherChildren(d,"F20261225-M").map(x=>x.personId)).toEqual(["I7"]);
});

it("renders a collapsed child list that opens and preserves linked person actions", () => {
  const d = derive(atlas as Dataset);
  const el = document.createElement("div"), root = createRoot(el);
  const calls: string[] = [];
  try {
    act(()=>root.render(<ChildrenDropdown children={motherChildren(d,"I17")} openPerson={id=>calls.push(id)} />));
    const details=el.querySelector("details")!;
    expect(details.open).toBe(false);
    expect(details.querySelector("summary")?.textContent).toBe("Ver hijos (7)");
    act(()=> { details.open=true; });
    expect(details.querySelectorAll("li")).toHaveLength(7);
    act(()=>details.querySelector("button")!.click());
    expect(calls).toEqual(["I2"]);
  } finally { act(()=>root.unmount()); }
});
