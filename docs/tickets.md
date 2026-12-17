# Tickets pendientes

## TICKET-07 · Docena con yapa (práctica 2)

**Pedido de Doña Remedios:** «Los clientes siempre me piden yapa. Quiero que por cada docena de salteñas del mismo sabor, una vaya de regalo».

Reglas que ya están claras:
- Por cada 12 salteñas **del mismo sabor**, el cliente paga 11. Con 24 de pollo paga 22; con 13 paga 12.
- Las bebidas no tienen yapa.
- El resumen del pedido debe mostrar cuánto se descontó por la yapa.

Lo que todavía no está decidido (pregúntalo o decídelo, y déjalo escrito):
- ¿El envío gratis desde Bs 150 se calcula con el subtotal **antes** o **después** de la yapa?
- ¿Se pueden juntar sabores distintos para completar una docena?

**Decisiones tomadas** (cubiertas por tests en `src/domain/pedido.test.ts`):
- El envío gratis se calcula **después** de la yapa: se compara con lo que el cliente paga en productos (subtotal − yapa). La yapa es un regalo y no debe dar además envío gratis.
- **No** se juntan sabores distintos: 6 de pollo + 6 de carne no tienen yapa. Si un mismo sabor viene en varias líneas del pedido, sus cantidades sí se suman.
- El resumen muestra `subtotalCentavos` (bruto), `descuentoYapaCentavos`, `envioCentavos` y `totalCentavos` = subtotal − yapa + envío.

## TICKET-05 · El cliente escribió la zona en minúsculas (reto extra)

Un cliente escribió «sopocachi» y el sistema respondió «No hacemos envíos a la zona: sopocachi». También falla si la zona trae espacios al final, como «Sopocachi ».

Criterio: la búsqueda de zona no distingue mayúsculas ni espacios al inicio y al final, y hay tests que lo prueban.
