import { describe, expect, it } from "vitest";
import {
  calcularDescuentoYapa,
  calcularEnvio,
  calcularResumen,
  calcularSubtotal,
  type Pedido,
} from "./pedido";

const base: Pedido = {
  cliente: "Rosa Mamani",
  celular: "71234567",
  zona: "Sopocachi",
  items: [
    { productoId: "saltena-pollo", cantidad: 3 },
    { productoId: "mocochinchi", cantidad: 2 },
  ],
};

describe("calcularSubtotal", () => {
  it("suma precio por cantidad de cada producto", () => {
    expect(calcularSubtotal(base.items)).toBe(3900); // 3 × 9 + 2 × 6
  });
});

describe("calcularDescuentoYapa", () => {
  const pollo = (cantidad: number) => [{ productoId: "saltena-pollo", cantidad }];

  it("no hay yapa con menos de una docena", () => {
    expect(calcularDescuentoYapa(pollo(11))).toBe(0);
  });

  it("por cada docena del mismo sabor, una va de regalo", () => {
    expect(calcularDescuentoYapa(pollo(12))).toBe(900);
    expect(calcularDescuentoYapa(pollo(13))).toBe(900);
    expect(calcularDescuentoYapa(pollo(24))).toBe(1800);
  });

  it("descuenta el precio del sabor correspondiente", () => {
    expect(calcularDescuentoYapa([{ productoId: "saltena-picante", cantidad: 12 }])).toBe(1000);
  });

  it("las bebidas no tienen yapa", () => {
    expect(calcularDescuentoYapa([{ productoId: "mocochinchi", cantidad: 12 }])).toBe(0);
  });

  it("no se juntan sabores distintos para completar la docena", () => {
    const items = [
      { productoId: "saltena-pollo", cantidad: 6 },
      { productoId: "saltena-carne", cantidad: 6 },
    ];
    expect(calcularDescuentoYapa(items)).toBe(0);
  });

  it("suma el mismo sabor aunque venga en varias líneas", () => {
    const items = [
      { productoId: "saltena-pollo", cantidad: 6 },
      { productoId: "saltena-pollo", cantidad: 6 },
    ];
    expect(calcularDescuentoYapa(items)).toBe(900);
  });
});

describe("calcularEnvio", () => {
  it("cobra la tarifa de la zona si el subtotal es menor a Bs 150", () => {
    expect(calcularEnvio("Calacoto", 14999)).toBe(1500);
  });

  it("el envío es gratis desde Bs 150", () => {
    expect(calcularEnvio("Calacoto", 15000)).toBe(0);
  });

  it("rechaza zonas sin delivery", () => {
    expect(() => calcularEnvio("El Alto", 5000)).toThrow("No hacemos envíos");
  });
});

describe("calcularResumen", () => {
  it("devuelve subtotal, envío y total", () => {
    expect(calcularResumen(base)).toEqual({
      subtotalCentavos: 3900,
      descuentoYapaCentavos: 0,
      envioCentavos: 1000,
      totalCentavos: 4900,
    });
  });

  it("muestra el descuento de la yapa en el resumen", () => {
    const items = [{ productoId: "saltena-pollo", cantidad: 24 }];
    expect(calcularResumen({ ...base, items })).toEqual({
      subtotalCentavos: 21600,
      descuentoYapaCentavos: 1800,
      envioCentavos: 0,
      totalCentavos: 19800,
    });
  });

  it("el envío gratis se calcula después de la yapa", () => {
    // 17 × 9 = 153 bruto, menos 9 de yapa = 144 < 150: se cobra envío.
    const items = [{ productoId: "saltena-pollo", cantidad: 17 }];
    expect(calcularResumen({ ...base, items })).toEqual({
      subtotalCentavos: 15300,
      descuentoYapaCentavos: 900,
      envioCentavos: 1000,
      totalCentavos: 15400,
    });
  });

  it("rechaza un celular inválido", () => {
    expect(() => calcularResumen({ ...base, celular: "21234567" })).toThrow("8 dígitos");
  });

  it("rechaza un pedido vacío", () => {
    expect(() => calcularResumen({ ...base, items: [] })).toThrow("no tiene productos");
  });

  it("rechaza cantidades no enteras o negativas", () => {
    const items = [{ productoId: "saltena-carne", cantidad: 1.5 }];
    expect(() => calcularResumen({ ...base, items })).toThrow("Cantidad inválida");
  });

  it("rechaza productos que no están en el catálogo", () => {
    const items = [{ productoId: "api-morado", cantidad: 1 }];
    expect(() => calcularResumen({ ...base, items })).toThrow("Producto no encontrado");
  });
});
