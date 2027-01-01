import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { AncestorReferenceGallery } from "./components/atlas/AncestorReferenceGallery";
import { ancestorReferences, type PortraitResolver } from "./lib/genealogy/ancestor-references";
import { derive } from "./lib/genealogy/derive";
import type { Dataset, Person } from "./lib/genealogy/types";



function fixture() {
  const ids = ["root", "sibling", "a", "b", "c", "d", "six", "six-copy", "seven", "collateral", "disconnected", "no-image"];
  const ds: Dataset = {
    meta: { root: "root", sources: [] },
    persons: ids.map(id => ({
      id, fsId: ["six", "six-copy"].includes(id) ? "FS-SAME" : id,
      name: "Persona " + id, sex: "", birth: "", death: "",
      marriage: "", baptism: "", burial: "", altNames: [], notes: [], sources: [], originals: [],
    } satisfies Person)),
    links: [
      ["root", "a"], ["sibling", "a"], ["a", "b"], ["b", "c"], ["c", "d"],
      ["d", "six"], ["d", "six-copy"], ["six-copy", "seven"], ["six", "no-image"],
      ["collateral", "b"],
    ].map(([child, parent]) => ({ child: child!, parent: parent!, role: "", sources: [] })),
    pendingRefs: [], issues: [],
  };
  const resolve: PortraitResolver = p => {
    if (p.id === "no-image") return undefined;
    if (p.id === "six") return { url: "/escudo.svg", alt: "Escudo familiar" };
    if (p.id === "seven") return { url: "/doc.jpg", alt: "Documento asociado" };
    return { url: "/retrato.jpg", alt: "Retrato familiar de " + p.name };
  };
  return { d: derive(ds), resolve };
}

describe("Galería de referencias visuales desde G6", () => {
  it("incluye solo ascendencia G6+, deduplica identidades y conserva un retrato antes de un escudo", () => {
    const { d, resolve } = fixture();
    const entries = ancestorReferences(d, ["root", "sibling"], resolve);
    expect(entries.map(e => e.person.id)).toEqual(["six-copy", "seven"]);
    expect(entries.map(e => e.generations)).toEqual([[6], [7]]);
    expect(entries.map(e => e.kind)).toEqual(["Fotografía o retrato", "Documento de referencia"]);
    expect(entries[0]?.portrait.url).toEqual("/retrato.jpg");
  });

  it("muestra todas las tarjetas, miniaturas diferidas y acceso a ficha, con expansión opcional", () => {
    const { d, resolve } = fixture();
    const openPerson = vi.fn();
    const container = document.createElement("div");
    const root = createRoot(container);
    try {
      act(() => root.render(<AncestorReferenceGallery d={d} protagonists={["root", "sibling"]} resolve={resolve} openPerson={openPerson} />));
      const gallery = container.querySelector('section[aria-labelledby="ancestor-reference-gallery-title"]')!;
      expect(gallery.querySelectorAll("li")).toHaveLength(2);
      expect(gallery.querySelectorAll('img[loading="lazy"]')).toHaveLength(2);
      const card = [...gallery.querySelectorAll("button")].find(b => b.textContent?.includes("Persona six-copy"))!;
      act(() => card.click());
      expect(openPerson).toHaveBeenCalledWith("six-copy");
      const toggle = [...gallery.querySelectorAll("button")].find(b => b.textContent === "Ver todos")!;
      act(() => toggle.click());
      expect(toggle).toHaveAttribute("aria-expanded", "true");
      expect(toggle).toHaveTextContent("Vista compacta");
    } finally { act(() => root.unmount()); }
  });

  it("explica la ausencia de referencias sin inventar imágenes", () => {
    const { d } = fixture();
    const container = document.createElement("div");
    const root = createRoot(container);
    try {
      act(() => root.render(<AncestorReferenceGallery d={d} protagonists={["root"]} openPerson={() => {}} resolve={() => undefined} />));
      expect(container).toHaveTextContent("No hay imágenes de referencia registradas desde G6 en este árbol.");
      expect(container.querySelector("img")).toBeNull();
    } finally { act(() => root.unmount()); }
  });
});
