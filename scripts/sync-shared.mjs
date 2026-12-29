import { readFileSync,realpathSync,writeFileSync } from "node:fs";
import { dirname,isAbsolute,relative,resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [mode,target,...extra] = process.argv.slice(2);
if (!["--check","--write"].includes(mode) || !target || extra.length) {
  console.error("Uso: node scripts/sync-shared.mjs --check|--write <directorio de atlas>");
  process.exit(2);
}
const atlas=realpathSync(resolve(target));
const modules=["PortraitPreview.tsx","FamousRelatives.tsx"];
for(const name of modules){
 const destination=resolve(atlas,"src/components/atlas",name);
 const folder=relative(atlas,realpathSync(dirname(destination)));
 if(!folder||isAbsolute(folder)||folder.startsWith(".."))throw Error("La carpeta de destino debe estar dentro del atlas.");
 const source=readFileSync(fileURLToPath(new URL("../shared/atlas/"+name,import.meta.url)),"utf8").replace(/\r\n/g,"\n");
 const generated="// Generado desde shared/atlas/"+name+". No editar esta copia.\n"+source;
 let current;
 try {
  if(realpathSync(destination)!==destination)throw Error("No se admite un archivo enlazado como destino.");
  current=readFileSync(destination,"utf8").replace(/\r\n/g,"\n");
 } catch(error) {if(error.code!=="ENOENT")throw error;}
 if(current!==generated&&mode==="--check"){console.error(name+" no coincide con el componente común.");process.exit(1);}
 if(current!==generated)writeFileSync(destination,generated,"utf8");
 console.log(name+": "+(current===generated?"al día":"sincronizado"));
}
