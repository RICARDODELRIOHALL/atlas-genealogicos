import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { DirectAncestors } from "./components/atlas/DirectAncestors";
import { derive } from "./lib/genealogy/derive";
import { computeLayout } from "./lib/genealogy/layout";
import type { Dataset, Person } from "./lib/genealogy/types";

function fixture(): Dataset {
  const ids = ["root", "second", "third", "unselected", "half", "father", "mother", "other"];
  return {
    meta: { root: "root", sources: [], rootColumnIds: ["root", "second", "third", "half", "third"] },
    persons: ids.map(id => ({
      id, fsId: "", name: "Persona ficticia " + id, sex: "", birth: "", death: "",
      marriage: "", baptism: "", burial: "", altNames: [], notes: [], sources: [], originals: [],
    } satisfies Person)),
    links: ids.slice(0, 5).flatMap(child => [
      { child, parent: "father", role: "padre", sources: [] },
      { child, parent: child === "half" ? "other" : "mother", role: "madre", sources: [] },
    ]),
    pendingRefs: [], issues: [],
  };
}

it("gives the designated group equally prominent, individually clickable cards and keeps the solo fallback", () => {
  const ds = fixture();
  const d = derive(ds);
  const events: string[] = [];
  const container = document.createElement("div");
  const view = createRoot(container);
  const render = (designated?: string[]) =>
    act(() => view.render(<DirectAncestors d={d} root="root" designated={designated} openPerson={id => events.push(id)} />));
  try {
    render(ds.meta.rootColumnIds);
    const group = container.querySelector('[aria-label="Grupo principal"]')!;
    const cards = Array.from(group.querySelectorAll("button"));
    expect(cards.map(card => card.textContent)).toEqual([
      "Persona ficticia root", "Persona ficticia second", "Persona ficticia third",
    ]);
    expect(new Set(cards.map(card => card.className)).size).toBe(1);
    act(() => cards[1]!.click());
    expect(events).toEqual(["second"]);
    expect(container.querySelector('[aria-label="Persona principal"]')).toBeNull();
    render();
    expect(container.querySelector('[aria-label="Grupo principal"]')).toBeNull();
    expect(container.querySelector('[aria-label="Persona principal"] button')?.textContent).toContain("Persona ficticia root");
  } finally {
    act(() => view.unmount());
  }
});

it("draws all three selected siblings at the same generation, sharing one parent junction", () => {
  const ds = fixture();
  const d = derive(ds);
  const layout = computeLayout(d, "root", Infinity, ds.meta.rootColumnIds);
  const cards = layout.apps.filter(a => a.depth === 0);
  expect(cards.map(a => a.personId)).toEqual(["root", "second", "third"]);
  expect(new Set(cards.map(a => [a.width, a.height].join(","))).size).toBe(1);
  expect(cards[1]!.y - cards[0]!.y).toBeGreaterThan(cards[0]!.height);
  expect(layout.unions).toHaveLength(1);
  expect(layout.unions[0]?.siblingKeys).toEqual(cards.slice(1).map(a => a.key));
  expect(layout.byPerson.get("father")).toHaveLength(1);
  expect(layout.byPerson.get("mother")).toHaveLength(1);
  expect(computeLayout(d, "root").apps.filter(a => a.depth === 0)).toHaveLength(1);
});