import { expect, test } from "vitest";
import data from "./data/atlas.json";
import { arasBranch } from "./lib/aras-branch";

test("Aras markers follow existing direct parent links, not names", () => {
  const path = ["L2SF-1CK", "L2SN-7XW", "L5YB-NWK", "L2SN-XY4", "L2SN-5TR",
    "M925-92T", "LTVM-H9H", "L2SJ-9JV", "GGRZ-82K", "LCM7-8MJ", "LCMH-365"];
  path.push("L2SJ-QSH");
  const ids = new Map(data.persons.map(p => [p.fsId, p.id]));
  for (const [i, id] of path.entries()) {
    expect(arasBranch(id)).toBeTruthy();
    expect(ids.has(id)).toBe(true);
    if (i > 0) expect(data.links.some(l => l.child === ids.get(path[i - 1]!) && l.parent === ids.get(id))).toBe(true);
  }
  expect(arasBranch("L5YB-NWK")).toBe("migration");
  expect(arasBranch("L2SJ-QSH")).toBe("origin");
  expect(arasBranch("L2SJ-QQ3")).toBe("aras");
  expect(data.links.some(l => l.child === ids.get("LCMH-365") && l.parent === ids.get("L2SJ-QQ3") && l.role === "madre")).toBe(true);
  expect(arasBranch("LXL7-1DT")).toBeUndefined();
});
import type { Dataset } from "@/lib/genealogy/types";
import { addArasParents } from "@/lib/genealogy/aras-parents";
import { seedDataset } from "@/lib/genealogy/store";

test("merges the two ancestors into previously saved data without overwrites or duplicate links", async () => {
  const seed = await seedDataset();
  const old = structuredClone(seed);
  old.persons = old.persons.filter(p => !["L2SJ-QSH","L2SJ-QQ3"].includes(p.id));
  old.links = old.links.filter(l => l.child !== "LCMH-365");
  old.unions = (old.unions ?? []).filter(u => u.a !== "L2SJ-QSH");
  const juan = old.persons.find(p => p.id === "LCMH-365")!;
  juan.notes.push("Conservar nota de prueba");
  const updated = addArasParents(old, seed);
  expect(updated.persons).toHaveLength(old.persons.length + 2);
  expect(updated.links).toHaveLength(old.links.length + 2);
  expect(updated.persons.find(p => p.id === juan.id)).toBe(juan);
  expect(updated.unions?.some(u => u.a === "L2SJ-QSH" && u.b === "L2SJ-QQ3")).toBe(true);
  expect(addArasParents(updated, seed)).toBe(updated);
  old.links.push({child:juan.id,parent:"otro",role:"padre",sources:[]});
  expect(addArasParents(old, seed)).toBe(old);
});
