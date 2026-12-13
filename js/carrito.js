const CLAVE_CARRITO = "fuerzabase_carrito";
const TELEFONO_WHATSAPP = "5493510000000"; // Podés cambiarlo por tu número con código de área

// Recupera el carrito guardado en localStorage con manejo de errores
export function obtenerCarrito() {
  try {
    const datos = localStorage.getItem(CLAVE_CARRITO);
    return datos ? JSON.parse(datos) : [];
  } catch (error) {
    console.error("Error al leer el carrito desde localStorage:", error);
    return [];
  }
}

// Guarda el carrito actualizado en localStorage
export function guardarCarrito(carrito) {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  } catch (error) {
    console.error("Error al guardar el carrito en localStorage:", error);
  }
}

// Agrega un producto o suma 1 a su cantidad si ya existe (función pura)
export function agregarProductoAlCarrito(carrito, producto) {
  const existente = carrito.find((item) => item.id === producto.id);

  if (existente) {
    return carrito.map((item) =>
      item.id === producto.id
        ? { ...item, cantidad: item.cantidad + 1 }
        : item
    );
  }

  return [
    ...carrito,
    {
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: 1,
    },
  ];
}

// Suma o resta cantidad (+1 / -1) y elimina el producto si llega a 0 (función pura)
export function actualizarCantidadProducto(carrito, idProducto, delta) {
  return carrito
    .map((item) =>
      item.id === idProducto
        ? { ...item, cantidad: item.cantidad + delta }
        : item
    )
    .filter((item) => item.cantidad > 0);
}

// Calcula el monto total del carrito (función pura)
export function calcularTotalCarrito(carrito) {
  return carrito.reduce(
    (acumulador, item) => acumulador + item.precio * item.cantidad,
    0
  );
}

// Calcula la cantidad total de unidades en el carrito (función pura)
export function contarItemsCarrito(carrito) {
  return carrito.reduce((acumulador, item) => acumulador + item.cantidad, 0);
}

// Formatea precios al estilo local (ej: $135.000)
export function formatearPrecio(monto) {
  return `$${Number(monto).toLocaleString("es-AR")}`;
}

// Genera el enlace de WhatsApp con el resumen completo del pedido
export function generarEnlaceWhatsApp(carrito, nombreCliente, modalidadEntrega) {
  const lineasProductos = carrito
    .map(
      (item) =>
        `- ${item.nombre} x${item.cantidad} (${formatearPrecio(
          item.precio * item.cantidad
        )})`
    )
    .join("\n");

  const total = formatearPrecio(calcularTotalCarrito(carrito));

  const mensaje = [
    `Hola FuerzaBase, soy ${nombreCliente}.`,
    "Quiero confirmar el siguiente pedido:",
    "",
    lineasProductos,
    "",
    `Total: ${total}`,
    `Entrega: ${modalidadEntrega}`,
  ].join("\n");

  return `https://wa.me/${TELEFONO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
}