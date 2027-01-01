import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { DirectAncestors } from "./components/atlas/DirectAncestors";
import { derive } from "./lib/genealogy/derive";
import type { Dataset } from "./lib/genealogy/types";
import seed from "./data/atlas.json";

it("links Luis to Nadine's existing family tree without duplicating its people", () => {
  const ds = seed as Dataset;
  const d = derive(ds);
  const container = document.createElement("div");
  const view = createRoot(container);
  try {
    act(() => view.render(<DirectAncestors d={d} root="I1" openPerson={() => {}} />));
    const link = container.querySelector('[aria-labelledby="linked-family-title"] a');
    expect(link?.getAttribute("href")).toBe("../familia-ruegg-melgar/");
    expect(container.querySelector('[aria-labelledby="linked-family-title"]')?.textContent).toContain("Nadine Rüegg Melgar");
    expect(d.byId.size).toBe(843);
    act(() => view.render(<DirectAncestors d={d} root="I3" openPerson={() => {}} />));
    expect(container.querySelector('[aria-labelledby="linked-family-title"]')).toBeNull();
  } finally {
    act(() => view.unmount());
  }
});