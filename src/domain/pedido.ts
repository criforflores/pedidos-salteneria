import { buscarProducto } from "./catalogo";
import { esCelularValido } from "./celular";
import type { Centavos } from "./dinero";
import { ENVIO_GRATIS_DESDE, obtenerTarifaEnvio } from "./zonas";

export interface ItemPedido {
  productoId: string;
  cantidad: number;
}

export interface Pedido {
  cliente: string;
  celular: string;
  zona: string;
  items: ItemPedido[];
}

export interface ResumenPedido {
  subtotalCentavos: Centavos;
  descuentoYapaCentavos: Centavos;
  envioCentavos: Centavos;
  totalCentavos: Centavos;
}

export function validarPedido(pedido: Pedido): void {
  if (pedido.cliente.trim().length < 2) {
    throw new Error("Falta el nombre del cliente");
  }
  if (!esCelularValido(pedido.celular)) {
    throw new Error("El celular debe tener 8 dígitos y empezar con 6 o 7");
  }
  if (pedido.items.length === 0) {
    throw new Error("El pedido no tiene productos");
  }
  for (const item of pedido.items) {
    if (!Number.isInteger(item.cantidad) || item.cantidad <= 0) {
      throw new Error(`Cantidad inválida para ${item.productoId}`);
    }
    buscarProducto(item.productoId);
  }
}

export function calcularSubtotal(items: readonly ItemPedido[]): Centavos {
  return items.reduce(
    (total, item) => total + buscarProducto(item.productoId).precioCentavos * item.cantidad,
    0,
  );
}

/** Por cada docena de salteñas del mismo sabor, una va de regalo (TICKET-07). */
export const SALTENAS_POR_YAPA = 12;

/**
 * Descuento por la yapa: por cada 12 salteñas del mismo sabor se descuenta una.
 * No se mezclan sabores; si un sabor viene en varias líneas, sus cantidades se suman.
 * Las bebidas no tienen yapa.
 */
export function calcularDescuentoYapa(items: readonly ItemPedido[]): Centavos {
  const cantidadPorSabor = new Map<string, number>();
  for (const item of items) {
    if (buscarProducto(item.productoId).categoria !== "salteña") continue;
    cantidadPorSabor.set(item.productoId, (cantidadPorSabor.get(item.productoId) ?? 0) + item.cantidad);
  }
  let descuento: Centavos = 0;
  for (const [productoId, cantidad] of cantidadPorSabor) {
    const yapas = Math.floor(cantidad / SALTENAS_POR_YAPA);
    descuento += yapas * buscarProducto(productoId).precioCentavos;
  }
  return descuento;
}

export function calcularEnvio(zona: string, subtotalCentavos: Centavos): Centavos {
  const tarifa = obtenerTarifaEnvio(zona);
  return subtotalCentavos >= ENVIO_GRATIS_DESDE ? 0 : tarifa;
}

export function calcularResumen(pedido: Pedido): ResumenPedido {
  validarPedido(pedido);
  const subtotalCentavos = calcularSubtotal(pedido.items);
  const descuentoYapaCentavos = calcularDescuentoYapa(pedido.items);
  // El envío gratis se evalúa con lo que el cliente paga, es decir, después de la yapa.
  const envioCentavos = calcularEnvio(pedido.zona, subtotalCentavos - descuentoYapaCentavos);
  return {
    subtotalCentavos,
    descuentoYapaCentavos,
    envioCentavos,
    totalCentavos: subtotalCentavos - descuentoYapaCentavos + envioCentavos,
  };
}
