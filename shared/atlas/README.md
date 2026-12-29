# Componente compartido del atlas

La fuente central de la ampliación de retratos es `shared/atlas/PortraitPreview.tsx`. No contiene fotos, parentescos, créditos ni rutas. Los seis portales del repositorio central compilan de forma independiente a partir de su propia copia generada, que se conserva en Git para que una copia local siga funcionando sin acceso a otro sitio.

## Actualizar

1. Cambia una sola vez la fuente central.
2. Desde la raíz del repositorio, sincroniza los atlas registrados:

   ```powershell
   Get-ChildItem familias -Directory | ForEach-Object {
     node scripts/sync-shared.mjs --write $_.FullName
     if ($LASTEXITCODE) { throw $_.Name }
   }
   ```

3. Usa el mismo comando con `--check` para comprobar sin escribir. El flujo de GitHub Actions comprueba las copias antes de publicar.
4. Si la actualización debe llegar a la plantilla maestra vacía, sincroniza explícitamente esa carpeta con `node scripts/sync-shared.mjs --write <directorio-de-la-plantilla>`. El comando solo reemplaza el componente de ampliación; no toca datos ni fotos.

Una foto, un crédito o un cambio propio de una familia se modifica solo en esa aplicación. No uses la sincronización para copiar datos. Del Río Hall es un repositorio independiente y no cambia como parte de una publicación central.

FamousRelatives.tsx también se sincroniza con --write / --check. Los catálogos src/data/famous-relatives.json son propios de cada familia y no forman parte de la sincronización.
