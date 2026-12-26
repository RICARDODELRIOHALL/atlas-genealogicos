import { useMemo, useState } from "react";
import type { Derived, Person } from "@/lib/genealogy/types";
import { referenceAncestors } from "@/lib/genealogy/reference-ancestors";
import { historicalPortrait } from "@/lib/historical-portrait";
import { arasBranch, arasEmblem } from "@/lib/aras-branch";

const imageType = (alt: string) => /escudo|emblema|s[ií]mbolo/i.test(alt) ? "Emblema o escudo" : /documento|fragmento/i.test(alt) ? "Documento" : /retrato|fotograf[ií]a/i.test(alt) ? "Retrato / fotografía" : "Imagen histórica";

export function AncestorReferenceGallery({ d, root, designated, openPerson }: { d: Derived; root: string; designated?: readonly string[] | undefined; openPerson: (id: string) => void }) {
  const rows = useMemo(() => referenceAncestors(d, root, designated, (p: Person) => historicalPortrait(p.fsId || p.id) ?? (arasBranch(p.fsId) ? { url: arasEmblem, alt: "Emblema de la rama familiar de San Miguel de Aras", caption: "Símbolo familiar; no es prueba heráldica." } : undefined)), [d, root, designated]);
  const [all, setAll] = useState(false);
  return (
    <section aria-labelledby="ancestor-reference-title" className="mt-4 rounded-xl border border-gold/40 bg-card p-3 sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="ancestor-reference-title" className="font-serif text-xl font-semibold text-gold">Ancestros con imágenes de referencia</h2>
          <p className="text-xs text-muted-foreground">6.ª generación en adelante · {rows.length} {rows.length === 1 ? "ancestro" : "ancestros"} · Toca una ficha para conocer al ancestro.</p>
        </div>
        {rows.length > 3 && <button type="button" aria-expanded={all} onClick={()=>setAll(v=>!v)} className="rounded border border-gold/50 px-3 py-1.5 text-xs font-semibold text-gold hover:bg-accent focus-visible:ring-2 focus-visible:ring-gold">{all ? "Vista compacta" : "Ver todos"}</button>}
      </div>
      {rows.length ? <>
        {!all && rows.length > 3 && <p className="mt-2 text-xs text-muted-foreground">Desliza horizontalmente para explorar más.</p>}
        <ul className={all ? "mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" : "mt-3 flex gap-2 overflow-x-auto pb-2 snap-x"} aria-label="Ancestros ilustrados">
          {rows.map(({person,generations,image}) => (
            <li key={person.id} className={all ? "min-w-0" : "w-36 shrink-0 snap-start sm:w-40"}>
              <button type="button" onClick={()=>openPerson(person.id)} className="flex h-full w-full min-w-0 flex-col items-center rounded-lg border border-border bg-background p-2 text-center hover:border-gold focus-visible:ring-2 focus-visible:ring-gold" aria-label={person.name + " · " + generations.map(g=>"G"+g).join(", ") + " · abrir ficha"}>
                <img src={image.url} alt={image.alt} loading="lazy" decoding="async" width={92} height={96} className="h-24 w-full object-contain" />
                <span className="mt-1 text-xs font-semibold text-gold">{generations.map(g=>"G"+g).join(" · ")}</span>
                <span className="mt-1 w-full break-words text-sm font-semibold leading-snug">{person.name || "Sin nombre registrado"}</span>
                <span className="mt-1 text-[11px] text-muted-foreground">{imageType(image.alt)}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-[11px] text-muted-foreground">Las imágenes son referencias visuales; no acreditan por sí solas parentesco ni titularidad heráldica.</p>
      </> : <p className="mt-2 text-xs text-muted-foreground">Todavía no hay imágenes de referencia asociadas a estos ancestros.</p>}
    </section>
  );
}
