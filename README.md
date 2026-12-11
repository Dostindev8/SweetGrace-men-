# Sweet Grace — Menú Digital

Menú digital estático, accesible y verificado para **Sweet Grace** (*"Postres hechos para endulzar momentos"*), con armado de carrito en el navegador y cierre directo de pedidos por WhatsApp.

## Stack Técnico

- **Next.js 15** (App Router) + **React 19** + **TypeScript estricto**
- **Tailwind CSS v4** con tokens de marca Sweet Grace y contraste WCAG 2.2 AA
- **Zustand** (estado del carrito + sincronización entre pestañas)
- **Zod** (validación fail-closed de `localStorage` y formulario de pedido)
- **Framer Motion** (intro animada respetando `prefers-reduced-motion`)
- **Vitest + Testing Library** (tests unitarios e invariantes del catálogo)
- **Playwright** (tests E2E móvil 375px, desktop 1280px y teclado)

## Cómo ejecutar en local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

### Comandos de verificación

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint
npm test            # Vitest (invariantes de catálogo, carrito, WhatsApp, formulario)
npm run build       # Build de producción Next.js
npm run test:e2e    # Playwright E2E (requiere build previo)
```

## Cómo editar precios o productos

1. Toda la fuente de verdad del catálogo vive en **`src/data/catalog.ts`**.
2. Los datos del negocio (número de WhatsApp, handle de Instagram y flags de funcionalidades) viven en **`src/config/business.ts`**.
3. Al modificar cualquier producto o precio en `src/data/catalog.ts`, actualiza también los invariantes de conteo y suma total en `tests/unit/catalog.test.ts` y ejecuta `npm test` para verificar integridad.
4. Los totales del carrito **nunca** se leen desde `localStorage`: siempre se recalculan contra `src/data/catalog.ts` (política *fail-closed*).

## Límites de la integración con Instagram

Instagram **no permite** precargar texto en mensajes directos ni integrar un carrito mediante API pública en un sitio web estático. Por ello, la integración oficial en este menú consiste en:

- Enlace directo al perfil oficial: `https://www.instagram.com/sweetgracesdq/`
- Botón **"Escribir por Instagram"** en el carrito: copia el resumen del pedido al portapapeles y abre `https://ig.me/m/sweetgracesdq` para que el cliente lo pegue en el chat.

## Capturas de verificación

Las capturas automáticas a 375px, 768px y 1280px se generan en `docs/screenshots/`.
