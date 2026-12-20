// Generado desde shared/atlas/PortraitPreview.tsx. No editar esta copia.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Props = {
  portrait: { url: string; alt: string };
  width: number;
  height: number;
  className?: string;
};

export function PortraitPreview({ portrait, width, height, className = "" }: Props) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={`Ampliar foto: ${portrait.alt}`}
        aria-haspopup="dialog"
        title="Ampliar foto"
        className={`inline-block cursor-zoom-in p-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${className}`}
        onClick={(event) => { event.stopPropagation(); setOpen(true); }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") event.stopPropagation();
        }}
      >
        <img
          src={portrait.url} alt="" width={width} height={height}
          className="block h-full w-full rounded-[inherit] object-contain"
          loading="lazy" decoding="async" draggable={false}
        />
      </button>
      {open && createPortal(
        <dialog
          ref={dialog}
          aria-label={portrait.alt}
          className="fixed inset-0 m-auto max-h-[90dvh] w-fit max-w-[calc(100%-2rem)] overflow-auto rounded-xl border border-border bg-card p-4 text-card-foreground shadow-xl backdrop:bg-black/70"
          onClick={(event) => event.stopPropagation()}
          onClose={() => { setOpen(false); trigger.current?.focus({ preventScroll: true }); }}
        >
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="font-semibold">{portrait.alt}</span>
            <button
              type="button" autoFocus aria-label="Cerrar foto"
              className="h-10 w-10 shrink-0 rounded-md text-2xl hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
              onClick={() => dialog.current?.close()}
            >×</button>
          </div>
          <img
            src={portrait.url} alt={portrait.alt}
            className="mx-auto block w-[250px] max-w-full rounded-md object-contain"
            style={{ maxHeight: "min(67dvh, 420px)" }}
            decoding="async" draggable={false}
          />
        </dialog>,
        document.body,
      )}
    </>
  );
}
