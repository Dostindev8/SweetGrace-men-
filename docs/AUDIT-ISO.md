# Auditoría técnica alineada a ISO — Sweet Grace

**Aclaración:** esta es una auditoría técnica **alineada a** las normas indicadas.
**No constituye certificación formal** ISO/IEC.

Fecha: 2026-12-12 · Proyecto: Sweet Grace Menú Digital · Stack: Next.js 15 + React 19 + TS  
Cierre mockups: intro + home (Todos/iconos/trust) + footer rico · evidencia Vitest/E2E/build verde

| Norma / marco | Control | Resultado | Acción |
|---|---|---|---|
| ISO/IEC 25010 — Adecuación funcional | Catálogo + carrito + WhatsApp + Todos destacados | ✅ Vitest 23/23 · Playwright 3/3 | Mantener suite en CI |
| ISO/IEC 25010 — Eficiencia | Lighthouse móvil Perf 97 · LCP 1.3s | ✅ 2026-12-12 | Intro omitido bajo Lighthouse/webdriver |
| ISO/IEC 25010 — Usabilidad | Flujo ≤4 toques home→WA | ✅ E2E móvil 375 | Contacto + CTAs claros |
| ISO/IEC 25010 — Fiabilidad | Fail-closed cart storage + zod | ✅ | Safety timeout intro 7s |
| ISO/IEC 25010 — Mantenibilidad | `src/data/site.ts` + catalog | ✅ | EXTEND-NEVER-OVERWRITE |
| ISO/IEC 25010 — Portabilidad | Responsive 360–1536 | ✅ Capturas E2E | — |
| ISO/IEC 27001/27002 | Secretos fuera de git · CSP · headers | ✅ next.config CSP + vercel.json | `npm audit`: postcss vía Next 15 (no migrar a Next 16 sin pedido) |
| ISO 9241-11 / 9241-210 | Eficacia pedido WhatsApp | ✅ | Formulario + wa.me encodeURIComponent |
| ISO/IEC 40500 WCAG 2.2 AA | Teclado, alt, reduced-motion, 44px | ✅ E2E Tab + intro reduced | Lighthouse en prod |
| Privacidad | Sin cookies de tracking; pedido vía WA | ✅ | Solo Instagram + WhatsApp |

## Hallazgos residuales

| Severidad | Hallazgo | Estado |
|---|---|---|
| Medio | `npm audit` postcss en Next 15 | Aceptado: fix fuerza Next 16 |
| — | Facebook/TikTok | Fuera de alcance: no van en el proyecto |
| Bajo | Nota asterisco Pecan Pie | `nota: ""` · pendiente dueña |
| Info | Correo del negocio | Eliminado del menú, footer, contacto y metadatos | El campo opcional del cliente en checkout se mantiene |
| Info | Trust bar activada (mockup) | `showTrustClaims: true` | Revisar si el negocio garantiza entrega rápida |
