// @ts-nocheck -- strict indexed-access checks relaxed for genealogy graph code
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ReactFlow, ReactFlowProvider, MiniMap, Background, BackgroundVariant, useReactFlow, type Node, type Edge, type Viewport } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { derive, ancestorsOf, descendantsOf, findPath } from "@/lib/genealogy/derive";
import { computeLayout, CARD_H, CARD_W, personCardSize } from "@/lib/genealogy/layout";
import { applyPublishedUpdates, ALICE_BOOTH_PARENT_PAIR_UPDATE_ID, FAMILYSEARCH_IDS_UPDATE_ID, HALL_BRANCH_UPDATE_ID, HALL_ROUTES_UPDATE_ID, loadDataset, PUBLISHED_UPDATE_ID, LHWP_BRANCH_UPDATE_ID, saveDataset, seedDataset } from "@/lib/genealogy/store";
import type { Dataset } from "@/lib/genealogy/types";
import { APP_CONFIG } from "@/lib/app-config";
import { nodeTypes, BRANCH_LABEL_W, BRANCH_LABEL_H, GEN_LABEL_H, type PersonNodeData } from "./nodes";
import { PersonPanel } from "./PersonPanel";
import { Toolbar } from "./Toolbar";
import { DirectAncestors } from "./DirectAncestors";
import { RootGraphSign } from "./RootGraphSign";
import { motherChildren } from "@/lib/genealogy/mother-children";
import { principalSiblingIds } from "@/lib/genealogy/direct-ancestors";

const PALETTE = ["var(--branch-1)", "var(--branch-2)", "var(--branch-3)", "var(--branch-4)"];
type Mode = { kind: "none" } | { kind: "anc" | "desc" | "root" | "path"; ids: string[]; label: string } | { kind: "pair"; ids: string[]; keys: string[]; edges: string[]; label: string };
const INITIAL_GENERATIONS = 5;

export default function AtlasApp() {
  const [ds, setDs] = useState<Dataset | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    (async () => {
      try {
        let d = await loadDataset();
        if (!d) { d = await seedDataset(); await saveDataset(d); }
        else if (!(d.meta.appliedUpdates ?? []).includes(HALL_BRANCH_UPDATE_ID) || !(d.meta.appliedUpdates ?? []).includes(HALL_ROUTES_UPDATE_ID) || !(d.meta.appliedUpdates ?? []).includes(PUBLISHED_UPDATE_ID) || !(d.meta.appliedUpdates ?? []).includes(FAMILYSEARCH_IDS_UPDATE_ID) || !(d.meta.appliedUpdates ?? []).includes(ALICE_BOOTH_PARENT_PAIR_UPDATE_ID) || !(d.meta.appliedUpdates ?? []).includes(LHWP_BRANCH_UPDATE_ID)) {
          const updated = await applyPublishedUpdates(d);
          if (updated !== d) { d = updated; await saveDataset(d); }
        }
        setDs(d);
      } catch (e) { setErr(String(e)); }
    })();
  }, []);
  if (err) return <div className="grid h-screen place-items-center text-destructive">No se pudieron cargar los datos: {err}</div>;
  if (!ds) return <div className="grid h-screen place-items-center font-serif text-2xl text-gold">Desplegando el atlas…</div>;
  return <ReactFlowProvider><Atlas ds={ds} setDs={async (n) => { await saveDataset(n); setDs(n); }} /></ReactFlowProvider>;
}

function Atlas({ ds, setDs }: { ds: Dataset; setDs: (d: Dataset) => Promise<void> }) {
  const rf = useReactFlow();
  const d = useMemo(() => derive(ds), [ds]);
  const [expanded, setExpanded] = useState(false);
  const [pairPreview, setPairPreview] = useState<{ ids: string[]; label: string } | null>(null);
  const compact = useMemo(() => computeLayout(d, ds.meta.root, INITIAL_GENERATIONS), [d, ds.meta.root]);
  const fullLayout = useMemo(() => {
    let cached: ReturnType<typeof computeLayout> | undefined;
    return () => cached ??= computeLayout(d, ds.meta.root);
  }, [d, ds.meta.root]);
  const layout = expanded ? fullLayout() : compact;
  const siblings = [
    { id: "sibling-lilia", name: "Lilia Hall Navarro" },
    { id: "sibling-patricia", name: "Patricia Hall Navarro" },
    { id: "sibling-laura", name: "Laura Hall Navarro" },
  ];
  const siblingIds = siblings.map((s) => s.id);
  const visiblePersonIds = useMemo(() => new Set([ds.meta.root, ...ancestorsOf(d, ds.meta.root), ...siblingIds]), [d, ds.meta.root]);
  const visibleApps = useMemo(() => layout.apps.filter((a) => visiblePersonIds.has(a.personId)), [layout, visiblePersonIds]);
  const visibleUnions = useMemo(() => layout.unions.filter((u) => {
    const byKey = new Map(layout.apps.map((a) => [a.key, a.personId]));
    return visiblePersonIds.has(byKey.get(u.childKey)) && u.parentKeys.every((key) => visiblePersonIds.has(byKey.get(key)));
  }), [layout, visiblePersonIds]);
  const [selected, setSelected] = useState<string | null>(null);
  const [selApp, setSelApp] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>({ kind: "none" });
  const [pathFrom, setPathFrom] = useState<string | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [zoomLvl, setZoomLvl] = useState<"far" | "mid" | "near">("mid");
  const flagged = useMemo(() => { const s = new Set<string>(); for (const i of d.issues) if (i.severity !== "info") i.ids.forEach((x) => s.add(x)); return s; }, [d]);

  const appBranch = useMemo(() => {
    const m = new Map<string, string>(); const byKey = new Map(visibleApps.map((a) => [a.key, a]));
    for (const a of visibleApps) {
      if (a.group === "pending") { m.set(a.key, "Sin conexión"); continue; }
      if (a.depth === 0) { m.set(a.key, "Central"); continue; }
      if (a.depth === 1) { m.set(a.key, "Padres"); continue; }
      let x = a; while (x.depth > 2) x = byKey.get(x.childKey!)!;
      m.set(a.key, d.branches.get(x.personId)?.[0] ?? "Sin conexión");
    }
    return m;
  }, [layout, d, visibleApps]);
  const branchList = useMemo(() => [...new Set(appBranch.values())].filter((b) => b !== "Central" && b !== "Padres"), [appBranch]);
  const BRANCH_COLORS = useMemo(() => {
    const m: Record<string, string> = { Central: "var(--gold)", Padres: "var(--gold)" };
    branchList.filter((b) => b !== "Sin conexión").forEach((b, i) => { m[b] = PALETTE[i % PALETTE.length]; });
    return m;
  }, [branchList]);

  const hl = useMemo(() => new Set(mode.kind === "none" ? [] : mode.ids), [mode]);
  const baseNodes = useMemo<Node[]>(() => {
    const n: Node[] = visibleApps.map((a) => ({
      id: a.key, type: "person", className: a.personId === ds.meta.root ? "root-person" : undefined, position: { x: a.x, y: a.y - a.height / 2 }, width: a.width, height: a.height, draggable: false, connectable: false,
      data: { p: d.byId.get(a.personId)!, gen: a.gen, isRef: a.isRef, branch: appBranch.get(a.key)!, flagged: false, color: BRANCH_COLORS[appBranch.get(a.key)!], maternalKids: a.depth >= 1 && a.depth <= 4 ? motherChildren(d,a.personId) : [] } satisfies PersonNodeData,
    }));
    const rootAppearance = layout.byPerson.get(ds.meta.root)?.find((a) => !a.isRef);
    if (rootAppearance) {
      const offsets = [-2, -1, 1];
      siblings.forEach(({ id, name }, index) => {
        const size = personCardSize(name);
        let y = rootAppearance.y + Math.sign(offsets[index]) * (rootAppearance.height / 2 + size.height / 2 + 24);
        for (let j = 0; j < siblings.length; j++) if (j !== index && Math.abs(offsets[j]) < Math.abs(offsets[index]) && Math.sign(offsets[j]) === Math.sign(offsets[index])) y += Math.sign(offsets[index]) * (personCardSize(siblings[j].name).height + 24);
        const p = ds.persons.find((person) => person.id === id) ?? { id, name, altNames: [], fsId: "", sex: "", birth: "", death: "", birthPlace: "", deathPlace: "", marriage: "", marriagePlace: "", baptism: "", burial: "", notes: [], sources: [], originals: [] };
        n.push({ id, type: "person", className: "sibling-name-only", position: { x: rootAppearance.x, y: y - size.height / 2 }, width: size.width, height: size.height, draggable: false, connectable: false,
          data: { p, gen: rootAppearance.gen, isRef: false, branch: "Central", flagged: false, color: BRANCH_COLORS.Central, nameOnly: true } });
      });
    }
    for (const a of visibleApps) if (expanded && a.depth === 2 && a.group === "main") {
      const branch = appBranch.get(a.key)!;
      n.push({ id: `b${a.key}`, type: "blabel", position: { x: layout.bounds.minX - BRANCH_LABEL_W - 180, y: a.y - BRANCH_LABEL_H / 2 },
        width: BRANCH_LABEL_W, height: BRANCH_LABEL_H, draggable: false, selectable: false,
        data: { label: branch, color: BRANCH_COLORS[branch] ?? "var(--branch-other)" } });
    }
    for (const u of visibleUnions) n.push({ id: u.key, type: "union", position: { x: u.x - 4, y: u.y - 4 }, draggable: false, selectable: false, data: {} });
    return n;
  }, [layout, d, visibleApps, visibleUnions, appBranch, BRANCH_COLORS, expanded]);
  const baseEdges = useMemo<Edge[]>(() => {
    const e: Edge[] = [];
    for (const u of visibleUnions) {
      e.push({ id: `e${u.key}`, source: u.childKey, target: u.key, type: "smoothstep", selectable: false, focusable: false });
      for (const p of u.parentKeys) e.push({ id: `e${u.key}-${p}`, source: u.key, target: p, type: "step", selectable: false, focusable: false });
    }
    const rootAppearance = layout.byPerson.get(ds.meta.root)?.find((a) => !a.isRef);
    if (rootAppearance) {
      const siblingUnion = visibleUnions.find((u) => u.childKey === rootAppearance.key);
      if (siblingUnion) for (const id of siblingIds) e.push({ id: `e-sibling-${id}`, source: id, target: siblingUnion.key, type: "smoothstep", selectable: false, focusable: false });
    }
    return e;
  }, [visibleUnions, layout, ds.meta.root, d]);
  const appPerson = useMemo(() => new Map(visibleApps.map((a) => [a.key, a.personId])), [visibleApps]);
  const unionByKey = useMemo(() => new Map(visibleUnions.map((u) => [u.key, u])), [visibleUnions]);
  const nodes = useMemo(() => baseNodes.map((n) => {
    if (n.type !== "person") {
      if (n.type === "blabel") return { ...n, hidden: hidden.has(n.data.label) };
      if (n.type === "union") { const u = unionByKey.get(n.id); return u && hidden.has(appBranch.get(u.childKey)!) && u.parentKeys.every((k) => hidden.has(appBranch.get(k)!)) ? { ...n, hidden: true } : n; }
      return n;
    }
    const pid = appPerson.get(n.id)!;
    const active = mode.kind === "pair" ? mode.keys.includes(n.id) : hl.has(pid);
    const cls = [active ? "hl" : "", selApp === n.id || (selected === pid && !selApp) ? "sel" : selected === pid ? "hl" : ""].join(" ").trim();
    const hide = hidden.has(appBranch.get(n.id)!);
    return cls || hide ? { ...n, className: cls, hidden: hide } : n;
  }), [baseNodes, hl, mode, selected, selApp, hidden, appBranch, appPerson, unionByKey]);
  const edges = useMemo(() => {
    if (!hl.size) return baseEdges;
    if (mode.kind === "pair") return baseEdges.map((e) => mode.edges.includes(e.id) ? { ...e, className: "hl" } : e);
    return baseEdges.map((e) => {
      const s = appPerson.get(e.source) ?? null, t = appPerson.get(e.target) ?? null;
      const ok = (x: string | null, key: string) => (x ? hl.has(x) : (() => { const u = unionByKey.get(key); return !!u && hl.has(appPerson.get(u.childKey)!) && u.parentKeys.some((k) => hl.has(appPerson.get(k)!)); })());
      return ok(s, e.source) && ok(t, e.target) ? { ...e, className: "hl" } : e;
    });
  }, [baseEdges, hl, mode, appPerson, unionByKey]);

  const fitCards = useCallback((cards, duration = 450) => {
    if (!cards.length) return;
    const left = Math.min(...cards.map(a => a.x));
    const right = Math.max(...cards.map(a => a.x + a.width));
    const top = Math.min(...cards.map(a => a.y - a.height / 2));
    const bottom = Math.max(...cards.map(a => a.y + a.height / 2));
    void rf.fitBounds({ x: left - 35, y: top - 75, width: right - left + 70, height: bottom - top + 150 }, { duration, padding: 0.12 });
  }, [rf]);
  const goTo = useCallback((pid: string, appKey?: string) => {
    let instances = layout.byPerson.get(pid);
    if (!instances?.length && !expanded) { instances = fullLayout().byPerson.get(pid); if (instances?.length) setExpanded(true); }
    if (!instances?.length) return;
    const a = (appKey && instances.find((x) => x.key === appKey)) || instances.find((x) => !x.isRef) || instances[0];
    setHidden(new Set()); setMode({ kind: "none" }); setSelected(pid); setSelApp(a.key);
    void rf.setCenter(a.x + a.width / 2, a.y, { zoom: Math.max(rf.getZoom(), 0.9), duration: 500 });
  }, [layout, rf, expanded, fullLayout]);
  const shellRef = useRef<HTMLDivElement>(null);
  const designated = ds.meta.rootColumnIds ?? ds.meta.siblings;
  const groupCards = useMemo(() => {
    if (!expanded) return [];
    return [ds.meta.root, ...principalSiblingIds(d, ds.meta.root, designated)].flatMap(id => {
      const card = layout.byPerson.get(id)?.find(a => a.depth === 0 && !a.isRef);
      return card ? [card] : [];
    });
  }, [expanded, d, ds.meta.root, designated, layout]);
  const locateRoot = useCallback(() => {
    const card = layout.byPerson.get(ds.meta.root)?.find(a => a.depth === 0 && !a.isRef);
    if (!card) return;
    setMode({ kind: "none" }); setHidden(new Set()); setSelected(null); setSelApp(card.key);
    if (groupCards.length > 1) {
      setSelApp(null);
      setMode({ kind: "root", ids: groupCards.map(a => a.personId), label: "Hermanos del grupo principal" });
      const left = Math.min(...groupCards.map(a => a.x));
      const top = Math.min(...groupCards.map(a => a.y - a.height / 2));
      const right = Math.max(...groupCards.map(a => a.x + a.width));
      const bottom = Math.max(...groupCards.map(a => a.y + a.height / 2));
      const headerHeight = shellRef.current?.querySelector(":scope > header")?.getBoundingClientRect().height ?? 0;
      const topPadding = Math.max(window.innerWidth < 640 ? 205 : 155, Math.ceil(headerHeight) + 16);
      void rf.fitBounds({ x: left, y: top, width: right - left, height: bottom - top },
        { duration: 450, padding: { top: topPadding + "px", bottom: "24px", left: "22px", right: "22px" } });
      return;
    }
    const zoom = Math.min(1.1, (window.innerWidth - 32) / card.width);
    void rf.setCenter(card.x + card.width / 2, card.y, { zoom, duration: 450 });
  }, [layout, ds.meta.root, rf, groupCards]);
  const goRoot = useCallback(() => {
    setExpanded(false); setMode({ kind: "none" }); setHidden(new Set()); setSelected(null); setSelApp(null);
    fitCards(compact.apps);
  }, [compact, fitCards]);
  const fitAll = useCallback(() => {
    setExpanded(true); setMode({ kind: "none" }); setSelected(null); setSelApp(null); setHidden(new Set());
    requestAnimationFrame(() => { void rf.fitView({ duration: 450, padding: 0.1, minZoom: 0.005 }); });
  }, [rf]);
  const prevRoot = useRef(ds.meta.root);
  useEffect(() => {
    if (prevRoot.current === ds.meta.root) return;
    prevRoot.current = ds.meta.root;
    if (ds.meta.root) goRoot();
  }, [ds.meta.root, goRoot]);
  const goGen = useCallback((g: number) => {
    const c = (fullLayout()).columns.find((c) => c.gen === g); if (!c) return;
    setExpanded(true);
    void rf.fitBounds({ x: c.x - 40, y: c.minY - 400, width: CARD_W + 80, height: c.maxY - c.minY + 800 }, { duration: 450, padding: 0.05 });
  }, [layout, fullLayout, rf]);
  const onInit = useCallback(() => fitCards(compact.apps, 0), [fitCards, compact]);

  const showPair = (first: string, second: string, label: string) => {
    const match = (l) => {
      const byKey = new Map(l.apps.map(a => [a.key, a]));
      for (const union of l.unions) {
        const a = union.parentKeys.map(k => byKey.get(k)).find(p => p?.personId === first);
        const b = union.parentKeys.map(k => byKey.get(k)).find(p => p?.personId === second);
        if (a && b) return { union, a, b };
      }
      return null;
    };
    const found = match(expanded ? layout : fullLayout());
    if (found && !expanded) setExpanded(true);
    if (!found) { setPairPreview({ ids: [first, second], label }); return; }
    const { union, a, b } = found;
    setHidden(new Set()); setSelected(null); setSelApp(null);
    setMode({ kind: "pair", ids: [first, second], keys: [a.key, b.key],
      edges: ["e" + union.key + "-" + a.key, "e" + union.key + "-" + b.key], label });
    fitCards([a, b]);
  };

  const onMove = useCallback((_: unknown, vp: Viewport) => {
    const lvl = vp.zoom < 0.22 ? "far" : vp.zoom < 0.6 ? "mid" : "near";
    setZoomLvl((o) => (o === lvl ? o : lvl));
  }, []);

  const actions = {
    showPair,
    anc: (id: string) => { setExpanded(true); return setMode({ kind: "anc", ids: [id, ...ancestorsOf(d, id)], label: `Ascendencia de ${d.byId.get(id)!.name}` }); },
    desc: (id: string) => { setExpanded(true); return setMode({ kind: "desc", ids: [id, ...descendantsOf(d, id)], label: `Descendencia de ${d.byId.get(id)!.name}` }); },
    toRoot: (id: string) => {
      const p = findPath(d, id, ds.meta.root);
      if (!p) return toast.error("No existe una ruta demostrable hasta la persona central.");
      setExpanded(true); setMode({ kind: "root", ids: p, label: `Ruta hasta la persona central (${p.length - 1} vínculos)` });
    },
    rootId: ds.meta.root,
    setRoot: async (id: string) => { await setDs({ ...ds, meta: { ...ds.meta, root: id } }); setMode({ kind: "none" }); toast.success(`${d.byId.get(id)!.name} es ahora la persona central.`); },
    path: (a: string, b: string) => {
      const p = findPath(d, a, b);
      if (!p) { toast.error("No existe una ruta demostrable entre estas dos personas en los datos."); return null; }
      setExpanded(true); setMode({ kind: "path", ids: p, label: `Ruta: ${d.byId.get(a)!.name} → ${d.byId.get(b)!.name}` }); return p;
    },
  };

  const rootCard = expanded ? layout.byPerson.get(ds.meta.root)?.find(a => a.depth === 0 && !a.isRef) : undefined;
  const sideSigns = expanded ? baseNodes.filter(n => n.type === "blabel" && !hidden.has(n.data.label)) : [];
  const signY = rootCard?.y ?? 0;
  const signX = Math.min((rootCard?.x ?? 0) - 140, ...sideSigns.map(n => n.position.x + BRANCH_LABEL_W));

  return (
    <div ref={shellRef} className="relative flex h-dvh w-full flex-col overflow-hidden bg-canvas" data-zoom={zoomLvl}>
      <div className={`absolute inset-0 ${!expanded && d.byId.has(ds.meta.root) ? "opacity-0 pointer-events-none" : ""}`} inert={!expanded && d.byId.has(ds.meta.root)} aria-hidden={!expanded && d.byId.has(ds.meta.root) ? true : undefined}>
      <ReactFlow
        className={`atlas-flow${hl.size ? " dimmed" : ""}`}
        nodes={nodes} edges={edges} nodeTypes={nodeTypes}
        onInit={onInit} onMove={onMove}
        onNodeClick={(_, n) => { if (n.type === "person" && !n.data.nameOnly) { setSelected(appPerson.get(n.id)!); setSelApp(n.id); } }}
        onPaneClick={() => setSelApp(null)}
        minZoom={0.005} maxZoom={2.5} onlyRenderVisibleElements nodesDraggable={false} nodesConnectable={false}
        elementsSelectable={false} zoomOnDoubleClick proOptions={{ hideAttribution: true }} panOnScroll={false}
        panOnDrag zoomOnPinch
      >
        <Background variant={BackgroundVariant.Dots} gap={40} size={1.2} color="var(--canvas-dot)" />
        <MiniMap pannable zoomable className="!hidden md:!block" nodeColor={(n) => n.type === "person" ? ((n.className ?? "").includes("hl") || (n.className ?? "").includes("sel") ? "var(--gold)" : BRANCH_COLORS[(n.data as PersonNodeData).branch] ?? "var(--branch-other)") : "transparent"} maskColor="oklch(0.13 0.025 260 / 0.7)" />
        {rootCard && <RootGraphSign label={d.byId.get(ds.meta.root)!.name} groupCount={groupCards.length} anchorX={signX} anchorY={signY} branchBands={sideSigns.map(n => [n.position.y, n.position.y + BRANCH_LABEL_H])} onLocate={locateRoot} />}
      </ReactFlow>
      </div>
      <Toolbar ds={ds} d={d} layout={layout} branchList={branchList} hidden={hidden} setHidden={setHidden}
        goTo={goTo} goRoot={goRoot} locateRoot={locateRoot} groupCount={groupCards.length} fitAll={fitAll} goGen={goGen} expanded={expanded} ancestorOverview={!expanded && d.byId.has(ds.meta.root)} getFullLayout={fullLayout} mode={mode} clearMode={() => setMode({ kind: "none" })}
        setDs={setDs} selected={selected} />
      {!expanded && <DirectAncestors d={d} root={ds.meta.root} designated={ds.meta.rootColumnIds ?? ds.meta.siblings} openPerson={(id) => { setSelected(id); setSelApp(null); }} />}
      {ds.persons.length === 0 && <EmptyState onImport={() => document.getElementById("atlas-import-input")?.click()} />}
      <Dialog open={!!pairPreview} onOpenChange={(open) => { if (!open) setPairPreview(null); }}>
        <DialogContent>
          <DialogTitle>{pairPreview?.label}</DialogTitle>
          <DialogDescription>Estas fichas están relacionadas, pero no comparten un punto de unión visible en la línea directa del atlas.</DialogDescription>
          <div className="grid gap-3 sm:grid-cols-2">
            {pairPreview?.ids.map(id => <div key={id} className="rounded border border-gold/60 p-3 text-sm">{d.byId.get(id)?.name}</div>)}
          </div>
        </DialogContent>
      </Dialog>
      {selected && d.byId.has(selected) && (
        <PersonPanel key={selected} d={d} id={selected} appCount={layout.byPerson.get(selected)?.length ?? 0} onClose={() => { setSelected(null); setSelApp(null); }}
          goTo={goTo} actions={actions} registeredPairs={ds.unions ?? []} pathFrom={pathFrom} setPathFrom={setPathFrom} />
      )}
    </div>
  );
}

function EmptyState({ onImport }: { onImport: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[5] grid place-items-center p-6">
      <div className="pointer-events-auto max-w-lg rounded-lg border border-border bg-card/95 p-8 text-center shadow-2xl backdrop-blur">
        <div className="font-serif text-3xl font-semibold text-gold">Un atlas por escribir</div>
        <p className="mt-3 text-sm text-muted-foreground">Esta plantilla no contiene personas. Importa un archivo JSON o CSV con identificadores y vínculos de padre y madre; después abre cualquier ficha y pulsa «Fijar como persona central» para reorganizar el árbol.</p>
        <Button className="mt-6" onClick={onImport}><Upload className="mr-2 h-4 w-4" />Importar datos</Button>
        <p className="mt-4 text-xs text-muted-foreground">Los datos quedan guardados solo en este dispositivo y navegador. iPhone y Windows no se sincronizan. Borrar los datos del navegador puede eliminar tu árbol; descarga y conserva copias JSON.</p>
      </div>
    </div>
  );
}
