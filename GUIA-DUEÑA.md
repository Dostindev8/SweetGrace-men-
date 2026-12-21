# Guía de la dueña — Sweet Grace

Todo el catálogo vive en **un solo archivo**: `src/data/catalog.ts` (lista `CATALOG_SOURCE`).
El menú, el carrito, la factura y el mensaje de WhatsApp leen de ahí, así que un cambio se refleja en todos lados.

Después de cualquier cambio, ejecuta:

```bash
npm test          # valida 27 productos, 58 precios, imágenes y totales
npm run build     # confirma que todo compila
```

> Los tests de precios (`tests/unit/catalog.test.ts`) fallarán a propósito si cambias un precio o agregas un
> producto: es una alarma para que actualices también el valor esperado del test.

## 1. Cambiar un precio

1. Abre `src/data/catalog.ts` y busca el producto por su `name`.
2. Cambia el número `price` de la presentación (siempre un número entero en RD$, sin comas ni "RD$").

```ts
{ id: "docena", label: "Docena", price: 1600 },   // ← cambia solo 1600
```

3. Actualiza el total esperado en `tests/unit/catalog.test.ts` (suma por categoría y total general).

Los carritos que un cliente ya tenía guardado se recalculan solos con el precio nuevo.

## 2. Agregar un producto

1. En `CATALOG_SOURCE` copia un producto parecido y cambia:
   - `id`: en minúsculas, sin tildes, con guiones (ej. `"tres-leches"`). **Nunca lo cambies después.**
   - `name`, `category` (`cheesecakes`, `brownies-fondant`, `otros-postres`, `bizcochos`, `flanes`, `galletas`).
   - `variants`: solo las presentaciones que existen (si no hay "Entero", no lo pongas).
2. Agrega su foto (ver sección 3) y su entrada en `src/data/product-images.ts`.
3. Ejecuta `npm test`.

## 3. Cambiar una foto

1. Prepara la foto cuadrada (1:1), idealmente 800 × 800 px, sin textos ni logos.
2. Guárdala como `public/images/productos/<id-del-producto>.webp` (nombre en minúsculas con guiones, **menos de 150 KB**).
   - Atajo: copia el original a `assets/originals/catalogo/<id>.jpg` y corre `npm run process:catalog-images`.
3. Si el nombre del archivo cambió, ajusta su línea en `src/data/product-images.ts` y escribe un `alt` descriptivo.
4. Actualiza la tabla de `IMAGENES.md` (real / generada).

## 4. Ocultar un producto de temporada (o cualquiera)

Agrega `available: false` al producto en `src/data/catalog.ts`:

```ts
{
  id: "maple-flan",
  name: "Maple Flan",
  category: "flanes",
  seasonal: true,
  available: false,   // ← desaparece del menú y de los carritos guardados
  variants: [{ id: "entero", label: "Entero", price: 1200 }],
},
```

Para mostrarlo otra vez, borra esa línea o ponla en `true`.
Los productos de temporada actuales: Pecan Pie Cheesecake, Rum Cake (Borracho) y Maple Flan.
Si quitas `seasonal: true`, deja de mostrar la etiqueta "De temporada".

> Si ocultas productos, cambian los totales esperados en `tests/unit/catalog.test.ts`
> (usa `FULL_CATALOG_SOURCE` para auditar la lista oficial completa).

## 5. Otros datos que se cambian en un solo lugar

| Qué | Dónde |
| --- | --- |
| Teléfono / WhatsApp, dirección, Instagram | `src/data/site.ts` (o la variable `NEXT_PUBLIC_WHATSAPP_NUMBER` en Vercel) |
| Cuentas bancarias, 50% de depósito, delivery RD$300 | `src/config/payment.config.ts` |
| "5.0 · 26 opiniones" de Google y enlace de reseña | `src/config/reviews.config.ts` (`GOOGLE_REPUTATION`) |

## 6. Publicar

1. Pide que se suban los cambios a GitHub (rama → Pull Request).
2. GitHub ejecuta los tests automáticamente (CI).
3. Vercel crea un enlace de **preview**: revísalo desde el celular.
4. Con tu aprobación se pasa a producción.

## 7. Si algo sale mal

Cada cambio queda en un commit. Se puede volver al anterior sin perder nada: pide "revertir el último cambio".
