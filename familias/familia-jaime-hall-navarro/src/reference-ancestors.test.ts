import { expect, it } from "vitest";
import type { Derived, Person } from "@/lib/genealogy/types";
import { referenceAncestors } from "@/lib/genealogy/reference-ancestors";

it("selects only illustrated G6+ ancestors, merges identities, retains distinct generation routes, and includes all principal branches", () => {
  const person = (id: string, fsId = id) => ({ id, fsId, name: id } as Person);
  const byId = new Map(["root","peer","near","old","duplicate","no-image","collateral","alt1","alt2","alt3","alt4","alt5"].map(id => [id, person(id, id === "duplicate" ? "old" : id)]));
  const parents: Derived["parents"] = new Map();
  parents.set("peer", [{child:"peer",parent:"alt1",role:"padre",sources:[]}]);
  for(let i=1;i<=4;i++) parents.set("alt"+i,[{child:"alt"+i,parent:"alt"+(i+1),role:"padre",sources:[]}]);
  const generation = new Map([["root",[1]],["near",[5]],["old",[6,8]],["duplicate",[7]],["no-image",[9]]]);
  const d = {byId, parents, generation};
  const entries = referenceAncestors(d,"root",["peer"],p=>p.id === "no-image" ? undefined : {url:"/image.webp",alt:p.name});
  expect(entries.map(x=>x.person.fsId)).toEqual(["alt5","old"]);
  expect(entries.find(x=>x.person.fsId==="old")?.generations).toEqual([6,7,8]);
  expect(referenceAncestors(d,"root",[],()=>undefined)).toEqual([]);
});
