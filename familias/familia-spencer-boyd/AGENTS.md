# Project notes

- This is an independent static React + Vite app. Do not connect it to Lovable, a remote database, or paid APIs.
- `src/data/atlas.json` must remain an empty valid dataset. Never commit a real family tree or private export.
- `src/lib/genealogy/store.ts` owns the independent IndexedDB database name. Do not migrate data from another atlas database.
- Keep genealogy imports, exports, relationships, and original source records intact. Do not invent facts or relationships.
- This is the permanent blank master; its `src/data/app-config.json` is a neutral default.
- New family apps are configured by `../fabrica_genealogica/generate-app.mjs` with an app-specific GitHub Pages path, PWA identity, cache, viewport key, and IndexedDB name.
- Never place family data in this master. Do not publish without explicit authorization.
- No muestres un aviso fijo de guardado local o falta de sincronización al pie del árbol. Conserva el almacenamiento local, el respaldo JSON en Datos y los avisos contextuales de importación, respaldo o error.

- La vista inicial muestra solo los antepasados directos de la persona principal: Padres, Abuelos, Bisabuelos y Tatarabuelos. Separa las ramas paterna y materna usando los roles registrados; no deduzcas ni inventes parentescos. Conserva el acceso a «Ver árbol completo».

- Si hay un solo protagonista, muestra su ficha grande. Si hay un grupo de hermanos expresamente designado, muestra a todos los que compartan el mismo conjunto de progenitores registrados, incluida la persona de referencia, en fichas del mismo tamaño y con el mismo destaque dorado, bajo «Hermanos del grupo principal». No dupliques a la persona de referencia ni incluyas hermanos no designados. La referencia sigue determinando los antepasados directos; no alteres relaciones. Configura los IDs solo en los datos de cada árbol, nunca en la plantilla vacía.

- En el árbol completo, conserva arriba a la izquierda el letrero dorado de la persona principal con «Centrar en el árbol». No debe abrir la ficha ni salir de la vista completa; en móvil no debe encimar ni comprimir el buscador.

- Encabeza la vista inicial con «Árbol genealógico de la familia …» usando los apellidos configurados, sin nombres de pila ni letrero duplicado. Usa familySurnames como opción de presentación si familyName incluye un nombre; conserva aparte la ficha de la persona principal.

- En el dibujo completo, pon además el nombre principal en dorado a la izquierda de su ficha. Conserva tamaño legible en pantalla al reducir el zoom y separa el letrero de los rótulos de ramas.

- Si el árbol completo tiene un grupo principal de hermanos designados que comparten los progenitores registrados, muestra un solo letrero dorado «Hermanos del grupo principal» y encuadra todos sus cuadros al tocarlo, sin abrir una ficha ni incluir otros hermanos. Si solo hay una persona principal, conserva su letrero individual.

- Cada retrato autorizado muestra una miniatura que se amplía al tocarla o hacer clic, en la lista inicial, el lienzo y la ficha. La vista previa reutiliza exactamente el mismo archivo y conserva proporciones, con ancho máximo de 250 px ajustado a móvil. La ✕ y Escape cierran y devuelven el foco sin cambiar la posición del árbol. Mantén las fuentes de las imágenes y deja vacío el catálogo de la matriz; nunca agregues fotos solo para llenar un hueco.

- El visor de retratos se mantiene en la fuente común del repositorio central, `shared/atlas/PortraitPreview.tsx`. No edites a mano la copia generada: sincroniza explícitamente la matriz con `scripts/sync-shared.mjs` al actualizar esa función. La sincronización no debe tocar datos, catálogos, imágenes ni ajustes propios de las familias.

- En todos los árboles nuevos, incluye debajo de cada madre de la ascendencia directa (padres, abuelos, bisabuelos y tatarabuelos: G2 a G5) un menú cerrado «Ver hijos (n)», presente también en su tarjeta del árbol completo y su ficha. Lista exclusivamente hijos registrados mediante vínculos maternos explícitos; elimina repeticiones por identidad, no inventes familiares ni amplíes generaciones o nodos del lienzo. Conserva la matriz sin datos de familias; si la fuente solo contiene ancestros directos, muestra únicamente los hijos registrados y advierte que puede faltar información. Antes de publicar, protege los nombres y datos de personas privadas o vivas sin autorización.

- En todos los árboles nuevos y actualizados, incluye al final de la vista inicial, inmediatamente después de los tatarabuelos, la sección «Ancestros con imágenes de referencia», desde la sexta generación (G6, persona principal o grupo principal en G1) en adelante. Recorre exclusivamente los progenitores registrados de todos los protagonistas designados; muestra cada ancestro una sola vez por identidad, con su nombre, generación(es) G6+, imagen de referencia ya autorizada y acceso a su ficha. Prioriza fotografías/retratos existentes frente a escudos, distingue escudos, documentos y representaciones como referencias visuales y no como acreditación de parentesco o títulos. Usa miniaturas ligeras con carga diferida, vista compacta horizontal y opción «Ver todos» para ampliar; si no hay referencias, muestra un mensaje breve. No incorpores colaterales, no inventes imágenes ni parentescos y conserva vacíos el Atlas y el catálogo de la plantilla matriz.

- En todos los árboles existentes y futuros incluye, después de la galería de ancestros con imágenes, una sección condicional «Parientes famosos». El catálogo familiar `src/data/famous-relatives.json` permanece vacío en la matriz y en familias sin coincidencias verificadas. Registra exclusivamente las coincidencias visibles de FamilySearch de la persona raíz correcta (nombre, parentesco exacto, categoría y fecha de consulta); no atribuyas resultados de otra cuenta o familia ni los conviertas en ancestros directos. Presenta retratos ligeros únicamente con procedencia y permiso/licencia comprobados; utiliza iniciales si no hay imagen autorizada. La sección no aparece sin resultados, no añade nodos ni parentescos al Atlas, no hace llamadas automáticas a FamilySearch y no expone datos adicionales de personas vivas. El botón «Ver parentesco» muestra la relación registrada y la fuente aclara que no es prueba documental independiente. Conserva la URL, las fotos y los datos existentes; publica solo con autorización.
