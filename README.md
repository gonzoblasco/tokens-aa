# Tokens AA explicados

Ponés tu color de marca y recibís tokens para modo claro y oscuro, con contraste
WCAG 2.2 AA en los pares que exporta y el motivo de cada ajuste. Todo se calcula en
el navegador.

**Probalo:** https://tokens-aa.vercel.app

## Cómo correrlo

Necesita Node 22.

    npm ci
    npm run dev        # http://localhost:3000
    npm run build      # sitio estático en out/

No usa variables de entorno.

## Pruebas

    npm test                       # motor, explicaciones y exportación
    npm run typecheck
    npx playwright install chromium   # una sola vez
    npm run e2e                    # navegador: axe, teclado, 320 px, copiar y descargar

## Cómo está armado

| Carpeta | Qué hace | Por qué separado |
|---|---|---|
| `lib/color.ts` | Contraste y OKLCH | Matemática pura, se prueba contra valores conocidos |
| `lib/theme.ts` | Decide los tokens | Las reglas del producto en un solo lugar |
| `lib/explain.ts` | Convierte cada decisión en texto | Los números salen del mismo cálculo que el token |
| `lib/export.ts` | CSS y JSON DTCG | Un formato nuevo no toca las reglas |
| `app/` | Interfaz (Next.js, export estático) | No calcula contraste por su cuenta |

## Límites

- Comprueba colores, no páginas: WCAG se cumple en la página terminada.
- No cubre hover, error ni deshabilitado.
- Los grises y fondos son fijos.
- Los cortes de "cuánto se pierde" (5 y 12 puntos de luminosidad) son criterio propio, no de WCAG.
- Sin probar con lector de pantalla.

## Licencia

[MIT](LICENSE).
