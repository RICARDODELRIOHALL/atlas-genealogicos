import type { HistoricalPortrait } from "@/lib/historical-portrait";
import { historicalPortrait } from "@/lib/historical-portrait";
import type { Derived, Person } from "./types";

export interface AncestorReference {
  person: Person;
  generations: number[];
  portrait: HistoricalPortrait;
  kind: string;
}

export type PortraitResolver = (person: Person) => HistoricalPortrait | undefined;

export function referenceKind(portrait: HistoricalPortrait): string {
  const label = (portrait.alt || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const caption = (portrait.caption || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/escudo|emblema|medallon|heraldic|simbolo/.test(label)) return "Escudo o emblema";
  if (/documento|partida|acta|fragmento|registro/.test(label)) return "Documento de referencia";
  if (/grabado|representacion|miniatura|ilustracion|iconografia|pintura/.test(label)) return "Representación histórica";
  if (/fotografia|retrato/.test(label) && !/no es un retrato|no constituye retrato/.test(caption)) return "Fotografía o retrato";
  return "Imagen de referencia";
}

// La generación calculada por derive coincide con G1 como raíz en el lienzo.
// Los protagonistas admitidos en la vista principal comparten los mismos
// progenitores; sus ancestros, a partir de G2, tienen las mismas generaciones.
// Recorremos exclusivamente enlaces parentales ascendentes desde todos ellos.
export function ancestorReferences(
  d: Pick<Derived, "byId" | "parents" | "generation">,
  protagonists: readonly string[],
  resolve: PortraitResolver = (person) => historicalPortrait(person.fsId) ?? historicalPortrait(person.id),
): AncestorReference[] {
  const seen = new Set(protagonists);
  const pending = [...protagonists];
  const candidates: Person[] = [];
  while (pending.length) {
    const id = pending.pop()!;
    for (const link of d.parents.get(id) ?? []) {
      if (seen.has(link.parent)) continue;
      const person = d.byId.get(link.parent);
      if (!person) continue;
      seen.add(person.id);
      pending.push(person.id);
      candidates.push(person);
    }
  }
  const byIdentity = new Map<string, AncestorReference>();
  for (const person of candidates) {
    const generations = (d.generation.get(person.id) ?? []).filter(g => g >= 6);
    if (!generations.length) continue;
    const portrait = resolve(person);
    if (!portrait?.url) continue;
    const key = person.fsId ? "fs:" + person.fsId : "id:" + person.id;
    const kind = referenceKind(portrait);
    const existing = byIdentity.get(key);
    if (!existing) byIdentity.set(key, { person, generations: [...new Set(generations)].sort((a, b) => a - b), portrait, kind });
    else {
      existing.generations = [...new Set([...existing.generations, ...generations])].sort((a, b) => a - b);
      // Cuando exista duplicidad de identidad, no se sustituye un retrato por un escudo.
      if (kind === "Fotografía o retrato" && existing.kind !== kind) {
        existing.person = person;
        existing.portrait = portrait;
        existing.kind = kind;
      }
    }
  }
  return [...byIdentity.values()].sort((a, b) =>
    a.generations[0]! - b.generations[0]! ||
    a.person.name.localeCompare(b.person.name, "es") ||
    a.person.id.localeCompare(b.person.id));
}
