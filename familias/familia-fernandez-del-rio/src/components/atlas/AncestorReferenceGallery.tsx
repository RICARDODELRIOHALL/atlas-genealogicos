import { useMemo, useState } from "react";
import { PortraitPreview } from "./PortraitPreview";
import { ancestorReferences, type PortraitResolver } from "@/lib/genealogy/ancestor-references";
import type { Derived } from "@/lib/genealogy/types";

export function AncestorReferenceGallery({ d, protagonists, openPerson, resolve }: {
  d: Derived;
  protagonists: readonly string[];
  openPerson: (id: string) => void;
  resolve?: PortraitResolver;
}) {
  const entries = useMemo(() => ancestorReferences(d, protagonists, resolve), [d, protagonists, resolve]);
  const [expanded, setExpanded] = useState(false);

  return (
    <section aria-labelledby="ancestor-reference-gallery-title" className="mt-4 rounded-xl border border-gold/30 bg-card p-3 sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="ancestor-reference-gallery-title" className="font-serif text-xl font-semibold text-gold sm:text-2xl">Ancestros con imágenes de referencia</h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">6.ª generación en adelante · toca una ficha para conocer al ancestro.</p>
        </div>
        {entries.length > 0 && <span className="rounded-full border border-gold/30 px-2 py-1 text-xs text-gold">{entries.length} {entries.length === 1 ? "ancestro" : "ancestros"}</span>}
      </div>
      {entries.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No hay imágenes de referencia registradas desde G6 en este árbol.</p>
      ) : (
        <>
          <ul aria-label="Galería de ancestros desde G6" className={expanded
            ? "mt-3 grid gap-2 min-[420px]:grid-cols-2 lg:grid-cols-3"
            : "mt-3 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-3"}>
            {entries.map(({ person, generations, portrait, kind }) => (
              <li key={person.id} className={"min-w-0 rounded-lg border border-border bg-background p-2 " + (expanded ? "" : "w-[220px] shrink-0 snap-start sm:w-[250px]")}>
                <div className="flex items-start gap-2">
                  <PortraitPreview portrait={portrait} width={64} height={76} className="h-[76px] w-16 shrink-0 rounded-md" />
                  <button type="button" onClick={() => openPerson(person.id)} className="min-w-0 flex-1 rounded-md p-1 text-left hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
                    <span className="block text-xs font-semibold text-gold">{generations.map(g => "G" + g).join(" · ")}</span>
                    <span className="mt-0.5 block break-words text-sm font-semibold">{person.name || "Ancestro"}</span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{kind}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {entries.length > 1 && (
            <div className="mt-1 flex items-center justify-end gap-2">
              {!expanded && <span className="mr-auto text-xs text-muted-foreground">Desliza para ver más.</span>}
              <button type="button" aria-expanded={expanded} onClick={() => setExpanded(v => !v)} className="rounded-md border border-gold/40 px-3 py-1.5 text-xs font-semibold text-gold hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">{expanded ? "Vista compacta" : "Ver todos"}</button>
            </div>
          )}
          <p className="mt-2 text-xs text-muted-foreground">Las imágenes, escudos y representaciones son referencias visuales; no acreditan por sí mismos parentescos ni títulos.</p>
        </>
      )}
    </section>
  );
}
