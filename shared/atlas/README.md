# Componente compartido del atlas

La fuente del piloto Del Río Castillo es `shared/atlas/PortraitPreview.tsx`; no contiene fotos, parentescos, créditos ni rutas de publicación. Cada atlas conserva una copia generada para seguir compilando de forma independiente.

Desde el repositorio central:

```sh
node scripts/sync-shared.mjs --write familias/familia-del-rio-castillo
node scripts/sync-shared.mjs --check familias/familia-del-rio-castillo
```

Antes de incorporar otro atlas, revisa sus props y compara su versión del componente. El mismo comando admite una ruta absoluta a la plantilla maestra vacía cuando se autorice actualizarla. No ejecutes en bloque sobre proyectos que aún no pertenezcan al piloto. Conserva el archivo generado en Git; una modificación futura se hace una vez en la fuente y se sincroniza explícitamente con cada atlas adoptado antes de revisar el diff y compilar. La verificación no escribe nada.
