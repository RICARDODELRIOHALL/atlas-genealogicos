# Project notes

- This is an independent static React + Vite app. Do not connect it to Lovable, a remote database, or paid APIs.
- `src/data/atlas.json` must remain an empty valid dataset. Never commit a real family tree or private export.
- `src/lib/genealogy/store.ts` owns the independent IndexedDB database name. Do not migrate data from another atlas database.
- Keep genealogy imports, exports, relationships, and original source records intact. Do not invent facts or relationships.
- This is the permanent blank master; its `src/data/app-config.json` is a neutral default.
- New family apps are configured by `../fabrica_genealogica/generate-app.mjs` with an app-specific GitHub Pages path, PWA identity, cache, viewport key, and IndexedDB name.
- Never place family data in this master. Do not publish without explicit authorization.

- En todos los árboles existentes y futuros incluye, después de la galería de ancestros con imágenes, una sección condicional «Parientes famosos». El catálogo familiar `src/data/famous-relatives.json` permanece vacío en la matriz y en familias sin coincidencias verificadas. Registra exclusivamente las coincidencias visibles de FamilySearch de la persona raíz correcta (nombre, parentesco exacto, categoría y fecha de consulta); no atribuyas resultados de otra cuenta o familia ni los conviertas en ancestros directos. Presenta retratos ligeros únicamente con procedencia y permiso/licencia comprobados; utiliza iniciales si no hay imagen autorizada. La sección no aparece sin resultados, no añade nodos ni parentescos al Atlas, no hace llamadas automáticas a FamilySearch y no expone datos adicionales de personas vivas. El botón «Ver parentesco» muestra la relación registrada y la fuente aclara que no es prueba documental independiente. Conserva la URL, las fotos y los datos existentes; publica solo con autorización.
