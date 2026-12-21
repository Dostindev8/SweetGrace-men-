# Sweet Grace SDQ — Menú Digital & Pedidos

Menú digital estático, accesible y verificado para **Sweet Grace SDQ | Postres & Recetas Tradicionales** (*"Postres hechos para endulzar momentos"*), con carrito persistente, flujo de compra en 4 pasos con política del **50% de depósito**, factura descargable y cierre directo por WhatsApp.

## Stack Técnico

- **Next.js 15** (App Router) + **React 19** + **TypeScript estricto**
- **Tailwind CSS v4** con tokens de marca Sweet Grace y contraste WCAG 2.2 AA
- **Tipografía**: 2 familias locales (`Dancing Script Variable` + `Nunito Variable` vía `@fontsource-variable`)
- **Animaciones**: CSS puro con `cubic-bezier` (150–300 ms) y soporte `prefers-reduced-motion`
- **Zustand** (estado del carrito + sincronización entre pestañas)
- **Zod** (validación fail-closed de `localStorage` y formulario de checkout)
- **Vitest + Testing Library** (tests unitarios, aritmética en centavos y paridad de cuentas bancarias)
- **Playwright** (tests E2E móvil 375px, tablet 768px, desktop 1280px y flujo completo de compra)

## Cómo ejecutar en local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

### Comandos de verificación

```bash
npm run typecheck      # tsc --noEmit
npm run lint           # ESLint
npm test               # Vitest (catálogo, carrito, dinero en centavos, checkout, paridad UI)
npm run verify:assets  # Verifica assets requeridos
npm run verify:images  # Verifica imágenes del catálogo
npm run build          # Build de producción Next.js
npm run test:e2e       # Playwright E2E (requiere build previo)
```

## Cómo editar la configuración (sin tocar la lógica)

| Qué quieres cambiar | Archivo | Notas |
|---|---|---|
| **Menú, categorías y precios** | `src/data/catalog.ts` | Al cambiar productos/precios, actualiza también `tests/unit/catalog.test.ts` y corre `npm test`. |
| **Cuentas bancarias y cédula** | `src/config/payment.config.ts` | Banco Popular, BHD, Banreservas, `CEDULA` y `ACCOUNT_HOLDER` (se oculta mientras esté vacío). Solo se renderizan en los pasos 3 y 4 del checkout. |
| **Política del 50%, delivery y anticipación mínima** | `src/config/payment.config.ts` | `DEPOSIT_RATE = 0.5`, `DELIVERY_FEE = 300` (RD$, solo Delivery), `MIN_LEAD_DAYS = 2` (en días), y textos en `PAYMENT_COPY`. El depósito se calcula sobre el TOTAL final (incluye delivery) en centavos enteros, redondeado hacia arriba al centavo. |
| **WhatsApp, Instagram y dirección** | `src/data/site.ts` (re-exportado por `src/config/business.ts`) | `whatsappE164`, `whatsappDisplay`, `instagramUrl`, `addressShort`, `schedule`. El enlace de Maps (`getStoreMapsUrl`) se usa para compartir la ubicación del local tras confirmar un retiro. |
| **Reseñas de Google y reputación** | `src/config/reviews.config.ts` | `GOOGLE_PLACE_ID` (cuando esté vacío usa búsqueda en Google Maps como fallback; nunca filtra según estrellas), `GOOGLE_REPUTATION` (`5.0 ★ · 26 opiniones en Google`) y `TESTIMONIALS`. |
| **Headers de seguridad (CSP, HSTS)** | `vercel.json` | Incluye CSP, HSTS, `Referrer-Policy`, `X-Content-Type-Options` y `Permissions-Policy`. |

### Notas importantes

- **Carrito fail-closed**: los totales **nunca** se leen desde `localStorage`; siempre se recalculan contra `src/data/catalog.ts`. Si un dato guardado está corrupto, se limpia automáticamente.
- **Comprobante en WhatsApp**: `wa.me` no permite adjuntar imágenes automáticamente desde el enlace. El cliente envía el mensaje prellenado y luego adjunta la foto de su comprobante en el chat.
- **Capturas de verificación**: se generan en `docs/screenshots/` al ejecutar `npm run test:e2e`.

## Catálogo e imágenes

- Catálogo único (27 productos · 58 precios): `src/data/catalog.ts`. Guía para la dueña: [GUIA-DUEÑA.md](GUIA-DUEÑA.md).
- Estado de cada foto (real / generada): [IMAGENES.md](IMAGENES.md).
- CI (GitHub Actions): lint, typecheck, tests unitarios, build y e2e en `.github/workflows/ci.yml`.
