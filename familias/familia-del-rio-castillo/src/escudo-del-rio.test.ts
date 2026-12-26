import { expect, it } from "vitest";
import { historicalPortrait } from "@/lib/historical-portrait";
it("uses the transparent family shield for exactly the selected descendants without replacing existing portraits", () => {
  for (const id of ["GQ89-7KB","L2SN-7XW","L5YB-NWK","SIB-RAFAEL-DEL-RIO-CASTILLO","SIB-GERARDO-DEL-RIO-CASTILLO","SIB-ENRIQUE-DEL-RIO-CASTILLO","SIB-ALEJANDRO-DEL-RIO-CASTILLO"]) expect(historicalPortrait(id)?.url).toContain("escudo-del-rio.webp");
  for (const id of ["GQKG-X6R","L2SF-1CK"]) { expect(historicalPortrait(id)).toBeTruthy(); expect(historicalPortrait(id)?.url).not.toContain("escudo-del-rio.webp"); }
  expect(historicalPortrait("constructor")).toBeUndefined();
});

it("keeps the same transparent shield along the recorded Del Rio ancestral line from Jose to Francisco", () => {
  for (const id of ["L2SN-XY4","L2SN-5TR","M925-92T","LTVM-H9H","L2SJ-9JV","GGRZ-82K","LCM7-8MJ","LCMH-365","L2SJ-QSH"]) expect(historicalPortrait(id)?.url).toContain("escudo-del-rio.webp");
});
