# Imágenes del catálogo (27 productos)

Estado de cada imagen. **real** = foto/arte de la dueña · **generada** = creada con IA para este proyecto,
**pendiente de aprobación de la dueña** · **placeholder** = marcador (ninguno en uso).

Ninguna imagen fue descargada de internet. Formato: WebP, 800 × 800 (fotos) o recorte con fondo transparente (reales
antiguas), todas < 150 KB; `next/image` entrega AVIF/WebP, `srcset` y carga diferida.

| # | Producto | Archivo (`public/images/productos/`) | Origen |
| - | --- | --- | --- |
| 1 | Cheesecake Tradicional | `cheesecake-tradicional.webp` | real (hoja de productos) |
| 2 | Cheesecake Oreo | `cheesecake-oreo.webp` | real (hoja de productos) |
| 3 | Cheesecake Peanut Butter | `cheesecake-peanut-butter.webp` | real (hoja de productos) |
| 4 | Pecan Pie Cheesecake | `cheesecake-pecan-pie.webp` | real (hoja de productos) |
| 5 | Brownies | `brownies.webp` | real (hoja de productos) |
| 6 | Fondant de Chocolate | `fondant-chocolate.webp` | real (hoja de productos) |
| 7 | Lemon Pie | `lemon-pie.webp` | real (hoja de productos) |
| 8 | Quesillo | `quesillo.webp` | real (hoja de productos) |
| 9 | Jalea de Batata | `jalea-de-batata.webp` | generada |
| 10 | Dulce de Leche Cortada | `dulce-de-leche-cortada.webp` | generada |
| 11 | Carrot Cake Tradicional | `carrot-cake-tradicional.webp` | generada |
| 12 | Carrot Cake con Nueces | `carrot-cake-con-nueces.webp` | generada |
| 13 | Carrot Cake con Nueces y Cream Cheese | `carrot-cake-con-nueces-y-cream-cheese.webp` | generada |
| 14 | Matilda Cake | `matilda-cake.webp` | generada |
| 15 | Christmas Cherry Chocolate Cake | `christmas-cherry-chocolate-cake.webp` | generada |
| 16 | Rum Cake (Borracho) | `rum-cake-borracho.webp` | generada |
| 17 | Flan Tradicional de Leche | `flan-tradicional-de-leche.webp` | generada |
| 18 | Flan de Chocolate | `flan-chocolate.webp` | generada |
| 19 | Flan Pumpkin | `flan-pumpkin.webp` | generada |
| 20 | Flan de Batata | `flan-batata.webp` | generada |
| 21 | Flan de Coco | `flan-coco.webp` | generada |
| 22 | Maple Flan | `maple-flan.webp` | generada |
| 23 | Polvorones Tradicionales | `polvorones-tradicionales.webp` | real (recorte del arte oficial de Polvorones; sin textos ni sello) |
| 24 | Polvorones rellenos de Guayaba | `polvorones-rellenos-de-guayaba.webp` | generada |
| 25 | Copos de Avena Tradicionales | `copos-de-avena-tradicionales.webp` | generada |
| 26 | Copos de Avena con Nueces | `copos-de-avena-con-nueces.webp` | generada |
| 27 | Copos de Avena con Cacao Nibs | `copos-de-avena-con-cacao-nibs.webp` | generada |

Originales sin comprimir: `assets/originals/catalogo/` (jpg). Se procesan con `npm run process:catalog-images`.
Para sustituir una foto generada por una real, ver `GUIA-DUEÑA.md` §3.

## Prompt usado (base común de las 18 imágenes generadas)

> Realistic professional pastry photography of **[PRODUCTO + detalle distintivo]**, on a plain white round plate,
> 45-degree angle, soft diffused natural light, soft cream-pink background, single centered subject with comfortable
> margin, no text, no logos, no watermark, no hands. Aspect ratio 1:1.

Detalle distintivo por producto (para que las variantes se distingan):

| Producto | Detalle |
| --- | --- |
| Jalea de Batata | gelatina caramelo oscuro desmoldada, una porción cortada, ramas de canela |
| Dulce de Leche Cortada | montículos rústicos de leche cortada caramelizada, canela |
| Carrot Cake Tradicional | bizcocho redondo sin cobertura, porción cortada, migas anaranjadas |
| Carrot Cake con Nueces | sin cobertura, nueces enteras arriba y trozos dentro |
| Carrot Cake con Nueces y Cream Cheese | cobertura abundante de cream cheese blanco y nueces picadas |
| Matilda Cake | bizcocho de chocolate oscuro en capas, ganache brillante goteando |
| Christmas Cherry Chocolate Cake | glaseado de chocolate, cerezas rojas, hojas de acebo |
| Rum Cake (Borracho) | molde bundt dorado, glaseado de ron brillante, pasas |
| Flan Tradicional de Leche | flan entero con caramelo ámbar |
| Flan de Chocolate | flan chocolate oscuro y brillante |
| Flan Pumpkin | color calabaza, canela, caramelo |
| Flan de Batata | color dorado-naranja, porción cortada |
| Flan de Coco | hojuelas de coco tostado visibles |
| Maple Flan | glaseado maple y hoja decorativa de caramelo |
| Polvorones rellenos de Guayaba | uno partido mostrando relleno rosado de guayaba |
| Copos de Avena Tradicionales | galletas apiladas, solo avena |
| Copos de Avena con Nueces | trozos de nuez visibles |
| Copos de Avena con Cacao Nibs | cacao nibs oscuros visibles |

## Recorte de Polvorones Tradicionales

Origen: arte oficial de Polvorones (1024 × 1024). Se recortó únicamente el plato (≈ x 130–894, y 500–982; el área
de referencia x 40–1210 / y 590–1030 sobre 1254 px equivale a ≈ x 33–988 / y 482–841 en 1024 px y cortaba el borde
superior del plato y tocaba el rótulo "Tradicionales"), sin logo, rótulo, sellos ni iconos. Se completó a 1:1 replicando
y difuminando el borde del propio recorte. Revisado visualmente.
