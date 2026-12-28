import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vitest";
import { motherChildren } from "./lib/genealogy/mother-children";
import { derive } from "./lib/genealogy/derive";
import { computeLayout } from "./lib/genealogy/layout";
import { ChildrenDropdown } from "./components/atlas/ChildrenDropdown";
import type { Dataset, ParentLink, Person } from "./lib/genealogy/types";

function fixture(): Dataset {
  const ids = ["root","sib","father","mother","grand","great","great2","great3","aunt","aunt2","outsider","alias"];
  const persons = ids.map(id => ({
    id, fsId: id === "alias" ? "aunt" : id, name: "Persona de prueba " + id, sex: "", birth: "", death: "",
    marriage: "", baptism: "", burial: "", altNames: [], notes: [], sources: [], originals: [],
  } satisfies Person));
  const rows: [string,string,ParentLink["role"]][] = [
    ["root","father","padre"],["root","mother","madre"],["sib","mother","madre"],["sib","father","padre"],
    ["mother","grand","madre"],["aunt","grand","madre"],["aunt","grand","madre"],["alias","grand","madre"],
    ["grand","great","madre"],["great","great2","madre"],["great2","great3","madre"],
    ["aunt2","great3","madre"], ["outsider","father","padre"]
  ];
  return { meta:{root:"root",sources:[]},persons,links:rows.map(([child,parent,role])=>({child,parent,role,sources:[]})),pendingRefs:[],issues:[] };
}

it("shows registered children only for direct maternal ancestors through fourth ancestor generation, without duplicate identities",()=>{
  const ds=fixture(),d=derive(ds);
  expect(motherChildren(d,"mother").map(p=>p.personId)).toEqual(["root","sib"]);
  expect(motherChildren(d,"grand").map(p=>p.personId)).toEqual(["mother","aunt"]);
  expect(motherChildren(d,"great")).toHaveLength(1);
  expect(motherChildren(d,"great2")).toHaveLength(1);
  expect(motherChildren(d,"great3")).toHaveLength(0);
  expect(motherChildren(d,"father")).toHaveLength(0);
  expect(motherChildren(d,"outsider")).toHaveLength(0);
  expect(d.byId.size).toBe(ds.persons.length);
  const drawn=computeLayout(d,"root",Infinity);
  expect(drawn.apps.some(x=>x.personId==="aunt")).toBe(false);
});

it("keeps the list collapsed and opens the existing child profile",()=>{
 const d=derive(fixture()), host=document.createElement("div"), root=createRoot(host), opened:string[]=[];
 try {
   act(()=>root.render(<ChildrenDropdown children={motherChildren(d,"grand")} openPerson={id=>opened.push(id)}/>));
   const menu=host.querySelector("details")!;
   expect(menu.open).toBe(false);
   expect(menu.querySelector("summary")?.textContent).toBe("Ver hijos (2)");
   act(()=>{menu.open=true;});
   expect(menu.querySelectorAll("li")).toHaveLength(2);
   act(()=>menu.querySelector("button")!.click());
   expect(opened).toEqual(["mother"]);
 } finally {act(()=>root.unmount());}
});
