import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChildNames } from "./ChildrenDropdown";
import type { ChildEntry } from "@/lib/genealogy/mother-children";
import { PortraitPreview } from "@/components/atlas/PortraitPreview";
import { historicalPortrait } from "@/lib/historical-portrait";
import { memo } from "react";
import type { CSSProperties } from "react";
import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";
import type { Person } from "@/lib/genealogy/types";

export type PersonNodeData = { p: Person; gen: number; isRef: boolean; branch: string; color?: string; maternalKids?: ChildEntry[] };
export const BRANCH_LABEL_W = 3200;
export const BRANCH_LABEL_H = 700;
export const GEN_LABEL_H = 140;
const life = (p: Person) => (p.birth || p.death ? `${p.birth || "¿?"} – ${p.death || "¿?"}` : "Sin fechas registradas");

export const PersonNode = memo(function PersonNode({ data }: NodeProps<Node<PersonNodeData>>) {
  const { p, isRef, branch, gen } = data;
  const portrait = historicalPortrait(p.fsId) ?? historicalPortrait(p.id);
  return (
    <div className={`pcard${isRef ? " ref" : ""}${portrait ? " with-portrait" : ""}`} data-branch={branch} style={{ ...(data.color ? { "--b": data.color } : {}), width: "100%", height: "100%" } as CSSProperties} title={isRef ? "Otra aparición del mismo registro" : p.name}>
      <Handle type="target" position={Position.Left} isConnectable={false} style={{ opacity: 0 }} />
      {portrait && <PortraitPreview portrait={portrait} width={54} height={60} className="node-portrait nodrag nopan" />}
      <div className="nm">{p.name || "Sin nombre registrado"}</div>
      <div className="dt">{life(p)}</div>
      <div className="id flex items-center gap-2">
        <span>{p.fsId}</span><span className="opacity-60">G{gen}</span>
        {isRef && <span className="flag">↪ repetido</span>}
      </div>
      {!!data.maternalKids?.length && <Popover>
        <PopoverTrigger asChild><button type="button" className="nodrag nopan mt-1 self-start text-xs font-medium text-gold underline-offset-2 hover:underline" onClick={e => e.stopPropagation()} aria-label={`Ver hijos de ${p.name} (${data.maternalKids.length})`}>Ver hijos ({data.maternalKids.length})</button></PopoverTrigger>
        <PopoverContent side="bottom" align="start" className="max-h-[min(65vh,420px)] overflow-y-auto text-sm" onClick={e => e.stopPropagation()}>
          <h3 className="font-medium text-gold">Hijos de {p.name}</h3>
          <ChildNames children={data.maternalKids} />
        </PopoverContent>
      </Popover>}
      <Handle type="source" position={Position.Right} isConnectable={false} style={{ opacity: 0 }} />
    </div>
  );
});

export const UnionNode = memo(function UnionNode() {
  return (
    <div className="union-dot">
      <Handle type="target" position={Position.Left} isConnectable={false} style={{ opacity: 0, left: 0 }} />
      <Handle type="source" position={Position.Right} isConnectable={false} style={{ opacity: 0, right: 0 }} />
    </div>
  );
});

export const GenLabelNode = memo(function GenLabelNode({ data }: NodeProps<Node<{ gen: number; count: number }>>) {
  return (
    <div className="glabel">
      <div className="small">G{data.gen} · {data.count}</div>
      <div className="big">G{data.gen}</div>
    </div>
  );
});

export const BranchLabelNode = memo(function BranchLabelNode({ data }: NodeProps<Node<{ label: string; color: string }>>) {
  return <div className="blabel" style={{ color: data.color }}><span>{data.label}</span></div>;
});

export const nodeTypes = { person: PersonNode, union: UnionNode, glabel: GenLabelNode, blabel: BranchLabelNode };
