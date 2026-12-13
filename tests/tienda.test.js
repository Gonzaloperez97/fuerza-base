import test from "node:test";
import assert from "node:assert/strict";
import { calcularTotalCarrito, agregarProductoAlCarrito } from "../js/carrito.js";
import { filtrarProductos } from "../js/catalogo.js";

test("calcularTotalCarrito suma correctamente precios por cantidad", () => {
  const carrito = [
    { id: 1, nombre: "Cinturón", precio: 135000, cantidad: 1 },
    { id: 4, nombre: "Creatina", precio: 32000, cantidad: 2 },
  ];

  assert.equal(calcularTotalCarrito(carrito), 199000);
});

test("agregarProductoAlCarrito incrementa la cantidad si el producto ya existe", () => {
  const carritoInicial = [
    { id: 4, nombre: "Creatina", precio: 32000, cantidad: 1 },
  ];
  const producto = { id: 4, nombre: "Creatina", precio: 32000 };

  const resultado = agregarProductoAlCarrito(carritoInicial, producto);

  assert.equal(resultado.length, 1);
  assert.equal(resultado[0].cantidad, 2);
});

test("filtrarProductos filtra por categoría, texto y precio máximo", () => {
  const productos = [
    { id: 1, nombre: "Cinturón de Palanca", categoria: "equipamiento", precio: 135000, descripcion: "Cuero 10 mm" },
    { id: 4, nombre: "Creatina Monohidrato", categoria: "suplementacion", precio: 32000, descripcion: "300 g" },
    { id: 5, nombre: "Proteína Whey", categoria: "suplementacion", precio: 48000, descripcion: "1 kg" },
  ];

  const filtrados = filtrarProductos(productos, {
    busqueda: "creatina",
    categoria: "suplementacion",
    precioMax: 40000,
  });

  assert.equal(filtrados.length, 1);
  assert.equal(filtrados[0].id, 4);
});