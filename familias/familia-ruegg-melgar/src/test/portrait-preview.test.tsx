import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { PortraitPreview } from "@/components/atlas/PortraitPreview";
import { historicalPortrait } from "@/lib/historical-portrait";

it("matches only registered portraits", () => {
  expect(historicalPortrait("TEST-001")).toBeUndefined();
  expect(historicalPortrait("constructor")).toBeUndefined();
  for (const [id, name] of [["I1", "Marcel Ruegg Melgar"], ["I2", "Bruno Ruegg Gheraldi"], ["I3", "Nadine Melgar"], ["RM-BRUNO-HIJO", "Bruno Ruegg Melgar"], ["I7", "Nadine Ruegg"], ["RM-LUIS-MONTANO", "Luis Montaño"]]) {
    expect(historicalPortrait(id)?.alt).toContain(name);
    expect(historicalPortrait(id)?.url).toContain("portraits/" + id + ".jpg");
  }
});

it("reuses the exact photo and restores focus without activating its card", async () => {
  const previousAct = Reflect.get(globalThis, "IS_REACT_ACT_ENVIRONMENT");
  Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", true);
  const proto = HTMLDialogElement.prototype;
  const previousShow = Object.getOwnPropertyDescriptor(proto, "showModal");
  const previousClose = Object.getOwnPropertyDescriptor(proto, "close");
  Object.defineProperty(proto, "showModal", { configurable: true, value: function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  } });
  Object.defineProperty(proto, "close", { configurable: true, value: function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  } });
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const onCardClick = vi.fn();
  const portrait = { url: "/retrato-prueba.svg", alt: "Retrato de prueba" };
  try {
    await act(() => root.render(<div onClick={onCardClick}><PortraitPreview portrait={portrait} width={48} height={52} /></div>));
    const trigger = host.querySelector("button")!;
    trigger.focus();
    await act(() => trigger.click());
    const dialog = document.querySelector("dialog[open]")!;
    expect(dialog).toBeTruthy();
    const zoomed = dialog.querySelector("img")!;
    expect(zoomed.getAttribute("src")).toBe(host.querySelector("img")?.getAttribute("src"));
    expect(zoomed.getAttribute("alt")).toBe(portrait.alt);
    expect(zoomed.className).toContain("w-[250px]");
    const dismiss = dialog.querySelector<HTMLButtonElement>('button[aria-label="Cerrar foto"]')!;
    await act(() => dismiss.click());
    expect(document.querySelector("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(onCardClick).not.toHaveBeenCalled();
  } finally {
    await act(() => root.unmount());
    host.remove();
    if (previousShow) Object.defineProperty(proto, "showModal", previousShow);
    else Reflect.deleteProperty(proto, "showModal");
    if (previousClose) Object.defineProperty(proto, "close", previousClose);
    else Reflect.deleteProperty(proto, "close");
    Reflect.set(globalThis, "IS_REACT_ACT_ENVIRONMENT", previousAct);
  }
});

