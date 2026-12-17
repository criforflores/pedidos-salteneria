# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Repo de práctica (sesión 3 del curso «Desarrollo de Software con IA y Claude Code»). Calcula pedidos de delivery de una salteñería ficticia de Sopocachi, La Paz: subtotal, envío por zona y total, con validación del pedido. Solo hay lógica de dominio en TypeScript puro: no hay UI, servidor ni base de datos. Código, identificadores, mensajes de error y tests están en español; mantener ese idioma.

## Comandos

Requiere Node.js 22+.

```bash
npm install
npm test                                  # todos los tests (vitest run)
npm run test:watch                        # modo watch
npm run typecheck                         # tsc --noEmit
npx vitest run src/domain/pedido.test.ts  # un archivo
npx vitest run -t "envío es gratis"       # tests cuyo nombre coincide
```

No hay linter ni paso de build (`noEmit: true`). Antes de dar algo por terminado, correr `npm test` y `npm run typecheck`.

## Arquitectura

Todo vive en `src/domain/`, con cada test al lado de su archivo (`x.ts` → `x.test.ts`).

- `pedido.ts` es el punto de entrada: `calcularResumen(pedido)` llama a `validarPedido`, luego `calcularSubtotal` y luego `calcularEnvio`, y devuelve `{ subtotalCentavos, envioCentavos, totalCentavos }`.
- Depende de `catalogo.ts` (productos y precios, `buscarProducto`), `zonas.ts` (`TARIFAS_ENVIO`, `ENVIO_GRATIS_DESDE`, `obtenerTarifaEnvio`), `celular.ts` y `dinero.ts`.

Convenciones que cruzan archivos:

- **Dinero siempre en centavos enteros** (tipo `Centavos` en `dinero.ts`): Bs 9,00 se guarda como `900`. Solo `formatearBs` convierte a texto, con formato boliviano (`"Bs 1.130,50"`). Nunca usar decimales para montos.
- **Los errores de negocio se lanzan con `throw new Error(...)`** y un mensaje en español. Los tests los verifican con `toThrow("fragmento del mensaje")`, así que cambiar un mensaje puede romper tests.
- **Zonas:** una zona sin delivery es simplemente una que no está en `TARIFAS_ENVIO`; no hay lista de zonas prohibidas. La búsqueda hoy es exacta: distingue mayúsculas y espacios (ver TICKET-05). `validarPedido` no revisa la zona: el error sale de `calcularEnvio`, que busca la tarifa *antes* de aplicar el envío gratis, así que una zona inválida falla aunque el subtotal supere Bs 150.
- `tsconfig` usa `strict` y `noUncheckedIndexedAccess`: un acceso por índice como `TARIFAS_ENVIO[zona]` devuelve `T | undefined` y hay que manejar ese caso.

## Tickets

`docs/tickets.md` tiene los pedidos pendientes de la dueña (TICKET-07, docena con yapa; TICKET-05, zona sin distinguir mayúsculas). Cuando un ticket deja reglas sin decidir, preguntar o decidir, y dejar la decisión escrita (en el ticket o en los tests), como pide el propio ticket.
## Reglas del proyecto

- **Lenguaje exclusivo:** No crear archivos ni escribir código en Java u otros lenguajes; todo el desarrollo debe hacerse estrictamente en TypeScript (`.ts`).
- **Formato de commits:** Todos los mensajes de commit deben escribirse en español y comenzar con un verbo en imperativo (ej. *"Agrega..."*, *"Corrige..."*).
- **Prohibido el uso de any:** Nunca utilizar el tipo `any` ni comentarios `@ts-ignore`